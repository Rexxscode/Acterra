<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('phrase_cards', function (Blueprint $table): void {
            $table->id();
            $table->string('category', 32)->index();
            $table->string('phrase_id', 220);
            $table->string('phrase_en', 220);
            $table->string('pronunciation_hint', 220);
            $table->text('context_id');
            $table->text('context_en');
            $table->text('culture_tip_id');
            $table->text('culture_tip_en');
            $table->timestamps();
        });

        Schema::create('user_phrase_progress', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('phrase_card_id')->constrained('phrase_cards')->cascadeOnDelete();
            $table->timestamp('mastered_at')->useCurrent();
            $table->timestamps();

            $table->unique(['user_id', 'phrase_card_id']);
        });

        Schema::create('activity_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 80)->index();
            $table->string('subject_type', 100)->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->json('meta_json')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('user_phrase_progress');
        Schema::dropIfExists('phrase_cards');
    }
};
