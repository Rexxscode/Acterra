<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\Submission;
use App\Models\Team;
use App\Models\User;
use App\Services\NotificationService;
use App\Support\RetriesOnUniqueViolation;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReviewSubmissionAction
{
    use RetriesOnUniqueViolation;

    public function execute(
        User $reviewer,
        Submission $submission,
        string $decision,
        ?string $feedback = null,
    ): Submission {
        return $this->retryOnUniqueViolation(
            fn (): Submission => DB::transaction(function () use ($reviewer, $submission, $decision, $feedback): Submission {
                $locked = Submission::query()->whereKey($submission->getKey())->lockForUpdate()->firstOrFail();

                if ($locked->status !== 'submitted') {
                    throw ValidationException::withMessages([
                        'decision' => app()->getLocale() === 'en'
                            ? 'This submission has already been finalized and cannot be reviewed again.'
                            : 'Pengajuan ini sudah final dan tidak dapat ditinjau ulang.',
                    ]);
                }

                $participation = $locked->participation()->with(['user', 'mission'])->firstOrFail();
                $explorer = $participation->user;
                $mission = $participation->mission;

                if ($reviewer->id === $explorer->id) {
                    throw ValidationException::withMessages([
                        'decision' => app()->getLocale() === 'en'
                            ? 'You cannot review your own submission.'
                            : 'Kamu tidak dapat meninjau pengajuanmu sendiri.',
                    ]);
                }

                if ($decision === 'approve') {
                    $lockedExplorer = User::query()->whereKey($explorer->id)->lockForUpdate()->firstOrFail();
                    $lockedTeam = $lockedExplorer->team_id
                        ? Team::query()->whereKey($lockedExplorer->team_id)->lockForUpdate()->first()
                        : null;

                    $locked->update([
                        'status' => 'approved',
                        'reviewer_id' => $reviewer->id,
                        'reviewer_feedback' => $feedback ?: 'Verified! Great real-world contribution.',
                        'reviewed_at' => now(),
                    ]);

                    $participation->update([
                        'status' => 'approved',
                        'completed_at' => now(),
                    ]);

                    $stamp = PassportStamp::firstOrCreate(
                        ['user_id' => $lockedExplorer->id, 'mission_id' => $mission->id],
                        [
                            'team_id' => $lockedExplorer->team_id,
                            'stamp_code' => $mission->stamp_code,
                            'verification_badge' => 'verified_gold',
                            'points_awarded' => $mission->points,
                            'awarded_at' => now(),
                        ],
                    );

                    if ($stamp->wasRecentlyCreated) {
                        $lockedExplorer->increment('total_points', $mission->points);
                        $lockedTeam?->increment('total_points', $mission->points);

                        app(NotificationService::class)->notifyFriends($lockedExplorer, 'friend_stamp', [
                            'kind' => 'friend_stamp',
                            'actor_id' => $lockedExplorer->id,
                            'actor_name' => $lockedExplorer->name,
                            'mission_title_id' => $mission->title_id,
                            'mission_title_en' => $mission->title_en,
                            'mission_slug' => $mission->slug,
                            'stamp_code' => $mission->stamp_code,
                            'verification_badge' => 'verified_gold',
                            'url' => "/p/{$lockedExplorer->explorer_code}",
                        ]);
                    }

                    ActivityLog::create([
                        'actor_id' => $reviewer->id,
                        'action' => 'submission.approved',
                        'subject_type' => Mission::class,
                        'subject_id' => $mission->id,
                        'meta_json' => [
                            'explorer' => $lockedExplorer->name,
                            'mission' => $mission->code,
                            'stamp' => $mission->stamp_code,
                            'points' => $mission->points,
                        ],
                    ]);
                } else {
                    $locked->update([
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

                return $locked->fresh();
            }),
        );
    }
}
