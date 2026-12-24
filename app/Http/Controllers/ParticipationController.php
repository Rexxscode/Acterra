<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Models\Participation;
use App\Support\RetriesOnUniqueViolation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ParticipationController extends Controller
{
    use RetriesOnUniqueViolation;

    public function start(Request $request, Mission $mission): RedirectResponse
    {
        abort_if($request->user()->isAdmin(), 403);
        abort_if($mission->status !== 'published', 404);

        $this->retryOnUniqueViolation(fn () => Participation::firstOrCreate(
            [
                'user_id' => $request->user()->id,
                'mission_id' => $mission->id,
            ],
            [
                'completed_step_ids' => [],
                'status' => 'in_progress',
                'started_at' => now(),
            ],
        ));

        return back();
    }

    public function toggleStep(Request $request, Mission $mission): RedirectResponse
    {
        abort_if($request->user()->isAdmin(), 403);
        abort_if($mission->status !== 'published', 404);

        $validated = $request->validate([
            'step_id' => ['required', 'integer'],
        ]);

        $validStepIds = $mission->steps()->pluck('id')->all();
        abort_unless(in_array((int) $validated['step_id'], $validStepIds, true), 422);

        $this->retryOnUniqueViolation(fn () => DB::transaction(function () use ($request, $mission, $validated): void {
            $participation = Participation::query()
                ->where('user_id', $request->user()->id)
                ->where('mission_id', $mission->id)
                ->lockForUpdate()
                ->first();

            if (! $participation) {
                $participation = Participation::create([
                    'user_id' => $request->user()->id,
                    'mission_id' => $mission->id,
                    'completed_step_ids' => [],
                    'status' => 'in_progress',
                    'started_at' => now(),
                ]);
            }

            if (in_array($participation->status, ['approved', 'under_review'], true)) {
                return;
            }

            $completed = collect($participation->completed_step_ids ?? [])
                ->map(fn ($id) => (int) $id)
                ->values();

            $stepId = (int) $validated['step_id'];
            if ($completed->contains($stepId)) {
                $completed = $completed->reject(fn ($id) => $id === $stepId)->values();
            } else {
                $completed->push($stepId);
            }

            $participation->update([
                'completed_step_ids' => $completed->unique()->values()->all(),
            ]);
        }));

        return back();
    }
}
