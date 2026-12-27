<?php

namespace Tests\Feature;

use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\PhraseCard;
use App\Models\Submission;
use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActerraFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_core_pages_render_successfully(): void
    {
        $this->get('/')->assertStatus(200);
        $this->get('/missions')->assertStatus(200);
        $this->get('/language-hub')->assertStatus(200);
        $this->get('/teams')->assertStatus(200);
        $this->get('/about')->assertRedirect('/#tentang');
        $this->get('/login')->assertStatus(200);
        $this->get('/register')->assertStatus(200);
    }

    public function test_locale_can_be_switched_between_id_and_en(): void
    {
        $this->post('/locale', ['locale' => 'en'])->assertRedirect();
        $this->assertEquals('en', session('locale'));
        $this->get('/')->assertStatus(200)->assertSee('<html lang="en"', false);

        $this->post('/locale', ['locale' => 'id'])->assertRedirect();
        $this->assertEquals('id', session('locale'));
        $this->get('/')->assertStatus(200)->assertSee('<html lang="id"', false);
    }

    public function test_demo_switcher_authenticates_seeded_accounts_and_enforces_rbac(): void
    {
        config(['demo.enabled' => true]);

        $this->post('/demo-login/explorer_id')->assertRedirect('/missions');
        $this->assertAuthenticated();

        // Explorer must receive 403 on admin dashboard
        $this->get('/admin')->assertStatus(403);

        // Switching to admin unlocks /admin
        $this->post('/demo-login/admin')->assertRedirect('/admin');
        $this->get('/admin')->assertStatus(200);
    }

    public function test_instant_mission_awards_standard_stamp_and_updates_points_transactionally(): void
    {
        $explorer = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'student-digital-safety-guide')->with('steps')->firstOrFail();
        $initialUserPoints = $explorer->total_points;
        $initialTeamPoints = $explorer->team->total_points;

        $this->actingAs($explorer)
            ->post("/missions/{$mission->slug}/start")
            ->assertRedirect();

        foreach ($mission->steps as $step) {
            $this->actingAs($explorer)
                ->patch("/missions/{$mission->slug}/steps", ['step_id' => $step->id])
                ->assertRedirect();
        }

        $this->actingAs($explorer)
            ->post("/missions/{$mission->slug}/submit", [
                'reflection_text' => 'I drafted a 3-point phishing and strong password checklist and shared it with my classmates.',
            ])
            ->assertRedirect()
            ->assertSessionHas('new_stamp');

        $explorer->refresh();
        $explorer->team->refresh();

        $this->assertEquals($initialUserPoints + $mission->points, $explorer->total_points);
        $this->assertEquals($initialTeamPoints + $mission->points, $explorer->team->total_points);
        $this->assertTrue(
            PassportStamp::where('user_id', $explorer->id)
                ->where('team_id', $explorer->team_id)
                ->where('mission_id', $mission->id)
                ->where('verification_badge', 'standard')
                ->exists(),
        );
    }

    public function test_admin_review_approves_evidence_and_issues_verified_gold_stamp(): void
    {
        $explorer = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $pending = Submission::where('status', 'submitted')
            ->whereHas('participation', fn ($q) => $q->where('user_id', $explorer->id))
            ->firstOrFail();
        $mission = $pending->participation->mission;
        $beforePoints = $explorer->total_points;

        $this->actingAs($admin)
            ->post("/admin/reviews/{$pending->id}", [
                'decision' => 'approve',
                'reviewer_feedback' => 'Great documented book drive across three classes!',
            ])
            ->assertRedirect();

        $explorer->refresh();
        $this->assertEquals($beforePoints + $mission->points, $explorer->total_points);
        $this->assertTrue(
            PassportStamp::where('user_id', $explorer->id)
                ->where('mission_id', $mission->id)
                ->where('verification_badge', 'verified_gold')
                ->exists(),
        );
    }

    public function test_explorer_can_join_cross_school_team_and_master_phrase_cards(): void
    {
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $explorer = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $targetTeam = Team::where('slug', 'meridian-civic-lab')->firstOrFail();
        $card = PhraseCard::orderByDesc('id')->firstOrFail();

        $this->actingAs($rendra)
            ->post("/teams/{$targetTeam->slug}/join", ['invite_code' => $targetTeam->invite_code])
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->assertEquals($targetTeam->id, $rendra->fresh()->team_id);

        $this->actingAs($rendra)
            ->delete('/teams/leave')
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->assertNull($rendra->fresh()->team_id);

        $this->get('/missions?max_time=20')->assertStatus(200);

        $this->actingAs($explorer)
            ->post("/language-hub/{$card->id}/master")
            ->assertRedirect();
        $this->assertDatabaseHas('user_phrase_progress', [
            'user_id' => $explorer->id,
            'phrase_card_id' => $card->id,
        ]);

        $this->actingAs($explorer)->get('/passport')->assertStatus(200);
    }
}
