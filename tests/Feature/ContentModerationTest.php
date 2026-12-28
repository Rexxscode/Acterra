<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\PhraseCard;
use App\Models\TeamAppreciation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ContentModerationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function admin(): User
    {
        return User::where('email', 'mentor@acterra.demo')->firstOrFail();
    }

    private function explorer(): User
    {
        return User::where('email', 'raka@acterra.demo')->firstOrFail();
    }

    public function test_non_admin_cannot_access_moderation_actions(): void
    {
        $card = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();
        $explorer = $this->explorer();

        $this->patch("/admin/content/phrase-cards/{$card->id}/visibility")
            ->assertRedirect('/login');

        $this->actingAs($explorer)
            ->patch("/admin/content/phrase-cards/{$card->id}/visibility")
            ->assertForbidden();

        $this->actingAs($explorer)
            ->delete("/admin/content/phrase-cards/{$card->id}")
            ->assertForbidden();

        $this->assertNull($card->fresh()->hidden_at);
        $this->assertDatabaseHas('phrase_cards', ['id' => $card->id]);
    }

    public function test_admin_can_hide_and_restore_community_phrase_card_and_hub_filters_it(): void
    {
        $admin = $this->admin();
        $explorer = $this->explorer();
        $card = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();

        $this->actingAs($admin)
            ->patch("/admin/content/phrase-cards/{$card->id}/visibility")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertNotNull($card->fresh()->hidden_at);
        $this->assertTrue(
            ActivityLog::where('action', 'content.phrase_card_hidden')
                ->where('subject_id', $card->id)
                ->exists(),
        );

        $this->actingAs($explorer)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('LanguageHub/Index')
                ->where('cards', fn ($cards) => collect($cards)
                    ->every(fn ($item) => (int) $item['id'] !== $card->id)));

        $this->actingAs($admin)
            ->patch("/admin/content/phrase-cards/{$card->id}/visibility")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertNull($card->fresh()->hidden_at);
        $this->assertTrue(
            ActivityLog::where('action', 'content.phrase_card_restored')
                ->where('subject_id', $card->id)
                ->exists(),
        );

        $this->actingAs($explorer)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('cards', fn ($cards) => collect($cards)
                    ->contains(fn ($item) => (int) $item['id'] === $card->id)));
    }

    public function test_admin_can_delete_community_card_but_curated_cards_are_protected(): void
    {
        $admin = $this->admin();
        $card = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();
        $curated = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->firstOrFail();

        $this->actingAs($admin)
            ->patch("/admin/content/phrase-cards/{$curated->id}/visibility")
            ->assertForbidden();

        $this->actingAs($admin)
            ->delete("/admin/content/phrase-cards/{$curated->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('phrase_cards', ['id' => $curated->id, 'hidden_at' => null]);

        $this->actingAs($admin)
            ->delete("/admin/content/phrase-cards/{$card->id}")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('phrase_cards', ['id' => $card->id]);
        $this->assertTrue(
            ActivityLog::where('action', 'content.phrase_card_deleted')
                ->where('subject_id', $card->id)
                ->exists(),
        );
    }

    public function test_admin_can_hide_restore_and_delete_team_appreciation(): void
    {
        $admin = $this->admin();
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $nadia = User::where('email', 'nadia@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/teams/nusantara-bridges/appreciations', [
                'recipient_id' => $nadia->id,
                'message' => 'Terima kasih sudah bantu uji aksesibilitas halaman sekolah!',
            ])
            ->assertRedirect();

        $appreciation = TeamAppreciation::firstOrFail();

        $this->get('/teams/nusantara-bridges')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('team.appreciations', 1)
                ->where('team.appreciation_total', 1)
                ->where('team.activity_feed', fn ($feed) => collect($feed)
                    ->contains(fn ($entry) => $entry['type'] === 'team.cosigned')));

        $this->actingAs($admin)
            ->patch("/admin/content/appreciations/{$appreciation->id}/visibility")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertNotNull($appreciation->fresh()->hidden_at);
        $this->assertTrue(
            ActivityLog::where('action', 'content.appreciation_hidden')
                ->where('subject_id', $appreciation->id)
                ->exists(),
        );

        $this->get('/teams/nusantara-bridges')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('team.appreciations', 0)
                ->where('team.appreciation_total', 0)
                ->where('team.top_appreciated_member', null)
                ->where('team.activity_feed', fn ($feed) => collect($feed)
                    ->every(fn ($entry) => $entry['type'] !== 'team.cosigned')));

        $this->actingAs($admin)
            ->patch("/admin/content/appreciations/{$appreciation->id}/visibility")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertNull($appreciation->fresh()->hidden_at);

        $this->actingAs($admin)
            ->delete("/admin/content/appreciations/{$appreciation->id}")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('team_appreciations', ['id' => $appreciation->id]);
        $this->assertTrue(
            ActivityLog::where('action', 'content.appreciation_deleted')
                ->where('subject_id', $appreciation->id)
                ->exists(),
        );
    }

    public function test_admin_dashboard_exposes_moderation_queue(): void
    {
        $admin = $this->admin();
        $card = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->has('communityCards', PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->count())
                ->has('appreciations')
                ->where('communityCards', fn ($cards) => collect($cards)
                    ->contains(fn ($item) => (int) $item['id'] === $card->id)));
    }
}
