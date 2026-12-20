<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'phrase_card_id',
    'mastered_at',
])]
class UserPhraseProgress extends Model
{
    protected $table = 'user_phrase_progress';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'mastered_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function phraseCard(): BelongsTo
    {
        return $this->belongsTo(PhraseCard::class);
    }
}
