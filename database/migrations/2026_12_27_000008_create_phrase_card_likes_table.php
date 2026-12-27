<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('phrase_card_likes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('phrase_card_id')->constrained('phrase_cards')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['user_id', 'phrase_card_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('phrase_card_likes');
    }
};
