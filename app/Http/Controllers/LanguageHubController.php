<?php

namespace App\Http\Controllers;

use App\Models\PhraseCard;
use App\Models\PhraseCardLike;
use App\Models\UserPhraseProgress;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LanguageHubController extends Controller
{
    private const CATEGORIES = ['ice_breaker', 'collaboration', 'polite_feedback', 'daily'];

    private const TEXT_FIELDS = [
        'phrase_id',
        'phrase_en',
        'pronunciation_hint',
        'context_id',
        'context_en',
        'culture_tip_id',
        'culture_tip_en',
    ];

    public function index(Request $request): Response
    {
        $user = $request->user();
        $masteredIds = $user
            ? $user->phraseProgress()->pluck('phrase_card_id')->all()
            : [];
        $likedIds = $user
            ? $user->phraseCardLikes()->pluck('phrase_card_id')->all()
            : [];

        $cards = PhraseCard::query()
            ->whereNull('hidden_at')
            ->with('user:id,name,school_name,country_code,avatar_path')
            ->withCount('likes')
            ->orderByRaw("CASE WHEN source = 'curated' THEN 0 ELSE 1 END")
            ->orderBy('id')
            ->get()
            ->map(function (PhraseCard $card) use ($user, $masteredIds, $likedIds): array {
                $isCommunity = $card->source === PhraseCard::SOURCE_COMMUNITY;
                $isOwn = $isCommunity
                    && $user !== null
                    && $card->user_id !== null
                    && (int) $card->user_id === (int) $user->id;
                $author = $isCommunity ? $card->user : null;

                return [
                    'id' => $card->id,
                    'category' => $card->category,
                    'phrase_id' => $card->phrase_id,
                    'phrase_en' => $card->phrase_en,
                    'pronunciation_hint' => $card->pronunciation_hint,
                    'context_id' => $card->context_id,
                    'context_en' => $card->context_en,
                    'culture_tip_id' => $card->culture_tip_id,
                    'culture_tip_en' => $card->culture_tip_en,
                    'is_mastered' => in_array($card->id, $masteredIds, true),
                    'likes_count' => (int) ($card->likes_count ?? 0),
                    'is_liked' => in_array($card->id, $likedIds, true),
                    'user_id' => $card->user_id,
                    'is_own' => $isOwn,
                    'source' => $isCommunity ? PhraseCard::SOURCE_COMMUNITY : PhraseCard::SOURCE_CURATED,
                    'author_name' => $author?->name,
                    'author_school' => $author?->school_name,
                    'author_country_code' => $author?->country_code,
                    'author_avatar_url' => $author?->avatar_path
                        ? '/storage/'.ltrim($author->avatar_path, '/')
                        : null,
                ];
            });

        return Inertia::render('LanguageHub/Index', [
            'cards' => $cards,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateCard($request);

        $request->user()->phraseCards()->create([
            ...$this->normalize($validated),
            'source' => PhraseCard::SOURCE_COMMUNITY,
        ]);

        return back()->with('success', $this->isEn($request)
            ? 'Your community phrase card is live.'
            : 'Kartu ungkapan komunitasmu sudah terbit.');
    }

    public function update(Request $request, PhraseCard $phraseCard): RedirectResponse
    {
        abort_unless($this->ownsCommunityCard($request, $phraseCard), 403);

        $phraseCard->update($this->normalize($this->validateCard($request)));

        return back()->with('success', $this->isEn($request)
            ? 'Phrase card updated.'
            : 'Kartu ungkapan diperbarui.');
    }

    public function destroy(Request $request, PhraseCard $phraseCard): RedirectResponse
    {
        abort_unless($this->ownsCommunityCard($request, $phraseCard), 403);

        $phraseCard->delete();

        return back()->with('success', $this->isEn($request)
            ? 'Phrase card removed.'
            : 'Kartu ungkapan dihapus.');
    }

    public function toggleLike(Request $request, PhraseCard $phraseCard): RedirectResponse
    {
        $userId = $request->user()->id;

        $existing = PhraseCardLike::where('user_id', $userId)
            ->where('phrase_card_id', $phraseCard->id)
            ->first();

        if ($existing) {
            $existing->delete();
        } else {
            PhraseCardLike::create([
                'user_id' => $userId,
                'phrase_card_id' => $phraseCard->id,
            ]);
        }

        return back();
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

    /**
     * @return array<string, string|null>
     */
    private function validateCard(Request $request): array
    {
        $request->merge(
            collect($request->only(self::TEXT_FIELDS))
                ->map(fn ($value) => is_string($value) ? trim($value) : $value)
                ->all(),
        );

        return $request->validate([
            'category' => ['required', 'string', Rule::in(self::CATEGORIES)],
            'phrase_id' => ['required', 'string', 'min:3', 'max:220'],
            'phrase_en' => ['required', 'string', 'min:3', 'max:220'],
            'pronunciation_hint' => ['nullable', 'string', 'max:220'],
            'context_id' => ['required', 'string', 'min:5', 'max:600'],
            'context_en' => ['required', 'string', 'min:5', 'max:600'],
            'culture_tip_id' => ['nullable', 'string', 'max:600'],
            'culture_tip_en' => ['nullable', 'string', 'max:600'],
        ]);
    }

    /**
     * @param  array<string, string|null>  $validated
     * @return array<string, string>
     */
    private function normalize(array $validated): array
    {
        $data = [];

        foreach (self::TEXT_FIELDS as $field) {
            $data[$field] = is_string($validated[$field] ?? null) ? $validated[$field] : '';
        }

        $data['category'] = (string) $validated['category'];

        return $data;
    }

    private function ownsCommunityCard(Request $request, PhraseCard $phraseCard): bool
    {
        $user = $request->user();

        return $user !== null
            && $phraseCard->source === PhraseCard::SOURCE_COMMUNITY
            && $phraseCard->user_id !== null
            && (int) $phraseCard->user_id === (int) $user->id;
    }

    private function isEn(Request $request): bool
    {
        return $request->session()->get('locale') === 'en' || app()->getLocale() === 'en';
    }
}
