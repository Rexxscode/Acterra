<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Mission;
use App\Models\Participation;
use App\Models\PassportStamp;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class CompleteOrSubmitMissionAction
{
    /**
     * @return array{approved: bool, stamp: PassportStamp|null, submission: Submission|null, already_completed: bool, pending_review: bool, steps_incomplete: bool}
     */
    public function execute(
        User $user,
        Mission $mission,
        string $reflectionText,
        ?string $evidenceUrl = null,
        ?UploadedFile $attachment = null,
    ): array {
        return DB::transaction(function () use ($user, $mission, $reflectionText, $evidenceUrl, $attachment): array {
            $allStepIds = $mission->steps()->pluck('id')->map(fn ($id) => (int) $id)->all();

            $participation = Participation::firstOrCreate(
                ['user_id' => $user->id, 'mission_id' => $mission->id],
                [
                    'completed_step_ids' => [],
                    'status' => 'in_progress',
                    'started_at' => now(),
                ],
            );

            $existingStamp = PassportStamp::where('user_id', $user->id)
                ->where('mission_id', $mission->id)
                ->first();

            if ($existingStamp) {
                return [
                    'approved' => true,
                    'stamp' => $existingStamp,
                    'submission' => $participation->latestSubmission,
                    'already_completed' => true,
                    'pending_review' => false,
                    'steps_incomplete' => false,
                ];
            }

            if ($participation->status === 'approved') {
                return [
                    'approved' => true,
                    'stamp' => null,
                    'submission' => $participation->latestSubmission,
                    'already_completed' => true,
                    'pending_review' => false,
                    'steps_incomplete' => false,
                ];
            }

            if ($participation->status === 'under_review') {
                $pending = $participation->submissions()
                    ->where('status', 'submitted')
                    ->latest()
                    ->first();

                if ($pending) {
                    return [
                        'approved' => false,
                        'stamp' => null,
                        'submission' => $pending,
                        'already_completed' => false,
                        'pending_review' => true,
                        'steps_incomplete' => false,
                    ];
                }
            }

            $completedStepIds = collect($participation->completed_step_ids ?? [])
                ->map(fn ($id) => (int) $id)
                ->all();

            if (collect($allStepIds)->diff($completedStepIds)->isNotEmpty()) {
                return [
                    'approved' => false,
                    'stamp' => null,
                    'submission' => null,
                    'already_completed' => false,
                    'pending_review' => false,
                    'steps_incomplete' => true,
                ];
            }

            $attachmentPath = null;
            $attachmentMime = null;

            if ($attachment) {
                $attachmentPath = $attachment->store('evidence', 'public');
                $attachmentMime = $attachment->getMimeType();
            }

            $isInstant = $mission->verification_mode === 'instant';

            $submission = Submission::create([
                'participation_id' => $participation->id,
                'reflection_text' => $reflectionText,
                'evidence_url' => $evidenceUrl ?: null,
                'attachment_path' => $attachmentPath,
                'attachment_mime' => $attachmentMime,
                'status' => $isInstant ? 'approved' : 'submitted',
                'reviewed_at' => $isInstant ? now() : null,
            ]);

            if ($isInstant) {
                $participation->update([
                    'completed_step_ids' => $allStepIds,
                    'status' => 'approved',
                    'completed_at' => now(),
                ]);

                $stamp = PassportStamp::firstOrCreate(
                    ['user_id' => $user->id, 'mission_id' => $mission->id],
                    [
                        'stamp_code' => $mission->stamp_code,
                        'verification_badge' => 'standard',
                        'points_awarded' => $mission->points,
                        'awarded_at' => now(),
                    ],
                );

                if ($stamp->wasRecentlyCreated) {
                    $user->increment('total_points', $mission->points);

                    if ($user->team) {
                        $user->team->increment('total_points', $mission->points);
                    }

                    ActivityLog::create([
                        'actor_id' => $user->id,
                        'action' => 'mission.completed_instant',
                        'subject_type' => Mission::class,
                        'subject_id' => $mission->id,
                        'meta_json' => [
                            'explorer' => $user->name,
                            'mission' => $mission->code,
                            'stamp' => $mission->stamp_code,
                            'points' => $mission->points,
                        ],
                    ]);
                }

                return [
                    'approved' => true,
                    'stamp' => $stamp,
                    'submission' => $submission,
                    'already_completed' => false,
                    'pending_review' => false,
                    'steps_incomplete' => false,
                ];
            }

            $participation->update([
                'completed_step_ids' => $allStepIds,
                'status' => 'under_review',
            ]);

            ActivityLog::create([
                'actor_id' => $user->id,
                'action' => 'submission.submitted',
                'subject_type' => Mission::class,
                'subject_id' => $mission->id,
                'meta_json' => [
                    'explorer' => $user->name,
                    'mission' => $mission->code,
                ],
            ]);

            return [
                'approved' => false,
                'stamp' => null,
                'submission' => $submission,
                'already_completed' => false,
                'pending_review' => false,
                'steps_incomplete' => false,
            ];
        });
    }
}
