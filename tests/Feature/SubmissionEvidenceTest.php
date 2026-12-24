<?php

namespace Tests\Feature;

use App\Actions\ReviewSubmissionAction;
use App\Models\Mission;
use App\Models\Participation;
use App\Models\PassportStamp;
use App\Models\Submission;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SubmissionEvidenceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);
    }

    private function submitPayload(array $overrides = []): array
    {
        return array_merge([
            'reflection_text' => 'Saya menyusun panduan keamanan digital untuk teman sekelas dan membagikannya.',
        ], $overrides);
    }

    public function test_submission_rejects_disallowed_attachment_mime_type(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload([
                'attachment' => UploadedFile::fake()->create('catatan.txt', 10, 'text/plain'),
            ]))
            ->assertSessionHasErrors('attachment');

        $this->assertFalse(
            PassportStamp::where('user_id', $aiko->id)->where('mission_id', $mission->id)->exists(),
        );
    }

    public function test_submission_rejects_attachment_larger_than_five_megabytes(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload([
                'attachment' => UploadedFile::fake()->create('bukti.pdf', 6000, 'application/pdf'),
            ]))
            ->assertSessionHasErrors('attachment');
    }

    private function completeAllSteps(User $user, Mission $mission): void
    {
        $this->actingAs($user)->post("/missions/{$mission->slug}/start")->assertRedirect();

        foreach ($mission->steps()->get() as $step) {
            $this->actingAs($user)
                ->patch("/missions/{$mission->slug}/steps", ['step_id' => $step->id])
                ->assertRedirect();
        }
    }

    public function test_submission_accepts_valid_pdf_attachment_and_stores_it(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();
        $this->completeAllSteps($aiko, $mission);

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload([
                'attachment' => UploadedFile::fake()->create('bukti.pdf', 200, 'application/pdf'),
            ]))
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $submission = Submission::whereHas('participation', fn ($q) => $q
            ->where('user_id', $aiko->id)
            ->where('mission_id', $mission->id))
            ->latest('id')
            ->firstOrFail();

        $this->assertSame('application/pdf', $submission->attachment_mime);
        $this->assertNotNull($submission->attachment_path);
        Storage::disk('public')->assertExists($submission->attachment_path);
        $this->assertTrue(
            PassportStamp::where('user_id', $aiko->id)->where('mission_id', $mission->id)->exists(),
        );

        $this->actingAs($aiko)
            ->get("/missions/{$mission->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Missions/Show')
                ->where('participation.latest_submission.attachment_path', '/storage/'.$submission->attachment_path));
    }

    public function test_instant_mission_double_submit_is_idempotent(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();
        $initialPoints = $aiko->total_points;
        $this->completeAllSteps($aiko, $mission);

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload())
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload())
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertSame($initialPoints + $mission->points, $aiko->fresh()->total_points);
        $this->assertSame(
            1,
            PassportStamp::where('user_id', $aiko->id)->where('mission_id', $mission->id)->count(),
        );
        $this->assertSame(
            1,
            Submission::whereHas('participation', fn ($q) => $q
                ->where('user_id', $aiko->id)
                ->where('mission_id', $mission->id))
                ->count(),
        );
    }

    public function test_approved_admin_review_mission_cannot_be_resubmitted_or_downgraded(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'neighborhood-issue-micro-map')->firstOrFail();
        $initialPoints = $raka->total_points;
        $initialSubmissions = Submission::whereHas('participation', fn ($q) => $q
            ->where('user_id', $raka->id)
            ->where('mission_id', $mission->id))
            ->count();

        $this->actingAs($raka)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload())
            ->assertRedirect();

        $this->assertSame($initialPoints, $raka->fresh()->total_points);
        $this->assertSame(
            $initialSubmissions,
            Submission::whereHas('participation', fn ($q) => $q
                ->where('user_id', $raka->id)
                ->where('mission_id', $mission->id))
                ->count(),
        );
        $this->assertSame(
            'approved',
            Participation::where('user_id', $raka->id)->where('mission_id', $mission->id)->value('status'),
        );
        $this->assertSame(
            'verified_gold',
            PassportStamp::where('user_id', $raka->id)->where('mission_id', $mission->id)->value('verification_badge'),
        );
    }

    public function test_duplicate_submit_while_under_review_reuses_pending_submission(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'lead-cross-class-mini-social-action')->firstOrFail();
        $pending = Submission::whereHas('participation', fn ($q) => $q
            ->where('user_id', $raka->id)
            ->where('mission_id', $mission->id))
            ->firstOrFail();

        $this->actingAs($raka)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload())
            ->assertRedirect()
            ->assertSessionHas(
                'success',
                'Bukti sebelumnya masih menunggu ulasan mentor. Tidak ada pengajuan baru yang dibuat.',
            );

        $this->assertSame(
            1,
            Submission::whereHas('participation', fn ($q) => $q
                ->where('user_id', $raka->id)
                ->where('mission_id', $mission->id))
                ->count(),
        );
        $this->assertSame('submitted', $pending->fresh()->status);
        $this->assertSame(
            'under_review',
            Participation::where('user_id', $raka->id)->where('mission_id', $mission->id)->value('status'),
        );
        $this->assertFalse(
            PassportStamp::where('user_id', $raka->id)->where('mission_id', $mission->id)->exists(),
        );
    }

    public function test_submission_is_rejected_until_all_steps_are_completed(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->with('steps')->firstOrFail();

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload())
            ->assertRedirect()
            ->assertSessionHasErrors('step_id');

        $this->actingAs($aiko)->post("/missions/{$mission->slug}/start")->assertRedirect();
        $firstStep = $mission->steps->firstOrFail();
        $this->actingAs($aiko)
            ->patch("/missions/{$mission->slug}/steps", ['step_id' => $firstStep->id])
            ->assertRedirect();

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload())
            ->assertRedirect()
            ->assertSessionHasErrors('step_id');

        $this->assertFalse(
            Submission::whereHas('participation', fn ($q) => $q
                ->where('user_id', $aiko->id)
                ->where('mission_id', $mission->id))
                ->exists(),
        );
        $this->assertFalse(
            PassportStamp::where('user_id', $aiko->id)->where('mission_id', $mission->id)->exists(),
        );

        foreach ($mission->steps->skip(1) as $step) {
            $this->actingAs($aiko)
                ->patch("/missions/{$mission->slug}/steps", ['step_id' => $step->id])
                ->assertRedirect();
        }

        $this->actingAs($aiko)
            ->post("/missions/{$mission->slug}/submit", $this->submitPayload())
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertTrue(
            PassportStamp::where('user_id', $aiko->id)->where('mission_id', $mission->id)->exists(),
        );
    }

    public function test_reviewing_an_already_approved_submission_is_rejected(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'neighborhood-issue-micro-map')->firstOrFail();
        $approved = Submission::where('status', 'approved')
            ->whereHas('participation', fn ($q) => $q
                ->where('user_id', $raka->id)
                ->where('mission_id', $mission->id))
            ->firstOrFail();

        $this->actingAs($admin)
            ->post("/admin/reviews/{$approved->id}", [
                'decision' => 'request_revision',
                'reviewer_feedback' => 'Mencoba menurunkan status pengajuan yang sudah final.',
            ])
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertSame('approved', $approved->fresh()->status);
        $this->assertSame(
            'approved',
            Participation::where('user_id', $raka->id)->where('mission_id', $mission->id)->value('status'),
        );
        $this->assertSame(
            'verified_gold',
            PassportStamp::where('user_id', $raka->id)->where('mission_id', $mission->id)->value('verification_badge'),
        );
    }

    public function test_step_toggle_is_ignored_while_submission_is_under_review(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'lead-cross-class-mini-social-action')->with('steps')->firstOrFail();
        $participation = Participation::where('user_id', $raka->id)->where('mission_id', $mission->id)->firstOrFail();
        $this->assertSame('under_review', $participation->status);
        $before = $participation->completed_step_ids;
        $step = $mission->steps->firstOrFail();

        $this->actingAs($raka)
            ->patch("/missions/{$mission->slug}/steps", ['step_id' => $step->id])
            ->assertRedirect();

        $this->assertSame($before, $participation->fresh()->completed_step_ids);
    }

    public function test_review_action_rejects_a_finalized_submission_without_double_points(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'neighborhood-issue-micro-map')->firstOrFail();
        $approved = Submission::where('status', 'approved')
            ->whereHas('participation', fn ($q) => $q
                ->where('user_id', $raka->id)
                ->where('mission_id', $mission->id))
            ->firstOrFail();
        $pointsBefore = $raka->total_points;
        $teamPointsBefore = $raka->team->total_points;

        try {
            app(ReviewSubmissionAction::class)->execute($admin, $approved, 'approve', 'Coba kirim ulang.');
            $this->fail('Expected ValidationException for a finalized submission.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('decision', $e->errors());
        }

        $this->assertSame($pointsBefore, $raka->fresh()->total_points);
        $this->assertSame($teamPointsBefore, $raka->team->fresh()->total_points);
    }

    public function test_revision_flow_requests_changes_then_allows_resubmission_and_gold_approval(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $pending = Submission::where('status', 'submitted')
            ->whereHas('participation', fn ($q) => $q->where('user_id', $raka->id))
            ->firstOrFail();
        $mission = $pending->participation->mission;

        $this->actingAs($admin)
            ->post("/admin/reviews/{$pending->id}", [
                'decision' => 'request_revision',
                'reviewer_feedback' => 'Tambahkan jumlah buku dan dokumentasi foto kegiatan.',
            ])
            ->assertRedirect();

        $this->assertSame('revision_requested', $pending->fresh()->status);
        $this->assertSame('revision_requested', $pending->participation->fresh()->status);
        $this->assertFalse(
            PassportStamp::where('user_id', $raka->id)->where('mission_id', $mission->id)->exists(),
        );

        $this->actingAs($raka)
            ->post("/missions/{$mission->slug}/submit", [
                'reflection_text' => 'Kami mengoordinasikan tukar buku lintas 3 kelas, terkumpul 42 buku dan 18 peminjam.',
                'evidence_url' => 'https://docs.google.com/document/d/demo-acterra-book-drive-v2',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $resubmitted = Submission::whereHas('participation', fn ($q) => $q
            ->where('user_id', $raka->id)
            ->where('mission_id', $mission->id))
            ->latest('id')
            ->firstOrFail();

        $this->assertNotSame($pending->id, $resubmitted->id);
        $this->assertSame('submitted', $resubmitted->status);
        $this->assertSame('under_review', $resubmitted->participation->fresh()->status);

        $this->actingAs($admin)
            ->post("/admin/reviews/{$resubmitted->id}", [
                'decision' => 'approve',
                'reviewer_feedback' => 'Bukti lengkap dan dampaknya terukur.',
            ])
            ->assertRedirect();

        $this->assertSame('approved', $resubmitted->fresh()->status);
        $this->assertTrue(
            PassportStamp::where('user_id', $raka->id)
                ->where('mission_id', $mission->id)
                ->where('verification_badge', 'verified_gold')
                ->exists(),
        );

        $this->actingAs($raka)
            ->get("/missions/{$mission->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Missions/Show')
                ->has('participation.submissions', 2)
                ->where('participation.submissions.0.id', $resubmitted->id)
                ->where('participation.submissions.1.id', $pending->id)
                ->where('participation.submissions.1.status', 'revision_requested')
                ->where('participation.submissions.1.reviewer_feedback', 'Tambahkan jumlah buku dan dokumentasi foto kegiatan.'));
    }
}
