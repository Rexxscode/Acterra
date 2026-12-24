<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Mission;
use App\Models\Submission;
use App\Models\Team;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $fastestTeam = Team::withGrowth()->orderByDesc('points_last_7d')->first();

        $pendingSubmissions = Submission::query()
            ->where('status', 'submitted')
            ->whereHas('participation', fn ($q) => $q->where('user_id', '!=', auth()->id()))
            ->with(['participation.user:id,name,school_name,country_code,explorer_code', 'participation.mission:id,slug,code,category,title_id,title_en,points,stamp_code'])
            ->latest()
            ->get()
            ->map(fn (Submission $s) => [
                'id' => $s->id,
                'reflection_text' => $s->reflection_text,
                'evidence_url' => $s->evidence_url,
                'attachment_path' => $s->attachment_path ? route('submissions.attachment', $s, false) : null,
                'created_at' => $s->created_at?->toIso8601String(),
                'explorer' => [
                    'name' => $s->participation->user->name,
                    'school_name' => $s->participation->user->school_name,
                    'country_code' => $s->participation->user->country_code,
                    'explorer_code' => $s->participation->user->explorer_code,
                ],
                'mission' => [
                    'code' => $s->participation->mission->code,
                    'slug' => $s->participation->mission->slug,
                    'category' => $s->participation->mission->category,
                    'title_id' => $s->participation->mission->title_id,
                    'title_en' => $s->participation->mission->title_en,
                    'points' => $s->participation->mission->points,
                    'stamp_code' => $s->participation->mission->stamp_code,
                ],
            ]);

        $popularMissions = Mission::query()
            ->withCount(['participations', 'stamps'])
            ->orderByDesc('participations_count')
            ->orderBy('id')
            ->take(6)
            ->get()
            ->map(fn (Mission $m) => [
                'id' => $m->id,
                'code' => $m->code,
                'slug' => $m->slug,
                'category' => $m->category,
                'title_id' => $m->title_id,
                'title_en' => $m->title_en,
                'participations_count' => $m->participations_count,
                'stamps_count' => $m->stamps_count,
            ]);

        $topMission = $popularMissions->first();

        $allMissions = Mission::query()
            ->withCount('participations')
            ->with(['steps' => fn ($q) => $q->orderBy('step_order')])
            ->orderByDesc('id')
            ->get()
            ->map(fn (Mission $m) => [
                'id' => $m->id,
                'code' => $m->code,
                'slug' => $m->slug,
                'category' => $m->category,
                'difficulty' => $m->difficulty,
                'estimated_minutes' => $m->estimated_minutes,
                'points' => $m->points,
                'verification_mode' => $m->verification_mode,
                'stamp_code' => $m->stamp_code,
                'is_featured' => $m->is_featured,
                'title_id' => $m->title_id,
                'title_en' => $m->title_en,
                'summary_id' => $m->summary_id,
                'summary_en' => $m->summary_en,
                'objective_id' => $m->objective_id,
                'objective_en' => $m->objective_en,
                'evidence_prompt_id' => $m->evidence_prompt_id,
                'evidence_prompt_en' => $m->evidence_prompt_en,
                'steps' => $m->steps->map(fn ($step) => [
                    'id' => $step->id,
                    'step_order' => $step->step_order,
                    'text_id' => $step->text_id,
                    'text_en' => $step->text_en,
                ])->values(),
                'status' => $m->status,
                'participations_count' => $m->participations_count,
            ]);

        $logs = ActivityLog::query()
            ->with('actor:id,name,role')
            ->latest()
            ->take(10)
            ->get()
            ->map(fn (ActivityLog $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'actor_name' => $log->actor?->name ?? 'System',
                'meta' => $log->meta_json ?? [],
                'created_at' => $log->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Dashboard', [
            'kpis' => [
                'activeExplorers' => User::where('role', '!=', 'admin')->count(),
                'pendingReviews' => $pendingSubmissions->count(),
                'topMissionTitleId' => $topMission['title_id'] ?? null,
                'topMissionTitleEn' => $topMission['title_en'] ?? null,
                'topMissionParticipations' => $topMission['participations_count'] ?? 0,
                'fastestTeamName' => $fastestTeam?->name ?? '-',
                'fastestTeamGrowth' => $fastestTeam?->pointsLast7Days() ?? 0,
            ],
            'pendingSubmissions' => $pendingSubmissions,
            'popularMissions' => $popularMissions,
            'allMissions' => $allMissions,
            'logs' => $logs,
        ]);
    }
}
