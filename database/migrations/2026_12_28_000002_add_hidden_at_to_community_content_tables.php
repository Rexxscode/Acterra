<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('phrase_cards', function (Blueprint $table) {
            $table->timestamp('hidden_at')->nullable()->after('user_id');
        });

        Schema::table('team_appreciations', function (Blueprint $table) {
            $table->timestamp('hidden_at')->nullable()->after('message');
        });
    }

    public function down(): void
    {
        Schema::table('phrase_cards', function (Blueprint $table) {
            $table->dropColumn('hidden_at');
        });

        Schema::table('team_appreciations', function (Blueprint $table) {
            $table->dropColumn('hidden_at');
        });
    }
};
