<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicPassportTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_passport_page_renders_for_public_explorer_as_guest(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->assertTrue($raka->passport_is_public);

        $this->get("/p/{$raka->explorer_code}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Passport/Public')
                ->where('explorer.name', 'Raka Pratama')
                ->where('explorer.school_name', 'SMAN 3 Bandung')
                ->where('explorer.country_code', 'ID')
                ->where('explorer.explorer_code', 'ACT-2026-0101')
                ->where('explorer.total_points', 400)
                ->where('explorer.stamps_count', 3)
                ->where('explorer.gold_count', 1)
                ->where('team.slug', 'nusantara-bridges')
                ->has('stamps', 3)
                ->has('categoryProgress.technology')
                ->missing('explorer.email')
                ->missing('explorer.role')
                ->missing('explorer.locale')
                ->missing('explorer.interests'));
    }

    public function test_private_or_unknown_passport_returns_not_found(): void
    {
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $aiko->forceFill(['passport_is_public' => false])->save();

        $this->get("/p/{$aiko->explorer_code}")->assertNotFound();
        $this->get('/p/ACT-2026-9999')->assertNotFound();
    }

    public function test_profile_can_toggle_public_passport_and_updates_shared_prop(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->patch('/profile', [
                'name' => $raka->name,
                'school_name' => $raka->school_name,
                'city' => $raka->city,
                'country_code' => $raka->country_code,
                'locale' => $raka->locale,
                'interests' => $raka->interests_json,
                'passport_is_public' => false,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertFalse($raka->fresh()->passport_is_public);
        $this->get("/p/{$raka->explorer_code}")->assertNotFound();

        $this->actingAs($raka)
            ->get('/profile')
            ->assertInertia(fn (Assert $page) => $page->where('auth.user.passport_is_public', false));

        $this->actingAs($raka)
            ->patch('/profile', [
                'name' => $raka->name,
                'school_name' => $raka->school_name,
                'city' => $raka->city,
                'country_code' => $raka->country_code,
                'locale' => $raka->locale,
                'interests' => $raka->interests_json,
                'passport_is_public' => true,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertTrue($raka->fresh()->passport_is_public);
        $this->get("/p/{$raka->explorer_code}")->assertOk();
    }

    public function test_profile_rejects_invalid_public_passport_value(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->patch('/profile', [
                'name' => $raka->name,
                'school_name' => $raka->school_name,
                'city' => $raka->city,
                'country_code' => $raka->country_code,
                'locale' => $raka->locale,
                'interests' => $raka->interests_json,
                'passport_is_public' => 'sometimes',
            ])
            ->assertSessionHasErrors('passport_is_public');
    }
}
