<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $nonce = Str::random(40);
        Vite::useCspNonce($nonce);
        View::share('cspNonce', $nonce);

        $response = $next($request);

        $headers = $response->headers;
        $headers->set('X-Frame-Options', 'DENY');
        $headers->set('X-Content-Type-Options', 'nosniff');
        $headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $headers->set('Cross-Origin-Opener-Policy', 'same-origin');
        $headers->set('Cross-Origin-Resource-Policy', 'same-origin');
        $headers->set('X-Permitted-Cross-Domain-Policies', 'none');
        $headers->set(
            'Permissions-Policy',
            'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
        );
        $headers->set('Content-Security-Policy', $this->contentSecurityPolicy($nonce, $request->isSecure()));
        $headers->remove('X-Powered-By');

        if ($request->isSecure()) {
            $headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        if (! headers_sent()) {
            header_remove('X-Powered-By');
        }

        return $response;
    }

    private function contentSecurityPolicy(string $nonce, bool $secure = false): string
    {
        [$httpOrigin, $wsOrigin] = $this->developmentOrigins();

        $scriptSrc = "'self' 'nonce-{$nonce}'";
        $styleSrc = "'self' 'unsafe-inline'";
        $imgSrc = "'self' data: blob:";
        $fontSrc = "'self'";
        $connectSrc = "'self'";

        if ($httpOrigin !== null) {
            $scriptSrc .= ' '.$httpOrigin;
            $styleSrc .= ' '.$httpOrigin;
            $imgSrc .= ' '.$httpOrigin;
            $fontSrc .= ' '.$httpOrigin;
            $connectSrc .= ' '.$httpOrigin;
        }

        if ($wsOrigin !== null) {
            $connectSrc .= ' '.$wsOrigin;
        }

        $directives = [
            "default-src 'self'",
            "script-src {$scriptSrc}",
            "script-src-attr 'none'",
            "style-src {$styleSrc}",
            "img-src {$imgSrc}",
            "font-src {$fontSrc}",
            "connect-src {$connectSrc}",
            "media-src 'self'",
            "worker-src 'self'",
            "manifest-src 'self'",
            "frame-src 'none'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
        ];

        if ($secure) {
            $directives[] = 'upgrade-insecure-requests';
        }

        return implode('; ', $directives);
    }

    /**
     * Resolve the Vite dev server origins from public/hot, if running locally.
     *
     * CSP source expressions do not accept bracketed IPv6 literals, so a
     * loopback hot file is normalized to its IPv4 equivalent.
     *
     * @return array{0: string|null, 1: string|null}
     */
    private function developmentOrigins(): array
    {
        if (! app()->environment('local')) {
            return [null, null];
        }

        $hotFile = public_path('hot');

        if (! is_file($hotFile)) {
            return [null, null];
        }

        $hotUrl = trim((string) file_get_contents($hotFile));
        $parts = parse_url($hotUrl);

        if (! is_array($parts) || empty($parts['host'])) {
            return [null, null];
        }

        $host = trim($parts['host'], '[]');

        if ($host === '::1' || $host === '0:0:0:0:0:0:0:1') {
            $host = '127.0.0.1';
        }

        if (str_contains($host, ':')) {
            return [null, null];
        }

        $scheme = $parts['scheme'] ?? 'http';
        $port = isset($parts['port']) ? ':'.$parts['port'] : '';
        $wsScheme = $scheme === 'https' ? 'wss' : 'ws';

        return ["{$scheme}://{$host}{$port}", "{$wsScheme}://{$host}{$port}"];
    }
}
