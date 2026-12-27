<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('admin.email');
        $password = config('admin.password');

        if (blank($email) && blank($password)) {
            return;
        }

        if (! is_string($email) || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new RuntimeException('ADMIN_EMAIL must be a valid email address when bootstrapping an admin user.');
        }

        if (! is_string($password) || strlen($password) < 12) {
            throw new RuntimeException('ADMIN_PASSWORD must be at least 12 characters when bootstrapping an admin user.');
        }

        $name = config('admin.name');
        $name = is_string($name) && trim($name) !== '' ? trim($name) : 'Acterra Admin';

        User::updateOrCreate(
            ['email' => trim($email)],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'role' => 'admin',
                'onboarding_completed_at' => now(),
            ]
        );
    }
}
