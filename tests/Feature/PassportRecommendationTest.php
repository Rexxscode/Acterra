<?php

namespace Tests\Feature;

use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PassportRecommendationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_passport_recommends_beginner_mission_from_weakest_pillar(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->get('/passport')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Passport/Show')
                ->where('categoryProgress.technology.earned', 2)
                ->where('categoryProgress.language.earned', 1)
                ->where('categoryProgress.leadership.earned', 0)
                ->where('nextMission.category', 'leadership')
                ->where('nextMission.slug', 'campus-micro-action-plan')
                ->where('nextMission.difficulty', 'beginner'));
    }

    public function test_passport_moves_recommendation_to_next_weakest_pillar_when_weakest_is_complete(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $leadershipMissions = Mission::where('category', 'leadership')->get();
        $this->assertNotEmpty($leadershipMissions);

        foreach ($leadershipMissions as $mission) {
            PassportStamp::create([
                'user_id' => $raka->id,
                'mission_id' => $mission->id,
                'stamp_code' => $mission->stamp_code,
                'verification_badge' => 'standard',
                'points_awarded' => $mission->points,
                'awarded_at' => now(),
            ]);
        }

        $this->actingAs($raka)
            ->get('/passport')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('categoryProgress.leadership.earned', 4)
                ->where('nextMission.category', 'language')
                ->where('nextMission.slug', 'sixty-second-bilingual-intro')
                ->where('nextMission.difficulty', 'beginner'));
    }

    public function test_passport_returns_null_recommendation_when_all_published_missions_are_earned(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        foreach (Mission::where('status', 'published')->get() as $mission) {
            PassportStamp::firstOrCreate(
                ['user_id' => $raka->id, 'mission_id' => $mission->id],
                [
                    'stamp_code' => $mission->stamp_code,
                    'verification_badge' => 'standard',
                    'points_awarded' => $mission->points,
                    'awarded_at' => now(),
                ],
            );
        }

        $this->actingAs($raka)
            ->get('/passport')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Passport/Show')
                ->where('nextMission', null));
    }
}
