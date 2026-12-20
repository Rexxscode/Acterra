<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#10264C">

        <title inertia>{{ config('app.name', 'ACTERRA') }}</title>

        <link rel="manifest" href="/manifest.webmanifest">
        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-surface-bg font-sans text-ink-body antialiased">
        @inertia
    </body>
</html>
