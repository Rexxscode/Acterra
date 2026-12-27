<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Mission;
use App\Models\Participation;
use App\Models\PassportStamp;
use App\Models\Submission;
use App\Models\Team;
use App\Models\User;
use App\Services\NotificationService;
use App\Support\RetriesOnUniqueViolation;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CompleteOrSubmitMissionAction
{
    use RetriesOnUniqueViolation;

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
        abort_if($user->isAdmin(), 403, 'Administrators cannot participate in missions.');

        $staleAttachmentPaths = [];

        $result = $this->retryOnUniqueViolation(function () use ($user, $mission, $reflectionText, $evidenceUrl, $attachment, &$staleAttachmentPaths): array {
            $staleAttachmentPaths = [];

            return DB::transaction(function () use ($user, $mission, $reflectionText, $evidenceUrl, $attachment, &$staleAttachmentPaths): array {
                $lockedUser = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();

                $participation = Participation::query()
                    ->where('user_id', $lockedUser->id)
                    ->where('mission_id', $mission->id)
                    ->lockForUpdate()
                    ->first();

                if (! $participation) {
                    $participation = Participation::create([
                        'user_id' => $lockedUser->id,
                        'mission_id' => $mission->id,
                        'completed_step_ids' => [],
                        'status' => 'in_progress',
                        'started_at' => now(),
                    ]);
                }

                $allStepIds = $mission->steps()->pluck('id')->map(fn ($id) => (int) $id)->all();

                $existingStamp = PassportStamp::where('user_id', $lockedUser->id)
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

                $previousSubmissions = $participation->submissions()
                    ->whereNotNull('attachment_path')
                    ->get(['id', 'attachment_path']);

                $attachmentPath = null;
                $attachmentMime = null;

                if ($attachment) {
                    $attachmentPath = $attachment->store('evidence', 'local');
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

                if ($previousSubmissions->isNotEmpty()) {
                    $staleAttachmentPaths = $previousSubmissions->pluck('attachment_path')->all();

                    Submission::whereIn('id', $previousSubmissions->pluck('id'))
                        ->update([
                            'attachment_path' => null,
                            'attachment_mime' => null,
                        ]);
                }

                if ($isInstant) {
                    $participation->update([
                        'completed_step_ids' => $allStepIds,
                        'status' => 'approved',
                        'completed_at' => now(),
                    ]);

                    $stamp = PassportStamp::firstOrCreate(
                        ['user_id' => $lockedUser->id, 'mission_id' => $mission->id],
                        [
                            'team_id' => $lockedUser->team_id,
                            'stamp_code' => $mission->stamp_code,
                            'verification_badge' => 'standard',
                            'points_awarded' => $mission->points,
                            'awarded_at' => now(),
                        ],
                    );

                    if ($stamp->wasRecentlyCreated) {
                        $lockedTeam = $lockedUser->team_id
                            ? Team::query()->whereKey($lockedUser->team_id)->lockForUpdate()->first()
                            : null;

                        $lockedUser->increment('total_points', $mission->points);
                        $lockedTeam?->increment('total_points', $mission->points);

                        ActivityLog::create([
                            'actor_id' => $lockedUser->id,
                            'action' => 'mission.completed_instant',
                            'subject_type' => Mission::class,
                            'subject_id' => $mission->id,
                            'meta_json' => [
                                'explorer' => $lockedUser->name,
                                'mission' => $mission->code,
                                'stamp' => $mission->stamp_code,
                                'points' => $mission->points,
                            ],
                        ]);

                        app(NotificationService::class)->notifyFriends($lockedUser, 'friend_stamp', [
                            'kind' => 'friend_stamp',
                            'actor_id' => $lockedUser->id,
                            'actor_name' => $lockedUser->name,
                            'mission_title_id' => $mission->title_id,
                            'mission_title_en' => $mission->title_en,
                            'mission_slug' => $mission->slug,
                            'stamp_code' => $mission->stamp_code,
                            'verification_badge' => 'standard',
                            'url' => "/p/{$lockedUser->explorer_code}",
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
                    'actor_id' => $lockedUser->id,
                    'action' => 'submission.submitted',
                    'subject_type' => Mission::class,
                    'subject_id' => $mission->id,
                    'meta_json' => [
                        'explorer' => $lockedUser->name,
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
        });

        foreach ($staleAttachmentPaths as $stalePath) {
            Storage::disk('local')->delete($stalePath);
        }

        return $result;
    }
}
