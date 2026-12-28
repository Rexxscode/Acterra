<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PhraseCard;
use App\Models\TeamAppreciation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ContentModerationController extends Controller
{
    public function togglePhraseCard(Request $request, PhraseCard $phraseCard): RedirectResponse
    {
        abort_unless($phraseCard->source === PhraseCard::SOURCE_COMMUNITY, 403);

        $hiding = ! $phraseCard->isHidden();
        $phraseCard->hidden_at = $hiding ? now() : null;
        $phraseCard->save();

        ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => $hiding ? 'content.phrase_card_hidden' : 'content.phrase_card_restored',
            'subject_type' => PhraseCard::class,
            'subject_id' => $phraseCard->id,
            'meta_json' => [
                'phrase' => Str::limit($phraseCard->phrase_en, 60),
                'author' => $phraseCard->user?->name,
            ],
        ]);

        return back()->with('success', $this->isEn($request)
            ? ($hiding ? 'Community phrase card hidden.' : 'Community phrase card restored.')
            : ($hiding ? 'Kartu ungkapan komunitas disembunyikan.' : 'Kartu ungkapan komunitas ditampilkan kembali.'));
    }

    public function destroyPhraseCard(Request $request, PhraseCard $phraseCard): RedirectResponse
    {
        abort_unless($phraseCard->source === PhraseCard::SOURCE_COMMUNITY, 403);

        ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => 'content.phrase_card_deleted',
            'subject_type' => PhraseCard::class,
            'subject_id' => $phraseCard->id,
            'meta_json' => [
                'phrase' => Str::limit($phraseCard->phrase_en, 60),
                'author' => $phraseCard->user?->name,
            ],
        ]);

        $phraseCard->delete();

        return back()->with('success', $this->isEn($request)
            ? 'Community phrase card deleted.'
            : 'Kartu ungkapan komunitas dihapus.');
    }

    public function toggleAppreciation(Request $request, TeamAppreciation $teamAppreciation): RedirectResponse
    {
        $hiding = ! $teamAppreciation->isHidden();
        $teamAppreciation->hidden_at = $hiding ? now() : null;
        $teamAppreciation->save();

        ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => $hiding ? 'content.appreciation_hidden' : 'content.appreciation_restored',
            'subject_type' => TeamAppreciation::class,
            'subject_id' => $teamAppreciation->id,
            'meta_json' => $this->appreciationMeta($teamAppreciation),
        ]);

        return back()->with('success', $this->isEn($request)
            ? ($hiding ? 'Team appreciation hidden.' : 'Team appreciation restored.')
            : ($hiding ? 'Apresiasi tim disembunyikan.' : 'Apresiasi tim ditampilkan kembali.'));
    }

    public function destroyAppreciation(Request $request, TeamAppreciation $teamAppreciation): RedirectResponse
    {
        ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => 'content.appreciation_deleted',
            'subject_type' => TeamAppreciation::class,
            'subject_id' => $teamAppreciation->id,
            'meta_json' => $this->appreciationMeta($teamAppreciation),
        ]);

        $teamAppreciation->delete();

        return back()->with('success', $this->isEn($request)
            ? 'Team appreciation deleted.'
            : 'Apresiasi tim dihapus.');
    }

    /**
     * @return array<string, string|null>
     */
    private function appreciationMeta(TeamAppreciation $appreciation): array
    {
        $appreciation->loadMissing(['team:id,name', 'sender:id,name', 'recipient:id,name']);

        return [
            'team' => $appreciation->team?->name,
            'sender' => $appreciation->sender?->name,
            'recipient' => $appreciation->recipient?->name,
            'preview' => Str::limit($appreciation->message, 60),
        ];
    }

    private function isEn(Request $request): bool
    {
        return $request->session()->get('locale') === 'en' || app()->getLocale() === 'en';
    }
}
