<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Team;
use App\Models\User;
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

    public function create(User $user, string $name, string $descriptionId, string $descriptionEn): Team
    {
        abort_if($user->isAdmin(), 403, 'Administrators cannot create teams.');

        return $this->retryOnUniqueViolation(fn (): Team => DB::transaction(function () use ($user, $name, $descriptionId, $descriptionEn): Team {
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

    private function detach(User $user, Team $team): void
    {
        $team->update([
            'total_points' => max(0, $team->total_points - $user->total_points),
        ]);

        if ($team->leader_id === $user->id) {
            $replacement = User::query()
                ->where('team_id', $team->id)
                ->whereKeyNot($user->id)
                ->orderByDesc('total_points')
                ->first();

            $team->update(['leader_id' => $replacement?->id]);

            if ($replacement && $replacement->role !== 'admin') {
                $replacement->update(['role' => 'team_leader']);
            }
        }

        if ($user->role === 'team_leader') {
            $user->update(['role' => 'explorer']);
        }
    }
}
