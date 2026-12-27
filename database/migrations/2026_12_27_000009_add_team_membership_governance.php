<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teams', function (Blueprint $table): void {
            $table->timestamp('disbanded_at')->nullable()->after('leader_id')->index();
        });

        Schema::table('passport_stamps', function (Blueprint $table): void {
            $table->foreignId('team_id')->nullable()->after('user_id')->constrained('teams')->nullOnDelete();
        });

        Schema::create('team_join_requests', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('team_id')->constrained('teams')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('message', 200)->nullable();
            $table->string('status', 16)->default('pending')->index();
            $table->timestamps();

            $table->index(['team_id', 'status']);
            $table->index(['user_id', 'status']);
        });

        // Team scores start from zero under the stamp-owned-by-team model.
        DB::table('teams')->update(['total_points' => 0]);
    }

    public function down(): void
    {
        Schema::dropIfExists('team_join_requests');

        Schema::table('passport_stamps', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('team_id');
        });

        Schema::table('teams', function (Blueprint $table): void {
            $table->dropIndex(['disbanded_at']);
            $table->dropColumn('disbanded_at');
        });
    }
};
