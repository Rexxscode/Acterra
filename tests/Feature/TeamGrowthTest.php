<?php

namespace Tests\Feature;

use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TeamGrowthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_growth_counts_only_stamps_awarded_within_the_last_seven_days(): void
    {
        $team = Team::where('slug', 'nusantara-bridges')->firstOrFail();
        $growth = fn (): int => Team::withGrowth()->findOrFail($team->id)->pointsLast7Days();

        $this->assertSame(650, $growth());

        $nadia = User::where('email', 'nadia@acterra.demo')->firstOrFail();
        $lina = User::where('email', 'lina@acterra.demo')->firstOrFail();
        $safetyMission = Mission::where('slug', 'student-digital-safety-guide')->firstOrFail();
        $microMap = Mission::where('slug', 'neighborhood-issue-micro-map')->firstOrFail();

        PassportStamp::create([
            'user_id' => $nadia->id,
            'team_id' => $team->id,
            'mission_id' => $safetyMission->id,
            'stamp_code' => $safetyMission->stamp_code,
            'verification_badge' => 'standard',
            'points_awarded' => 120,
            'awarded_at' => now()->subDays(7)->subMinute(),
        ]);

        $this->assertSame(650, $growth());

        PassportStamp::create([
            'user_id' => $lina->id,
            'team_id' => $team->id,
            'mission_id' => $microMap->id,
            'stamp_code' => $microMap->stamp_code,
            'verification_badge' => 'verified_gold',
            'points_awarded' => 100,
            'awarded_at' => now()->subDays(7)->addMinute(),
        ]);

        $this->assertSame(750, $growth());
    }

    public function test_fastest_growing_team_is_derived_from_the_window_and_differs_from_total_points(): void
    {
        $fastest = Team::withGrowth()->orderByDesc('points_last_7d')->firstOrFail();
        $top = Team::orderByDesc('total_points')->firstOrFail();

        $this->assertSame('meridian-civic-lab', $fastest->slug);
        $this->assertSame(750, $fastest->pointsLast7Days());
        $this->assertSame('meridian-civic-lab', $top->slug);
        $this->assertSame(750, $top->total_points);
    }

    public function test_teams_board_and_admin_dashboard_expose_computed_growth(): void
    {
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        $this->get('/teams')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Index')
                ->has('teams', 6)
                ->where('teams.0.slug', 'meridian-civic-lab')
                ->where('teams.0.points_last_7d', 750)
                ->where('teams.1.slug', 'nusantara-bridges')
                ->where('teams.1.points_last_7d', 650));

        $topMission = Mission::query()
            ->withCount('participations')
            ->orderByDesc('participations_count')
            ->orderBy('id')
            ->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('kpis.fastestTeamName', 'Meridian Civic Lab')
                ->where('kpis.fastestTeamGrowth', 750)
                ->where('kpis.topMissionTitleEn', $topMission->title_en)
                ->where('kpis.topMissionParticipations', $topMission->participations_count));
    }
}
