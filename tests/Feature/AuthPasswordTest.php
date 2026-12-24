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

    public function test_reset_password_updates_password_with_a_valid_token(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();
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
        $this->assertFalse(Hash::check('acterra2026', $user->fresh()->password));
    }

    public function test_reset_password_rejects_an_invalid_token(): void
    {
        $user = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->post('/reset-password', [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'newsecret123',
            'password_confirmation' => 'newsecret123',
        ])
            ->assertRedirect()
            ->assertSessionHasErrors('email');

        $this->assertTrue(Hash::check('acterra2026', $user->fresh()->password));
    }
}
