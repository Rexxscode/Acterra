<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Models\PassportStamp;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class PassportController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user()->load('team');

        $stamps = PassportStamp::query()
            ->where('user_id', $user->id)
            ->with('mission')
            ->latest('awarded_at')
            ->get()
            ->map(fn (PassportStamp $s) => [
                'id' => $s->id,
                'mission_id' => $s->mission_id,
                'mission_slug' => $s->mission->slug,
                'mission_title_id' => $s->mission->title_id,
                'mission_title_en' => $s->mission->title_en,
                'category' => $s->mission->category,
                'stamp_code' => $s->stamp_code,
                'verification_badge' => $s->verification_badge,
                'points_awarded' => $s->points_awarded,
                'awarded_at' => $s->awarded_at?->toIso8601String(),
            ]);

        $allMissions = Mission::query()
            ->where('status', 'published')
            ->orderBy('category')
            ->orderBy('id')
            ->get([
                'id',
                'slug',
                'code',
                'category',
                'difficulty',
                'estimated_minutes',
                'stamp_code',
                'title_id',
                'title_en',
                'summary_id',
                'summary_en',
                'points',
                'verification_mode',
            ]);

        $categoryTotals = [
            'technology' => ['earned' => 0, 'total' => 0],
            'language' => ['earned' => 0, 'total' => 0],
            'leadership' => ['earned' => 0, 'total' => 0],
        ];

        $earnedMissionIds = $stamps->pluck('mission_id')->all();

        foreach ($allMissions as $mission) {
            if (isset($categoryTotals[$mission->category])) {
                $categoryTotals[$mission->category]['total']++;
                if (in_array($mission->id, $earnedMissionIds, true)) {
                    $categoryTotals[$mission->category]['earned']++;
                }
            }
        }

        $timeline = $user->participations()
            ->with(['mission:id,slug,code,category,title_id,title_en,points', 'latestSubmission:id,participation_id,reviewer_feedback,status'])
            ->latest('updated_at')
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'status' => $p->status,
                'mission_slug' => $p->mission->slug,
                'mission_code' => $p->mission->code,
                'mission_category' => $p->mission->category,
                'mission_title_id' => $p->mission->title_id,
                'mission_title_en' => $p->mission->title_en,
                'points' => $p->mission->points,
                'feedback' => $p->latestSubmission?->reviewer_feedback,
                'updated_at' => $p->updated_at?->toIso8601String(),
            ]);

        $nextMission = $this->pickNextMission($allMissions, $categoryTotals, $earnedMissionIds);

        return Inertia::render('Passport/Show', [
            'stamps' => $stamps,
            'allSlots' => $allMissions,
            'categoryProgress' => $categoryTotals,
            'nextMission' => $nextMission ? [
                'id' => $nextMission->id,
                'slug' => $nextMission->slug,
                'code' => $nextMission->code,
                'category' => $nextMission->category,
                'difficulty' => $nextMission->difficulty,
                'estimated_minutes' => $nextMission->estimated_minutes,
                'points' => $nextMission->points,
                'verification_mode' => $nextMission->verification_mode,
                'stamp_code' => $nextMission->stamp_code,
                'title_id' => $nextMission->title_id,
                'title_en' => $nextMission->title_en,
                'summary_id' => $nextMission->summary_id,
                'summary_en' => $nextMission->summary_en,
            ] : null,
            'timeline' => $timeline,
            'team' => $user->team ? [
                'name' => $user->team->name,
                'slug' => $user->team->slug,
                'total_points' => $user->team->total_points,
            ] : null,
        ]);
    }

    /**
     * Recommend the lowest-difficulty unearned mission from the least-balanced pillar.
     *
     * @param  Collection<int, Mission>  $allMissions
     * @param  array<string, array{earned: int, total: int}>  $categoryTotals
     * @param  array<int, int>  $earnedMissionIds
     */
    private function pickNextMission($allMissions, array $categoryTotals, array $earnedMissionIds): ?Mission
    {
        $pillarOrder = ['technology', 'language', 'leadership'];
        $difficultyRank = ['beginner' => 0, 'intermediate' => 1, 'advanced' => 2];

        usort($pillarOrder, function (string $a, string $b) use ($categoryTotals): int {
            $ratioA = $categoryTotals[$a]['total'] > 0 ? $categoryTotals[$a]['earned'] / $categoryTotals[$a]['total'] : 1;
            $ratioB = $categoryTotals[$b]['total'] > 0 ? $categoryTotals[$b]['earned'] / $categoryTotals[$b]['total'] : 1;

            return $ratioA <=> $ratioB
                ?: $categoryTotals[$a]['earned'] <=> $categoryTotals[$b]['earned']
                ?: array_search($a, ['technology', 'language', 'leadership'], true) <=> array_search($b, ['technology', 'language', 'leadership'], true);
        });

        foreach ($pillarOrder as $pillar) {
            $candidates = $allMissions
                ->where('category', $pillar)
                ->reject(fn (Mission $mission) => in_array($mission->id, $earnedMissionIds, true))
                ->sortBy(fn (Mission $mission) => (($difficultyRank[$mission->difficulty] ?? 9) * 100000) + $mission->id)
                ->values();

            if ($candidates->isNotEmpty()) {
                return $candidates->first();
            }
        }

        return null;
    }
}
