<?php

namespace Tests\Feature;

use App\Models\Mission;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomeHeroTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_home_hero_missions_are_loaded_from_published_database_missions(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('heroMissions', 3)
                ->where('heroMissions.0.category', 'technology')
                ->where('heroMissions.0.code', 'ACT-TECH-01')
                ->where('heroMissions.0.verification_mode', 'instant')
                ->where('heroMissions.0.title_en', 'School Web Accessibility Audit')
                ->where('heroMissions.1.category', 'language')
                ->where('heroMissions.1.code', 'ACT-LANG-01')
                ->where('heroMissions.1.verification_mode', 'instant')
                ->where('heroMissions.1.title_en', 'Master 5 Cross-Culture Collaboration Phrases')
                ->where('heroMissions.2.category', 'leadership')
                ->where('heroMissions.2.code', 'ACT-LEAD-03')
                ->where('heroMissions.2.verification_mode', 'admin_review')
                ->where('heroMissions.2.title_en', 'Lead a Cross-Class Mini Social Action'));
    }

    public function test_home_hero_reflects_database_title_edits(): void
    {
        Mission::where('code', 'ACT-TECH-01')->update([
            'title_id' => 'Judul Baru dari Basis Data',
            'title_en' => 'Fresh Title From Database',
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('heroMissions.0.title_id', 'Judul Baru dari Basis Data')
                ->where('heroMissions.0.title_en', 'Fresh Title From Database'));
    }

    public function test_home_hero_falls_back_to_first_published_mission_when_preferred_mode_missing(): void
    {
        Mission::where('category', 'technology')
            ->where('verification_mode', 'instant')
            ->update(['status' => 'archived']);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('heroMissions', 3)
                ->where('heroMissions.0.category', 'technology')
                ->where('heroMissions.0.code', 'ACT-TECH-03')
                ->where('heroMissions.0.verification_mode', 'admin_review'));
    }
}
