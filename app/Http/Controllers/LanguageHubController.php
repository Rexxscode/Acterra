<?php

namespace App\Http\Controllers;

use App\Models\PhraseCard;
use App\Models\UserPhraseProgress;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LanguageHubController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $masteredIds = $user
            ? $user->phraseProgress()->pluck('phrase_card_id')->all()
            : [];

        $cards = PhraseCard::orderBy('id')->get()->map(fn (PhraseCard $c) => [
            'id' => $c->id,
            'category' => $c->category,
            'phrase_id' => $c->phrase_id,
            'phrase_en' => $c->phrase_en,
            'pronunciation_hint' => $c->pronunciation_hint,
            'context_id' => $c->context_id,
            'context_en' => $c->context_en,
            'culture_tip_id' => $c->culture_tip_id,
            'culture_tip_en' => $c->culture_tip_en,
            'is_mastered' => in_array($c->id, $masteredIds, true),
        ]);

        return Inertia::render('LanguageHub/Index', [
            'cards' => $cards,
        ]);
    }

    public function mergeMastery(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'max:200'],
            'ids.*' => ['integer'],
        ]);

        $validIds = PhraseCard::whereIn('id', $validated['ids'])->pluck('id');

        foreach ($validIds as $phraseCardId) {
            UserPhraseProgress::firstOrCreate(
                [
                    'user_id' => $request->user()->id,
                    'phrase_card_id' => $phraseCardId,
                ],
                ['mastered_at' => now()],
            );
        }

        return back();
    }

    public function toggleMaster(Request $request, PhraseCard $phraseCard): RedirectResponse
    {
        $user = $request->user();

        $existing = UserPhraseProgress::where('user_id', $user->id)
            ->where('phrase_card_id', $phraseCard->id)
            ->first();

        if ($existing) {
            $existing->delete();
        } else {
            UserPhraseProgress::create([
                'user_id' => $user->id,
                'phrase_card_id' => $phraseCard->id,
                'mastered_at' => now(),
            ]);
        }

        return back();
    }
}
