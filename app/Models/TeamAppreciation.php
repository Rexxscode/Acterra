<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'team_id',
    'sender_id',
    'recipient_id',
    'message',
    'hidden_at',
])]
class TeamAppreciation extends Model
{
    protected function casts(): array
    {
        return [
            'hidden_at' => 'datetime',
        ];
    }

    public function isHidden(): bool
    {
        return $this->hidden_at !== null;
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function recipient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recipient_id');
    }
}
