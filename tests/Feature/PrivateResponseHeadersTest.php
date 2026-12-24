<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrivateResponseHeadersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_authenticated_responses_are_private_and_not_cacheable(): void
    {
        $raka = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $response = $this->actingAs($raka)->get('/missions')->assertOk();

        $response->assertHeaderContains('Cache-Control', 'private');
        $response->assertHeaderContains('Cache-Control', 'no-store');
        $response->assertHeaderContains('Cache-Control', 'max-age=0');
        $response->assertHeaderContains('Cache-Control', 'must-revalidate');
        $response->assertHeader('Pragma', 'no-cache');
        $response->assertHeader('X-Acterra-Private', '1');
    }

    public function test_guest_public_responses_do_not_carry_private_header(): void
    {
        $response = $this->get('/')->assertOk();

        $response->assertHeaderMissing('X-Acterra-Private');
    }
}
