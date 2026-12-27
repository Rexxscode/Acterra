<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class PublicPassportController extends Controller
{
    public function show(string $explorerCode): Response
    {
        $user = User::query()
            ->where('explorer_code', $explorerCode)
            ->where('passport_is_public', true)
            ->with('team')
            ->firstOrFail();

        $stamps = PassportStamp::query()
            ->where('user_id', $user->id)
            ->with('mission:id,slug,code,category,title_id,title_en,stamp_code')
            ->latest('awarded_at')
            ->get()
            ->map(fn (PassportStamp $stamp) => [
                'id' => $stamp->id,
                'mission_id' => $stamp->mission_id,
                'mission_slug' => $stamp->mission->slug,
                'mission_title_id' => $stamp->mission->title_id,
                'mission_title_en' => $stamp->mission->title_en,
                'category' => $stamp->mission->category,
                'stamp_code' => $stamp->stamp_code,
                'verification_badge' => $stamp->verification_badge,
                'points_awarded' => $stamp->points_awarded,
                'awarded_at' => $stamp->awarded_at?->toIso8601String(),
            ]);

        $missionTotals = Mission::query()
            ->where('status', 'published')
            ->selectRaw('category, COUNT(*) as aggregate')
            ->groupBy('category')
            ->pluck('aggregate', 'category')
            ->all();

        $earnedByCategory = $stamps->countBy('category')->all();

        $categoryProgress = [];
        foreach (['technology', 'language', 'leadership'] as $category) {
            $categoryProgress[$category] = [
                'earned' => (int) ($earnedByCategory[$category] ?? 0),
                'total' => (int) ($missionTotals[$category] ?? 0),
            ];
        }

        return Inertia::render('Passport/Public', [
            'explorer' => [
                'id' => $user->id,
                'name' => $user->name,
                'school_name' => $user->school_name ?? '',
                'city' => $user->city ?? '',
                'country_code' => $user->country_code ?? 'ID',
                'explorer_code' => $user->explorer_code,
                'avatar_url' => $user->avatar_path ? '/storage/'.ltrim($user->avatar_path, '/') : null,
                'total_points' => (int) $user->total_points,
                'stamps_count' => $stamps->count(),
                'gold_count' => $stamps->where('verification_badge', 'verified_gold')->count(),
            ],
            'stamps' => $stamps->values(),
            'categoryProgress' => $categoryProgress,
            'team' => $user->team ? [
                'name' => $user->team->name,
                'slug' => $user->team->slug,
                'total_points' => $user->team->total_points,
            ] : null,
        ]);
    }
}
