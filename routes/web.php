<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DemoAuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\MissionController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\ParticipationController;
use App\Http\Controllers\PassportController;
use App\Http\Controllers\SubmissionController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/about', [AboutController::class, 'index'])->name('about');
Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');
Route::post('/demo-login/{key}', [DemoAuthController::class, 'switch'])->name('demo.switch');

Route::get('/missions', [MissionController::class, 'index'])->name('missions.index');
Route::get('/missions/{mission:slug}', [MissionController::class, 'show'])->name('missions.show');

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
});
