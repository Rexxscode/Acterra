<?php

namespace Tests\Feature;

use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\Submission;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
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

    public function test_submission_accepts_valid_pdf_attachment_and_stores_it(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();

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
    }
}
