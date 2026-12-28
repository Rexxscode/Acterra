<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if ($this->app->runningInConsole()) {
            $appUrl = rtrim((string) config('app.url'), '/');

            if ($appUrl !== '') {
                URL::forceRootUrl($appUrl);

                if (str_starts_with($appUrl, 'https://')) {
                    URL::forceScheme('https');
                }
            }
        }

        ResetPassword::createUrlUsing(function (User $notifiable, string $token): string {
            $path = route('password.reset', [
                'token' => $token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ], false);

            return rtrim((string) config('app.url'), '/').'/'.ltrim($path, '/');
        });

        RateLimiter::for('login', function (Request $request): Limit {
            return Limit::perMinute(5)->by($this->emailThrottleKey($request).'|'.$request->ip());
        });

        RateLimiter::for('register', function (Request $request): Limit {
            return Limit::perMinute(5)->by($this->emailThrottleKey($request).'|'.$request->ip());
        });

        RateLimiter::for('password-email', function (Request $request): Limit {
            return Limit::perMinute(5)->by($this->emailThrottleKey($request).'|'.$request->ip());
        });

        RateLimiter::for('password-reset', function (Request $request): Limit {
            return Limit::perMinute(5)->by($this->emailThrottleKey($request).'|'.$request->ip());
        });

        RateLimiter::for('demo-login', function (Request $request): Limit {
            return Limit::perMinute(10)->by('demo|'.$request->ip());
        });

        RateLimiter::for('profile-update', function (Request $request): Limit {
            return Limit::perMinute(20)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('team-logo', function (Request $request): Limit {
            return Limit::perMinute(20)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('team-write', function (Request $request): Limit {
            return Limit::perMinute(20)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('friendships', function (Request $request): Limit {
            return Limit::perMinute(30)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('notifications', function (Request $request): Limit {
            return Limit::perMinute(60)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('language-hub-write', function (Request $request): Limit {
            return Limit::perMinute(20)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('public-passport', function (Request $request): Limit {
            return Limit::perMinute(30)->by('public-passport|'.$request->ip());
        });

        RateLimiter::for('public-attachment', function (Request $request): Limit {
            return Limit::perMinute(60)->by('public-attachment|'.$request->ip());
        });

        RateLimiter::for('onboarding', function (Request $request): Limit {
            return Limit::perMinute(20)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('mission-write', function (Request $request): Limit {
            return Limit::perMinute(30)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('team-membership', function (Request $request): Limit {
            return Limit::perMinute(20)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('team-appreciation', function (Request $request): Limit {
            return Limit::perMinute(20)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('friends-search', function (Request $request): Limit {
            return Limit::perMinute(60)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('locale-write', function (Request $request): Limit {
            return Limit::perMinute(30)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('admin-write', function (Request $request): Limit {
            return Limit::perMinute(60)->by(($request->user()?->id ?? 'guest').'|'.$request->ip());
        });

        RateLimiter::for('ai-chat', function (Request $request): Limit {
            $user = $request->user();
            if ($user) {
                return Limit::perMinute(20)->by('ai-chat|user|'.$user->id);
            }

            $sessionId = $request->hasSession() ? $request->session()->getId() : '';

            return Limit::perMinute(20)->by('ai-chat|guest|'.hash('sha256', $sessionId.'|'.$request->ip()));
        });
    }

    private function emailThrottleKey(Request $request): string
    {
        $email = $request->input('email');

        return is_string($email) ? Str::lower(trim($email)) : '';
    }
}
