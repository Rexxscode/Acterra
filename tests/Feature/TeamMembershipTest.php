<?php

namespace Tests\Feature;

use App\Models\PassportStamp;
use App\Models\Team;
use App\Models\TeamJoinRequest;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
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
        $this->assertSame(0, $team->total_points);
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
        $payload = [
            'name' => 'Nusantara Bridges',
            'description_id' => 'Upaya membuat tim kedua dengan nama yang sudah dipakai.',
            'description_en' => 'An attempt to create a second team using an existing name.',
        ];

        $this->actingAs($rendra)->post('/teams', $payload)->assertRedirect('/teams/nusantara-bridges-2');
        $this->assertTrue(Team::where('slug', 'nusantara-bridges-2')->exists());
        $this->assertSame('Nusantara Bridges', Team::where('slug', 'nusantara-bridges')->value('name'));
    }

    public function test_explorer_can_join_team_with_valid_invite_code_without_moving_points(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();
        $teamBefore = $team->total_points;

        $this->actingAs($rendra)
            ->post("/teams/{$team->slug}/join", ['invite_code' => $team->invite_code])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertSame($team->id, $rendra->fresh()->team_id);
        $rendra->refresh();
        $this->assertSame(150, $rendra->total_points);
        $this->assertSame($teamBefore, $team->fresh()->total_points);
        $this->assertSame('explorer', $rendra->role);
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $rendra->id,
            'action' => 'team.joined',
            'subject_id' => $team->id,
        ]);
    }

    public function test_invalid_and_regenerated_invite_codes_are_rejected(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();
        $oldCode = $team->invite_code;

        $this->actingAs($rendra)
            ->post("/teams/{$team->slug}/join", ['invite_code' => 'WRONGCOD'])
            ->assertSessionHasErrors('invite_code');
        $this->assertNull($rendra->fresh()->team_id);

        $this->actingAs($raka)
            ->post("/teams/{$team->slug}/invite/regenerate")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $newCode = $team->fresh()->invite_code;
        $this->assertNotSame($oldCode, $newCode);

        $this->actingAs($rendra)
            ->post("/teams/{$team->slug}/join", ['invite_code' => $oldCode])
            ->assertSessionHasErrors('invite_code');
        $this->assertNull($rendra->fresh()->team_id);

        $this->actingAs($rendra)
            ->post("/teams/{$team->slug}/join", ['invite_code' => $newCode])
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->assertSame($team->id, $rendra->fresh()->team_id);
    }

    public function test_explorer_in_another_team_cannot_join_request_or_create(): void
    {
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();
        $pacific = Team::where('slug', 'pacific-young-builders')->firstOrFail();
        $teamCountBefore = Team::count();

        $this->assertSame($nusantara->id, $farhan->team_id);

        $this->actingAs($farhan)
            ->post("/teams/{$pacific->slug}/join", ['invite_code' => $pacific->invite_code])
            ->assertSessionHasErrors('team');
        $this->assertSame($nusantara->id, $farhan->fresh()->team_id);

        $this->actingAs($farhan)
            ->post("/teams/{$pacific->slug}/join-requests", ['message' => 'Pindah tim dong.'])
            ->assertSessionHasErrors('team');
        $this->assertSame(0, TeamJoinRequest::where('user_id', $farhan->id)->count());

        $this->actingAs($farhan)
            ->post('/teams', [
                'name' => 'Pindah Squad',
                'description_id' => 'Tim baru yang mencoba dibuat saat masih punya tim.',
                'description_en' => 'A new team attempted while still belonging to a team.',
            ])
            ->assertSessionHasErrors('name');
        $this->assertSame($teamCountBefore, Team::count());
        $this->assertSame($nusantara->id, $farhan->fresh()->team_id);
    }

    public function test_join_request_can_be_approved_by_leader(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($rendra)
            ->post("/teams/{$nusantara->slug}/join-requests", ['message' => 'Mau ikut misi bahasa lintas sekolah.'])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $joinRequest = TeamJoinRequest::where('team_id', $nusantara->id)
            ->where('user_id', $rendra->id)
            ->firstOrFail();
        $this->assertSame(TeamJoinRequest::STATUS_PENDING, $joinRequest->status);
        $this->assertSame('Mau ikut misi bahasa lintas sekolah.', $joinRequest->message);
        $this->assertTrue(
            $raka->notifications()->where('type', 'team_join_request')->exists(),
        );

        $this->actingAs($raka)
            ->get("/teams/{$nusantara->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->has('team.join_requests', 1)
                ->where('team.join_requests.0.user.id', $rendra->id)
                ->where('team.join_requests.0.message', 'Mau ikut misi bahasa lintas sekolah.'));

        $this->actingAs($farhan)
            ->get("/teams/{$nusantara->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->has('team.join_requests', 0));

        $this->actingAs($raka)
            ->post("/teams/{$nusantara->slug}/join-requests/{$joinRequest->id}/approve")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertSame(TeamJoinRequest::STATUS_ACCEPTED, $joinRequest->fresh()->status);
        $this->assertSame($nusantara->id, $rendra->fresh()->team_id);
        $this->assertTrue(
            $rendra->notifications()->where('type', 'team_request_approved')->exists(),
        );
        $this->assertSame(650, $nusantara->fresh()->total_points);
    }

    public function test_join_request_can_be_declined_cancelled_and_only_one_stays_active(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();
        $pacific = Team::where('slug', 'pacific-young-builders')->firstOrFail();

        $this->actingAs($rendra)
            ->post("/teams/{$nusantara->slug}/join-requests", ['message' => 'Pilihan pertama.'])
            ->assertSessionHasNoErrors();
        $this->actingAs($rendra)
            ->post("/teams/{$pacific->slug}/join-requests", ['message' => 'Pilihan kedua.'])
            ->assertSessionHasNoErrors();

        $this->assertSame(1, TeamJoinRequest::where('user_id', $rendra->id)->where('status', TeamJoinRequest::STATUS_PENDING)->count());
        $first = TeamJoinRequest::where('team_id', $nusantara->id)->where('user_id', $rendra->id)->firstOrFail();
        $this->assertSame(TeamJoinRequest::STATUS_CANCELLED, $first->status);

        $this->actingAs($rendra)
            ->delete('/teams/join-requests')
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->assertSame(0, TeamJoinRequest::where('user_id', $rendra->id)->where('status', TeamJoinRequest::STATUS_PENDING)->count());

        $this->actingAs($rendra)
            ->post("/teams/{$nusantara->slug}/join-requests", ['message' => 'Coba lagi.'])
            ->assertSessionHasNoErrors();
        $pending = TeamJoinRequest::where('team_id', $nusantara->id)
            ->where('user_id', $rendra->id)
            ->where('status', TeamJoinRequest::STATUS_PENDING)
            ->firstOrFail();

        $this->actingAs($raka)
            ->post("/teams/{$nusantara->slug}/join-requests/{$pending->id}/decline")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertSame(TeamJoinRequest::STATUS_DECLINED, $pending->fresh()->status);
        $this->assertNull($rendra->fresh()->team_id);
        $this->assertTrue(
            $rendra->notifications()->where('type', 'team_request_declined')->exists(),
        );
    }

    public function test_non_leader_cannot_review_join_requests(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($rendra)
            ->post("/teams/{$nusantara->slug}/join-requests", [])
            ->assertSessionHasNoErrors();
        $pending = TeamJoinRequest::where('team_id', $nusantara->id)->firstOrFail();

        $this->actingAs($farhan)
            ->post("/teams/{$nusantara->slug}/join-requests/{$pending->id}/approve")
            ->assertForbidden();
        $this->actingAs($farhan)
            ->post("/teams/{$nusantara->slug}/join-requests/{$pending->id}/decline")
            ->assertForbidden();
        $this->assertSame(TeamJoinRequest::STATUS_PENDING, $pending->fresh()->status);
    }

    public function test_admin_cannot_create_join_request_or_leave_team(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($admin)
            ->post('/teams', [
                'name' => 'Admin Squad',
                'description_id' => 'Tim yang tidak boleh dibuat oleh admin.',
                'description_en' => 'A team an admin must not be allowed to create.',
            ])
            ->assertForbidden();

        $this->actingAs($admin)
            ->post("/teams/{$team->slug}/join", ['invite_code' => $team->invite_code])
            ->assertForbidden();

        $this->actingAs($admin)
            ->post("/teams/{$team->slug}/join-requests", [])
            ->assertForbidden();

        $this->actingAs($admin)
            ->delete('/teams/leave')
            ->assertForbidden();

        $this->assertNull($admin->fresh()->team_id);
    }

    public function test_member_leaving_clears_membership_without_reducing_team_points(): void
    {
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();
        $teamPointsBefore = $nusantara->total_points;

        $this->actingAs($farhan)
            ->delete('/teams/leave')
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $farhan->refresh();
        $this->assertNull($farhan->team_id);
        $this->assertSame('explorer', $farhan->role);
        $this->assertSame($teamPointsBefore, $nusantara->fresh()->total_points);
        $this->assertSame($teamPointsBefore, (int) PassportStamp::where('team_id', $nusantara->id)->sum('points_awarded'));
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $farhan->id,
            'action' => 'team.left',
            'subject_id' => $nusantara->id,
        ]);
    }

    public function test_leader_cannot_leave_while_members_remain(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($raka)
            ->delete('/teams/leave')
            ->assertSessionHasErrors('leader');

        $raka->refresh();
        $nusantara->refresh();
        $this->assertSame($nusantara->id, $raka->team_id);
        $this->assertSame('team_leader', $raka->role);
        $this->assertSame($raka->id, $nusantara->leader_id);
    }

    public function test_solo_leader_leaving_archives_team(): void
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

    public function test_leader_can_disband_team_and_archive_it(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($rendra)
            ->post("/teams/{$nusantara->slug}/join-requests", ['message' => 'Masih menunggu.'])
            ->assertSessionHasNoErrors();

        $this->actingAs($farhan)
            ->post("/teams/{$nusantara->slug}/disband")
            ->assertForbidden();

        $this->actingAs($raka)
            ->post("/teams/{$nusantara->slug}/disband")
            ->assertRedirect('/teams')
            ->assertSessionHasNoErrors();

        $nusantara->refresh();
        $this->assertNotNull($nusantara->disbanded_at);
        $this->assertNull($nusantara->invite_code);
        $this->assertSame(0, User::where('team_id', $nusantara->id)->count());
        $this->assertNull($raka->fresh()->team_id);
        $this->assertSame('explorer', $raka->fresh()->role);
        $this->assertSame('explorer', $farhan->fresh()->role);
        $this->assertSame(
            TeamJoinRequest::STATUS_CANCELLED,
            TeamJoinRequest::where('team_id', $nusantara->id)->firstOrFail()->status,
        );
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $raka->id,
            'action' => 'team.disbanded',
            'subject_id' => $nusantara->id,
        ]);

        $this->get("/teams/{$nusantara->slug}")->assertNotFound();
        $this->get('/teams')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Index')
                ->has('teams', 5));
    }

    public function test_leader_can_kick_member_and_member_is_notified(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $nusantara = Team::where('slug', 'nusantara-bridges')->firstOrFail();

        $this->actingAs($farhan)
            ->delete("/teams/{$nusantara->slug}/members/{$raka->id}")
            ->assertForbidden();

        $this->actingAs($raka)
            ->delete("/teams/{$nusantara->slug}/members/{$raka->id}")
            ->assertStatus(422);

        $this->actingAs($raka)
            ->delete("/teams/{$nusantara->slug}/members/{$farhan->id}")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertNull($farhan->fresh()->team_id);
        $this->assertSame('explorer', $farhan->fresh()->role);
        $this->assertSame(650, $nusantara->fresh()->total_points);
        $this->assertTrue(
            $farhan->notifications()->where('type', 'team_kicked')->exists(),
        );
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $raka->id,
            'action' => 'team.kicked',
            'subject_id' => $nusantara->id,
        ]);
    }
}
