<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Team;
use App\Models\User;
use App\Services\NotificationService;
use App\Support\RetriesOnUniqueViolation;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class JoinOrCreateTeamAction
{
    use RetriesOnUniqueViolation;

    public function join(User $user, Team $team): Team
    {
        abort_if($user->isAdmin(), 403, 'Administrators cannot join teams.');

        return $this->retryOnUniqueViolation(fn (): Team => DB::transaction(function () use ($user, $team): Team {
            $lockedUser = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();
            $teamIds = collect([$lockedUser->team_id, $team->getKey()])
                ->filter(fn ($id) => $id !== null)
                ->map(fn ($id) => (int) $id)
                ->unique()
                ->sort()
                ->values();

            $lockedTeams = Team::query()
                ->whereIn('id', $teamIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $lockedTeam = $lockedTeams->get($team->getKey());

            if (! $lockedTeam) {
                throw (new ModelNotFoundException)->setModel(Team::class, [$team->getKey()]);
            }

            if ($lockedUser->team_id === $lockedTeam->id) {
                return $lockedTeam;
            }

            $previousTeam = $lockedUser->team_id
                ? $lockedTeams->get($lockedUser->team_id)
                : null;

            if ($previousTeam) {
                $this->detach($lockedUser, $previousTeam);
            }

            $lockedUser->update(['team_id' => $lockedTeam->id]);
            $lockedTeam->increment('total_points', $lockedUser->total_points);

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

    public function leave(User $user): void
    {
        abort_if($user->isAdmin(), 403, 'Administrators cannot participate in teams.');

        DB::transaction(function () use ($user): void {
            $lockedUser = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();

            if (! $lockedUser->team_id) {
                return;
            }

            $previousTeamId = $lockedUser->team_id;
            $previousTeam = Team::query()
                ->whereKey($previousTeamId)
                ->lockForUpdate()
                ->first();
            $teamName = $previousTeam?->name;

            if ($previousTeam) {
                $this->detach($lockedUser, $previousTeam);
            }

            $lockedUser->update([
                'team_id' => null,
                'role' => $lockedUser->isAdmin() ? 'admin' : 'explorer',
            ]);

            ActivityLog::create([
                'actor_id' => $lockedUser->id,
                'action' => 'team.left',
                'subject_type' => Team::class,
                'subject_id' => $previousTeamId,
                'meta_json' => [
                    'explorer' => $lockedUser->name,
                    'team' => $teamName,
                ],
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

            if ($lockedUser->team_id) {
                $previousTeam = Team::query()
                    ->whereKey($lockedUser->team_id)
                    ->lockForUpdate()
                    ->first();

                if ($previousTeam) {
                    $this->detach($lockedUser, $previousTeam);
                }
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
                'total_points' => $lockedUser->total_points,
            ]);

            $lockedUser->update([
                'team_id' => $team->id,
                'role' => $lockedUser->isAdmin() ? 'admin' : 'team_leader',
            ]);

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

    private function detach(User $user, Team $team): void
    {
        $remainingMembers = User::query()
            ->where('team_id', $team->id)
            ->whereKeyNot($user->id)
            ->orderByDesc('total_points')
            ->get();

        if ($remainingMembers->isEmpty()) {
            if ($user->role === 'team_leader') {
                $user->update(['role' => 'explorer']);
            }

            $team->delete();

            return;
        }

        $team->update([
            'total_points' => max(0, $team->total_points - $user->total_points),
        ]);

        if ($team->leader_id === $user->id) {
            $replacement = $remainingMembers->first();

            $team->update(['leader_id' => $replacement?->id]);

            if ($replacement && $replacement->role !== 'admin') {
                $replacement->update(['role' => 'team_leader']);
            }

            if ($replacement) {
                app(NotificationService::class)->notify($replacement, 'leader_promoted', [
                    'kind' => 'leader_promoted',
                    'actor_id' => $user->id,
                    'actor_name' => $user->name,
                    'team_name' => $team->name,
                    'team_slug' => $team->slug,
                    'url' => "/teams/{$team->slug}",
                ]);
            }
        }

        if ($user->role === 'team_leader') {
            $user->update(['role' => 'explorer']);
        }
    }
}
