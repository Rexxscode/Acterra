<?php

namespace App\Http\Controllers;

use App\Actions\JoinOrCreateTeamAction;
use App\Models\Team;
use App\Models\TeamAppreciation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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

    /**
     * @return array<string, mixed>
     */
    private function serializeTeam(Team $team, bool $includeMembers): array
    {
        $breakdown = ['technology' => 0, 'language' => 0, 'leadership' => 0];
        $schools = [];
        $countries = [];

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
        }

        $payload = [
            'id' => $team->id,
            'name' => $team->name,
            'slug' => $team->slug,
            'description_id' => $team->description_id,
            'description_en' => $team->description_en,
            'total_points' => $team->total_points,
            'points_last_7d' => $team->pointsLast7Days(),
            'members_count' => $team->members->count(),
            'schools' => array_values(array_unique($schools)),
            'country_codes' => array_values(array_unique($countries)),
            'category_breakdown' => $breakdown,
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
