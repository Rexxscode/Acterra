<?php

use App\Http\Controllers\Admin\ContentModerationController as AdminContentModerationController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\MissionController as AdminMissionController;
use App\Http\Controllers\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\AiGuideController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DemoAuthController;
use App\Http\Controllers\FriendshipController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LanguageHubController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\MissionController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\ParticipationController;
use App\Http\Controllers\PassportController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicPassportController;
use App\Http\Controllers\SubmissionController;
use App\Http\Controllers\TeamAppreciationController;
use App\Http\Controllers\TeamController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::redirect('/about', '/#tentang')->name('about');
Route::post('/locale', [LocaleController::class, 'update'])
    ->middleware('throttle:locale-write')
    ->name('locale.update');
Route::post('/ai/chat', [AiGuideController::class, 'chat'])
    ->middleware('throttle:ai-chat')
    ->name('ai.chat');
Route::post('/demo-login/{key}', [DemoAuthController::class, 'switch'])
    ->middleware('throttle:demo-login')
    ->name('demo.switch');

Route::get('/missions', [MissionController::class, 'index'])->name('missions.index');
Route::get('/missions/{mission:slug}', [MissionController::class, 'show'])->name('missions.show');

Route::get('/language-hub', [LanguageHubController::class, 'index'])->name('language.index');

Route::get('/teams', [TeamController::class, 'index'])->name('teams.index');
Route::get('/teams/{team:slug}', [TeamController::class, 'show'])->name('teams.show');

Route::get('/p/{explorerCode}', [PublicPassportController::class, 'show'])
    ->middleware('throttle:public-passport')
    ->name('passport.public');

Route::get('/submissions/{submission}/attachment', [SubmissionController::class, 'attachment'])
    ->middleware('throttle:public-attachment')
    ->name('submissions.attachment');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');

    Route::get('/forgot-password', [AuthController::class, 'showForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [AuthController::class, 'sendResetLink'])
        ->middleware('throttle:password-email')
        ->name('password.email');
    Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])
        ->middleware('throttle:password-reset')
        ->name('password.store');
});

