<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Team;
use App\Models\TeamJoinRequest;
use App\Models\User;
use App\Services\NotificationService;
use App\Support\RetriesOnUniqueViolation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class JoinOrCreateTeamAction
{
    use RetriesOnUniqueViolation;

    public function joinViaInvite(User $user, Team $team, string $inviteCode): Team
    {
        abort_if($user->isAdmin(), 403, 'Administrators cannot join teams.');

        return $this->retryOnUniqueViolation(fn (): Team => DB::transaction(function () use ($user, $team, $inviteCode): Team {
            $lockedUser = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();
            $lockedTeam = Team::query()->whereKey($team->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedTeam->isDisbanded()) {
                throw ValidationException::withMessages([
                    'invite_code' => $this->text(
                        'This team has been disbanded.',
                        'Tim ini sudah dibubarkan.',
                    ),
                ]);
            }

            if ($lockedUser->team_id === $lockedTeam->id) {
                return $lockedTeam;
            }

            $code = trim($inviteCode);
            if ($code === '' || ! $lockedTeam->invite_code || ! hash_equals($lockedTeam->invite_code, $code)) {
                throw ValidationException::withMessages([
                    'invite_code' => $this->text(
                        'That invite code is no longer valid. Ask the team leader for a fresh link.',
                        'Kode undangan itu sudah tidak berlaku. Minta tautan baru ke ketua tim.',
                    ),
                ]);
            }

            if ($lockedUser->team_id !== null) {
                throw ValidationException::withMessages([
                    'team' => $this->text(
                        'You are already in a team. Leave it first before joining another one.',
                        'Kamu sudah berada di tim lain. Keluar dulu sebelum bergabung ke tim baru.',
                    ),
                ]);
            }

            $lockedUser->update(['team_id' => $lockedTeam->id]);
            $this->cancelPendingRequests($lockedUser);

            ActivityLog::create([
                'actor_id' => $lockedUser->id,
                'action' => 'team.joined',
                'subject_type' => Team::class,
                'subject_id' => $lockedTeam->id,
                'meta_json' => [
                    'explorer' => $lockedUser->name,
                    'team' => $lockedTeam->name,
                    'school' => $lockedUser->school_name,
                ],
            ]);

            return $lockedTeam;
        }));
    }

    public function requestJoin(User $user, Team $team, ?string $message = null): TeamJoinRequest
    {
        abort_if($user->isAdmin(), 403, 'Administrators cannot join teams.');

        return $this->retryOnUniqueViolation(fn (): TeamJoinRequest => DB::transaction(function () use ($user, $team, $message): TeamJoinRequest {
            $lockedUser = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();
            $lockedTeam = Team::query()->whereKey($team->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedTeam->isDisbanded()) {
                throw ValidationException::withMessages([
                    'team' => $this->text(
                        'This team has been disbanded.',
                        'Tim ini sudah dibubarkan.',
                    ),
                ]);
            }

            if ($lockedUser->team_id !== null) {
                throw ValidationException::withMessages([
                    'team' => $lockedUser->team_id === $lockedTeam->id
                        ? $this->text('You are already a member of this team.', 'Kamu sudah menjadi anggota tim ini.')
                        : $this->text(
                            'You are already in a team. Leave it first before requesting to join another one.',
                            'Kamu sudah berada di tim lain. Keluar dulu sebelum meminta bergabung ke tim baru.',
                        ),
                ]);
            }

            $this->cancelPendingRequests($lockedUser);

            $joinRequest = TeamJoinRequest::create([
                'team_id' => $lockedTeam->id,
                'user_id' => $lockedUser->id,
                'message' => $message !== null ? Str::limit(trim($message), 200) ?: null : null,
                'status' => TeamJoinRequest::STATUS_PENDING,
            ]);

            if ($lockedTeam->leader_id) {
                $leader = User::find($lockedTeam->leader_id);
                if ($leader) {
                    app(NotificationService::class)->notify($leader, 'team_join_request', [
                        'kind' => 'team_join_request',
                        'actor_id' => $lockedUser->id,
                        'actor_name' => $lockedUser->name,
                        'team_name' => $lockedTeam->name,
                        'team_slug' => $lockedTeam->slug,
                        'request_id' => $joinRequest->id,
                        'url' => "/teams/{$lockedTeam->slug}",
                    ]);
                }
            }

            return $joinRequest;
        }));
    }

    public function cancelPendingRequests(User $user): int
    {
        return TeamJoinRequest::query()
            ->where('user_id', $user->id)
            ->where('status', TeamJoinRequest::STATUS_PENDING)
            ->update(['status' => TeamJoinRequest::STATUS_CANCELLED]);
    }

    public function approveJoinRequest(User $actor, Team $team, TeamJoinRequest $joinRequest): TeamJoinRequest
    {
        return $this->retryOnUniqueViolation(fn (): TeamJoinRequest => DB::transaction(function () use ($actor, $team, $joinRequest): TeamJoinRequest {
            $lockedTeam = Team::query()->whereKey($team->getKey())->lockForUpdate()->firstOrFail();
            $lockedRequest = TeamJoinRequest::query()->whereKey($joinRequest->getKey())->lockForUpdate()->firstOrFail();

            abort_unless((int) $lockedTeam->leader_id === (int) $actor->id, 403);
            abort_unless((int) $lockedRequest->team_id === (int) $lockedTeam->id, 404);

            if ($lockedTeam->isDisbanded()) {
                throw ValidationException::withMessages([
                    'team' => $this->text('This team has been disbanded.', 'Tim ini sudah dibubarkan.'),
                ]);
            }

            if ($lockedRequest->status !== TeamJoinRequest::STATUS_PENDING) {
                throw ValidationException::withMessages([
                    'team' => $this->text(
                        'This request is no longer pending.',
                        'Permintaan ini sudah tidak aktif.',
                    ),
                ]);
            }

            $applicant = User::query()->whereKey($lockedRequest->user_id)->lockForUpdate()->firstOrFail();

            if ($applicant->team_id !== null) {
                $lockedRequest->update(['status' => TeamJoinRequest::STATUS_CANCELLED]);

                return $lockedRequest->fresh();
            }

            $lockedRequest->update(['status' => TeamJoinRequest::STATUS_ACCEPTED]);
            $applicant->update(['team_id' => $lockedTeam->id]);

            TeamJoinRequest::query()
                ->where('user_id', $applicant->id)
                ->whereKeyNot($lockedRequest->id)
                ->where('status', TeamJoinRequest::STATUS_PENDING)
                ->update(['status' => TeamJoinRequest::STATUS_CANCELLED]);

            ActivityLog::create([
                'actor_id' => $applicant->id,
                'action' => 'team.joined',
                'subject_type' => Team::class,
                'subject_id' => $lockedTeam->id,
                'meta_json' => [
                    'explorer' => $applicant->name,
                    'team' => $lockedTeam->name,
                    'school' => $applicant->school_name,
                ],
            ]);

            app(NotificationService::class)->notify($applicant, 'team_request_approved', [
                'kind' => 'team_request_approved',
                'actor_id' => $actor->id,
                'actor_name' => $actor->name,
                'team_name' => $lockedTeam->name,
                'team_slug' => $lockedTeam->slug,
                'url' => "/teams/{$lockedTeam->slug}",
            ]);

            return $lockedRequest->fresh();
        }));
    }

    public function declineJoinRequest(User $actor, Team $team, TeamJoinRequest $joinRequest): TeamJoinRequest
    {
        return DB::transaction(function () use ($actor, $team, $joinRequest): TeamJoinRequest {
            $lockedTeam = Team::query()->whereKey($team->getKey())->lockForUpdate()->firstOrFail();
            $lockedRequest = TeamJoinRequest::query()->whereKey($joinRequest->getKey())->lockForUpdate()->firstOrFail();

            abort_unless((int) $lockedTeam->leader_id === (int) $actor->id, 403);
            abort_unless((int) $lockedRequest->team_id === (int) $lockedTeam->id, 404);

            if ($lockedRequest->status !== TeamJoinRequest::STATUS_PENDING) {
                throw ValidationException::withMessages([
                    'team' => $this->text('This request is no longer pending.', 'Permintaan ini sudah tidak aktif.'),
                ]);
            }

            $lockedRequest->update(['status' => TeamJoinRequest::STATUS_DECLINED]);

            $applicant = User::find($lockedRequest->user_id);
            if ($applicant) {
                app(NotificationService::class)->notify($applicant, 'team_request_declined', [
                    'kind' => 'team_request_declined',
                    'actor_id' => $actor->id,
                    'actor_name' => $actor->name,
                    'team_name' => $lockedTeam->name,
                    'team_slug' => $lockedTeam->slug,
                    'url' => "/teams/{$lockedTeam->slug}",
                ]);
            }

            return $lockedRequest->fresh();
        });
    }

    public function leave(User $user): bool
    {
        abort_if($user->isAdmin(), 403, 'Administrators cannot participate in teams.');

        return DB::transaction(function () use ($user): bool {
            $lockedUser = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();

            if (! $lockedUser->team_id) {
                return false;
            }

            $teamId = $lockedUser->team_id;
            $lockedTeam = Team::query()->whereKey($teamId)->lockForUpdate()->first();

            if (! $lockedTeam || $lockedTeam->isDisbanded()) {
                $lockedUser->update([
                    'team_id' => null,
                    'role' => $lockedUser->isAdmin() ? 'admin' : 'explorer',
                ]);

                return false;
            }

            if ((int) $lockedTeam->leader_id === (int) $lockedUser->id) {
                $otherMembers = User::query()
                    ->where('team_id', $lockedTeam->id)
                    ->whereKeyNot($lockedUser->id)
                    ->count();

                if ($otherMembers > 0) {
                    throw ValidationException::withMessages([
                        'leader' => $this->text(
                            'As team leader you cannot leave while members remain. Transfer leadership or disband the team first.',
                            'Sebagai ketua tim kamu tidak bisa keluar selama masih ada anggota. Alihkan kepemimpinan atau bubarkan tim dulu.',
                        ),
                    ]);
                }

                $this->archiveTeam($lockedTeam);
                $lockedUser->update([
                    'team_id' => null,
                    'role' => $lockedUser->isAdmin() ? 'admin' : 'explorer',
                ]);

                ActivityLog::create([
                    'actor_id' => $lockedUser->id,
                    'action' => 'team.disbanded',
                    'subject_type' => Team::class,
                    'subject_id' => $lockedTeam->id,
                    'meta_json' => [
                        'explorer' => $lockedUser->name,
                        'team' => $lockedTeam->name,
                    ],
                ]);

                return true;
            }

            $lockedUser->update([
                'team_id' => null,
                'role' => $lockedUser->isAdmin() ? 'admin' : 'explorer',
            ]);

            ActivityLog::create([
                'actor_id' => $lockedUser->id,
                'action' => 'team.left',
                'subject_type' => Team::class,
                'subject_id' => $lockedTeam->id,
                'meta_json' => [
                    'explorer' => $lockedUser->name,
                    'team' => $lockedTeam->name,
                ],
            ]);

            return false;
        });
    }

    public function disband(User $actor, Team $team): void
    {
        abort_if($actor->isAdmin(), 403, 'Administrators cannot lead teams.');

        DB::transaction(function () use ($actor, $team): void {
            $lockedTeam = Team::query()->whereKey($team->getKey())->lockForUpdate()->firstOrFail();
            $lockedActor = User::query()->whereKey($actor->getKey())->lockForUpdate()->firstOrFail();

            abort_unless((int) $lockedTeam->leader_id === (int) $lockedActor->id, 403);

            if ($lockedTeam->isDisbanded()) {
                return;
            }

            $this->archiveTeam($lockedTeam);

            ActivityLog::create([
                'actor_id' => $lockedActor->id,
                'action' => 'team.disbanded',
                'subject_type' => Team::class,
                'subject_id' => $lockedTeam->id,
                'meta_json' => [
                    'explorer' => $lockedActor->name,
                    'team' => $lockedTeam->name,
                ],
            ]);
        });
    }

    public function kickMember(User $actor, Team $team, User $member): void
    {
        abort_if($actor->isAdmin(), 403, 'Administrators cannot lead teams.');

        DB::transaction(function () use ($actor, $team, $member): void {
            $lockedTeam = Team::query()->whereKey($team->getKey())->lockForUpdate()->firstOrFail();

            abort_unless((int) $lockedTeam->leader_id === (int) $actor->id, 403);
            abort_if((int) $member->getKey() === (int) $lockedTeam->leader_id, 422, 'The leader cannot remove themselves.');

            $lockedMember = User::query()->whereKey($member->getKey())->lockForUpdate()->firstOrFail();

            if ((int) $lockedMember->team_id !== (int) $lockedTeam->id) {
                abort(404);
            }

            $lockedMember->update([
                'team_id' => null,
                'role' => $lockedMember->isAdmin() ? 'admin' : 'explorer',
            ]);

            ActivityLog::create([
                'actor_id' => $actor->id,
                'action' => 'team.kicked',
                'subject_type' => Team::class,
                'subject_id' => $lockedTeam->id,
                'meta_json' => [
                    'explorer' => $lockedMember->name,
                    'team' => $lockedTeam->name,
                ],
            ]);

            app(NotificationService::class)->notify($lockedMember, 'team_kicked', [
                'kind' => 'team_kicked',
                'actor_id' => $actor->id,
                'actor_name' => $actor->name,
                'team_name' => $lockedTeam->name,
                'team_slug' => $lockedTeam->slug,
                'url' => '/teams',
            ]);
        });
    }

    public function create(
        User $user,
        string $name,
        string $descriptionId,
        string $descriptionEn,
        ?string $logoPath = null,
    ): Team {
        abort_if($user->isAdmin(), 403, 'Administrators cannot create teams.');

        return $this->retryOnUniqueViolation(fn (): Team => DB::transaction(function () use ($user, $name, $descriptionId, $descriptionEn, $logoPath): Team {
            $lockedUser = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedUser->team_id !== null) {
                throw ValidationException::withMessages([
                    'name' => $this->text(
                        'You are already in a team. Leave it first before creating a new one.',
                        'Kamu sudah berada di tim. Keluar dulu sebelum membuat tim baru.',
                    ),
                ]);
            }

            $baseSlug = Str::slug($name) ?: 'squad';
            $slug = $baseSlug;
            $counter = 2;
            while (Team::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }

            $team = Team::create([
                'name' => $name,
                'slug' => $slug,
                'logo_path' => $logoPath,
                'invite_code' => self::generateInviteCode(),
                'description_id' => $descriptionId,
                'description_en' => $descriptionEn,
                'leader_id' => $lockedUser->id,
                'total_points' => 0,
            ]);

            $lockedUser->update([
                'team_id' => $team->id,
                'role' => $lockedUser->isAdmin() ? 'admin' : 'team_leader',
            ]);

            $this->cancelPendingRequests($lockedUser);

            ActivityLog::create([
                'actor_id' => $lockedUser->id,
                'action' => 'team.created',
                'subject_type' => Team::class,
                'subject_id' => $team->id,
                'meta_json' => [
                    'explorer' => $lockedUser->name,
                    'team' => $team->name,
                ],
            ]);

            return $team;
        }));
    }

    public function transferLeader(User $actor, Team $team, User $newLeader): Team
    {
        abort_if($actor->isAdmin(), 403, 'Administrators cannot lead teams.');

        return DB::transaction(function () use ($actor, $team, $newLeader): Team {
            $lockedTeam = Team::query()->whereKey($team->getKey())->lockForUpdate()->firstOrFail();
            $lockedActor = User::query()->whereKey($actor->getKey())->lockForUpdate()->firstOrFail();

            abort_unless((int) $lockedActor->id === (int) $lockedTeam->leader_id, 403);

            if ($lockedTeam->isDisbanded()) {
                throw ValidationException::withMessages([
                    'user_id' => $this->text('This team has been disbanded.', 'Tim ini sudah dibubarkan.'),
                ]);
            }

            if ((int) $newLeader->id === (int) $lockedActor->id) {
                abort(422, 'You are already the team leader.');
            }

            $lockedNewLeader = User::query()->whereKey($newLeader->getKey())->lockForUpdate()->firstOrFail();

            if ((int) $lockedNewLeader->team_id !== (int) $lockedTeam->id) {
                abort(422, 'The new leader must be a member of this team.');
            }

            $lockedTeam->update(['leader_id' => $lockedNewLeader->id]);

            if ($lockedNewLeader->role !== 'admin') {
                $lockedNewLeader->update(['role' => 'team_leader']);
            }

            if ($lockedActor->role === 'team_leader') {
                $lockedActor->update(['role' => 'explorer']);
            }

            ActivityLog::create([
                'actor_id' => $lockedActor->id,
                'action' => 'team.leader_transferred',
                'subject_type' => Team::class,
                'subject_id' => $lockedTeam->id,
                'meta_json' => [
                    'explorer' => $lockedActor->name,
                    'new_leader' => $lockedNewLeader->name,
                    'team' => $lockedTeam->name,
                ],
            ]);

            app(NotificationService::class)->notify($lockedNewLeader, 'leader_promoted', [
                'kind' => 'leader_promoted',
                'actor_id' => $lockedActor->id,
                'actor_name' => $lockedActor->name,
                'team_name' => $lockedTeam->name,
                'team_slug' => $lockedTeam->slug,
                'url' => "/teams/{$lockedTeam->slug}",
            ]);

            return $lockedTeam->fresh();
        });
    }

    public function regenerateInvite(Team $team): Team
    {
        $team->update(['invite_code' => self::generateInviteCode()]);

        return $team->fresh();
    }

    public static function generateInviteCode(): string
    {
        do {
            $code = Str::upper(Str::random(8));
        } while (Team::where('invite_code', $code)->exists());

        return $code;
    }

    private function archiveTeam(Team $team): void
    {
        $team->update([
            'disbanded_at' => now(),
            'invite_code' => null,
        ]);

        User::query()
            ->where('team_id', $team->id)
            ->update([
                'team_id' => null,
                'role' => DB::raw("CASE WHEN role = 'admin' THEN 'admin' ELSE 'explorer' END"),
            ]);

        TeamJoinRequest::query()
            ->where('team_id', $team->id)
            ->where('status', TeamJoinRequest::STATUS_PENDING)
            ->update(['status' => TeamJoinRequest::STATUS_CANCELLED]);
    }

    private function text(string $english, string $indonesian): string
    {
        return app()->getLocale() === 'en' ? $english : $indonesian;
    }
}
