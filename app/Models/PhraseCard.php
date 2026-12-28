<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id',
    'hidden_at',
    'source',
    'category',
    'phrase_id',
    'phrase_en',
    'pronunciation_hint',
    'context_id',
    'context_en',
    'culture_tip_id',
    'culture_tip_en',
])]
class PhraseCard extends Model
{
    public const SOURCE_CURATED = 'curated';

    public const SOURCE_COMMUNITY = 'community';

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

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function progress(): HasMany
    {
        return $this->hasMany(UserPhraseProgress::class);
    }

    public function likes(): HasMany
    {
        return $this->hasMany(PhraseCardLike::class);
    }
}
