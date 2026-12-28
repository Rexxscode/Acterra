<?php

namespace Tests\Feature;

use App\Models\Friendship;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FriendshipTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_friends_page_requires_authentication(): void
    {
        $this->get('/friends')->assertRedirect('/login');
        $this->get('/friends/search')->assertRedirect('/login');
        $this->post('/friends', ['user_id' => 1])->assertRedirect('/login');
    }

    public function test_user_can_send_accept_and_remove_friendship_with_notifications(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/friends', ['user_id' => $aiko->id])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $friendship = Friendship::between($raka->id, $aiko->id);
        $this->assertNotNull($friendship);
        $this->assertSame(Friendship::STATUS_PENDING, $friendship->status);
        $this->assertSame($raka->id, $friendship->requester_id);
        $this->assertTrue($aiko->notifications()->where('type', 'friend_request')->exists());

        $this->actingAs($aiko)
            ->get('/friends')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Friends/Index')
                ->has('incoming', 1)
                ->where('incoming.0.id', $raka->id)
                ->where('incoming.0.friendship_id', $friendship->id)
                ->where('incoming.0.relationship', 'pending_in'));

        $this->actingAs($aiko)
            ->post("/friends/{$friendship->id}/accept")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertSame(Friendship::STATUS_ACCEPTED, $friendship->fresh()->status);
        $this->assertTrue($raka->notifications()->where('type', 'friend_accepted')->exists());

        $this->actingAs($raka)
            ->get('/friends')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('friends', 1)
                ->where('friends.0.id', $aiko->id)
                ->where('friends.0.passport_is_public', true)
                ->where('friends.0.friendship_id', $friendship->id));

        $this->actingAs($raka)
            ->delete("/friends/{$friendship->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('friendships', ['id' => $friendship->id]);
    }

    public function test_friend_request_validation_rejects_self_and_admin_and_auto_accepts_reverse_request(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->post('/friends', ['user_id' => $raka->id])
            ->assertSessionHasErrors('user_id');

        $this->actingAs($raka)
            ->post('/friends', ['user_id' => $admin->id])
            ->assertSessionHasErrors('user_id');

        $this->actingAs($raka)->post('/friends', ['user_id' => $aiko->id])->assertRedirect();
        $this->actingAs($aiko)->post('/friends', ['user_id' => $raka->id])->assertRedirect();

        $this->assertSame(
            Friendship::STATUS_ACCEPTED,
            Friendship::between($raka->id, $aiko->id)?->status,
        );
    }

    public function test_only_addressee_can_accept_or_decline_and_only_requester_can_cancel(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $aiko = User::where('email', 'aiko@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();

        $this->actingAs($raka)->post('/friends', ['user_id' => $aiko->id])->assertRedirect();
        $friendship = Friendship::between($raka->id, $aiko->id);
        $this->assertNotNull($friendship);

        $this->actingAs($raka)
            ->post("/friends/{$friendship->id}/accept")
            ->assertForbidden();

        $this->actingAs($farhan)
            ->post("/friends/{$friendship->id}/decline")
            ->assertForbidden();

        $this->actingAs($aiko)
            ->post("/friends/{$friendship->id}/cancel")
            ->assertForbidden();

        $this->actingAs($raka)
            ->post("/friends/{$friendship->id}/cancel")
            ->assertRedirect();

        $this->assertDatabaseMissing('friendships', ['id' => $friendship->id]);

        $this->actingAs($raka)->post('/friends', ['user_id' => $aiko->id])->assertRedirect();
        $second = Friendship::between($raka->id, $aiko->id);
        $this->assertNotNull($second);

        $this->actingAs($aiko)
            ->post("/friends/{$second->id}/decline")
            ->assertRedirect();

        $this->assertDatabaseMissing('friendships', ['id' => $second->id]);
    }

    public function test_search_empty_query_returns_no_results(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        User::where('email', 'aiko@acterra.demo')->firstOrFail()->update(['is_searchable' => true]);

        $this->actingAs($raka)
            ->get('/friends/search?q=')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Friends/Index')
                ->where('searchTerm', '')
                ->where('searchResults', []));
    }

    public function test_search_hides_non_searchable_explorers_from_name_keyword(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        $farhan = User::where('email', 'farhan@acterra.demo')->firstOrFail();
        $this->assertFalse((bool) $farhan->is_searchable);

        $this->actingAs($raka)
            ->get('/friends/search?q=Farhan')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('searchTerm', 'Farhan')
                ->where('searchResults', []));

        $this->actingAs($raka)
            ->get('/friends/search?q=Bandar')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('searchResults', []));
    }

    public function test_search_exact_explorer_code_finds_non_searchable_explorer_without_private_fields(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->get('/friends/search?q=act-2026-0202')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Friends/Index')
                ->has('searchResults', 1)
                ->where('searchResults.0.name', 'Farhan Hakim')
                ->where('searchResults.0.is_searchable', false)
                ->where('searchResults.0.school_name', null)
                ->where('searchResults.0.city', null)
                ->where('searchResults.0.country_code', null)
                ->where('searchResults.0.relationship', 'none'));
    }

    public function test_search_finds_searchable_explorers_by_name_and_school_or_city(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();
        User::where('email', 'aiko@acterra.demo')->firstOrFail()->update(['is_searchable' => true]);

        $this->actingAs($raka)
            ->get('/friends/search?q=Aiko')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('searchResults', 1)
                ->where('searchResults.0.name', 'Aiko Tanaka')
                ->where('searchResults.0.school_name', 'Osaka Senior High')
                ->where('searchResults.0.city', 'Osaka')
                ->where('searchResults.0.country_code', 'JP')
                ->where('searchResults.0.is_searchable', true)
                ->where('searchResults.0.relationship', 'none')
                ->where('searchResults.0.passport_is_public', true));

        $this->actingAs($raka)
            ->get('/friends/search?q=Osaka')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('searchResults', 1)
                ->where('searchResults.0.name', 'Aiko Tanaka'));
    }
}
