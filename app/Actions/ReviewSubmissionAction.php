<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReviewSubmissionAction
{
    public function execute(
        User $reviewer,
        Submission $submission,
        string $decision,
        ?string $feedback = null,
    ): Submission {
        if ($submission->status !== 'submitted') {
            throw ValidationException::withMessages([
                'decision' => app()->getLocale() === 'en'
                    ? 'This submission has already been finalized and cannot be reviewed again.'
                    : 'Pengajuan ini sudah final dan tidak dapat ditinjau ulang.',
            ]);
        }

        return DB::transaction(function () use ($reviewer, $submission, $decision, $feedback): Submission {
            $participation = $submission->participation()->with(['user.team', 'mission'])->firstOrFail();
            $explorer = $participation->user;
            $mission = $participation->mission;

            if ($decision === 'approve') {
                $alreadyStamped = PassportStamp::where('user_id', $explorer->id)
                    ->where('mission_id', $mission->id)
                    ->exists();

                $submission->update([
                    'status' => 'approved',
                    'reviewer_id' => $reviewer->id,
                    'reviewer_feedback' => $feedback ?: 'Verified! Great real-world contribution.',
                    'reviewed_at' => now(),
                ]);

                $participation->update([
                    'status' => 'approved',
                    'completed_at' => now(),
                ]);

                PassportStamp::firstOrCreate(
                    ['user_id' => $explorer->id, 'mission_id' => $mission->id],
                    [
                        'stamp_code' => $mission->stamp_code,
                        'verification_badge' => 'verified_gold',
                        'points_awarded' => $mission->points,
                        'awarded_at' => now(),
                    ],
                );

                if (! $alreadyStamped) {
                    $explorer->increment('total_points', $mission->points);

                    if ($explorer->team) {
                        $explorer->team->increment('total_points', $mission->points);
                    }
                }

                ActivityLog::create([
                    'actor_id' => $reviewer->id,
                    'action' => 'submission.approved',
                    'subject_type' => Mission::class,
                    'subject_id' => $mission->id,
                    'meta_json' => [
                        'explorer' => $explorer->name,
                        'mission' => $mission->code,
                        'stamp' => $mission->stamp_code,
                        'points' => $mission->points,
                    ],
                ]);
            } else {
                $submission->update([
                    'status' => 'revision_requested',
                    'reviewer_id' => $reviewer->id,
                    'reviewer_feedback' => $feedback ?: 'Please expand your evidence and resubmit.',
                    'reviewed_at' => now(),
                ]);

                $participation->update([
                    'status' => 'revision_requested',
                ]);

                ActivityLog::create([
                    'actor_id' => $reviewer->id,
                    'action' => 'submission.revision_requested',
                    'subject_type' => Mission::class,
                    'subject_id' => $mission->id,
                    'meta_json' => [
                        'explorer' => $explorer->name,
                        'mission' => $mission->code,
                    ],
                ]);
            }

            return $submission->fresh();
        });
    }
}
