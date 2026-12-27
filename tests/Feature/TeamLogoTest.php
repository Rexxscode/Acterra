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

class TeamLogoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_leader_can_upload_team_logo_and_payload_exposes_url(): void
    {
        Storage::fake('public');
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/logo", [
                'logo' => UploadedFile::fake()->image('team-logo.png', 512, 512),
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        $path = $team->fresh()->logo_path;
        $this->assertNotNull($path);
        $this->assertStringStartsWith('team-logos/', $path);
        Storage::disk('public')->assertExists($path);

        $this->actingAs($raka)
            ->get("/teams/{$team->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->where('team.logo_url', '/storage/'.$path)
                ->where('team.leader_id', $raka->id));

        $this->actingAs($raka)
            ->get('/teams')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Index')
                ->where('teams', fn ($teams) => collect($teams)
                    ->firstWhere('slug', $team->slug)['logo_url'] === '/storage/'.$path));
    }

    public function test_leader_can_replace_team_logo_and_previous_file_is_deleted(): void
    {
        Storage::fake('public');
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/logo", [
                'logo' => UploadedFile::fake()->image('first.png', 256, 256),
            ])
            ->assertRedirect();

        $first = $team->fresh()->logo_path;
        Storage::disk('public')->assertExists($first);

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/logo", [
                'logo' => UploadedFile::fake()->image('second.webp', 256, 256),
            ])
            ->assertRedirect();

        $second = $team->fresh()->logo_path;
        $this->assertNotSame($first, $second);
        Storage::disk('public')->assertExists($second);
        Storage::disk('public')->assertMissing($first);
    }

    public function test_leader_can_remove_team_logo_and_payload_returns_null_url(): void
    {
        Storage::fake('public');
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/logo", [
                'logo' => UploadedFile::fake()->image('team-logo.png', 256, 256),
            ])
            ->assertRedirect();
        $path = $team->fresh()->logo_path;

        $this->actingAs($raka)
            ->delete("/teams/{$team->slug}/logo")
            ->assertRedirect()
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        $this->assertNull($team->fresh()->logo_path);
        Storage::disk('public')->assertMissing($path);

        $this->actingAs($raka)
            ->get("/teams/{$team->slug}")
            ->assertInertia(fn (Assert $page) => $page->where('team.logo_url', null));
    }

    public function test_only_team_leader_can_update_or_remove_team_logo(): void
    {
        Storage::fake('public');
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $unauthorizedUsers = [
            User::where('email', 'farhan@acterra.demo')->firstOrFail(),
            User::where('email', 'rendra@acterra.demo')->firstOrFail(),
            User::where('email', 'mentor@acterra.demo')->firstOrFail(),
        ];

        foreach ($unauthorizedUsers as $user) {
            $this->actingAs($user)
                ->post("/teams/{$team->slug}/logo", [
                    'logo' => UploadedFile::fake()->image('team-logo.png', 256, 256),
                ])
                ->assertForbidden();

            $this->actingAs($user)
                ->delete("/teams/{$team->slug}/logo")
                ->assertForbidden();
        }

        $this->assertNull($team->fresh()->logo_path);
    }

    public function test_team_logo_endpoints_require_authentication(): void
    {
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->post("/teams/{$team->slug}/logo", [
            'logo' => UploadedFile::fake()->image('team-logo.png', 256, 256),
        ])->assertRedirect('/login');

        $this->delete("/teams/{$team->slug}/logo")->assertRedirect('/login');
    }

    public function test_team_logo_rejects_invalid_and_oversized_files(): void
    {
        Storage::fake('public');
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/logo", [
                'logo' => UploadedFile::fake()->create('document.pdf', 10, 'application/pdf'),
            ])
            ->assertSessionHasErrors('logo');

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/logo", [
                'logo' => UploadedFile::fake()->image('huge.png')->size(3072),
            ])
            ->assertSessionHasErrors('logo');

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/logo", [])
            ->assertSessionHasErrors('logo');

        $this->assertNull($team->fresh()->logo_path);
    }
}
