<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teams', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 120);
            $table->string('slug', 140)->unique();
            $table->text('description_id');
            $table->text('description_en');
            $table->foreignId('leader_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedInteger('total_points')->default(0)->index();
            $table->unsignedInteger('points_last_7d')->default(0)->index();
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role', 24)->default('explorer')->index()->after('password');
            $table->string('school_name', 140)->default('')->after('role');
            $table->string('city', 100)->default('')->after('school_name');
            $table->string('country_code', 4)->default('ID')->after('city');
            $table->string('explorer_code', 24)->nullable()->unique()->after('country_code');
            $table->string('locale', 5)->default('id')->after('explorer_code');
            $table->json('interests_json')->nullable()->after('locale');
            $table->foreignId('team_id')->nullable()->after('interests_json')->constrained('teams')->nullOnDelete();
            $table->unsignedInteger('total_points')->default(0)->index()->after('team_id');
            $table->timestamp('onboarding_completed_at')->nullable()->after('total_points');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('team_id');
            $table->dropColumn([
                'role',
                'school_name',
                'city',
                'country_code',
                'explorer_code',
                'locale',
                'interests_json',
                'total_points',
                'onboarding_completed_at',
            ]);
        });

        Schema::dropIfExists('teams');
    }
};
