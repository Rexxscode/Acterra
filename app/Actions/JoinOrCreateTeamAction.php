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

            $user->update(['team_id' => $team->id]);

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
            $teamName = Team::whereKey($previousTeamId)->value('name');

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
                'points_last_7d' => $user->total_points,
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
}
