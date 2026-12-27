<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'name',
    'slug',
    'logo_path',
    'invite_code',
    'description_id',
    'description_en',
    'leader_id',
    'disbanded_at',
    'total_points',
])]
class Team extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_points' => 'integer',
            'disbanded_at' => 'datetime',
        ];
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNull('disbanded_at');
    }

    public function isDisbanded(): bool
    {
        return $this->disbanded_at !== null;
    }

    public function leader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'leader_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function appreciations(): HasMany
    {
        return $this->hasMany(TeamAppreciation::class);
    }

    public function stamps(): HasMany
    {
        return $this->hasMany(PassportStamp::class, 'team_id');
    }

    public function joinRequests(): HasMany
    {
        return $this->hasMany(TeamJoinRequest::class);
    }

    /**
     * Attach the 7-day point window computed from stamps owned by this team.
     */
    public function scopeWithGrowth(Builder $query): Builder
    {
        return $query->withSum(
            ['stamps as points_last_7d' => fn (Builder $stamps) => $stamps->where(
                'passport_stamps.awarded_at',
                '>=',
                now()->subDays(7),
            )],
            'points_awarded',
        );
    }

    public function pointsLast7Days(): int
    {
        return (int) ($this->attributes['points_last_7d'] ?? 0);
    }
}
