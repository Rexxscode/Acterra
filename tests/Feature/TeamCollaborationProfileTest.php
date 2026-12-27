<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TeamCollaborationProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_team_page_exposes_school_country_and_pillar_distribution(): void
    {
        $this->get('/teams/nusantara-bridges')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->where('team.category_breakdown.technology', 2)
                ->where('team.category_breakdown.language', 1)
                ->where('team.category_breakdown.leadership', 1)
                ->has('team.school_distribution', 4)
                ->where('team.school_distribution.0.school_name', 'MAN 2 Kota Malang')
                ->where('team.school_distribution.0.country_code', 'ID')
                ->where('team.school_distribution.0.members_count', 1)
                ->where('team.school_distribution.0.stamps_count', 0)
                ->where('team.school_distribution.0.total_points', 0)
                ->where('team.school_distribution.1.school_name', 'SMAN 3 Bandung')
                ->where('team.school_distribution.1.stamps_count', 3)
                ->where('team.school_distribution.1.total_points', 400)
                ->where('team.school_distribution.2.school_name', 'SMK Bandar Utama')
                ->where('team.school_distribution.2.country_code', 'MY')
                ->where('team.school_distribution.2.stamps_count', 1)
                ->where('team.school_distribution.2.total_points', 250)
                ->where('team.school_distribution.3.school_name', 'SMKN 1 Surabaya')
                ->where('team.school_distribution.3.stamps_count', 0)
                ->where('team.school_distribution.3.total_points', 0)
                ->has('team.country_distribution', 2)
                ->where('team.country_distribution.0.country_code', 'ID')
                ->where('team.country_distribution.0.members_count', 3)
                ->where('team.country_distribution.0.schools_count', 3)
                ->where('team.country_distribution.1.country_code', 'MY')
                ->where('team.country_distribution.1.members_count', 1)
                ->where('team.country_distribution.1.schools_count', 1)
                ->where('team.appreciation_total', 0)
                ->where('team.top_appreciated_member', null));
    }

    public function test_team_page_highlights_total_and_top_appreciated_member(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $nadia = User::where('email', 'nadia@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $nadia->id,
                'message' => 'Terima kasih sudah merapikan dokumentasi aksesibilitas sekolah!',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->actingAs($farhan)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $nadia->id,
                'message' => 'Bantuanmu saat uji coba lintas sekolah sangat berarti.',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->actingAs($raka)
            ->get('/teams/nusantara-bridges')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->where('team.appreciation_total', 2)
                ->where('team.top_appreciated_member.id', $nadia->id)
                ->where('team.top_appreciated_member.name', 'Nadia Kusuma')
                ->where('team.top_appreciated_member.school_name', 'SMKN 1 Surabaya')
                ->where('team.top_appreciated_member.country_code', 'ID')
                ->where('team.top_appreciated_member.co_signs', 2)
                ->has('team.appreciations', 2));
    }

    public function test_team_index_includes_distribution_data_for_cards(): void
    {
        $this->get('/teams')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Index')
                ->has('teams', 6)
                ->where('teams.0.slug', 'meridian-civic-lab')
                ->has('teams.0.school_distribution', 2)
                ->has('teams.0.country_distribution', 2)
                ->where('teams.1.slug', 'nusantara-bridges')
                ->has('teams.1.school_distribution', 4)
                ->has('teams.1.country_distribution', 2));
    }
}
