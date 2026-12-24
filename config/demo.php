<?php

return [

    /*
    |--------------------------------------------------------------------------
    | One-Click Judge Demo Accounts
    |--------------------------------------------------------------------------
    |
    | The Quick Demo Switcher signs visitors into seeded demo accounts without
    | a password. It is disabled by default and must be explicitly enabled
    | with DEMO_MODE=true for local development or judge demo setups.
    |
    */

    'enabled' => (bool) env('DEMO_MODE', false),

];
