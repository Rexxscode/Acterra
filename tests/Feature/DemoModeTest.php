<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DemoModeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_disabled_demo_mode_returns_404_and_hides_shared_accounts(): void
    {
        config(['demo.enabled' => false]);

        $this->post('/demo-login/explorer_id')->assertNotFound();
        $this->assertGuest();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('demo_accounts', []));
    }

    public function test_enabled_demo_mode_exposes_accounts_and_allows_switching(): void
    {
        config(['demo.enabled' => true]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('demo_accounts', 3));

        $this->post('/demo-login/explorer_id')->assertRedirect('/missions');
        $this->assertAuthenticated();
    }
}
