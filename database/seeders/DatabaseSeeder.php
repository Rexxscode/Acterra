<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            MissionSeeder::class,
            PhraseCardSeeder::class,
            AdminUserSeeder::class,
        ]);

        if (app()->environment('production') && ! config('demo.enabled')) {
            return;
        }

        $this->call(CommunitySeeder::class);
    }
}
