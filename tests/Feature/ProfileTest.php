<?php

namespace Tests\Feature;

use App\Actions\InvalidateUserSessionsAction;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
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

    public function test_profile_update_persists_searchable_preference_and_defaults_to_false(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $this->assertFalse((bool) $user->is_searchable);

        $this->actingAs($user)
            ->get('/profile')
            ->assertInertia(fn (Assert $page) => $page->where('auth.user.is_searchable', false));

        $base = [
            'name' => $user->name,
            'school_name' => $user->school_name,
            'city' => $user->city,
            'country_code' => $user->country_code,
            'locale' => $user->locale,
            'interests' => $user->interests_json,
        ];

        $this->actingAs($user)
            ->patch('/profile', [...$base, 'is_searchable' => true])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertTrue((bool) $user->fresh()->is_searchable);

        $this->actingAs($user)
            ->get('/profile')
            ->assertInertia(fn (Assert $page) => $page->where('auth.user.is_searchable', true));

        $this->actingAs($user)
            ->patch('/profile', [...$base, 'is_searchable' => false])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertFalse((bool) $user->fresh()->is_searchable);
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

    public function test_profile_avatar_upload_stores_file_and_exposes_url_in_shared_props(): void
    {
        Storage::fake('public');
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $file = UploadedFile::fake()->image('avatar.jpg', 256, 256);

        $this->actingAs($user)
            ->post('/profile/avatar', ['avatar' => $file])
            ->assertRedirect();

        $path = $user->fresh()->avatar_path;
        $this->assertNotNull($path);
        $this->assertStringStartsWith('avatars/', $path);
        Storage::disk('public')->assertExists($path);

        $this->actingAs($user)
            ->get('/profile')
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.avatar_url', '/storage/'.$path));
    }

    public function test_profile_avatar_replace_deletes_previous_file(): void
    {
        Storage::fake('public');
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($user)
            ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->image('first.png', 256, 256)])
            ->assertRedirect();

        $first = $user->fresh()->avatar_path;
        Storage::disk('public')->assertExists($first);

        $this->actingAs($user)
            ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->image('second.webp', 256, 256)])
            ->assertRedirect();

        $second = $user->fresh()->avatar_path;
        $this->assertNotSame($first, $second);
        Storage::disk('public')->assertExists($second);
        Storage::disk('public')->assertMissing($first);
    }

    public function test_profile_avatar_remove_deletes_file_and_clears_column(): void
    {
        Storage::fake('public');
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($user)
            ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->image('avatar.png', 256, 256)])
            ->assertRedirect();
        $path = $user->fresh()->avatar_path;

        $this->actingAs($user)
            ->delete('/profile/avatar')
            ->assertRedirect();

        $this->assertNull($user->fresh()->avatar_path);
        Storage::disk('public')->assertMissing($path);

        $this->actingAs($user)
            ->get('/profile')
            ->assertInertia(fn (Assert $page) => $page->where('auth.user.avatar_url', null));
    }

    public function test_profile_avatar_rejects_non_image_and_oversized_files(): void
    {
        Storage::fake('public');
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($user)
            ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->create('doc.pdf', 10, 'application/pdf')])
            ->assertSessionHasErrors('avatar');

        $this->actingAs($user)
            ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->image('huge.png')->size(3072)])
            ->assertSessionHasErrors('avatar');

        $this->assertNull($user->fresh()->avatar_path);
    }

    public function test_profile_avatar_requires_authentication(): void
    {
        $this->post('/profile/avatar', ['avatar' => UploadedFile::fake()->image('avatar.jpg')])
            ->assertRedirect('/login');
        $this->delete('/profile/avatar')->assertRedirect('/login');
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
