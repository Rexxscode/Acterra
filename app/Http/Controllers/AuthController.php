<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(Request $request): Response
    {
        $redirect = (string) $request->query('redirect', '');
        if ($redirect !== '' && str_starts_with($redirect, '/') && ! str_starts_with($redirect, '//')) {
            redirect()->setIntendedUrl($redirect);
        }

        return Inertia::render('Auth/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials, true)) {
            return back()->withErrors([
                'email' => $request->session()->get('locale') === 'en'
                    ? 'Invalid email or password.'
                    : 'Email atau kata sandi tidak cocok.',
            ])->onlyInput('email');
        }

        $request->session()->regenerate();
        $user = $request->user();
        $request->session()->put('locale', $user->locale ?: 'id');

        if ($user->isAdmin()) {
            return redirect()->intended('/admin');
        }

        if (! $user->onboarding_completed_at) {
            return redirect('/onboarding');
        }

        return redirect()->intended('/passport');
    }

    public function showRegister(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
            'school_name' => ['required', 'string', 'max:140'],
            'city' => ['required', 'string', 'max:100'],
            'country_code' => ['required', 'string', 'in:ID,JP,MY,SG,AU,PH'],
        ]);

        $locale = $request->session()->get('locale', 'id');

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => 'explorer',
            'school_name' => $validated['school_name'],
            'city' => $validated['city'],
            'country_code' => $validated['country_code'],
            'explorer_code' => User::generateExplorerCode(),
            'locale' => in_array($locale, ['id', 'en'], true) ? $locale : 'id',
            'interests_json' => ['technology', 'language'],
            'total_points' => 0,
        ]);

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect('/onboarding');
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendResetLink(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $isEn = $request->session()->get('locale') === 'en';
        $status = Password::sendResetLink($validated);

        if ($status === Password::RESET_LINK_SENT) {
            return back()->with(
                'success',
                $isEn
                    ? 'If that email is registered, a password reset link has been sent.'
                    : 'Jika email terdaftar, tautan reset kata sandi sudah dikirim.',
            );
        }

        return back()->withErrors([
            'email' => $isEn
                ? 'We could not send a reset link to that email right now. Please wait a minute and try again.'
                : 'Tautan reset tidak dapat dikirim ke email tersebut saat ini. Tunggu satu menit lalu coba lagi.',
        ])->onlyInput('email');
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $status = Password::reset(
            $validated,
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => $password,
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            },
        );

        $isEn = $request->session()->get('locale') === 'en';

        if ($status !== Password::PASSWORD_RESET) {
            return back()->withErrors([
                'email' => $isEn
                    ? 'This password reset link is invalid or has expired.'
                    : 'Tautan reset kata sandi tidak valid atau sudah kedaluwarsa.',
            ])->onlyInput('email');
        }

        return redirect('/login')->with(
            'success',
            $isEn ? 'Password updated. Please sign in.' : 'Kata sandi diperbarui. Silakan masuk.',
        );
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
