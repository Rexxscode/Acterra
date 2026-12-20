<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DemoAuthController extends Controller
{
    private const DEMO_EMAILS = [
        'explorer_id' => 'raka@acterra.demo',
        'explorer_intl' => 'aiko@acterra.demo',
        'admin' => 'mentor@acterra.demo',
    ];

    public function switch(Request $request, string $key): RedirectResponse
    {
        abort_unless(array_key_exists($key, self::DEMO_EMAILS), 404);

        $user = User::where('email', self::DEMO_EMAILS[$key])->first();
        if (! $user) {
            return redirect('/')->with('error', 'Demo accounts are not seeded yet. Run php artisan db:seed.');
        }

        Auth::login($user, true);
        $request->session()->regenerate();
        $request->session()->put('locale', $user->locale ?: 'id');

        $message = $user->locale === 'en'
            ? "Signed in as {$user->name} ({$user->role})."
            : "Masuk sebagai {$user->name} ({$user->role}).";

        return redirect($user->isAdmin() ? '/admin' : '/missions')->with('success', $message);
    }
}
