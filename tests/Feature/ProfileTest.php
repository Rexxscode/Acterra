<?php

namespace Tests\Feature;

use App\Actions\InvalidateUserSessionsAction;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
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
        $currentPassword = 'current-password-123';
        $user->update(['password' => $currentPassword]);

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

        $this->assertTrue(Hash::check($currentPassword, $user->fresh()->password));

        $this->actingAs($user)
            ->patch('/profile', [
                ...$base,
                'current_password' => $currentPassword,
                'password' => 'brandnew123',
                'password_confirmation' => 'brandnew123',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertTrue(Hash::check('brandnew123', $user->fresh()->password));
    }

    public function test_password_change_invalidates_stale_sessions_and_rotates_remember_token(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $currentPassword = 'current-password-123';
        $user->forceFill([
            'password' => $currentPassword,
            'remember_token' => 'old-remember-token',
        ])->save();

        $oldHash = $user->password;

        $this->actingAs($user)
            ->patch('/profile', [
                'name' => $user->name,
                'school_name' => $user->school_name,
                'city' => $user->city,
                'country_code' => $user->country_code,
                'locale' => $user->locale,
                'interests' => $user->interests_json,
                'current_password' => $currentPassword,
                'password' => 'brandnew123',
                'password_confirmation' => 'brandnew123',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $user->refresh();
        $this->assertNotSame('old-remember-token', $user->remember_token);
        $this->assertTrue(Hash::check('brandnew123', $user->password));

        $this->get('/passport')->assertOk();

        $this->actingAs($user)
            ->withSession(['password_hash_web' => $oldHash])
            ->get('/passport')
            ->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_profile_password_change_rejects_short_password(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $currentPassword = 'current-password-123';
        $user->update(['password' => $currentPassword]);

        $this->actingAs($user)
            ->patch('/profile', [
                'name' => $user->name,
                'school_name' => $user->school_name,
                'city' => $user->city,
                'country_code' => $user->country_code,
                'locale' => $user->locale,
                'interests' => $user->interests_json,
                'current_password' => $currentPassword,
                'password' => 'short12',
                'password_confirmation' => 'short12',
            ])
            ->assertSessionHasErrors('password');

        $this->assertTrue(Hash::check($currentPassword, $user->fresh()->password));
    }

    public function test_invalidate_sessions_action_deletes_other_database_sessions(): void
    {
        config(['session.driver' => 'database']);
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $otherUser = User::where('email', 'aiko@acterra.demo')->firstOrFail();

        foreach ([
            ['id' => 'current-session', 'user_id' => $user->id],
            ['id' => 'other-session', 'user_id' => $user->id],
            ['id' => 'another-user-session', 'user_id' => $otherUser->id],
        ] as $row) {
            DB::table('sessions')->insert([
                ...$row,
                'ip_address' => '127.0.0.1',
                'user_agent' => 'phpunit',
                'payload' => '',
                'last_activity' => now()->timestamp,
            ]);
        }

        app(InvalidateUserSessionsAction::class)->execute($user, 'current-session');

        $this->assertDatabaseHas('sessions', ['id' => 'current-session']);
        $this->assertDatabaseMissing('sessions', ['id' => 'other-session']);
        $this->assertDatabaseHas('sessions', ['id' => 'another-user-session']);
    }
}
