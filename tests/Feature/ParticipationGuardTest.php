<?php

namespace Tests\Feature;

use App\Models\Mission;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParticipationGuardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_archived_mission_rejects_start_and_step_toggle(): void
    {
        $explorer = User::where('email', 'rendra@acterra.demo')->firstOrFail();
        $mission = Mission::where('slug', 'campus-micro-action-plan')->with('steps')->firstOrFail();
        $mission->update(['status' => 'archived']);
        $step = $mission->steps->firstOrFail();

        $this->actingAs($explorer)
            ->post("/missions/{$mission->slug}/start")
            ->assertNotFound();

        $this->actingAs($explorer)
            ->patch("/missions/{$mission->slug}/steps", ['step_id' => $step->id])
            ->assertNotFound();
    }
}
