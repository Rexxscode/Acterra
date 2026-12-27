<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'requester_id',
    'addressee_id',
    'status',
])]
class Friendship extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_ACCEPTED = 'accepted';

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function addressee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'addressee_id');
    }

    /**
     * Find a friendship between two users regardless of who requested it.
     */
    public static function between(int $userId, int $otherId): ?self
    {
        return self::query()
            ->where(function ($query) use ($userId, $otherId): void {
                $query->where(function ($pair) use ($userId, $otherId): void {
                    $pair->where('requester_id', $userId)->where('addressee_id', $otherId);
                })->orWhere(function ($pair) use ($userId, $otherId): void {
                    $pair->where('requester_id', $otherId)->where('addressee_id', $userId);
                });
            })
            ->first();
    }
}
