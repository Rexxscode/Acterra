<?php

namespace App\Http\Controllers;

use App\Actions\JoinOrCreateTeamAction;
use App\Models\ActivityLog;
use App\Models\Team;
use App\Models\TeamAppreciation;
use App\Models\TeamJoinRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function index(): Response
    {
        $teams = Team::query()
            ->active()
            ->withGrowth()
            ->with([
                'members' => fn ($q) => $q->select('id', 'team_id', 'school_name', 'country_code'),
                'stamps' => fn ($q) => $q
                    ->with(['mission:id,category', 'user:id,school_name,country_code']),
            ])
            ->orderByDesc('total_points')
            ->orderBy('id')
            ->get()
            ->map(fn (Team $team) => $this->serializeTeam($team, false))
            ->values();

        return Inertia::render('Teams/Index', [
            'teams' => $teams,
        ]);
    }

    public function show(Request $request, Team $team): Response
    {
        abort_if($team->isDisbanded(), 404);

        $team = Team::query()
            ->active()
            ->withGrowth()
            ->with([
                'leader:id,name',
                'members' => fn ($q) => $q
                    ->withCount('stamps as stamps_count')
                    ->orderByDesc('total_points')
                    ->orderBy('id'),
                'appreciations' => fn ($q) => $q->whereNull('hidden_at')->with(['sender:id,name', 'recipient:id,name'])->latest()->take(12),
                'stamps' => fn ($q) => $q
                    ->with(['mission:id,category', 'user:id,school_name,country_code']),
            ])
            ->findOrFail($team->id);

        $viewer = $request->user();
        $payload = $this->serializeTeam($team, true);
        $payload['appreciated_recipient_ids'] = $viewer
            ? TeamAppreciation::where('team_id', $team->id)
                ->where('sender_id', $viewer->id)
                ->pluck('recipient_id')
                ->all()
            : [];

        $payload['my_join_request'] = null;
        if ($viewer) {
            $mine = TeamJoinRequest::query()
                ->where('team_id', $team->id)
                ->where('user_id', $viewer->id)
                ->where('status', TeamJoinRequest::STATUS_PENDING)
                ->latest('id')
                ->first();

            if ($mine) {
                $payload['my_join_request'] = [
                    'id' => $mine->id,
                    'message' => $mine->message,
                    'created_at' => $mine->created_at?->toIso8601String(),
                ];
            }
        }

        $payload['join_requests'] = [];
        if ($viewer && (int) $viewer->id === (int) $team->leader_id) {
            $payload['join_requests'] = TeamJoinRequest::query()
                ->where('team_id', $team->id)
                ->where('status', TeamJoinRequest::STATUS_PENDING)
                ->with(['user' => fn ($q) => $q->withCount('stamps as stamps_count')])
                ->latest('id')
                ->get()
                ->filter(fn (TeamJoinRequest $jr) => $jr->user !== null)
                ->map(fn (TeamJoinRequest $jr) => [
                    'id' => $jr->id,
                    'message' => $jr->message,
                    'created_at' => $jr->created_at?->toIso8601String(),
                    'user' => [
                        'id' => $jr->user->id,
                        'name' => $jr->user->name,
                        'school_name' => $jr->user->school_name,
                        'country_code' => $jr->user->country_code,
                        'total_points' => (int) $jr->user->total_points,
                        'stamps_count' => (int) ($jr->user->stamps_count ?? 0),
                    ],
                ])
                ->values()
                ->all();
        }

        $appreciationCounts = TeamAppreciation::query()
            ->where('team_id', $team->id)
            ->whereNull('hidden_at')
            ->selectRaw('recipient_id, COUNT(*) as co_signs')
            ->groupBy('recipient_id')
            ->orderByDesc('co_signs')
            ->orderBy('recipient_id')
            ->get();
        $topAppreciation = $appreciationCounts->first();
        $topMember = $topAppreciation ? User::find($topAppreciation->recipient_id) : null;

        $payload['appreciation_total'] = (int) $appreciationCounts->sum('co_signs');
        $payload['top_appreciated_member'] = $topMember ? [
            'id' => $topMember->id,
            'name' => $topMember->name,
            'school_name' => $topMember->school_name,
            'country_code' => $topMember->country_code,
            'co_signs' => (int) $topAppreciation->co_signs,
        ] : null;
        $payload['activity_feed'] = $this->teamActivityFeed($team);

        $isEn = app()->getLocale() === 'en';
        $description = $isEn
            ? strip_tags($team->description_en)
            : strip_tags($team->description_id);
        $description = Str::limit(trim($description), 150);

        return Inertia::render('Teams/Show', [
            'team' => $payload,
            'invite_code' => $team->invite_code,
        ])->withViewData([
            'ogTitle' => $team->name.' · Acterra',
            'ogDescription' => $description !== '' ? $description : null,
        ]);
    }

    public function store(Request $request, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:120'],
            'description_id' => ['required', 'string', 'min:10', 'max:400'],
            'description_en' => ['required', 'string', 'min:10', 'max:400'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $logoPath = null;
        if ($request->hasFile('logo')) {
            $logoPath = $request->file('logo')->store('team-logos', 'public');
        }

        try {
            $team = $action->create(
                user: $request->user(),
                name: $validated['name'],
                descriptionId: $validated['description_id'],
                descriptionEn: $validated['description_en'],
                logoPath: $logoPath,
            );
        } catch (\Throwable $exception) {
            if ($logoPath) {
                Storage::disk('public')->delete($logoPath);
            }

            throw $exception;
        }

        $isEn = $request->session()->get('locale') === 'en';

        return redirect("/teams/{$team->slug}")->with(
            'success',
            $isEn ? "Team \"{$team->name}\" created" : "Tim \"{$team->name}\" berhasil dibentuk",
        );
    }

    public function update(Request $request, Team $team): RedirectResponse
    {
        $this->ensureLeader($request, $team);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:120'],
            'description_id' => ['required', 'string', 'min:10', 'max:400'],
            'description_en' => ['required', 'string', 'min:10', 'max:400'],
        ]);

        $team->update([
            'name' => $validated['name'],
            'description_id' => $validated['description_id'],
            'description_en' => $validated['description_en'],
        ]);

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with('success', $isEn ? 'Team details updated.' : 'Detail tim diperbarui.');
    }

    public function transferLeader(Request $request, Team $team, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $newLeader = User::findOrFail($validated['user_id']);
        $action->transferLeader($request->user(), $team, $newLeader);

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn
                ? "Team leadership transferred to {$newLeader->name}."
                : "Ketua tim dialihkan kepada {$newLeader->name}.",
        );
    }

    public function regenerateInvite(Request $request, Team $team, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $this->ensureLeader($request, $team);

        $team = $action->regenerateInvite($team);

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn
                ? "Invite code regenerated: {$team->invite_code}"
                : "Kode undangan diperbarui: {$team->invite_code}",
        );
    }

    public function join(Request $request, Team $team, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'invite_code' => ['required', 'string', 'max:16'],
        ]);

        $action->joinViaInvite($request->user(), $team, $validated['invite_code']);
        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn ? "You joined {$team->name}" : "Kamu resmi bergabung dengan tim {$team->name}",
        );
    }

    public function requestJoin(Request $request, Team $team, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'message' => ['nullable', 'string', 'max:200'],
        ]);

        $action->requestJoin($request->user(), $team, $validated['message'] ?? null);
        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn
                ? 'Join request sent to the team leader.'
                : 'Permintaan bergabung dikirim ke ketua tim.',
        );
    }

    public function cancelRequest(Request $request, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $action->cancelPendingRequests($request->user());
        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn ? 'Join request cancelled.' : 'Permintaan bergabung dibatalkan.',
        );
    }

    public function approveRequest(Request $request, Team $team, TeamJoinRequest $joinRequest, JoinOrCreateTeamAction $action): RedirectResponse
    {
        abort_unless((int) $joinRequest->team_id === (int) $team->id, 404);

        $result = $action->approveJoinRequest($request->user(), $team, $joinRequest);
        $isEn = $request->session()->get('locale') === 'en';

        if ($result->status === TeamJoinRequest::STATUS_ACCEPTED) {
            return back()->with(
                'success',
                $isEn ? 'Join request approved.' : 'Permintaan bergabung disetujui.',
            );
        }

        return back()->with(
            'error',
            $isEn
                ? 'This explorer already joined another team, so the request was closed.'
                : 'Penjelajah ini sudah bergabung dengan tim lain, jadi permintaan ditutup.',
        );
    }

    public function declineRequest(Request $request, Team $team, TeamJoinRequest $joinRequest, JoinOrCreateTeamAction $action): RedirectResponse
    {
        abort_unless((int) $joinRequest->team_id === (int) $team->id, 404);

        $action->declineJoinRequest($request->user(), $team, $joinRequest);
        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn ? 'Join request declined.' : 'Permintaan bergabung ditolak.',
        );
    }

    public function leave(Request $request, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $disbanded = $action->leave($request->user());
        $isEn = $request->session()->get('locale') === 'en';

        if ($disbanded) {
            return redirect('/teams')->with(
                'success',
                $isEn
                    ? 'Your team was disbanded and archived.'
                    : 'Tim kamu telah dibubarkan dan diarsipkan.',
            );
        }

        return back()->with(
            'success',
            $isEn ? 'You left your team.' : 'Kamu telah keluar dari tim.',
        );
    }

    public function disband(Request $request, Team $team, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $action->disband($request->user(), $team);
        $isEn = $request->session()->get('locale') === 'en';

        return redirect('/teams')->with(
            'success',
            $isEn
                ? "Team \"{$team->name}\" was disbanded and archived."
                : "Tim \"{$team->name}\" telah dibubarkan dan diarsipkan.",
        );
    }

    public function kickMember(Request $request, Team $team, User $member, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $action->kickMember($request->user(), $team, $member);
        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn ? "{$member->name} was removed from the team." : "{$member->name} dikeluarkan dari tim.",
        );
    }

    public function updateLogo(Request $request, Team $team): RedirectResponse
    {
        $this->ensureLeader($request, $team);

        $validated = $request->validate([
            'logo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $disk = Storage::disk('public');
        $previous = $team->logo_path;

        $path = $validated['logo']->store('team-logos', 'public');
        $team->forceFill(['logo_path' => $path])->save();

        if ($previous && $previous !== $path) {
            $disk->delete($previous);
        }

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with('success', $isEn ? 'Team logo updated.' : 'Logo tim diperbarui.');
    }

    public function destroyLogo(Request $request, Team $team): RedirectResponse
    {
        $this->ensureLeader($request, $team);

        if ($team->logo_path) {
            Storage::disk('public')->delete($team->logo_path);
            $team->forceFill(['logo_path' => null])->save();
        }

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with('success', $isEn ? 'Team logo removed.' : 'Logo tim dihapus.');
    }

    private function ensureLeader(Request $request, Team $team): void
    {
        abort_if($team->isDisbanded(), 404);
        abort_unless($request->user() && (int) $request->user()->id === (int) $team->leader_id, 403);
    }

    /**
     * Build a lightweight recent activity feed for the team from ActivityLog + TeamAppreciation.
     *
     * @return array<int, array<string, mixed>>
     */
    private function teamActivityFeed(Team $team): array
    {
        $memberNames = $team->members->pluck('name')->all();

        $logs = ActivityLog::query()
            ->where(function ($query) use ($team): void {
                $query
                    ->where(function ($inner) use ($team): void {
                        $inner->where('subject_type', Team::class)->where('subject_id', $team->id);
                    })
                    ->orWhere(function ($inner) use ($team): void {
                        $inner->where('subject_type', TeamAppreciation::class)
                            ->whereIn('subject_id', TeamAppreciation::query()
                                ->where('team_id', $team->id)
                                ->whereNull('hidden_at')
                                ->select('id'));
                    });
            })
            ->latest()
            ->take(25)
            ->get();

        $entries = [];

        foreach ($logs as $log) {
            if (! in_array($log->action, [
                'team.created',
                'team.joined',
                'team.left',
                'team.kicked',
                'team.disbanded',
                'team.leader_transferred',
                'team.cosigned',
            ], true)) {
                continue;
            }

            $meta = $log->meta_json ?? [];

            if ($log->action === 'team.cosigned' && ! empty($meta['recipient']) && ! in_array($meta['recipient'], $memberNames, true)) {
                continue;
            }

            if ($log->action === 'team.joined' && ! empty($meta['explorer']) && ! in_array($meta['explorer'], $memberNames, true)) {
                continue;
            }

            $entries[] = [
                'id' => 'log-'.$log->id,
                'type' => $log->action,
                'actor_name' => $meta['explorer'] ?? null,
                'target_name' => $meta['recipient'] ?? $meta['new_leader'] ?? null,
                'meta' => $meta,
                'created_at' => $log->created_at?->toIso8601String(),
            ];
        }

        return array_slice($entries, 0, 15);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeTeam(Team $team, bool $includeMembers): array
    {
        $breakdown = ['technology' => 0, 'language' => 0, 'leadership' => 0];
        $schools = [];
        $countries = [];
        $schoolMap = [];
        $countryMap = [];

        foreach ($team->members as $member) {
            if ($member->school_name) {
                $schools[] = $member->school_name;
            }
            if ($member->country_code) {
                $countries[] = $member->country_code;
            }

            $schoolName = $member->school_name ?: '-';
            $countryCode = $member->country_code ?: 'ID';
            $schoolKey = $schoolName.'|'.$countryCode;

            if (! isset($schoolMap[$schoolKey])) {
                $schoolMap[$schoolKey] = [
                    'school_name' => $schoolName,
                    'country_code' => $countryCode,
                    'members_count' => 0,
                    'stamps_count' => 0,
                    'total_points' => 0,
                ];
            }
            $schoolMap[$schoolKey]['members_count']++;

            if (! isset($countryMap[$countryCode])) {
                $countryMap[$countryCode] = [
                    'country_code' => $countryCode,
                    'members_count' => 0,
                    'schools' => [],
                ];
            }
            $countryMap[$countryCode]['members_count']++;
            $countryMap[$countryCode]['schools'][$schoolName] = true;
        }

        // Team points only come from stamps awarded while the explorer was in this team.
        foreach ($team->stamps as $stamp) {
            $category = $stamp->mission?->category;
            if ($category && isset($breakdown[$category])) {
                $breakdown[$category]++;
            }

            $owner = $stamp->user;
            $schoolName = $owner?->school_name ?: '-';
            $countryCode = $owner?->country_code ?: 'ID';
            $schoolKey = $schoolName.'|'.$countryCode;

            if (! isset($schoolMap[$schoolKey])) {
                $schoolMap[$schoolKey] = [
                    'school_name' => $schoolName,
                    'country_code' => $countryCode,
                    'members_count' => 0,
                    'stamps_count' => 0,
                    'total_points' => 0,
                ];
            }
            $schoolMap[$schoolKey]['stamps_count']++;
            $schoolMap[$schoolKey]['total_points'] += (int) $stamp->points_awarded;
        }

        $schoolDistribution = array_values($schoolMap);
        usort($schoolDistribution, fn (array $a, array $b): int => $b['members_count'] <=> $a['members_count']
            ?: strcmp($a['school_name'], $b['school_name']));

        $countryDistribution = array_values(array_map(fn (array $row): array => [
            'country_code' => $row['country_code'],
            'members_count' => $row['members_count'],
            'schools_count' => count($row['schools']),
        ], $countryMap));
        usort($countryDistribution, fn (array $a, array $b): int => $b['members_count'] <=> $a['members_count']
            ?: strcmp($a['country_code'], $b['country_code']));

        $leader = $team->relationLoaded('leader') ? $team->leader : null;

        $payload = [
            'id' => $team->id,
            'name' => $team->name,
            'slug' => $team->slug,
            'leader_id' => $team->leader_id,
            'leader_name' => $leader?->name,
            'logo_url' => $team->logo_path ? '/storage/'.ltrim($team->logo_path, '/') : null,
            'description_id' => $team->description_id,
            'description_en' => $team->description_en,
            'total_points' => (int) $team->total_points,
            'points_last_7d' => $team->pointsLast7Days(),
            'members_count' => $team->members->count(),
            'schools' => array_values(array_unique($schools)),
            'country_codes' => array_values(array_unique($countries)),
            'category_breakdown' => $breakdown,
            'school_distribution' => $schoolDistribution,
            'country_distribution' => $countryDistribution,
            'share_url' => url("/teams/{$team->slug}"),
        ];

        if ($includeMembers) {
            $payload['invite_code'] = $team->invite_code;
            $payload['invite_url'] = $team->invite_code
                ? url("/teams/{$team->slug}?invite={$team->invite_code}")
                : null;

            $payload['members'] = $team->members->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->name,
                'school_name' => $m->school_name,
                'country_code' => $m->country_code,
                'role' => $m->role,
                'total_points' => $m->total_points,
                'stamps_count' => (int) ($m->stamps_count ?? 0),
            ])->all();

            $payload['appreciations'] = $team->appreciations->map(fn ($a) => [
                'id' => $a->id,
                'sender_id' => $a->sender_id,
                'sender_name' => $a->sender?->name,
                'recipient_id' => $a->recipient_id,
                'recipient_name' => $a->recipient?->name,
                'message' => $a->message,
                'created_at' => $a->created_at?->toIso8601String(),
            ])->all();
        }

        return $payload;
    }
}
