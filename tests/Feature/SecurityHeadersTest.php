<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityHeadersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_guest_pages_include_security_headers_and_hide_php_version(): void
    {
        $response = $this->get('/')->assertOk();

        $response->assertHeader('X-Frame-Options', 'DENY');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->assertHeaderMissing('X-Powered-By');
        $response->assertHeaderMissing('Strict-Transport-Security');

        $permissions = (string) $response->headers->get('Permissions-Policy');
        $this->assertStringContainsString('camera=()', $permissions);
        $this->assertStringContainsString('microphone=()', $permissions);
        $this->assertStringContainsString('geolocation=()', $permissions);

        $csp = (string) $response->headers->get('Content-Security-Policy');
        $this->assertStringContainsString("default-src 'self'", $csp);
        $this->assertStringContainsString("frame-ancestors 'none'", $csp);
        $this->assertStringContainsString("object-src 'none'", $csp);
        $this->assertStringContainsString("base-uri 'self'", $csp);
        $this->assertStringContainsString("form-action 'self'", $csp);
        $this->assertMatchesRegularExpression("/script-src 'self' 'nonce-[A-Za-z0-9]+'/", $csp);
    }

    public function test_inertia_payload_and_vite_tags_receive_the_header_nonce(): void
    {
        $this->withVite();

        $response = $this->get('/')->assertOk();
        $csp = (string) $response->headers->get('Content-Security-Policy');

        $this->assertSame(1, preg_match("/'nonce-([A-Za-z0-9]+)'/", $csp, $matches));
        $nonce = $matches[1];
        $content = (string) $response->getContent();

        $this->assertStringContainsString('<script data-page="app" type="application/json" nonce="'.$nonce.'">', $content);
        $this->assertGreaterThanOrEqual(3, substr_count($content, 'nonce="'.$nonce.'"'));
    }

    public function test_hsts_header_is_sent_only_for_secure_requests(): void
    {
        $this->get('https://localhost/')
            ->assertOk()
            ->assertHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    public function test_error_responses_also_carry_security_headers(): void
    {
        $response = $this->get('/this-page-does-not-exist')->assertNotFound();

        $response->assertHeader('X-Frame-Options', 'DENY');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeaderMissing('X-Powered-By');
        $this->assertStringContainsString(
            "frame-ancestors 'none'",
            (string) $response->headers->get('Content-Security-Policy'),
        );
    }

    public function test_local_development_origin_is_allowed_across_csp_directives(): void
    {
        [$previousEnvironment, $previousHotFile, $hotFile] = $this->useLocalHotFile('http://[::1]:5173');

        try {
            $csp = (string) $this->get('/')->assertOk()->headers->get('Content-Security-Policy');

            $this->assertStringNotContainsString('[::1]', $csp);
            $this->assertMatchesRegularExpression("/script-src [^;]*http:\/\/127\.0\.0\.1:5173/", $csp);
            $this->assertMatchesRegularExpression("/style-src [^;]*http:\/\/127\.0\.0\.1:5173/", $csp);
            $this->assertMatchesRegularExpression("/font-src [^;]*http:\/\/127\.0\.0\.1:5173/", $csp);
            $this->assertMatchesRegularExpression("/connect-src [^;]*http:\/\/127\.0\.0\.1:5173/", $csp);
            $this->assertMatchesRegularExpression("/connect-src [^;]*ws:\/\/127\.0\.0\.1:5173/", $csp);
        } finally {
            $this->restoreHotFile($previousEnvironment, $previousHotFile, $hotFile);
        }
    }

    public function test_development_origin_is_ignored_outside_local_environment(): void
    {
        [$previousEnvironment, $previousHotFile, $hotFile] = $this->useLocalHotFile('http://127.0.0.1:5173', 'production');

        try {
            $csp = (string) $this->get('/')->assertOk()->headers->get('Content-Security-Policy');

            $this->assertStringNotContainsString('127.0.0.1:5173', $csp);
            $this->assertStringNotContainsString('ws://', $csp);
        } finally {
            $this->restoreHotFile($previousEnvironment, $previousHotFile, $hotFile);
        }
    }

    /**
     * @return array{0: string, 1: string|null, 2: string}
     */
    private function useLocalHotFile(string $url, string $environment = 'local'): array
    {
        $hotFile = public_path('hot');
        $previousEnvironment = app()->environment();
        $previousHotFile = is_file($hotFile) ? (string) file_get_contents($hotFile) : null;

        file_put_contents($hotFile, $url);
        $this->app['env'] = $environment;

        return [$previousEnvironment, $previousHotFile, $hotFile];
    }

    private function restoreHotFile(string $previousEnvironment, ?string $previousHotFile, string $hotFile): void
    {
        $this->app['env'] = $previousEnvironment;

        if ($previousHotFile === null) {
            @unlink($hotFile);
        } else {
            file_put_contents($hotFile, $previousHotFile);
        }
    }
}
