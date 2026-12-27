<?php

namespace App\Http\Controllers;

use App\Actions\JoinOrCreateTeamAction;
use App\Models\Team;
use App\Models\TeamAppreciation;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function index(): Response
    {
        $teams = Team::query()
            ->withGrowth()
            ->with(['members' => fn ($q) => $q->with(['stamps.mission:id,category'])])
            ->get()
            ->map(fn (Team $team) => $this->serializeTeam($team, false))
            ->values();

        return Inertia::render('Teams/Index', [
            'teams' => $teams,
        ]);
    }

    public function show(Request $request, Team $team): Response
    {
        $team = Team::query()
            ->withGrowth()
            ->with([
                'members' => fn ($q) => $q->with(['stamps.mission:id,category'])->orderByDesc('total_points'),
                'appreciations' => fn ($q) => $q->with(['sender:id,name', 'recipient:id,name'])->latest()->take(12),
            ])
            ->findOrFail($team->id);

        $payload = $this->serializeTeam($team, true);
        $payload['appreciated_recipient_ids'] = $request->user()
            ? TeamAppreciation::where('team_id', $team->id)
                ->where('sender_id', $request->user()->id)
                ->pluck('recipient_id')
                ->all()
            : [];

        $appreciationCounts = TeamAppreciation::query()
            ->where('team_id', $team->id)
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

        return Inertia::render('Teams/Show', [
            'team' => $payload,
        ]);
    }

    public function store(Request $request, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:120'],
            'description_id' => ['required', 'string', 'min:10', 'max:400'],
            'description_en' => ['required', 'string', 'min:10', 'max:400'],
        ]);

        $team = $action->create(
            user: $request->user(),
            name: $validated['name'],
            descriptionId: $validated['description_id'],
            descriptionEn: $validated['description_en'],
        );

        $isEn = $request->session()->get('locale') === 'en';

        return redirect("/teams/{$team->slug}")->with(
            'success',
            $isEn ? "Team \"{$team->name}\" created" : "Tim \"{$team->name}\" berhasil dibentuk",
        );
    }

    public function join(Request $request, Team $team, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $action->join($request->user(), $team);
        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn ? "You joined {$team->name}" : "Kamu resmi bergabung dengan tim {$team->name}",
        );
    }

    public function leave(Request $request, JoinOrCreateTeamAction $action): RedirectResponse
    {
        $action->leave($request->user());
        $isEn = $request->session()->get('locale') === 'en';

        return back()->with(
            'success',
            $isEn ? 'You left your previous team' : 'Kamu telah keluar dari tim sebelumnya',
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
        abort_unless($request->user() && (int) $request->user()->id === (int) $team->leader_id, 403);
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
            foreach ($member->stamps as $stamp) {
                $cat = $stamp->mission?->category;
                if ($cat && isset($breakdown[$cat])) {
                    $breakdown[$cat]++;
                }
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
            $schoolMap[$schoolKey]['stamps_count'] += $member->stamps->count();
            $schoolMap[$schoolKey]['total_points'] += (int) $member->total_points;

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

        $payload = [
            'id' => $team->id,
            'name' => $team->name,
            'slug' => $team->slug,
            'leader_id' => $team->leader_id,
            'logo_url' => $team->logo_path ? '/storage/'.ltrim($team->logo_path, '/') : null,
            'description_id' => $team->description_id,
            'description_en' => $team->description_en,
            'total_points' => $team->total_points,
            'points_last_7d' => $team->pointsLast7Days(),
            'members_count' => $team->members->count(),
            'schools' => array_values(array_unique($schools)),
            'country_codes' => array_values(array_unique($countries)),
            'category_breakdown' => $breakdown,
            'school_distribution' => $schoolDistribution,
            'country_distribution' => $countryDistribution,
        ];

        if ($includeMembers) {
            $payload['members'] = $team->members->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->name,
                'school_name' => $m->school_name,
                'country_code' => $m->country_code,
                'role' => $m->role,
                'total_points' => $m->total_points,
                'stamps_count' => $m->stamps->count(),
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
