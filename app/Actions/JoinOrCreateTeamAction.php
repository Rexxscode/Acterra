<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class JoinOrCreateTeamAction
{
    public function join(User $user, Team $team): Team
    {
        return DB::transaction(function () use ($user, $team): Team {
            if ($user->team_id === $team->id) {
                return $team;
            }

            if ($user->team_id) {
                $previousTeam = Team::find($user->team_id);
                if ($previousTeam) {
                    $this->detach($user, $previousTeam);
                }
            }

            $user->update(['team_id' => $team->id]);
            $team->increment('total_points', $user->total_points);

            ActivityLog::create([
                'actor_id' => $user->id,
                'action' => 'team.joined',
                'subject_type' => Team::class,
                'subject_id' => $team->id,
                'meta_json' => [
                    'explorer' => $user->name,
                    'team' => $team->name,
                    'school' => $user->school_name,
                ],
            ]);

            return $team;
        });
    }

    public function leave(User $user): void
    {
        DB::transaction(function () use ($user): void {
            if (! $user->team_id) {
                return;
            }

            $previousTeamId = $user->team_id;
            $previousTeam = Team::find($previousTeamId);
            $teamName = $previousTeam?->name;

            if ($previousTeam) {
                $this->detach($user, $previousTeam);
            }

            $user->update([
                'team_id' => null,
                'role' => $user->isAdmin() ? 'admin' : 'explorer',
            ]);

            ActivityLog::create([
                'actor_id' => $user->id,
                'action' => 'team.left',
                'subject_type' => Team::class,
                'subject_id' => $previousTeamId,
                'meta_json' => [
                    'explorer' => $user->name,
                    'team' => $teamName,
                ],
            ]);
        });
    }

    public function create(User $user, string $name, string $descriptionId, string $descriptionEn): Team
    {
        return DB::transaction(function () use ($user, $name, $descriptionId, $descriptionEn): Team {
            if ($user->team_id) {
                $previousTeam = Team::find($user->team_id);
                if ($previousTeam) {
                    $this->detach($user, $previousTeam);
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
                'leader_id' => $user->id,
                'total_points' => $user->total_points,
            ]);

            $user->update([
                'team_id' => $team->id,
                'role' => $user->isAdmin() ? 'admin' : 'team_leader',
            ]);

            ActivityLog::create([
                'actor_id' => $user->id,
                'action' => 'team.created',
                'subject_type' => Team::class,
                'subject_id' => $team->id,
                'meta_json' => [
                    'explorer' => $user->name,
                    'team' => $team->name,
                ],
            ]);

            return $team;
        });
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
