<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable([
    'name',
    'email',
    'password',
    'role',
    'school_name',
    'city',
    'country_code',
    'explorer_code',
    'avatar_path',
    'passport_is_public',
    'is_searchable',
    'locale',
    'interests_json',
    'team_id',
    'total_points',
    'onboarding_completed_at',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'interests_json' => 'array',
            'total_points' => 'integer',
            'passport_is_public' => 'boolean',
            'is_searchable' => 'boolean',
            'onboarding_completed_at' => 'datetime',
        ];
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function participations(): HasMany
    {
        return $this->hasMany(Participation::class);
    }

    public function stamps(): HasMany
    {
        return $this->hasMany(PassportStamp::class);
    }

    public function phraseProgress(): HasMany
    {
        return $this->hasMany(UserPhraseProgress::class);
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class, 'actor_id');
    }

    public function phraseCards(): HasMany
    {
        return $this->hasMany(PhraseCard::class);
    }

    public function phraseCardLikes(): HasMany
    {
        return $this->hasMany(PhraseCardLike::class);
    }

    public function sentFriendships(): HasMany
    {
        return $this->hasMany(Friendship::class, 'requester_id');
    }

    public function receivedFriendships(): HasMany
    {
        return $this->hasMany(Friendship::class, 'addressee_id');
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public static function generateExplorerCode(): string
    {
        do {
            $code = 'ACT-2026-'.str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT);
        } while (self::where('explorer_code', $code)->exists());

        return $code;
    }
}
