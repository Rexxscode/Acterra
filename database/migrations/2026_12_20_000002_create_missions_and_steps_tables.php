<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('missions', function (Blueprint $table): void {
            $table->id();
            $table->string('slug', 160)->unique();
            $table->string('code', 24)->unique();
            $table->string('category', 24)->index();
            $table->string('difficulty', 24)->index();
            $table->unsignedSmallInteger('estimated_minutes')->default(20);
            $table->unsignedInteger('points')->default(100);
            $table->string('verification_mode', 24)->default('instant')->index();
            $table->string('stamp_code', 40);
            $table->string('title_id', 160);
            $table->string('title_en', 160);
            $table->text('summary_id');
            $table->text('summary_en');
            $table->text('objective_id');
            $table->text('objective_en');
            $table->text('evidence_prompt_id');
            $table->text('evidence_prompt_en');
            $table->boolean('is_featured')->default(false)->index();
            $table->string('status', 24)->default('published')->index();
            $table->timestamps();
        });

        Schema::create('mission_steps', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->unsignedSmallInteger('step_order');
            $table->string('text_id', 280);
            $table->string('text_en', 280);
            $table->timestamps();

            $table->index(['mission_id', 'step_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mission_steps');
        Schema::dropIfExists('missions');
    }
};
