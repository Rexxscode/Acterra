<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teams', function (Blueprint $table): void {
            $table->dropIndex(['points_last_7d']);
            $table->dropColumn('points_last_7d');
        });
    }

    public function down(): void
    {
        Schema::table('teams', function (Blueprint $table): void {
            $table->unsignedInteger('points_last_7d')->default(0)->index()->after('total_points');
        });
    }
};
