<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('participations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->json('completed_step_ids')->nullable();
            $table->string('status', 32)->default('in_progress')->index();
            $table->timestamp('started_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'mission_id']);
        });

        Schema::create('submissions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('participation_id')->constrained('participations')->cascadeOnDelete();
            $table->text('reflection_text');
            $table->string('evidence_url', 500)->nullable();
            $table->string('attachment_path', 300)->nullable();
            $table->string('attachment_mime', 100)->nullable();
            $table->string('status', 32)->default('submitted')->index();
            $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('reviewer_feedback')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('passport_stamps', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->string('stamp_code', 40);
            $table->string('verification_badge', 24)->default('standard');
            $table->unsignedInteger('points_awarded')->default(0);
            $table->timestamp('awarded_at')->useCurrent();
            $table->timestamps();

            $table->unique(['user_id', 'mission_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('passport_stamps');
        Schema::dropIfExists('submissions');
        Schema::dropIfExists('participations');
    }
};
