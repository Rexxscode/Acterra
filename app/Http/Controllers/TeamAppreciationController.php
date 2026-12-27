<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Team;
use App\Models\TeamAppreciation;
use App\Services\NotificationService;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class TeamAppreciationController extends Controller
{
    public function store(Request $request, Team $team): RedirectResponse
    {
        $sender = $request->user();
        $isEn = $request->session()->get('locale') === 'en';

        if ($sender->team_id !== $team->id) {
            abort(403);
        }

        $validated = $request->validate([
            'recipient_id' => ['required', 'integer', 'exists:users,id'],
            'message' => ['required', 'string', 'min:3', 'max:240'],
        ]);

        $recipientId = (int) $validated['recipient_id'];

        if ($recipientId === $sender->id) {
            throw ValidationException::withMessages([
                'recipient_id' => $isEn
                    ? 'Pick a teammate to appreciate.'
                    : 'Pilih anggota tim lain untuk diapresiasi.',
            ]);
        }

        $recipient = $team->members()->whereKey($recipientId)->first();
        if (! $recipient) {
            throw ValidationException::withMessages([
                'recipient_id' => $isEn
                    ? 'That explorer is not a member of this team.'
                    : 'Penjelajah itu bukan anggota tim ini.',
            ]);
        }

        $alreadySentMessage = $isEn
            ? 'You already appreciated this teammate.'
            : 'Kamu sudah memberi apresiasi ke anggota ini.';

        try {
            $appreciation = TeamAppreciation::firstOrCreate(
                [
                    'team_id' => $team->id,
                    'sender_id' => $sender->id,
                    'recipient_id' => $recipient->id,
                ],
                [
                    'message' => trim($validated['message']),
                ],
            );
        } catch (QueryException) {
            throw ValidationException::withMessages(['recipient_id' => $alreadySentMessage]);
        }

        if (! $appreciation->wasRecentlyCreated) {
            throw ValidationException::withMessages(['recipient_id' => $alreadySentMessage]);
        }

        ActivityLog::create([
            'actor_id' => $sender->id,
            'action' => 'team.cosigned',
            'subject_type' => TeamAppreciation::class,
            'subject_id' => $appreciation->id,
            'meta_json' => [
                'explorer' => $sender->name,
                'recipient' => $recipient->name,
                'team' => $team->name,
            ],
        ]);

        app(NotificationService::class)->notify($recipient, 'appreciation_received', [
            'kind' => 'appreciation_received',
            'actor_id' => $sender->id,
            'actor_name' => $sender->name,
            'team_name' => $team->name,
            'team_slug' => $team->slug,
            'message' => Str::limit(trim($validated['message']), 120),
            'url' => "/teams/{$team->slug}",
        ]);

        return back()->with(
            'success',
            $isEn
                ? "Appreciation sent to {$recipient->name}"
                : "Apresiasi terkirim untuk {$recipient->name}",
        );
    }
}
