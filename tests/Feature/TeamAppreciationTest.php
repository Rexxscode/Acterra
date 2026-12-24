<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\TeamAppreciation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TeamAppreciationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_team_member_can_send_appreciation_and_it_appears_on_team_page(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $nadia = User::where('email', 'nadia@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $nadia->id,
                'message' => 'Terima kasih sudah bantu uji aksesibilitas halaman sekolah!',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseHas('team_appreciations', [
            'team_id' => $raka->team_id,
            'sender_id' => $raka->id,
            'recipient_id' => $nadia->id,
        ]);
        $this->assertTrue(
            ActivityLog::where('action', 'team.cosigned')
                ->where('actor_id', $raka->id)
                ->exists(),
        );

        $this->get('/teams/nusantara-bridges')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->has('team.appreciations', 1)
                ->where('team.appreciations.0.sender_name', 'Raka Pratama')
                ->where('team.appreciations.0.recipient_name', 'Nadia Kusuma'));
    }

    public function test_duplicate_appreciation_for_same_pair_is_rejected(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $nadia = User::where('email', 'nadia@acterra.demo')->firstOrFail();
        $payload = [
            'recipient_id' => $nadia->id,
            'message' => 'Kontribusi kamu di audit sekolah sangat membantu tim.',
        ];

        $this->actingAs($raka)->post('/teams/nusantara-bridges/appreciations', $payload);
        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', $payload)
            ->assertSessionHasErrors('recipient_id');

        $this->assertSame(1, TeamAppreciation::count());
    }

    public function test_self_appreciation_and_non_teammates_are_rejected(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $rendra = User::where('email', 'rendra@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $raka->id,
                'message' => 'Mencoba mengapresiasi diri sendiri.',
            ])
            ->assertSessionHasErrors('recipient_id');

        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $aiko->id,
                'message' => 'Anggota dari tim lain tidak boleh diapresiasi di sini.',
            ])
            ->assertSessionHasErrors('recipient_id');

        $this->actingAs($rendra)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $raka->id,
                'message' => 'Bukan anggota tim mencoba mengirim apresiasi.',
            ])
            ->assertForbidden();

        $this->assertSame(0, TeamAppreciation::count());
    }

    public function test_appreciation_message_must_be_within_length_limits(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $nadia = User::where('email', 'nadia@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $nadia->id,
                'message' => str_repeat('a', 241),
            ])
            ->assertSessionHasErrors('message');

        $this->assertSame(0, TeamAppreciation::count());
    }

    public function test_team_page_marks_recipients_already_appreciated_by_current_member(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $nadia = User::where('email', 'nadia@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $nadia->id,
                'message' => 'Terima kasih sudah bantu uji aksesibilitas halaman sekolah!',
            ])
            ->assertRedirect();

        $this->actingAs($raka)
            ->get('/teams/nusantara-bridges')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Teams/Show')
                ->where('team.appreciated_recipient_ids.0', $nadia->id));
    }
}
