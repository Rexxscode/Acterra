<?php

return [

    /*
    |--------------------------------------------------------------------------
    | One-Click Judge Demo Accounts
    |--------------------------------------------------------------------------
    |
    | The Quick Demo Switcher signs visitors into seeded demo accounts without
    | a password. It stays enabled for local, testing, and judge demo setups
    | and turns off automatically in production unless DEMO_MODE is set.
    |
    */

    'enabled' => (bool) env('DEMO_MODE', env('APP_ENV', 'production') !== 'production'),

];
