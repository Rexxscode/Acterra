<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $locale = $request->session()->get('locale', config('app.locale', 'id'));

        if (! in_array($locale, ['id', 'en'], true)) {
            $locale = 'id';
        }

        app()->setLocale($locale);

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role ?? 'explorer',
                    'school_name' => $user->school_name ?? '',
                    'city' => $user->city ?? '',
                    'country_code' => $user->country_code ?? 'ID',
                    'explorer_code' => $user->explorer_code ?? 'ACT-2026-0001',
                    'avatar_url' => $user->avatar_path ? '/storage/'.ltrim($user->avatar_path, '/') : null,
                    'passport_is_public' => (bool) ($user->passport_is_public ?? false),
                    'is_searchable' => (bool) ($user->is_searchable ?? false),
                    'locale' => $user->locale ?? $locale,
                    'interests' => $user->interests_json ?? [],
                    'team_id' => $user->team_id ?? null,
                    'total_points' => $user->total_points ?? 0,
                    'onboarding_completed' => (bool) ($user->onboarding_completed_at ?? false),
                ] : null,
            ],
            'locale' => $locale,
            'notifications' => [
                'unread_count' => fn () => $user
                    ? $user->notifications()->whereNull('read_at')->count()
                    : 0,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'new_stamp' => fn () => $request->session()->get('new_stamp'),
            ],
            'demo_accounts' => config('demo.enabled') ? [
                [
                    'key' => 'explorer_id',
                    'label' => 'Raka Pratama',
                    'role' => 'explorer',
                    'school_name' => 'SMAN 3 Bandung',
                    'country_code' => 'ID',
                ],
                [
                    'key' => 'explorer_intl',
                    'label' => 'Aiko Tanaka',
                    'role' => 'explorer',
                    'school_name' => 'Osaka Senior High',
                    'country_code' => 'JP',
                ],
                [
                    'key' => 'admin',
                    'label' => 'Bu Sari Wijaya',
                    'role' => 'admin',
                    'school_name' => 'Acterra Coordinator',
                    'country_code' => 'ID',
                ],
            ] : [],
        ];
    }
}
