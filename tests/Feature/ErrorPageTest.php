<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ErrorPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_unknown_route_renders_inertia_error_page_with_404(): void
    {
        $this->get('/this-route-does-not-exist')
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Error')
                ->where('status', 404));
    }

    public function test_admin_route_as_explorer_renders_inertia_error_page_with_403(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->actingAs($raka)
            ->get('/admin')
            ->assertForbidden()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Error')
                ->where('status', 403));
    }

    public function test_json_requests_still_receive_json_errors(): void
    {
        $this->getJson('/this-route-does-not-exist')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }
}
