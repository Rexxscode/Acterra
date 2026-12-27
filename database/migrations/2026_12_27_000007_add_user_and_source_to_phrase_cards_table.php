<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('phrase_cards', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable()->after('id')->constrained('users')->cascadeOnDelete();
            $table->string('source', 16)->default('curated')->after('user_id')->index();
        });
    }

    public function down(): void
    {
        Schema::table('phrase_cards', function (Blueprint $table): void {
            $table->dropForeign(['user_id']);
            $table->dropIndex(['source']);
            $table->dropColumn(['user_id', 'source']);
        });
    }
};
