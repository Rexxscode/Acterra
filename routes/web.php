<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\MissionController as AdminMissionController;
use App\Http\Controllers\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DemoAuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LanguageHubController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\MissionController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\ParticipationController;
use App\Http\Controllers\PassportController;
use App\Http\Controllers\SubmissionController;
use App\Http\Controllers\TeamAppreciationController;
use App\Http\Controllers\TeamController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/about', [AboutController::class, 'index'])->name('about');
Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');
Route::post('/demo-login/{key}', [DemoAuthController::class, 'switch'])->name('demo.switch');

Route::get('/missions', [MissionController::class, 'index'])->name('missions.index');
Route::get('/missions/{mission:slug}', [MissionController::class, 'show'])->name('missions.show');

Route::get('/language-hub', [LanguageHubController::class, 'index'])->name('language.index');

Route::get('/teams', [TeamController::class, 'index'])->name('teams.index');
Route::get('/teams/{team:slug}', [TeamController::class, 'show'])->name('teams.show');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});

Route::middleware('auth')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/onboarding', [OnboardingController::class, 'show'])->name('onboarding.show');
    Route::post('/onboarding', [OnboardingController::class, 'store'])->name('onboarding.store');

    Route::post('/missions/{mission:slug}/start', [ParticipationController::class, 'start'])->name('missions.start');
    Route::patch('/missions/{mission:slug}/steps', [ParticipationController::class, 'toggleStep'])->name('missions.steps');
    Route::post('/missions/{mission:slug}/submit', [SubmissionController::class, 'store'])->name('missions.submit');

    Route::get('/passport', [PassportController::class, 'show'])->name('passport.show');

    Route::post('/language-hub/{phraseCard}/master', [LanguageHubController::class, 'toggleMaster'])
        ->name('language.master');

    Route::post('/teams', [TeamController::class, 'store'])->name('teams.store');
    Route::post('/teams/{team:slug}/join', [TeamController::class, 'join'])->name('teams.join');
    Route::delete('/teams/leave', [TeamController::class, 'leave'])->name('teams.leave');
    Route::post('/teams/{team:slug}/appreciations', [TeamAppreciationController::class, 'store'])
        ->name('teams.appreciations.store');
});

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::post('/reviews/{submission}', [AdminReviewController::class, 'review'])->name('reviews.decide');
    Route::post('/missions', [AdminMissionController::class, 'store'])->name('missions.store');
    Route::patch('/missions/{mission}/toggle-status', [AdminMissionController::class, 'toggleStatus'])
        ->name('missions.toggle');
});
