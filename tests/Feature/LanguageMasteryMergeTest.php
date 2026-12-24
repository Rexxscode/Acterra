<?php

namespace Tests\Feature;

use App\Models\PhraseCard;
use App\Models\User;
use App\Models\UserPhraseProgress;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LanguageMasteryMergeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_merge_mastery_requires_authentication(): void
    {
        $before = UserPhraseProgress::count();

        $this->post('/language-hub/merge-mastery', ['ids' => [1]])
            ->assertRedirect('/login');

        $this->assertSame($before, UserPhraseProgress::count());
    }

    public function test_merge_mastery_creates_progress_for_valid_ids_and_ignores_unknown_ids(): void
    {
        $aiko = User::factory()->create(['role' => 'explorer']);
        $cardIds = PhraseCard::orderBy('id')->take(2)->pluck('id')->all();
        $missingId = (int) PhraseCard::max('id') + 9999;

        $this->actingAs($aiko)
            ->post('/language-hub/merge-mastery', [
                'ids' => [...$cardIds, $missingId],
            ])
            ->assertRedirect();

        foreach ($cardIds as $cardId) {
            $this->assertDatabaseHas('user_phrase_progress', [
                'user_id' => $aiko->id,
                'phrase_card_id' => $cardId,
            ]);
        }

        $this->assertDatabaseMissing('user_phrase_progress', [
            'user_id' => $aiko->id,
            'phrase_card_id' => $missingId,
        ]);
        $this->assertSame(2, UserPhraseProgress::where('user_id', $aiko->id)->count());
    }

    public function test_merge_mastery_is_idempotent(): void
    {
        $aiko = User::factory()->create(['role' => 'explorer']);
        $cardIds = PhraseCard::orderBy('id')->take(3)->pluck('id')->all();

        $this->actingAs($aiko)->post('/language-hub/merge-mastery', ['ids' => $cardIds])->assertRedirect();
        $this->actingAs($aiko)->post('/language-hub/merge-mastery', ['ids' => $cardIds])->assertRedirect();

        $this->assertSame(3, UserPhraseProgress::where('user_id', $aiko->id)->count());
    }

    public function test_merge_mastery_validates_ids_array(): void
    {
        $aiko = User::factory()->create(['role' => 'explorer']);

        $this->actingAs($aiko)
            ->post('/language-hub/merge-mastery', ['ids' => ['not-an-id']])
            ->assertSessionHasErrors('ids.0');
    }
}
