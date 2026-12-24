<?php

namespace Tests\Feature;

use App\Models\Mission;
use App\Models\PhraseCard;
use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Database\Seeders\CommunitySeeder;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use RuntimeException;
use Tests\TestCase;

class SeedSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_mode_is_disabled_by_default(): void
    {
        $this->assertFalse(config('demo.enabled'));
    }

    public function test_community_seeder_assigns_random_passwords_and_old_default_is_rejected(): void
    {
        config([
            'admin.email' => null,
            'admin.password' => null,
        ]);

        $this->seed(DatabaseSeeder::class);

        $admin = User::where('email', 'mentor@acterra.demo')->firstOrFail();
        $explorer = User::where('email', 'raka@acterra.demo')->firstOrFail();

        $this->assertFalse(Hash::check('acterra2026', $admin->password));
        $this->assertFalse(Hash::check('acterra2026', $explorer->password));

        $originalAdminHash = $admin->password;

        $this->seed(CommunitySeeder::class);

        $this->assertNotSame($originalAdminHash, $admin->fresh()->password);
        $this->assertFalse(Hash::check('acterra2026', $admin->fresh()->password));

        $this->post('/login', [
            'email' => 'mentor@acterra.demo',
            'password' => 'acterra2026',
        ])->assertRedirect();

        $this->assertGuest();
    }

    public function test_community_seeder_is_skipped_in_production_without_demo_mode(): void
    {
        $this->app['env'] = 'production';
        config([
            'demo.enabled' => false,
            'admin.email' => null,
            'admin.password' => null,
        ]);

        Artisan::call('db:seed', ['--class' => DatabaseSeeder::class, '--force' => true]);

        $this->assertSame(12, Mission::count());
        $this->assertSame(18, PhraseCard::count());
        $this->assertSame(0, User::count());
    }

    public function test_community_seeder_runs_in_production_only_when_demo_mode_is_explicitly_enabled(): void
    {
        $this->app['env'] = 'production';
        config([
            'demo.enabled' => true,
            'admin.email' => null,
            'admin.password' => null,
        ]);

        Artisan::call('db:seed', ['--class' => DatabaseSeeder::class, '--force' => true]);

        $this->assertDatabaseHas('users', ['email' => 'mentor@acterra.demo', 'role' => 'admin']);
        $this->assertFalse(Hash::check('acterra2026', User::where('email', 'mentor@acterra.demo')->firstOrFail()->password));
    }

    public function test_admin_user_seeder_creates_admin_from_config(): void
    {
        config([
            'admin.name' => 'National Coordinator',
            'admin.email' => 'coordinator@example.org',
            'admin.password' => 'strong-admin-password',
        ]);

        $this->seed(AdminUserSeeder::class);

        $admin = User::where('email', 'coordinator@example.org')->firstOrFail();

        $this->assertSame('National Coordinator', $admin->name);
        $this->assertSame('admin', $admin->role);
        $this->assertTrue(Hash::check('strong-admin-password', $admin->password));
    }

    public function test_admin_user_seeder_does_nothing_without_credentials(): void
    {
        config([
            'admin.email' => null,
            'admin.password' => null,
        ]);

        $this->seed(AdminUserSeeder::class);

        $this->assertSame(0, User::count());
    }

    public function test_admin_user_seeder_rejects_short_password(): void
    {
        config([
            'admin.email' => 'coordinator@example.org',
            'admin.password' => 'too-short',
        ]);

        $this->expectException(RuntimeException::class);
        $this->seed(AdminUserSeeder::class);
    }

    public function test_admin_user_seeder_rejects_missing_email(): void
    {
        config([
            'admin.email' => null,
            'admin.password' => 'strong-admin-password',
        ]);

        $this->expectException(RuntimeException::class);
        $this->seed(AdminUserSeeder::class);
    }
}
