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
        $headers->set(
            'Permissions-Policy',
            'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
        );
        $headers->set('Content-Security-Policy', $this->contentSecurityPolicy($nonce));
        $headers->remove('X-Powered-By');

        if ($request->isSecure()) {
            $headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        if (! headers_sent()) {
            header_remove('X-Powered-By');
        }

        return $response;
    }

    private function contentSecurityPolicy(string $nonce): string
    {
        $scriptSrc = "'self' 'nonce-{$nonce}'";
        $connectSrc = "'self'";

        foreach ($this->developmentOrigins() as $index => $origin) {
            if ($index === 0) {
                $scriptSrc .= ' '.$origin;
            }

            $connectSrc .= ' '.$origin;
        }

        return implode('; ', [
            "default-src 'self'",
            "script-src {$scriptSrc}",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self'",
            "connect-src {$connectSrc}",
            "worker-src 'self'",
            "manifest-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
        ]);
    }

    /**
     * @return list<string>
     */
    private function developmentOrigins(): array
    {
        if (! app()->environment('local')) {
            return [];
        }

        $hotFile = public_path('hot');

        if (! is_file($hotFile)) {
            return [];
        }

        $hotUrl = trim((string) file_get_contents($hotFile));
        $parts = parse_url($hotUrl);

        if (! is_array($parts) || empty($parts['host'])) {
            return [];
        }

        $scheme = $parts['scheme'] ?? 'http';
        $port = isset($parts['port']) ? ':'.$parts['port'] : '';
        $httpOrigin = "{$scheme}://{$parts['host']}{$port}";
        $wsScheme = $scheme === 'https' ? 'wss' : 'ws';

        return [$httpOrigin, "{$wsScheme}://{$parts['host']}{$port}"];
    }
}
