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
            'is_featured' => false,
            'title_id' => 'Panduan Etika AI untuk Kelas',
            'title_en' => 'Classroom AI Ethics Guide',
            'summary_id' => 'Menyusun panduan singkat etika memakai AI untuk teman sekelas.',
            'summary_en' => 'Draft a short AI ethics guide for classmates.',
            'objective_id' => 'Memahami risiko etis AI dan menyusun panduan kelas yang jelas.',
            'objective_en' => 'Understand ethical AI risks and draft a clear classroom guide.',
            'evidence_prompt_id' => 'Tuliskan ringkasan panduan dan cara kamu membagikannya.',
            'evidence_prompt_en' => 'Describe your guide and how you shared it.',
            'steps' => [
                [
                    'text_id' => 'Kumpulkan tiga contoh penggunaan AI di kelas.',
                    'text_en' => 'Collect three examples of AI use in class.',
                ],
                [
                    'text_id' => 'Rancang panduan satu halaman untuk teman sekelas.',
                    'text_en' => 'Draft a one-page guide for classmates.',
                ],
                [
                    'text_id' => 'Tulis panduan satu halaman dan bagikan.',
                    'text_en' => 'Write a one-page guide and share it.',
                ],
            ],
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
        $this->assertFalse($mission->is_featured);
        $this->assertSame(
            'Understand ethical AI risks and draft a clear classroom guide.',
            $mission->objective_en,
        );
        $this->assertCount(3, $mission->steps);
        $this->assertSame([1, 2, 3], $mission->steps->pluck('step_order')->all());
        $this->assertTrue(
            ActivityLog::where('action', 'mission.created')
                ->where('subject_id', $mission->id)
                ->where('actor_id', $admin->id)
                ->exists(),
        );
    }

    public function test_admin_can_update_mission_content_steps_and_featured_flag(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->with('steps')->firstOrFail();
        $originalCode = $mission->code;
        $originalSlug = $mission->slug;
        $originalStamp = $mission->stamp_code;

        $this->actingAs($admin)
            ->patch("/admin/missions/{$mission->id}", $this->missionPayload([
                'title_id' => 'Panduan Keamanan Digital Diperbarui',
                'title_en' => 'Updated Digital Safety Guide',
                'is_featured' => true,
                'objective_id' => 'Membantu teman kelas mengenali ciri pesan penipuan digital.',
                'objective_en' => 'Help classmates recognize common digital scam patterns.',
                'steps' => [
                    [
                        'text_id' => 'Daftar lima ciri pesan palsu.',
                        'text_en' => 'List five signs of scam messages.',
                    ],
                    [
                        'text_id' => 'Buat tiga aturan kata sandi kuat.',
                        'text_en' => 'Write three strong password rules.',
                    ],
                    [
                        'text_id' => 'Bagikan panduan ke grup kelas.',
                        'text_en' => 'Share the guide with the class group.',
                    ],
                ],
            ]))
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $mission->refresh()->load('steps');

        $this->assertSame($originalCode, $mission->code);
        $this->assertSame($originalSlug, $mission->slug);
        $this->assertSame($originalStamp, $mission->stamp_code);
        $this->assertSame('Updated Digital Safety Guide', $mission->title_en);
        $this->assertTrue($mission->is_featured);
        $this->assertCount(3, $mission->steps);
        $this->assertSame([1, 2, 3], $mission->steps->pluck('step_order')->all());
        $this->assertSame('Share the guide with the class group.', $mission->steps->last()->text_en);
        $this->assertTrue(
            ActivityLog::where('action', 'mission.updated')
                ->where('subject_id', $mission->id)
                ->where('actor_id', $admin->id)
                ->exists(),
        );
    }

    public function test_admin_can_delete_mission_without_explorer_history(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/missions', $this->missionPayload())
            ->assertRedirect();

        $mission = Mission::where('title_en', 'Classroom AI Ethics Guide')->firstOrFail();

        $this->actingAs($admin)
            ->delete("/admin/missions/{$mission->id}")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('missions', ['id' => $mission->id]);
        $this->assertDatabaseMissing('mission_steps', ['mission_id' => $mission->id]);
        $this->assertTrue(
            ActivityLog::where('action', 'mission.deleted')
                ->where('subject_id', $mission->id)
                ->where('actor_id', $admin->id)
                ->exists(),
        );
    }

    public function test_admin_cannot_delete_mission_with_explorer_history(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();
        $this->assertTrue($mission->participations()->exists());

        $this->actingAs($admin)
            ->delete("/admin/missions/{$mission->id}")
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('missions', ['id' => $mission->id]);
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

    public function test_non_admin_cannot_create_update_delete_or_toggle_missions(): void
    {
        $explorer = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();

        $this->actingAs($explorer)
            ->post('/admin/missions', $this->missionPayload())
            ->assertForbidden();

        $this->actingAs($explorer)
            ->patch("/admin/missions/{$mission->id}", $this->missionPayload())
            ->assertForbidden();

        $this->actingAs($explorer)
            ->delete("/admin/missions/{$mission->id}")
            ->assertForbidden();

        $this->actingAs($explorer)
            ->patch("/admin/missions/{$mission->id}/toggle-status")
            ->assertForbidden();

        $this->assertSame('published', $mission->fresh()->status);
        $this->assertDatabaseHas('missions', ['id' => $mission->id]);
        $this->assertDatabaseMissing('missions', ['title_en' => 'Classroom AI Ethics Guide']);
    }

    public function test_mission_creation_validates_required_bilingual_fields_and_step_bounds(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/missions', $this->missionPayload([
                'title_en' => '',
                'summary_id' => 'short',
                'objective_en' => '',
                'evidence_prompt_id' => '',
                'steps' => [
                    ['text_id' => '', 'text_en' => ''],
                ],
            ]))
            ->assertSessionHasErrors([
                'title_en',
                'summary_id',
                'objective_en',
                'evidence_prompt_id',
                'steps',
                'steps.0.text_id',
                'steps.0.text_en',
            ]);

        $this->actingAs($admin)
            ->post('/admin/missions', $this->missionPayload([
                'steps' => [
                    ['text_id' => 'Satu', 'text_en' => 'One'],
                    ['text_id' => 'Dua', 'text_en' => 'Two'],
                ],
            ]))
            ->assertSessionHasErrors('steps');

        $this->actingAs($admin)
            ->post('/admin/missions', $this->missionPayload([
                'steps' => [
                    ['text_id' => 'Satu', 'text_en' => 'One'],
                    ['text_id' => 'Dua', 'text_en' => 'Two'],
                    ['text_id' => 'Tiga', 'text_en' => 'Three'],
                    ['text_id' => 'Empat', 'text_en' => 'Four'],
                    ['text_id' => 'Lima', 'text_en' => 'Five'],
                ],
            ]))
            ->assertSessionHasErrors('steps');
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