Route::middleware('auth')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])
        ->middleware('throttle:profile-update')
        ->name('profile.update');
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar'])
        ->middleware('throttle:profile-update')
        ->name('profile.avatar.update');
    Route::delete('/profile/avatar', [ProfileController::class, 'destroyAvatar'])
        ->middleware('throttle:profile-update')
        ->name('profile.avatar.destroy');
    Route::get('/onboarding', [OnboardingController::class, 'show'])->name('onboarding.show');
    Route::post('/onboarding', [OnboardingController::class, 'store'])
        ->middleware('throttle:onboarding')
        ->name('onboarding.store');

    Route::post('/missions/{mission:slug}/start', [ParticipationController::class, 'start'])
        ->middleware('throttle:mission-write')
        ->name('missions.start');
    Route::patch('/missions/{mission:slug}/steps', [ParticipationController::class, 'toggleStep'])
        ->middleware('throttle:mission-write')
        ->name('missions.steps');
    Route::post('/missions/{mission:slug}/submit', [SubmissionController::class, 'store'])
        ->middleware('throttle:mission-write')
        ->name('missions.submit');

    Route::get('/passport', [PassportController::class, 'show'])->name('passport.show');

    Route::post('/language-hub', [LanguageHubController::class, 'store'])
        ->middleware('throttle:language-hub-write')
        ->name('language.store');
    Route::patch('/language-hub/{phraseCard}', [LanguageHubController::class, 'update'])
        ->middleware('throttle:language-hub-write')
        ->name('language.update');
    Route::delete('/language-hub/{phraseCard}', [LanguageHubController::class, 'destroy'])
        ->middleware('throttle:language-hub-write')
        ->name('language.destroy');
    Route::post('/language-hub/{phraseCard}/like', [LanguageHubController::class, 'toggleLike'])
        ->middleware('throttle:60,1')
        ->name('language.like');
    Route::post('/language-hub/{phraseCard}/master', [LanguageHubController::class, 'toggleMaster'])
        ->name('language.master');
    Route::post('/language-hub/merge-mastery', [LanguageHubController::class, 'mergeMastery'])
        ->name('language.merge');

    Route::post('/teams', [TeamController::class, 'store'])->name('teams.store');
    Route::post('/teams/{team:slug}/join', [TeamController::class, 'join'])->name('teams.join');
    Route::delete('/teams/leave', [TeamController::class, 'leave'])->name('teams.leave');
    Route::delete('/teams/join-requests', [TeamController::class, 'cancelRequest'])->name('teams.join-requests.cancel');
    Route::post('/teams/{team:slug}/join-requests', [TeamController::class, 'requestJoin'])
        ->middleware('throttle:team-write')
        ->name('teams.join-requests.store');
    Route::post('/teams/{team:slug}/join-requests/{joinRequest}/approve', [TeamController::class, 'approveRequest'])
        ->middleware('throttle:team-write')
        ->name('teams.join-requests.approve');
    Route::post('/teams/{team:slug}/join-requests/{joinRequest}/decline', [TeamController::class, 'declineRequest'])
        ->middleware('throttle:team-write')
        ->name('teams.join-requests.decline');
    Route::post('/teams/{team:slug}/disband', [TeamController::class, 'disband'])
        ->middleware('throttle:team-write')
        ->name('teams.disband');
    Route::delete('/teams/{team:slug}/members/{member}', [TeamController::class, 'kickMember'])
        ->middleware('throttle:team-write')
        ->name('teams.members.kick');
    Route::patch('/teams/{team:slug}', [TeamController::class, 'update'])
        ->middleware('throttle:team-write')
        ->name('teams.update');
    Route::post('/teams/{team:slug}/transfer-leader', [TeamController::class, 'transferLeader'])
        ->middleware('throttle:team-write')
        ->name('teams.transfer-leader');
    Route::post('/teams/{team:slug}/invite/regenerate', [TeamController::class, 'regenerateInvite'])
        ->middleware('throttle:team-write')
        ->name('teams.invite.regenerate');
    Route::post('/teams/{team:slug}/logo', [TeamController::class, 'updateLogo'])
        ->middleware('throttle:team-logo')
        ->name('teams.logo.update');
    Route::delete('/teams/{team:slug}/logo', [TeamController::class, 'destroyLogo'])
        ->middleware('throttle:team-logo')
        ->name('teams.logo.destroy');
    Route::post('/teams/{team:slug}/appreciations', [TeamAppreciationController::class, 'store'])
        ->name('teams.appreciations.store');

    Route::get('/friends', [FriendshipController::class, 'index'])->name('friends.index');
    Route::get('/friends/search', [FriendshipController::class, 'search'])->name('friends.search');
    Route::post('/friends', [FriendshipController::class, 'store'])
        ->middleware('throttle:friendships')
        ->name('friends.store');
    Route::post('/friends/{friendship}/accept', [FriendshipController::class, 'accept'])
        ->middleware('throttle:friendships')
        ->name('friends.accept');
    Route::post('/friends/{friendship}/decline', [FriendshipController::class, 'decline'])
        ->middleware('throttle:friendships')
        ->name('friends.decline');
    Route::post('/friends/{friendship}/cancel', [FriendshipController::class, 'cancel'])
        ->middleware('throttle:friendships')
        ->name('friends.cancel');
    Route::delete('/friends/{friendship}', [FriendshipController::class, 'destroy'])
        ->middleware('throttle:friendships')
        ->name('friends.destroy');

    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])
        ->middleware('throttle:notifications')
        ->name('notifications.read-all');
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markRead'])
        ->middleware('throttle:notifications')
        ->name('notifications.read');
});

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::post('/reviews/{submission}', [AdminReviewController::class, 'review'])->name('reviews.decide');
    Route::post('/missions', [AdminMissionController::class, 'store'])->name('missions.store');
    Route::patch('/missions/{mission}', [AdminMissionController::class, 'update'])->name('missions.update');
    Route::delete('/missions/{mission}', [AdminMissionController::class, 'destroy'])->name('missions.destroy');
    Route::patch('/missions/{mission}/toggle-status', [AdminMissionController::class, 'toggleStatus'])
        ->name('missions.toggle');
    Route::patch('/content/phrase-cards/{phraseCard}/visibility', [AdminContentModerationController::class, 'togglePhraseCard'])
        ->middleware('throttle:admin-write')
        ->name('content.cards.visibility');
    Route::delete('/content/phrase-cards/{phraseCard}', [AdminContentModerationController::class, 'destroyPhraseCard'])
        ->middleware('throttle:admin-write')
        ->name('content.cards.destroy');
    Route::patch('/content/appreciations/{teamAppreciation}/visibility', [AdminContentModerationController::class, 'toggleAppreciation'])
        ->middleware('throttle:admin-write')
        ->name('content.appreciations.visibility');
    Route::delete('/content/appreciations/{teamAppreciation}', [AdminContentModerationController::class, 'destroyAppreciation'])
        ->middleware('throttle:admin-write')
        ->name('content.appreciations.destroy');
});
