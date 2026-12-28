<?php

namespace App\Http\Controllers;

use App\Models\Friendship;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FriendshipController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $friendships = Friendship::query()
            ->where('requester_id', $user->id)
            ->orWhere('addressee_id', $user->id)
            ->get();

        $acceptedIds = $friendships
            ->where('status', Friendship::STATUS_ACCEPTED)
            ->map(fn (Friendship $f) => $f->requester_id === $user->id ? $f->addressee_id : $f->requester_id)
            ->unique()
            ->values()
            ->all();

        $incoming = $friendships
            ->where('status', Friendship::STATUS_PENDING)
            ->where('addressee_id', $user->id)
            ->pluck('requester_id')
            ->values()
            ->all();

        $outgoing = $friendships
            ->where('status', Friendship::STATUS_PENDING)
            ->where('requester_id', $user->id)
            ->pluck('addressee_id')
            ->values()
            ->all();

        $people = $this->peopleMap(array_merge($acceptedIds, $incoming, $outgoing));

        $friendshipIdByOtherId = [];
        foreach ($friendships as $friendship) {
            $otherId = $friendship->requester_id === $user->id
                ? $friendship->addressee_id
                : $friendship->requester_id;
            $friendshipIdByOtherId[$otherId] = $friendship->id;
        }

        $decorate = function (array $ids, string $relationship) use ($people, $friendshipIdByOtherId): array {
            return collect($ids)
                ->map(function (int $id) use ($people, $friendshipIdByOtherId, $relationship) {
                    $person = $people->get($id);

                    if (! $person) {
                        return null;
                    }

                    return [
                        ...$person,
                        'relationship' => $relationship,
                        'friendship_id' => $friendshipIdByOtherId[$id] ?? null,
                    ];
                })
                ->filter()
                ->values()
                ->all();
        };

        return Inertia::render('Friends/Index', [
            'friends' => $decorate($acceptedIds, 'friends'),
            'incoming' => $decorate($incoming, 'pending_in'),
            'outgoing' => $decorate($outgoing, 'pending_out'),
        ]);
    }

    public function search(Request $request): Response
    {
        $user = $request->user();
        $term = trim((string) $request->query('q', ''));

        $results = collect();

        if ($term !== '') {
            $like = '%'.$term.'%';

            $results = User::query()
                ->whereKeyNot($user->id)
                ->where('role', '!=', 'admin')
                ->with('team:id,name,slug')
                ->where(function ($inner) use ($term, $like): void {
                    $inner
                        ->whereRaw('UPPER(explorer_code) = ?', [strtoupper($term)])
                        ->orWhere(function ($searchable) use ($like): void {
                            $searchable->where('is_searchable', true)
                                ->where(function ($fields) use ($like): void {
                                    $fields
                                        ->where('name', 'like', $like)
                                        ->orWhere('school_name', 'like', $like)
                                        ->orWhere('city', 'like', $like);
                                });
                        });
                })
                ->orderBy('name')
                ->take(40)
                ->get();
        }

        $existing = Friendship::query()
            ->where('requester_id', $user->id)
            ->orWhere('addressee_id', $user->id)
            ->get();

        $stateByUserId = [];
        $friendshipIdByUserId = [];
        foreach ($existing as $friendship) {
            $otherId = $friendship->requester_id === $user->id
                ? $friendship->addressee_id
                : $friendship->requester_id;

            $friendshipIdByUserId[$otherId] = $friendship->id;

            if ($friendship->status === Friendship::STATUS_ACCEPTED) {
                $stateByUserId[$otherId] = 'friends';
            } elseif ($friendship->requester_id === $user->id) {
                $stateByUserId[$otherId] = 'pending_out';
            } else {
                $stateByUserId[$otherId] = 'pending_in';
            }
        }

        return Inertia::render('Friends/Index', [
            'friends' => [],
            'incoming' => [],
            'outgoing' => [],
            'searchTerm' => $term,
            'searchResults' => $results->map(function (User $candidate) use ($stateByUserId, $friendshipIdByUserId): array {
                $searchable = (bool) $candidate->is_searchable;

                return [
                    'id' => $candidate->id,
                    'name' => $candidate->name,
                    'school_name' => $searchable ? ($candidate->school_name ?? '') : null,
                    'city' => $searchable ? ($candidate->city ?? '') : null,
                    'country_code' => $searchable ? ($candidate->country_code ?? 'ID') : null,
                    'explorer_code' => $candidate->explorer_code,
                    'avatar_url' => $candidate->avatar_path ? '/storage/'.ltrim($candidate->avatar_path, '/') : null,
                    'team_name' => $candidate->team?->name,
                    'team_slug' => $candidate->team?->slug,
                    'total_points' => (int) $candidate->total_points,
                    'passport_is_public' => (bool) $candidate->passport_is_public,
                    'is_searchable' => $searchable,
                    'relationship' => $stateByUserId[$candidate->id] ?? 'none',
                    'friendship_id' => $friendshipIdByUserId[$candidate->id] ?? null,
                ];
            })->values()->all(),
        ]);
    }

    public function store(Request $request, NotificationService $notifications): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $target = User::findOrFail($validated['user_id']);

        if ((int) $target->id === (int) $user->id) {
            throw ValidationException::withMessages([
                'user_id' => $this->isEn($request) ? 'You cannot add yourself.' : 'Kamu tidak bisa menambahkan diri sendiri.',
            ]);
        }

        if ($target->isAdmin()) {
            throw ValidationException::withMessages([
                'user_id' => $this->isEn($request) ? 'Admins cannot be added as friends.' : 'Admin tidak bisa ditambahkan sebagai teman.',
            ]);
        }

        $existing = Friendship::between($user->id, $target->id);

        if ($existing) {
            if ($existing->status === Friendship::STATUS_ACCEPTED) {
                return back()->with('success', $this->isEn($request) ? 'You are already friends.' : 'Kalian sudah berteman.');
            }

            if ($existing->requester_id === $target->id) {
                // They already dispatched an invite; accept it directly.
                $existing->update(['status' => Friendship::STATUS_ACCEPTED]);

                $notifications->notify($target, 'friend_accepted', [
                    'kind' => 'friend_accepted',
                    'actor_id' => $user->id,
                    'actor_name' => $user->name,
                    'actor_explorer_code' => $user->explorer_code,
                    'url' => '/friends',
                ]);

                return back()->with('success', $this->isEn($request) ? 'Friend request accepted.' : 'Permintaan pertemanan diterima.');
            }

            return back()->with('success', $this->isEn($request) ? 'Friend request already sent.' : 'Permintaan pertemanan sudah dikirim.');
        }

        Friendship::create([
            'requester_id' => $user->id,
            'addressee_id' => $target->id,
            'status' => Friendship::STATUS_PENDING,
        ]);

        $notifications->notify($target, 'friend_request', [
            'kind' => 'friend_request',
            'actor_id' => $user->id,
            'actor_name' => $user->name,
            'actor_school' => $user->school_name,
            'actor_explorer_code' => $user->explorer_code,
            'url' => '/friends',
        ]);

        return back()->with('success', $this->isEn($request) ? 'Friend request sent.' : 'Permintaan pertemanan terkirim.');
    }

    public function accept(Request $request, Friendship $friendship, NotificationService $notifications): RedirectResponse
    {
        $user = $request->user();

        abort_unless(
            (int) $friendship->addressee_id === (int) $user->id
                && $friendship->status === Friendship::STATUS_PENDING,
            403,
        );

        $friendship->update(['status' => Friendship::STATUS_ACCEPTED]);

        $requester = User::find($friendship->requester_id);

        if ($requester) {
            $notifications->notify($requester, 'friend_accepted', [
                'kind' => 'friend_accepted',
                'actor_id' => $user->id,
                'actor_name' => $user->name,
                'actor_explorer_code' => $user->explorer_code,
                'url' => '/friends',
            ]);
        }

        return back()->with('success', $this->isEn($request) ? 'Friend request accepted.' : 'Permintaan pertemanan diterima.');
    }

    public function decline(Request $request, Friendship $friendship): RedirectResponse
    {
        $user = $request->user();

        abort_unless(
            (int) $friendship->addressee_id === (int) $user->id
                && $friendship->status === Friendship::STATUS_PENDING,
            403,
        );

        $friendship->delete();

        return back()->with('success', $this->isEn($request) ? 'Friend request declined.' : 'Permintaan pertemanan ditolak.');
    }

    public function cancel(Request $request, Friendship $friendship): RedirectResponse
    {
        $user = $request->user();

        abort_unless(
            (int) $friendship->requester_id === (int) $user->id
                && $friendship->status === Friendship::STATUS_PENDING,
            403,
        );

        $friendship->delete();

        return back()->with('success', $this->isEn($request) ? 'Friend request cancelled.' : 'Permintaan pertemanan dibatalkan.');
    }

    public function destroy(Request $request, Friendship $friendship): RedirectResponse
    {
        $user = $request->user();

        abort_unless(
            in_array($user->id, [$friendship->requester_id, $friendship->addressee_id], true)
                && $friendship->status === Friendship::STATUS_ACCEPTED,
            403,
        );

        $friendship->delete();

        return back()->with('success', $this->isEn($request) ? 'Friend removed.' : 'Teman dihapus.');
    }

    /**
     * @param  array<int, int>  $ids
     * @return Collection<int, User>
     */
    private function peopleMap(array $ids): Collection
    {
        if ($ids === []) {
            return collect();
        }

        return User::query()
            ->whereIn('id', $ids)
            ->with('team:id,name,slug')
            ->get()
            ->keyBy('id')
            ->map(fn (User $person) => [
                'id' => $person->id,
                'name' => $person->name,
                'school_name' => $person->school_name ?? '',
                'city' => $person->city ?? '',
                'country_code' => $person->country_code ?? 'ID',
                'explorer_code' => $person->explorer_code,
                'avatar_url' => $person->avatar_path ? '/storage/'.ltrim($person->avatar_path, '/') : null,
                'team_name' => $person->team?->name,
                'team_slug' => $person->team?->slug,
                'total_points' => (int) $person->total_points,
                'passport_is_public' => (bool) $person->passport_is_public,
            ]);
    }

    private function isEn(Request $request): bool
    {
        return $request->session()->get('locale') === 'en' || app()->getLocale() === 'en';
    }
}
