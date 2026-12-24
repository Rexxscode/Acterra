<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthPasswordTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_login_is_throttled_after_five_failed_attempts(): void
    {
        $payload = [
            'email' => 'raka@acterra.demo',
            'password' => 'wrong-password',
        ];

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->post('/login', $payload)->assertRedirect();
        }

        $this->post('/login', $payload)->assertStatus(429);
        $this->assertGuest();
    }

    public function test_demo_login_throttle_bucket_does_not_block_login(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $user->update(['password' => 'known-password-123']);

        for ($attempt = 1; $attempt <= 10; $attempt++) {
            $this->post('/demo-login/invalid-key')->assertNotFound();
        }

        $this->post('/demo-login/invalid-key')->assertStatus(429);

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'known-password-123',
        ])->assertRedirect('/passport');

        $this->assertAuthenticatedAs($user);
    }

    public function test_login_throttle_bucket_is_scoped_by_email(): void
    {
        $failed = [
            'email' => 'raka@acterra.demo',
            'password' => 'wrong-password',
        ];

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->post('/login', $failed)->assertRedirect();
        }
        $this->post('/login', $failed)->assertStatus(429);

        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $aiko->update(['password' => 'known-password-123']);

        $this->post('/login', [
            'email' => 'aiko@acterra.demo',
            'password' => 'known-password-123',
        ])->assertRedirect('/passport');

        $this->assertAuthenticatedAs($aiko);
    }

    public function test_forgot_password_page_renders_and_sends_reset_notification(): void
    {
        Notification::fake();

        $this->get('/forgot-password')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/ForgotPassword'));

        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->post('/forgot-password', ['email' => $user->email])
            ->assertRedirect()
            ->assertSessionHas('success');

        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_forgot_password_response_does_not_reveal_whether_email_exists(): void
    {
        Notification::fake();
        $known = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->post('/forgot-password', ['email' => $known->email])
            ->assertRedirect()
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        $knownMessage = session('success');
        Notification::assertSentTo($known, ResetPassword::class);

        $this->post('/forgot-password', ['email' => 'nobody@acterra.demo'])
            ->assertRedirect()
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        $this->assertSame($knownMessage, session('success'));
    }

    public function test_password_reset_link_uses_configured_app_url_and_ignores_host_header(): void
    {
        Notification::fake();
        config(['app.url' => 'https://acterra.example']);

        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->withHeaders(['Host' => 'evil.example'])
            ->post('/forgot-password', ['email' => $user->email])
            ->assertRedirect()
            ->assertSessionHas('success');

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user): bool {
            $url = $notification->toMail($user)->actionUrl;

            return $url === 'https://acterra.example/reset-password/'.$notification->token.'?email='.urlencode($user->email);
        });
    }

    public function test_reset_password_updates_password_with_a_valid_token(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $user->forceFill(['remember_token' => 'old-remember-token'])->save();
        $originalHash = $user->password;
        $token = Password::createToken($user);

        $this->get("/reset-password/{$token}?email={$user->email}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/ResetPassword')
                ->where('token', $token)
                ->where('email', $user->email));

        $this->post('/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'newsecret123',
            'password_confirmation' => 'newsecret123',
        ])
            ->assertRedirect('/login')
            ->assertSessionHas('success');

        $this->assertTrue(Hash::check('newsecret123', $user->fresh()->password));
        $this->assertNotSame($originalHash, $user->fresh()->password);
        $this->assertNotSame('old-remember-token', $user->fresh()->remember_token);

        $staleOwner = $user->fresh();
        $this->actingAs($staleOwner)
            ->withSession(['password_hash_web' => $originalHash])
            ->get('/passport')
            ->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_reset_password_rejects_password_shorter_than_eight_characters(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $token = Password::createToken($user);

        $this->post('/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'short12',
            'password_confirmation' => 'short12',
        ])->assertSessionHasErrors('password');

        $user->refresh();
        $this->assertFalse(Hash::check('short12', $user->password));
    }

    public function test_reset_password_rejects_an_invalid_token(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $originalHash = $user->password;

        $this->post('/reset-password', [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'newsecret123',
            'password_confirmation' => 'newsecret123',
        ])
            ->assertRedirect()
            ->assertSessionHasErrors('email');

        $this->assertSame($originalHash, $user->fresh()->password);
    }
}
