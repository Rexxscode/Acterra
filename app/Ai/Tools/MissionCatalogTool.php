<?php

namespace App\Ai\Tools;

use App\Models\Mission;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;
use Stringable;

/**
 * Read-only catalog of published Acterra missions.
 *
 * Draft and archived missions are deliberately never exposed through this tool.
 */
class MissionCatalogTool implements Tool
{
    private const CATEGORIES = ['technology', 'language', 'leadership'];

    private const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

    private const MODES = ['instant', 'admin_review'];

    public function __construct(private string $locale = 'id') {}

    public function name(): string
    {
        return 'mission_catalog';
    }

    public function description(): Stringable|string
    {
        return 'Read the published Acterra mission catalog. Optionally filter by pillar (category), difficulty, or verification mode. Use this instead of guessing mission titles, points, or durations.';
    }

    public function handle(Request $request): Stringable|string
    {
        $args = $request->all();

        $category = is_string($args['category'] ?? null) && in_array($args['category'], self::CATEGORIES, true)
            ? $args['category']
            : null;
        $difficulty = is_string($args['difficulty'] ?? null) && in_array($args['difficulty'], self::DIFFICULTIES, true)
            ? $args['difficulty']
            : null;
        $mode = is_string($args['verification_mode'] ?? null) && in_array($args['verification_mode'], self::MODES, true)
            ? $args['verification_mode']
            : null;

        $missions = Mission::query()
            ->where('status', 'published')
            ->when($category, fn ($query) => $query->where('category', $category))
            ->when($difficulty, fn ($query) => $query->where('difficulty', $difficulty))
            ->when($mode, fn ($query) => $query->where('verification_mode', $mode))
            ->orderBy('category')
            ->orderBy('estimated_minutes')
            ->orderBy('id')
            ->get([
                'id',
                'slug',
                'category',
                'difficulty',
                'estimated_minutes',
                'points',
                'verification_mode',
                'title_id',
                'title_en',
                'summary_id',
                'summary_en',
            ]);

        if ($missions->isEmpty()) {
            return $this->locale === 'en'
                ? 'No published missions match those filters.'
                : 'Tidak ada misi terbit yang cocok dengan filter tersebut.';
        }

        $rows = $missions->map(function (Mission $mission): string {
            $title = $this->locale === 'en' ? $mission->title_en : $mission->title_id;
            $summary = $this->locale === 'en' ? $mission->summary_en : $mission->summary_id;

            return sprintf(
                '- %s | slug: %s | category: %s | difficulty: %s | duration: %d min | points: %d | verification: %s | summary: %s',
                $title,
                $mission->slug,
                $mission->category,
                $mission->difficulty,
                $mission->estimated_minutes,
                $mission->points,
                $mission->verification_mode,
                $summary,
            );
        });

        $header = $this->locale === 'en'
            ? 'Published Acterra missions ('.$missions->count().'):'
            : 'Misi Acterra yang terbit ('.$missions->count().'):';

        return $header."\n".$rows->implode("\n");
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'category' => $schema->string()
                ->nullable()
                ->enum(self::CATEGORIES)
                ->description('Optional pillar filter.'),
            'difficulty' => $schema->string()
                ->nullable()
                ->enum(self::DIFFICULTIES)
                ->description('Optional difficulty filter.'),
            'verification_mode' => $schema->string()
                ->nullable()
                ->enum(self::MODES)
                ->description('Optional verification track filter.'),
        ];
    }
}
