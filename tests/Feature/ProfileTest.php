<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_profile_page_requires_authentication(): void
    {
        $this->get('/profile')->assertRedirect('/login');
    }

    public function test_profile_page_renders_for_authenticated_user(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($user)
            ->get('/profile')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Profile/Index'));
    }

    public function test_profile_update_persists_identity_and_locale(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($user)
            ->patch('/profile', [
                'name' => 'Raka Pratama Putra',
                'school_name' => 'SMAN 1 Bogor',
                'city' => 'Bogor',
                'country_code' => 'PH',
                'locale' => 'en',
                'interests' => ['leadership', 'language'],
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $user->refresh();

        $this->assertSame('Raka Pratama Putra', $user->name);
        $this->assertSame('SMAN 1 Bogor', $user->school_name);
        $this->assertSame('Bogor', $user->city);
        $this->assertSame('PH', $user->country_code);
        $this->assertSame('en', $user->locale);
        $this->assertSame(['leadership', 'language'], $user->interests_json);
        $this->assertSame('en', session('locale'));
    }

    public function test_profile_update_requires_at_least_one_interest(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($user)
            ->patch('/profile', [
                'name' => $user->name,
                'school_name' => $user->school_name,
                'city' => $user->city,
                'country_code' => $user->country_code,
                'locale' => $user->locale,
                'interests' => [],
            ])
            ->assertSessionHasErrors('interests');
    }

    public function test_password_change_requires_correct_current_password(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $base = [
            'name' => $user->name,
            'school_name' => $user->school_name,
            'city' => $user->city,
            'country_code' => $user->country_code,
            'locale' => $user->locale,
            'interests' => $user->interests_json,
        ];

        $this->actingAs($user)
            ->patch('/profile', [
                ...$base,
                'current_password' => 'wrong-password',
                'password' => 'brandnew123',
                'password_confirmation' => 'brandnew123',
            ])
            ->assertSessionHasErrors('current_password');

        $this->assertTrue(Hash::check('acterra2026', $user->fresh()->password));

        $this->actingAs($user)
            ->patch('/profile', [
                ...$base,
                'current_password' => 'acterra2026',
                'password' => 'brandnew123',
                'password_confirmation' => 'brandnew123',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertTrue(Hash::check('brandnew123', $user->fresh()->password));
    }
}
