<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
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
    public function progress(): HasMany
    {
        return $this->hasMany(UserPhraseProgress::class);
    }
}
