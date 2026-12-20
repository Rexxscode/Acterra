<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug',
    'code',
    'category',
    'difficulty',
    'estimated_minutes',
    'points',
    'verification_mode',
    'stamp_code',
    'title_id',
    'title_en',
    'summary_id',
    'summary_en',
    'objective_id',
    'objective_en',
    'evidence_prompt_id',
    'evidence_prompt_en',
    'is_featured',
    'status',
])]
class Mission extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'estimated_minutes' => 'integer',
            'points' => 'integer',
            'is_featured' => 'boolean',
        ];
    }

    public function steps(): HasMany
    {
        return $this->hasMany(MissionStep::class)->orderBy('step_order');
    }

    public function participations(): HasMany
    {
        return $this->hasMany(Participation::class);
    }

    public function stamps(): HasMany
    {
        return $this->hasMany(PassportStamp::class);
    }
}
