<?php

namespace Tests\Feature;

use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TeamManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_leader_can_create_team_with_optional_logo(): void
    {
        Storage::fake('public');
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();

        $this->actingAs($rendra)
            ->post('/teams', [
                'name' => 'Denpasar Makers',
                'description_id' => 'Tim pelajar Denpasar yang membangun alat belajar sederhana.',
                'description_en' => 'Denpasar student team building simple learning tools.',
                'logo' => UploadedFile::fake()->image('makers.png', 256, 256),
            ])
            ->assertRedirect('/teams/denpasar-makers')
            ->assertSessionHasNoErrors();

        $team = Team::where('slug', 'denpasar-makers')->firstOrFail();
        $this->assertSame($rendra->id, $team->leader_id);
        $this->assertNotNull($team->logo_path);
        $this->assertStringStartsWith('team-logos/', $team->logo_path);
        Storage::disk('public')->assertExists($team->logo_path);
        $this->assertNotNull($team->invite_code);
        $this->assertSame(8, strlen($team->invite_code));
    }

    public function test_created_team_has_unique_invite_code_and_injected_logo_is_deleted_on_failure(): void
    {
        Storage::fake('public');
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();

        $this->actingAs($rendra)
            ->post('/teams', [
                'name' => 'Invalid Logo Squad',
                'description_id' => 'Deskripsi tim yang cukup panjang untuk lolos validasi.',
                'description_en' => 'A team description long enough to pass validation rules.',
                'logo' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'),
            ])
            ->assertSessionHasErrors('logo');

        $this->assertDatabaseMissing('teams', ['name' => 'Invalid Logo Squad']);
        $this->assertSame([], Storage::disk('public')->allFiles('team-logos'));
    }

    public function test_leader_can_edit_team_details_and_non_members_cannot(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $payload = [
            'name' => 'Nusantara Bridge Builders',
            'description_id' => 'Tim lintas negara yang memperbaiki aksesibilitas web sekolah.',
            'description_en' => 'Cross-country team improving school web accessibility.',
        ];

        foreach ([$farhan, $aiko] as $user) {
            $this->actingAs($user)
                ->patch("/teams/{$team->slug}", $payload)
                ->assertForbidden();
        }

        $this->actingAs($raka)
            ->patch("/teams/{$team->slug}", $payload)
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $team->refresh();
        $this->assertSame('Nusantara Bridge Builders', $team->name);
        $this->assertSame('nusantara-bridges', $team->slug);
        $this->assertSame($payload['description_id'], $team->description_id);
    }

    public function test_leader_can_transfer_leadership_to_a_member_and_new_leader_is_notified(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($farhan)
            ->post("/teams/{$team->slug}/transfer-leader", ['user_id' => $raka->id])
            ->assertForbidden();

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/transfer-leader", ['user_id' => $aiko->id])
            ->assertStatus(422);

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/transfer-leader", ['user_id' => $raka->id])
            ->assertStatus(422);

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/transfer-leader", ['user_id' => $farhan->id])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $team->refresh();
        $this->assertSame($farhan->id, $team->leader_id);
        $this->assertSame('team_leader', $farhan->fresh()->role);
        $this->assertSame('explorer', $raka->fresh()->role);
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $raka->id,
            'action' => 'team.leader_transferred',
            'subject_id' => $team->id,
        ]);
        $this->assertTrue(
            $farhan->notifications()->where('type', 'leader_promoted')->exists(),
        );
    }

    public function test_leader_can_regenerate_invite_code_but_others_cannot(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();
        $originalCode = $team->invite_code;

        $this->assertNotNull($originalCode);

        $this->actingAs($farhan)
            ->post("/teams/{$team->slug}/invite/regenerate")
            ->assertForbidden();

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/invite/regenerate")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $newCode = $team->fresh()->invite_code;
        $this->assertNotSame($originalCode, $newCode);
        $this->assertSame(8, strlen($newCode));
    }

    public function test_team_show_exposes_share_and_invite_urls_and_invite_banner_data(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->get("/teams/{$team->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->where('team.share_url', url("/teams/{$team->slug}"))
                ->where('team.invite_code', $team->invite_code)
                ->where('team.invite_url', url("/teams/{$team->slug}?invite={$team->invite_code}"))
                ->where('team.leader_name', 'Raka Pratama')
                ->has('team.activity_feed'));
    }

    public function test_team_page_renders_custom_open_graph_metadata(): void
    {
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $response = $this->get("/teams/{$team->slug}")->assertOk();

        $response->assertSee('property="og:title" content="'.$team->name.' · Acterra"', false);
        $response->assertSee('name="twitter:title" content="'.$team->name.' · Acterra"', false);
    }

    public function test_solo_leader_leaving_archives_team_instead_of_deleting(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();

        $this->actingAs($rendra)
            ->post('/teams', [
                'name' => 'Solo Studio',
                'description_id' => 'Tim sementara untuk menguji pengarsipan otomatis.',
                'description_en' => 'Temporary team used to verify automatic archiving.',
            ])
            ->assertRedirect('/teams/solo-studio');

        $team = Team::where('slug', 'solo-studio')->firstOrFail();

        $this->actingAs($rendra)
            ->delete('/teams/leave')
            ->assertRedirect('/teams')
            ->assertSessionHasNoErrors();

        $team->refresh();
        $this->assertNotNull($team->disbanded_at);
        $this->assertNull($team->invite_code);
        $this->assertSame('explorer', $rendra->fresh()->role);
        $this->assertNull($rendra->fresh()->team_id);
        $this->get('/teams/solo-studio')->assertNotFound();
    }

    public function test_leader_cannot_leave_while_members_remain_and_no_auto_succession_occurs(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->delete('/teams/leave')
            ->assertSessionHasErrors('leader');

        $team->refresh();
        $this->assertSame($raka->id, $team->leader_id);
        $this->assertNull($team->disbanded_at);
        $this->assertSame('team_leader', $raka->fresh()->role);
        $this->assertFalse(
            $farhan->notifications()->where('type', 'leader_promoted')->exists(),
        );
    }
}
