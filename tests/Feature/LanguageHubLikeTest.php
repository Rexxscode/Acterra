<?php

namespace Tests\Feature;

use App\Models\PhraseCard;
use App\Models\PhraseCardLike;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LanguageHubLikeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function explorer(string $email = 'rendra@acterra.demo'): User
    {
        return User::where('email', $email)->firstOrFail();
    }

    private function cardIndex(PhraseCard $card): int
    {
        return PhraseCard::query()
            ->orderByRaw("CASE WHEN source = 'curated' THEN 0 ELSE 1 END")
            ->orderBy('id')
            ->pluck('id')
            ->search($card->id);
    }

    public function test_guest_like_request_redirects_to_login(): void
    {
        $card = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->firstOrFail();
        $before = PhraseCardLike::count();

        $this->post("/language-hub/{$card->id}/like")->assertRedirect('/login');

        $this->assertSame($before, PhraseCardLike::count());
    }

    public function test_explorer_can_toggle_like_on_curated_and_community_card(): void
    {
        $rendra = $this->explorer();
        $curated = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->firstOrFail();
        $community = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();

        foreach ([$curated, $community] as $card) {
            $before = PhraseCardLike::where('phrase_card_id', $card->id)->count();

            $this->actingAs($rendra)
                ->post("/language-hub/{$card->id}/like")
                ->assertRedirect()
                ->assertSessionHasNoErrors();

            $this->assertDatabaseHas('phrase_card_likes', [
                'user_id' => $rendra->id,
                'phrase_card_id' => $card->id,
            ]);
            $this->assertSame($before + 1, PhraseCardLike::where('phrase_card_id', $card->id)->count());

            $this->actingAs($rendra)
                ->post("/language-hub/{$card->id}/like")
                ->assertRedirect();

            $this->assertDatabaseMissing('phrase_card_likes', [
                'user_id' => $rendra->id,
                'phrase_card_id' => $card->id,
            ]);
            $this->assertSame($before, PhraseCardLike::where('phrase_card_id', $card->id)->count());
        }
    }

    public function test_index_exposes_like_count_and_liked_state_per_user(): void
    {
        $rendra = $this->explorer();
        $putri = $this->explorer('putri@acterra.demo');
        $card = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->firstOrFail();
        $index = $this->cardIndex($card);

        $existing = PhraseCardLike::where('phrase_card_id', $card->id)->count();

        $this->actingAs($rendra)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where("cards.{$index}.likes_count", $existing)
                ->where("cards.{$index}.is_liked", false)
            );

        $this->actingAs($rendra)->post("/language-hub/{$card->id}/like");

        $this->actingAs($rendra)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where("cards.{$index}.likes_count", $existing + 1)
                ->where("cards.{$index}.is_liked", true)
            );

        $this->actingAs($putri)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where("cards.{$index}.likes_count", $existing + 1)
                ->where("cards.{$index}.is_liked", false)
            );
    }

    public function test_community_card_exposes_author_avatar_and_name(): void
    {
        $rendra = $this->explorer();
        $rendra->update(['avatar_path' => 'avatars/rendra-profile.jpg']);

        $community = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();
        $community->update(['user_id' => $rendra->id]);
        $index = $this->cardIndex($community);

        $curated = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->firstOrFail();
        $curatedIndex = $this->cardIndex($curated);

        $this->actingAs($rendra)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where("cards.{$index}.author_name", $rendra->name)
                ->where("cards.{$index}.author_avatar_url", '/storage/avatars/rendra-profile.jpg')
                ->where('cards.'.$curatedIndex.'.author_name', null)
                ->where('cards.'.$curatedIndex.'.author_avatar_url', null)
            );

        $rendra->update(['avatar_path' => null]);

        $this->actingAs($rendra)
            ->get('/language-hub')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where("cards.{$index}.author_name", $rendra->name)
                ->where("cards.{$index}.author_avatar_url", null)
            );
    }

    public function test_deleting_community_card_removes_its_likes(): void
    {
        $rendra = $this->explorer();
        $community = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->firstOrFail();
        $community->update(['user_id' => $rendra->id]);

        PhraseCardLike::firstOrCreate([
            'user_id' => $rendra->id,
            'phrase_card_id' => $community->id,
        ]);
        $this->assertTrue(PhraseCardLike::where('phrase_card_id', $community->id)->exists());

        $this->actingAs($rendra)
            ->delete("/language-hub/{$community->id}")
            ->assertRedirect();

        $this->assertSame(0, PhraseCardLike::where('phrase_card_id', $community->id)->count());
    }

    public function test_seeder_populates_likes_idempotently(): void
    {
        $this->assertGreaterThan(0, PhraseCardLike::count());

        $communityLikes = PhraseCardLike::query()
            ->whereIn('phrase_card_id', PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)->pluck('id'))
            ->count();
        $this->assertGreaterThan(0, $communityLikes);

        $before = PhraseCardLike::count();
        $this->seed(DatabaseSeeder::class);

        $this->assertSame($before, PhraseCardLike::count());
    }
}
