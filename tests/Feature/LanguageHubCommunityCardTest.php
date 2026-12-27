<?php

namespace Tests\Feature;

use App\Models\PhraseCard;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\PhraseCardSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LanguageHubCommunityCardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    /**
     * @return array<string, string>
     */
    private function validPayload(array $overrides = []): array
    {
        return [
            'category' => 'collaboration',
            'phrase_id' => '  Kita bagi tugas dulu sebelum mulai mengerjakan proyek.  ',
            'phrase_en' => '  Let us split tasks first before starting the project.  ',
            'pronunciation_hint' => '  ki-ta ba-gi tu-gas du-lu  ',
            'context_id' => '  Dipakai saat rapat perdana tim proyek lintas sekolah.  ',
            'context_en' => '  Used during the first meeting of a cross-school project team.  ',
            'culture_tip_id' => '  Menulis pembagian tugas membantu tim tetap sinkron.  ',
            'culture_tip_en' => '  Writing down task ownership keeps the team aligned.  ',
            ...$overrides,
        ];
    }

    private function explorer(string $email = 'rendra@acterra.demo'): User
    {
        return User::where('email', $email)->firstOrFail();
    }

    public function test_guests_cannot_write_update_or_delete_phrase_cards(): void
    {
        $card = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();
        $before = PhraseCard::count();

        $this->post('/language-hub', $this->validPayload())->assertRedirect('/login');
        $this->patch("/language-hub/{$card->id}", $this->validPayload())->assertRedirect('/login');
        $this->delete("/language-hub/{$card->id}")->assertRedirect('/login');

        $this->assertSame($before, PhraseCard::count());
        $this->assertDatabaseHas('phrase_cards', [
            'id' => $card->id,
            'phrase_id' => $card->phrase_id,
        ]);
    }

    public function test_explorer_can_create_community_phrase_card_and_see_it_in_index(): void
    {
        $rendra = $this->explorer();

        $this->actingAs($rendra)
            ->post('/language-hub', $this->validPayload())
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $card = PhraseCard::where('phrase_id', 'Kita bagi tugas dulu sebelum mulai mengerjakan proyek.')->firstOrFail();
        $this->assertSame($rendra->id, $card->user_id);
        $this->assertSame(PhraseCard::SOURCE_COMMUNITY, $card->source);
        $this->assertSame('ki-ta ba-gi tu-gas du-lu', $card->pronunciation_hint);

        $total = PhraseCard::count();
        $last = $total - 1;

        $this->actingAs($rendra)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('LanguageHub/Index')
                ->has('cards', $total)
                ->where('cards.0.source', PhraseCard::SOURCE_CURATED)
                ->where("cards.{$last}.source", PhraseCard::SOURCE_COMMUNITY)
                ->where("cards.{$last}.is_own", true)
                ->where("cards.{$last}.user_id", $rendra->id)
                ->where("cards.{$last}.author_name", $rendra->name)
                ->where("cards.{$last}.author_school", $rendra->school_name)
                ->where("cards.{$last}.author_country_code", $rendra->country_code)
                ->where('cards.'.($last - 1).'.source', PhraseCard::SOURCE_COMMUNITY)
            );
    }

    public function test_index_marks_other_users_community_cards_as_not_owned(): void
    {
        $rendra = $this->explorer();
        $raka = $this->explorer('raka@acterra.demo');

        $this->actingAs($rendra)->post('/language-hub', $this->validPayload());
        $card = PhraseCard::where('user_id', $rendra->id)->firstOrFail();
        $total = PhraseCard::count();
        $index = $total - 1;

        $this->actingAs($raka)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('cards', $total)
                ->where("cards.{$index}.id", $card->id)
                ->where("cards.{$index}.is_own", false)
                ->where("cards.{$index}.source", PhraseCard::SOURCE_COMMUNITY)
                ->where("cards.{$index}.author_name", $rendra->name)
            );
    }

    public function test_creating_card_validates_required_fields_and_limits(): void
    {
        $rendra = $this->explorer();

        $this->actingAs($rendra)
            ->post('/language-hub', [])
            ->assertSessionHasErrors([
                'category',
                'phrase_id',
                'phrase_en',
                'context_id',
                'context_en',
            ]);

        $this->actingAs($rendra)
            ->post('/language-hub', $this->validPayload([
                'category' => 'unknown',
                'phrase_id' => 'ab',
                'context_id' => 'abc',
                'phrase_en' => str_repeat('a', 221),
            ]))
            ->assertSessionHasErrors(['category', 'phrase_id', 'context_id', 'phrase_en']);

        $this->assertSame(0, PhraseCard::where('user_id', $rendra->id)->count());
    }

    public function test_owner_can_update_own_card_and_optional_fields_normalize_to_empty_strings(): void
    {
        $rendra = $this->explorer();
        $this->actingAs($rendra)->post('/language-hub', $this->validPayload());
        $card = PhraseCard::where('user_id', $rendra->id)->firstOrFail();

        $this->actingAs($rendra)
            ->patch("/language-hub/{$card->id}", [
                'category' => 'daily',
                'phrase_id' => '  Sampai jumpa di sesi diskusi berikutnya!  ',
                'phrase_en' => '  See you at the next discussion session!  ',
                'context_id' => '  Dipakai saat menutup pertemuan tim daring.  ',
                'context_en' => '  Used when closing an online team meeting.  ',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $card->refresh();
        $this->assertSame('daily', $card->category);
        $this->assertSame('Sampai jumpa di sesi diskusi berikutnya!', $card->phrase_id);
        $this->assertSame('See you at the next discussion session!', $card->phrase_en);
        $this->assertSame('', $card->pronunciation_hint);
        $this->assertSame('', $card->culture_tip_id);
        $this->assertSame('', $card->culture_tip_en);
        $this->assertSame(PhraseCard::SOURCE_COMMUNITY, $card->source);
        $this->assertSame($rendra->id, $card->user_id);
    }

    public function test_non_owner_cannot_update_or_delete_community_card(): void
    {
        $rendra = $this->explorer();
        $raka = $this->explorer('raka@acterra.demo');
        $this->actingAs($rendra)->post('/language-hub', $this->validPayload());
        $card = PhraseCard::where('user_id', $rendra->id)->firstOrFail();

        $this->actingAs($raka)
            ->patch("/language-hub/{$card->id}", $this->validPayload(['phrase_id' => 'Diubah oleh orang lain.']))
            ->assertForbidden();

        $this->actingAs($raka)
            ->delete("/language-hub/{$card->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('phrase_cards', [
            'id' => $card->id,
            'phrase_id' => $card->phrase_id,
        ]);
    }

    public function test_curated_cards_cannot_be_updated_or_deleted_through_api(): void
    {
        $rendra = $this->explorer();
        $curated = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->firstOrFail();
        $before = $curated->only(['category', 'phrase_id', 'phrase_en']);

        $this->actingAs($rendra)
            ->patch("/language-hub/{$curated->id}", $this->validPayload())
            ->assertForbidden();

        $this->actingAs($rendra)
            ->delete("/language-hub/{$curated->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('phrase_cards', ['id' => $curated->id, ...$before]);
        $this->assertSame(18, PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->count());
    }

    public function test_owner_can_delete_own_community_card(): void
    {
        $rendra = $this->explorer();
        $this->actingAs($rendra)->post('/language-hub', $this->validPayload());
        $card = PhraseCard::where('user_id', $rendra->id)->firstOrFail();

        $this->actingAs($rendra)
            ->delete("/language-hub/{$card->id}")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('phrase_cards', ['id' => $card->id]);
    }

    public function test_home_daily_phrase_only_uses_curated_cards(): void
    {
        PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->delete();
        $this->assertGreaterThan(0, PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->count());

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->where('dailyPhrase', null)
            );
    }

    public function test_reseeding_keeps_community_and_user_created_cards(): void
    {
        $rendra = $this->explorer();
        $this->actingAs($rendra)->post('/language-hub', $this->validPayload());
        $userCard = PhraseCard::where('user_id', $rendra->id)->firstOrFail();
        $communityBefore = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->count();

        $this->seed(PhraseCardSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(18, PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->count());
        $this->assertSame($communityBefore, PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->count());
        $this->assertDatabaseHas('phrase_cards', [
            'id' => $userCard->id,
            'user_id' => $rendra->id,
            'source' => PhraseCard::SOURCE_COMMUNITY,
        ]);
    }
}
