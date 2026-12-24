<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Mission;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminMissionManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function missionPayload(array $overrides = []): array
    {
        return array_merge([
            'category' => 'technology',
            'difficulty' => 'beginner',
            'estimated_minutes' => 20,
            'points' => 100,
            'verification_mode' => 'instant',
            'title_id' => 'Panduan Etika AI untuk Kelas',
            'title_en' => 'Classroom AI Ethics Guide',
            'summary_id' => 'Menyusun panduan singkat etika memakai AI untuk teman sekelas.',
            'summary_en' => 'Draft a short AI ethics guide for classmates.',
            'step_1_id' => 'Kumpulkan tiga contoh penggunaan AI di kelas.',
            'step_1_en' => 'Collect three examples of AI use in class.',
            'step_2_id' => 'Tulis panduan satu halaman dan bagikan.',
            'step_2_en' => 'Write a one-page guide and share it.',
        ], $overrides);
    }

    public function test_admin_can_create_bilingual_mission_with_steps_and_log(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/missions', $this->missionPayload())
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $mission = Mission::where('title_en', 'Classroom AI Ethics Guide')->firstOrFail();

        $this->assertSame('published', $mission->status);
        $this->assertSame('technology', $mission->category);
        $this->assertSame('ACT-TECH-05', $mission->code);
        $this->assertSame('classroom-ai-ethics-guide', $mission->slug);
        $this->assertCount(2, $mission->steps);
        $this->assertTrue(
            ActivityLog::where('action', 'mission.created')
                ->where('subject_id', $mission->id)
                ->where('actor_id', $admin->id)
                ->exists(),
        );
    }

    public function test_admin_can_toggle_mission_between_published_and_archived(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();

        $this->actingAs($admin)
            ->patch("/admin/missions/{$mission->id}/toggle-status")
            ->assertRedirect();

        $this->assertSame('archived', $mission->fresh()->status);

        $this->actingAs($admin)
            ->patch("/admin/missions/{$mission->id}/toggle-status")
            ->assertRedirect();

        $this->assertSame('published', $mission->fresh()->status);
        $this->assertSame(
            2,
            ActivityLog::where('action', 'mission.status_changed')
                ->where('subject_id', $mission->id)
                ->count(),
        );
    }

    public function test_non_admin_cannot_create_or_toggle_missions(): void
    {
        $explorer = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();

        $this->actingAs($explorer)
            ->post('/admin/missions', $this->missionPayload())
            ->assertForbidden();

        $this->actingAs($explorer)
            ->patch("/admin/missions/{$mission->id}/toggle-status")
            ->assertForbidden();

        $this->assertSame('published', $mission->fresh()->status);
        $this->assertDatabaseMissing('missions', ['title_en' => 'Classroom AI Ethics Guide']);
    }

    public function test_mission_creation_validates_required_bilingual_fields(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/missions', $this->missionPayload([
                'title_en' => '',
                'summary_id' => 'short',
                'step_2_en' => '',
            ]))
            ->assertSessionHasErrors(['title_en', 'summary_id', 'step_2_en']);
    }

    public function test_mission_creation_avoids_duplicate_code_and_stamp_code(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/missions', $this->missionPayload([
                'title_id' => 'Peta Civic Map',
                'title_en' => 'Civic Map',
                'summary_id' => 'Membuat peta civic singkat untuk lingkungan sekolah.',
                'summary_en' => 'Draft a short civic map for the school neighborhood.',
            ]))
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $mission = Mission::where('title_en', 'Civic Map')->firstOrFail();

        $this->assertSame('ACT-TECH-05', $mission->code);
        $this->assertSame('CIVIC-MAP-2', $mission->stamp_code);
    }
}
