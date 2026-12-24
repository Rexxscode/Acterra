<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Models\Submission;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MissionController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $search = trim((string) $request->query('q', ''));
        $category = (string) $request->query('category', '');
        $difficulty = (string) $request->query('difficulty', '');
        $mode = (string) $request->query('mode', '');
        $maxTime = (int) $request->query('max_time', 0);
        if (! in_array($maxTime, [20, 45, 60], true)) {
            $maxTime = 0;
        }

        $query = Mission::query()
            ->where('status', 'published')
            ->orderBy('category')
            ->orderBy('estimated_minutes');

        if ($search !== '') {
            $like = '%'.strtolower($search).'%';
            $query->where(function ($sub) use ($like): void {
                $sub->whereRaw('LOWER(title_id) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(title_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(code) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(summary_id) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(summary_en) LIKE ?', [$like]);
            });
        }

        if (in_array($category, ['technology', 'language', 'leadership'], true)) {
            $query->where('category', $category);
        }

        if (in_array($difficulty, ['beginner', 'intermediate', 'advanced'], true)) {
            $query->where('difficulty', $difficulty);
        }

        if (in_array($mode, ['instant', 'admin_review'], true)) {
            $query->where('verification_mode', $mode);
        }

        if ($maxTime > 0) {
            $query->where('estimated_minutes', '<=', $maxTime);
        }

        $participationMap = $user
            ? $user->participations()->pluck('status', 'mission_id')->all()
            : [];

        $missions = $query->get()->map(fn (Mission $m) => $this->serializeMission($m, $participationMap[$m->id] ?? null));

        // Compass picks: up to 3 uncompleted missions matching user interests
        $compassMissions = [];
        if ($user && ! empty($user->interests_json)) {
            $completedIds = $user->stamps()->pluck('mission_id')->all();
            $compassMissions = Mission::query()
                ->where('status', 'published')
                ->whereIn('category', $user->interests_json)
                ->whereNotIn('id', $completedIds)
                ->orderBy('estimated_minutes')
                ->take(3)
                ->get()
                ->map(fn (Mission $m) => $this->serializeMission($m, $participationMap[$m->id] ?? null))
                ->all();
        }

        return Inertia::render('Missions/Index', [
            'missions' => $missions,
            'compassMissions' => $compassMissions,
            'filters' => [
                'q' => $search,
                'category' => $category,
                'difficulty' => $difficulty,
                'mode' => $mode,
                'max_time' => $maxTime > 0 ? (string) $maxTime : '',
            ],
        ]);
    }

    public function show(Request $request, Mission $mission): Response
    {
        abort_if($mission->status !== 'published' && ! $request->user()?->isAdmin(), 404);

        $mission->load('steps');
        $user = $request->user();

        $participation = $user
            ? $user->participations()
                ->where('mission_id', $mission->id)
                ->with(['latestSubmission', 'submissions'])
                ->first()
            : null;

        return Inertia::render('Missions/Show', [
            'mission' => [
                ...$this->serializeMission($mission, $participation?->status),
                'steps' => $mission->steps->map(fn ($s) => [
                    'id' => $s->id,
                    'step_order' => $s->step_order,
                    'text_id' => $s->text_id,
                    'text_en' => $s->text_en,
                ]),
            ],
            'participation' => $participation ? [
                'id' => $participation->id,
                'mission_id' => $participation->mission_id,
                'completed_step_ids' => $participation->completed_step_ids ?? [],
                'status' => $participation->status,
                'started_at' => $participation->started_at?->toIso8601String(),
                'completed_at' => $participation->completed_at?->toIso8601String(),
                'latest_submission' => $participation->latestSubmission
                    ? $this->serializeSubmission($participation->latestSubmission)
                    : null,
                'submissions' => $participation->submissions
                    ->map(fn (Submission $submission) => $this->serializeSubmission($submission))
                    ->values()
                    ->all(),
            ] : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeSubmission(Submission $submission): array
    {
        return [
            'id' => $submission->id,
            'reflection_text' => $submission->reflection_text,
            'evidence_url' => $submission->evidence_url,
            'attachment_path' => $submission->attachment_path
                ? route('submissions.attachment', $submission, false)
                : null,
            'attachment_mime' => $submission->attachment_mime,
            'status' => $submission->status,
            'reviewer_feedback' => $submission->reviewer_feedback,
            'reviewed_at' => $submission->reviewed_at?->toIso8601String(),
            'created_at' => $submission->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeMission(Mission $m, ?string $status): array
    {
        return [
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
            'participation_status' => $status,
        ];
    }
}
