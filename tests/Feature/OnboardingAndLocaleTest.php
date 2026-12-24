<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OnboardingAndLocaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_onboarding_saves_profile_interests_and_locale(): void
    {
        $user = User::factory()->create([
            'locale' => 'id',
            'onboarding_completed_at' => null,
        ]);

        $this->actingAs($user)->get('/onboarding')->assertOk();

        $this->actingAs($user)
            ->post('/onboarding', [
                'locale' => 'en',
                'school_name' => 'SMA Negeri 1 Contoh',
                'city' => 'Bandung',
                'country_code' => 'ID',
                'interests' => ['technology', 'language'],
            ])
            ->assertRedirect('/missions');

        $user->refresh();
        $this->assertSame('en', $user->locale);
        $this->assertSame('SMA Negeri 1 Contoh', $user->school_name);
        $this->assertSame('Bandung', $user->city);
        $this->assertSame('ID', $user->country_code);
        $this->assertSame(['technology', 'language'], $user->interests_json);
        $this->assertNotNull($user->onboarding_completed_at);
        $this->assertSame('en', session('locale'));
    }

    public function test_onboarding_validates_required_fields(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/onboarding', [
                'locale' => 'fr',
                'country_code' => 'XX',
                'interests' => [],
            ])
            ->assertSessionHasErrors(['locale', 'school_name', 'city', 'country_code', 'interests']);
    }

    public function test_locale_switch_persists_to_session_and_user_record(): void
    {
        $user = User::factory()->create(['locale' => 'id']);

        $this->actingAs($user)
            ->post('/locale', ['locale' => 'en'])
            ->assertRedirect();

        $this->assertSame('en', session('locale'));
        $this->assertSame('en', $user->fresh()->locale);

        $this->actingAs($user)
            ->post('/locale', ['locale' => 'xx'])
            ->assertSessionHasErrors('locale');
    }
}
