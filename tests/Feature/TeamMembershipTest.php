<?php

namespace Tests\Feature;

use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeamMembershipTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_explorer_without_team_can_create_team_and_becomes_leader(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $this->assertNull($rendra->team_id);

        $this->actingAs($rendra)
            ->post('/teams', [
                'name' => 'Denpasar Coders',
                'description_id' => 'Tim pelajar Denpasar yang membangun alat belajar sederhana.',
                'description_en' => 'Denpasar student team building simple learning tools.',
            ])
            ->assertRedirect('/teams/denpasar-coders')
            ->assertSessionHasNoErrors();

        $team = Team::where('slug', 'denpasar-coders')->firstOrFail();
        $this->assertSame($rendra->id, $team->leader_id);
        $this->assertSame($team->id, $rendra->fresh()->team_id);
        $this->assertSame('team_leader', $rendra->fresh()->role);
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $rendra->id,
            'action' => 'team.created',
            'subject_id' => $team->id,
        ]);
    }

    public function test_duplicate_team_name_gets_a_suffixed_unique_slug(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $payload = [
            'name' => 'Nusantara Bridges',
            'description_id' => 'Upaya membuat tim kedua dengan nama yang sudah dipakai.',
            'description_en' => 'An attempt to create a second team using an existing name.',
        ];

        $this->actingAs($rendra)->post('/teams', $payload)->assertRedirect('/teams/nusantara-bridges-2');
        $this->assertTrue(Team::where('slug', 'nusantara-bridges-2')->exists());

        $team = Team::where('slug', 'nusantara-bridges-2')->firstOrFail();
        $this->actingAs($admin)
            ->post("/teams/{$team->slug}/join")
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->assertSame($team->id, $admin->fresh()->team_id);
    }

    public function test_leaving_team_clears_membership_and_resets_role_to_explorer(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $this->assertSame('team_leader', $raka->role);

        $this->actingAs($raka)
            ->delete('/teams/leave')
            ->assertRedirect();

        $raka->refresh();
        $this->assertNull($raka->team_id);
        $this->assertSame('explorer', $raka->role);
    }

    public function test_switching_team_moves_points_and_reassigns_previous_team_leader(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $chloe = User::where('email', 'chloe@acterra.demo')->firstOrFail();
        $previousTeam = Team::where('slug', 'pacific-young-builders')->firstOrFail();
        $newTeam = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($aiko)
            ->post("/teams/{$newTeam->slug}/join")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $aiko->refresh();
        $previousTeam->refresh();
        $newTeam->refresh();
        $chloe->refresh();

        $this->assertSame($newTeam->id, $aiko->team_id);
        $this->assertSame(1900, $newTeam->total_points);
        $this->assertSame(870, $previousTeam->total_points);
        $this->assertSame($chloe->id, $previousTeam->leader_id);
        $this->assertSame('team_leader', $chloe->role);
        $this->assertSame('explorer', $aiko->role);
    }

    public function test_leader_leaving_reduces_team_points_and_promotes_highest_point_member(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->delete('/teams/leave')
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $team->refresh();
        $raka->refresh();
        $farhan->refresh();

        $this->assertSame(1050, $team->total_points);
        $this->assertSame($farhan->id, $team->leader_id);
        $this->assertSame('team_leader', $farhan->role);
        $this->assertSame('explorer', $raka->role);
        $this->assertNull($raka->team_id);
    }
}
