<?php

namespace App\Http\Controllers;

use App\Actions\InvalidateUserSessionsAction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Index');
    }

    public function update(Request $request, InvalidateUserSessionsAction $invalidateSessions): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'school_name' => ['required', 'string', 'max:140'],
            'city' => ['required', 'string', 'max:100'],
            'country_code' => ['required', 'string', 'in:ID,JP,MY,SG,AU,PH'],
            'locale' => ['required', 'in:id,en'],
            'interests' => ['required', 'array', 'min:1', 'max:3'],
            'interests.*' => ['in:technology,language,leadership'],
            'passport_is_public' => ['sometimes', 'boolean'],
            'is_searchable' => ['sometimes', 'boolean'],
            'current_password' => ['nullable', 'required_with:password', 'current_password'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ]);

        $user = $request->user();
        $passwordChanged = ! empty($validated['password']);

        $updates = [
            'name' => $validated['name'],
            'school_name' => $validated['school_name'],
            'city' => $validated['city'],
            'country_code' => $validated['country_code'],
            'locale' => $validated['locale'],
            'interests_json' => array_values(array_unique($validated['interests'])),
        ];

        if (array_key_exists('passport_is_public', $validated)) {
            $updates['passport_is_public'] = (bool) $validated['passport_is_public'];
        }

        if (array_key_exists('is_searchable', $validated)) {
            $updates['is_searchable'] = (bool) $validated['is_searchable'];
        }

        if ($passwordChanged) {
            $updates['password'] = $validated['password'];
        }

        $user->update($updates);

        if ($passwordChanged) {
            $invalidateSessions->execute($user, $request->session()->getId());
            $request->session()->regenerate();
        }

        $request->session()->put('locale', $validated['locale']);

        return back()->with(
            'success',
            $validated['locale'] === 'en' ? 'Profile updated.' : 'Profil diperbarui.',
        );
    }

    public function updateAvatar(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $user = $request->user();
        $disk = Storage::disk('public');
        $previous = $user->avatar_path;

        $path = $validated['avatar']->store('avatars', 'public');
        $user->forceFill(['avatar_path' => $path])->save();

        if ($previous && $previous !== $path) {
            $disk->delete($previous);
        }

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with('success', $isEn ? 'Profile photo updated.' : 'Foto profil diperbarui.');
    }

    public function destroyAvatar(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
            $user->forceFill(['avatar_path' => null])->save();
        }

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with('success', $isEn ? 'Profile photo removed.' : 'Foto profil dihapus.');
    }
}
