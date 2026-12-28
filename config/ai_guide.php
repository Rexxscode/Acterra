<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Aerion — Acterra AI Guide
    |--------------------------------------------------------------------------
    |
    | Quotas, cooldown, and answer caching are handled with the cache store.
    | Chat messages and replies are never written to the database.
    |
    */

    'enabled' => filter_var(env('AI_CHAT_ENABLED', true), FILTER_VALIDATE_BOOLEAN),

    'provider' => env('AI_GUIDE_PROVIDER', 'gemini'),

    'model' => env('GEMINI_MODEL', 'gemini-3.8-flash'),

    'daily_per_actor' => max(1, (int) env('AI_USER_HARIAN', 30)),

    // Guests (not signed in) get a tighter daily budget than signed-in explorers.
    'guest_daily_per_actor' => max(1, (int) env('AI_GUEST_HARIAN', 10)),

    'daily_global' => max(1, (int) env('AI_GLOBAL_HARIAN', 500)),

    'cooldown_seconds' => max(0, (int) env('AI_COOLDOWN_DETIK', 10)),

    'cache_minutes' => max(0, (int) env('AI_CACHE_MENIT', 60)),

    'max_message_chars' => 2000,

    'max_history' => 20,

    'history_window' => 8,

    'timeout_seconds' => 30,

];
