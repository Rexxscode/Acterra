<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#10264C">
        <meta name="color-scheme" content="light dark">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta
            name="description"
            content="Acterra · Global Student Impact Passport. Catat aksi nyata, kumpulkan stempel terverifikasi, dan tumbuhkan rekam jejak kolaborasi lintas sekolah dan negara."
        >
        @php
            $metaTitle = $ogTitle ?? config('app.name', 'Acterra').' · Global Student Impact Passport';
            $metaDescription = $ogDescription ?? 'Paspor dampak pelajar: misi terpandu, stempel instan atau terverifikasi mentor, papan tim lintas sekolah, dan Language & Culture Hub.';
        @endphp
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Acterra">
        <meta property="og:title" content="{{ $metaTitle }}">
        <meta
            property="og:description"
            content="{{ $metaDescription }}"
        >
        <meta name="twitter:card" content="summary">
        <meta name="twitter:title" content="{{ $metaTitle }}">
        <meta
            name="twitter:description"
            content="{{ $metaDescription }}"
        >

        <title inertia>{{ config('app.name', 'Acterra') }}</title>

        <script nonce="{{ $cspNonce ?? '' }}">
            (function () {
                try {
                    var stored = window.localStorage.getItem('acterra-theme');
                    var prefersDark =
                        typeof window.matchMedia === 'function' &&
                        window.matchMedia('(prefers-color-scheme: dark)').matches;
                    var theme =
                        stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light';
                    var root = document.documentElement;
                    root.classList.toggle('dark', theme === 'dark');
                    root.dataset.theme = theme;
                    root.style.colorScheme = theme;
                    var meta = document.querySelector('meta[name="theme-color"]');
                    if (meta) {
                        meta.setAttribute('content', theme === 'dark' ? '#081226' : '#F4F6FA');
                    }
                } catch (e) {}
            })();
        </script>

        <link rel="manifest" href="/manifest.webmanifest">
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" type="image/svg+xml" href="/favicon.svg">
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-surface-bg font-sans text-ink-body antialiased">
        @php
            $__inertiaSsrResponse = app(\Inertia\Ssr\SsrState::class)->setPage($page)->dispatch();
        @endphp
        @if ($__inertiaSsrResponse)
            {!! $__inertiaSsrResponse->body !!}
        @else
            <script data-page="app" type="application/json" nonce="{{ $cspNonce ?? '' }}">{!! json_encode($page, JSON_HEX_TAG) !!}</script>
            <div id="app"></div>
        @endif
    </body>
</html>
