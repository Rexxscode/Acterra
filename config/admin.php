<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Production Admin Bootstrap
    |--------------------------------------------------------------------------
    |
    | Used by AdminUserSeeder to create or update a single administrator from
    | environment variables. Leave ADMIN_EMAIL and ADMIN_PASSWORD empty to
    | skip seeding an admin user. The password must be at least 12 characters.
    |
    */

    'name' => env('ADMIN_NAME', 'ACTERRA Admin'),
    'email' => env('ADMIN_EMAIL'),
    'password' => env('ADMIN_PASSWORD'),

];
