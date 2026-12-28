<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\PhraseCard;
use App\Models\Team;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $featuredMissions = Mission::query()
            ->where('status', 'published')
            ->where('is_featured', true)
            ->orderBy('id')
            ->take(3)
            ->get();

        $participationMap = $user
            ? $user->participations()->pluck('status', 'mission_id')->all()
            : [];

        $missionsPayload = $featuredMissions->map(fn (Mission $m) => [
            'id' => $m->id,
            'slug' => $m->slug,
            'code' => $m->code,
            'category' => $m->category,
            'difficulty' => $m->difficulty,
            'estimated_minutes' => $m->estimated_minutes,
            'points' => $m->points,
            'verification_mode' => $m->verification_mode,
            'stamp_code' => $m->stamp_code,
            'title_id' => $m->title_id,
            'title_en' => $m->title_en,
            'summary_id' => $m->summary_id,
            'summary_en' => $m->summary_en,
            'objective_id' => $m->objective_id,
            'objective_en' => $m->objective_en,
            'evidence_prompt_id' => $m->evidence_prompt_id,
            'evidence_prompt_en' => $m->evidence_prompt_en,
            'is_featured' => $m->is_featured,
            'status' => $m->status,
            'participation_status' => $participationMap[$m->id] ?? null,
        ]);

        $curatedCards = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->whereNull('hidden_at');
        $totalCards = (clone $curatedCards)->count();
        $dailyPhrase = $totalCards > 0
            ? $curatedCards->orderBy('id')->skip(now()->dayOfYear % $totalCards)->first()
            : null;

        $pillarCounts = Mission::query()
            ->where('status', 'published')
            ->selectRaw('category, COUNT(*) as aggregate')
            ->groupBy('category')
            ->pluck('aggregate', 'category')
            ->all();

        $heroMissions = collect(['technology', 'language', 'leadership'])
            ->map(function (string $category): ?Mission {
                $base = Mission::query()
                    ->where('status', 'published')
                    ->where('category', $category)
                    ->orderBy('id');

                $preferredMode = $category === 'leadership' ? 'admin_review' : 'instant';

                return (clone $base)->where('verification_mode', $preferredMode)->first()
                    ?? $base->first();
            })
            ->filter()
            ->map(fn (Mission $m) => [
                'slug' => $m->slug,
                'code' => $m->code,
                'category' => $m->category,
                'difficulty' => $m->difficulty,
                'verification_mode' => $m->verification_mode,
                'points' => $m->points,
                'stamp_code' => $m->stamp_code,
                'title_id' => $m->title_id,
                'title_en' => $m->title_en,
            ])
            ->values()
            ->all();

        return Inertia::render('Home', [
            'stats' => [
                'explorers' => User::where('role', '!=', 'admin')->count(),
                'stamps' => PassportStamp::count(),
                'teams' => Team::count(),
                'countries' => User::where('role', '!=', 'admin')->distinct('country_code')->count('country_code'),
            ],
            'pillarCounts' => [
                'technology' => (int) ($pillarCounts['technology'] ?? 0),
                'language' => (int) ($pillarCounts['language'] ?? 0),
                'leadership' => (int) ($pillarCounts['leadership'] ?? 0),
            ],
            'featuredMissions' => $missionsPayload,
            'heroMissions' => $heroMissions,
            'dailyPhrase' => $dailyPhrase,
        ]);
    }
}
