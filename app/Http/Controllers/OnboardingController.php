<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function show(Request $request): Response
    {
        return Inertia::render('Onboarding/Index');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'in:id,en'],
            'school_name' => ['required', 'string', 'max:140'],
            'city' => ['required', 'string', 'max:100'],
            'country_code' => ['required', 'in:ID,JP,MY,SG,AU,PH'],
            'interests' => ['required', 'array', 'min:1', 'max:3'],
            'interests.*' => ['in:technology,language,leadership'],
        ]);

        $user = $request->user();
        $user->update([
            'locale' => $validated['locale'],
            'school_name' => $validated['school_name'],
            'city' => $validated['city'],
            'country_code' => $validated['country_code'],
            'interests_json' => array_values(array_unique($validated['interests'])),
            'onboarding_completed_at' => now(),
        ]);

        $request->session()->put('locale', $validated['locale']);

        return redirect('/missions')->with(
            'success',
            $validated['locale'] === 'en'
                ? 'Your Expedition Compass is set! Here are your recommended starter missions.'
                : 'Kompas Ekspedisimu siap! Ini rekomendasi misi pertamamu.',
        );
    }
}
