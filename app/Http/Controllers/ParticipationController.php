<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Models\Participation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ParticipationController extends Controller
{
    public function start(Request $request, Mission $mission): RedirectResponse
    {
        abort_if($mission->status !== 'published', 404);

        Participation::firstOrCreate(
            [
                'user_id' => $request->user()->id,
                'mission_id' => $mission->id,
            ],
            [
                'completed_step_ids' => [],
                'status' => 'in_progress',
                'started_at' => now(),
            ],
        );

        return back();
    }

    public function toggleStep(Request $request, Mission $mission): RedirectResponse
    {
        abort_if($mission->status !== 'published', 404);

        $validated = $request->validate([
            'step_id' => ['required', 'integer'],
        ]);

        $validStepIds = $mission->steps()->pluck('id')->all();
        abort_unless(in_array((int) $validated['step_id'], $validStepIds, true), 422);

        $participation = Participation::firstOrCreate(
            [
                'user_id' => $request->user()->id,
                'mission_id' => $mission->id,
            ],
            [
                'completed_step_ids' => [],
                'status' => 'in_progress',
                'started_at' => now(),
            ],
        );

        if (in_array($participation->status, ['approved', 'under_review'], true)) {
            return back();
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

        return back();
    }
}
