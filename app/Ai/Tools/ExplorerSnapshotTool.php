<?php

namespace App\Ai\Tools;

use App\Models\PassportStamp;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;
use Stringable;

/**
 * Read-only snapshot of the signed-in explorer's own progress.
 *
 * Deliberately excludes email, password, explorer code, invite codes, role,
 * and every other user's data.
 */
class ExplorerSnapshotTool implements Tool
{
    public function __construct(private User $user, private string $locale = 'id') {}

    public function name(): string
    {
        return 'explorer_snapshot';
    }

    public function description(): Stringable|string
    {
        return 'Read the signed-in user’s own Acterra snapshot: display name, school, country, tier, total points, stamp counts per pillar, and current team name. Contains no private identifiers or other users’ data.';
    }

    public function handle(Request $request): Stringable|string
    {
        $user = $this->user;
        $team = $user->team;

        $stamps = PassportStamp::query()
            ->where('user_id', $user->id)
            ->with('mission:id,category')
            ->get();

        $byCategory = [
            'technology' => 0,
            'language' => 0,
            'leadership' => 0,
        ];

        foreach ($stamps as $stamp) {
            $category = $stamp->mission?->category;
            if (is_string($category) && isset($byCategory[$category])) {
                $byCategory[$category]++;
            }
        }

        $points = (int) $user->total_points;
        $tier = match (true) {
            $points >= 800 => 'Captain',
            $points >= 350 => 'Navigator',
            default => 'Explorer',
        };

        $teamName = $team && ! $team->isDisbanded() ? $team->name : null;

        if ($this->locale === 'en') {
            return sprintf(
                'Name: %s; School: %s; Country: %s; Tier: %s; Total points: %d; Total stamps: %d; Stamps by pillar: technology=%d, language=%d, leadership=%d; Team: %s.',
                $user->name,
                $user->school_name ?: '-',
                $user->country_code ?: '-',
                $tier,
                $points,
                $stamps->count(),
                $byCategory['technology'],
                $byCategory['language'],
                $byCategory['leadership'],
                $teamName ?: 'none',
            );
        }

        return sprintf(
            'Nama: %s; Sekolah: %s; Negara: %s; Tier: %s; Total poin: %d; Total stempel: %d; Stempel per pilar: technology=%d, language=%d, leadership=%d; Tim: %s.',
            $user->name,
            $user->school_name ?: '-',
            $user->country_code ?: '-',
            $tier,
            $points,
            $stamps->count(),
            $byCategory['technology'],
            $byCategory['language'],
            $byCategory['leadership'],
            $teamName ?: 'belum ada',
        );
    }

    public function schema(JsonSchema $schema): array
    {
        return [];
    }
}
