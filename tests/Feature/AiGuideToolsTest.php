<?php

namespace Tests\Feature;

use App\Ai\Agents\AerionAgent;
use App\Ai\Tools\ExplorerSnapshotTool;
use App\Ai\Tools\MissionCatalogTool;
use App\Models\Mission;
use App\Models\PassportStamp;
use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\JsonSchema\JsonSchemaTypeFactory;
use Laravel\Ai\Tools\Request as ToolRequest;
use Tests\TestCase;

class AiGuideToolsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(DatabaseSeeder::class);
    }

    public function test_mission_catalog_lists_only_published_missions(): void
    {
        $draft = Mission::query()->create([
            'slug' => 'misi-draf-rahasia',
            'code' => 'DRAF-01',
            'category' => 'technology',
            'difficulty' => 'beginner',
            'estimated_minutes' => 20,
            'points' => 10,
            'verification_mode' => 'instant',
            'stamp_code' => 'DRAF-01',
            'title_id' => 'Judul Draf Rahasia',
            'title_en' => 'Secret Draft Title',
            'summary_id' => 'Ringkasan draf rahasia.',
            'summary_en' => 'Secret draft summary.',
            'objective_id' => 'Tujuan draf.',
            'objective_en' => 'Draft objective.',
            'evidence_prompt_id' => 'Bukti draf.',
            'evidence_prompt_en' => 'Draft evidence.',
            'is_featured' => false,
            'status' => 'draft',
        ]);

        $archived = Mission::query()->create([
            'slug' => 'misi-arsip-lama',
            'code' => 'ARSIP-01',
            'category' => 'technology',
            'difficulty' => 'beginner',
            'estimated_minutes' => 20,
            'points' => 10,
            'verification_mode' => 'instant',
            'stamp_code' => 'ARSIP-01',
            'title_id' => 'Judul Arsip Lama',
            'title_en' => 'Old Archived Title',
            'summary_id' => 'Ringkasan arsip lama.',
            'summary_en' => 'Old archived summary.',
            'objective_id' => 'Tujuan arsip.',
            'objective_en' => 'Archived objective.',
            'evidence_prompt_id' => 'Bukti arsip.',
            'evidence_prompt_en' => 'Archived evidence.',
            'is_featured' => false,
            'status' => 'archived',
        ]);

        $observed = (string) (new MissionCatalogTool('id'))->handle(new ToolRequest);
        $published = Mission::query()->where('status', 'published')->get();

        $this->assertStringContainsString('Misi Acterra yang terbit ('.$published->count().')', $observed);
        $this->assertStringNotContainsString($draft->title_id, $observed);
        $this->assertStringNotContainsString($draft->slug, $observed);
        $this->assertStringNotContainsString($archived->title_id, $observed);
        $this->assertStringNotContainsString($archived->slug, $observed);

        foreach ($published as $mission) {
            $this->assertStringContainsString($mission->slug, $observed);
        }
    }

    public function test_mission_catalog_filters_and_localizes_output(): void
    {
        $technology = (string) (new MissionCatalogTool('id'))->handle(new ToolRequest([
            'category' => 'technology',
        ]));

        $this->assertStringContainsString('category: technology', $technology);
        $this->assertStringNotContainsString('category: language', $technology);
        $this->assertStringNotContainsString('category: leadership', $technology);

        $adminReview = (string) (new MissionCatalogTool('en'))->handle(new ToolRequest([
            'verification_mode' => 'admin_review',
        ]));

        $this->assertStringContainsString('Published Acterra missions', $adminReview);
        $this->assertStringContainsString('verification: admin_review', $adminReview);
        $this->assertStringNotContainsString('verification: instant', $adminReview);

        $beginners = (string) (new MissionCatalogTool('en'))->handle(new ToolRequest([
            'difficulty' => 'beginner',
        ]));
        $this->assertStringContainsString('difficulty: beginner', $beginners);
        $this->assertStringNotContainsString('difficulty: advanced', $beginners);

        $sample = Mission::query()->where('status', 'published')->where('category', 'technology')->firstOrFail();
        $this->assertStringContainsString($sample->title_id, $technology);
        $this->assertStringNotContainsString($sample->title_en, $technology);

        $english = (string) (new MissionCatalogTool('en'))->handle(new ToolRequest(['category' => 'technology']));
        $this->assertStringContainsString($sample->title_en, $english);
        $this->assertStringNotContainsString($sample->title_id, $english);

        $invalid = (string) (new MissionCatalogTool('id'))->handle(new ToolRequest([
            'category' => 'bukan-pilar',
            'difficulty' => 'mustahil',
        ]));
        $this->assertStringContainsString('Misi Acterra yang terbit', $invalid);
    }

    public function test_mission_catalog_schema_exposes_only_safe_filters(): void
    {
        $schema = (new MissionCatalogTool)->schema(new JsonSchemaTypeFactory);

        $this->assertSame(['category', 'difficulty', 'verification_mode'], array_keys($schema));
        $this->assertSame([], (new ExplorerSnapshotTool(User::factory()->make()))->schema(new JsonSchemaTypeFactory));
    }

    public function test_explorer_snapshot_returns_own_safe_data_only(): void
    {
        $leader = User::factory()->create([
            'name' => 'Pemimpin Tim',
            'email' => 'leader@example.test',
            'role' => 'team_leader',
        ]);

        $team = Team::query()->create([
            'name' => 'Tim Uji Aerion',
            'slug' => 'tim-uji-aerion',
            'description_id' => 'Tim untuk pengujian.',
            'description_en' => 'Team for testing.',
            'leader_id' => $leader->id,
            'invite_code' => 'UNDANG-RAHASIA-123',
        ]);

        $user = User::factory()->create([
            'name' => 'Alya Pengujian',
            'email' => 'alya.rahasia@example.test',
            'role' => 'explorer',
            'school_name' => 'SMA Negeri Uji',
            'city' => 'Bandung',
            'country_code' => 'ID',
            'explorer_code' => 'ACT-2026-9999',
            'team_id' => $team->id,
            'total_points' => 420,
            'password' => 'kata-sandi-rahasia',
        ]);

        $other = User::factory()->create([
            'name' => 'Pengguna Lain',
            'email' => 'pengguna.lain@example.test',
            'explorer_code' => 'ACT-2026-8888',
            'team_id' => $team->id,
        ]);

        $missions = Mission::query()
            ->where('status', 'published')
            ->whereIn('category', ['technology', 'language', 'leadership'])
            ->get()
            ->groupBy('category')
            ->map(fn ($group) => $group->first());

        foreach (['technology', 'language', 'leadership'] as $category) {
            $mission = $missions[$category];

            PassportStamp::query()->create([
                'user_id' => $user->id,
                'team_id' => $team->id,
                'mission_id' => $mission->id,
                'stamp_code' => $mission->stamp_code,
                'verification_badge' => $mission->verification_mode === 'admin_review' ? 'verified_gold' : 'standard',
                'points_awarded' => $mission->points,
                'awarded_at' => now(),
            ]);
        }

        // Another user's stamp must never show up in this snapshot.
        PassportStamp::query()->create([
            'user_id' => $other->id,
            'team_id' => $team->id,
            'mission_id' => $missions['technology']->id,
            'stamp_code' => $missions['technology']->stamp_code,
            'verification_badge' => 'standard',
            'points_awarded' => 100,
            'awarded_at' => now(),
        ]);

        $observed = (string) (new ExplorerSnapshotTool($user, 'id'))->handle(new ToolRequest);

        $this->assertStringContainsString('Nama: Alya Pengujian', $observed);
        $this->assertStringContainsString('Sekolah: SMA Negeri Uji', $observed);
        $this->assertStringContainsString('Negara: ID', $observed);
        $this->assertStringContainsString('Tier: Navigator', $observed);
        $this->assertStringContainsString('Total poin: 420', $observed);
        $this->assertStringContainsString('Total stempel: 3', $observed);
        $this->assertStringContainsString('technology=1, language=1, leadership=1', $observed);
        $this->assertStringContainsString('Tim: Tim Uji Aerion', $observed);

        $this->assertStringNotContainsString('alya.rahasia@example.test', $observed);
        $this->assertStringNotContainsString('ACT-2026-9999', $observed);
        $this->assertStringNotContainsString('UNDANG-RAHASIA-123', $observed);
        $this->assertStringNotContainsString('kata-sandi-rahasia', $observed);
        $this->assertStringNotContainsString('Pengguna Lain', $observed);
        $this->assertStringNotContainsString('pengguna.lain@example.test', $observed);
        $this->assertStringNotContainsString('leader@example.test', $observed);
        $this->assertStringNotContainsString('team_leader', $observed);
        $this->assertStringNotContainsString('Pemimpin Tim', $observed);

        $english = (string) (new ExplorerSnapshotTool($user, 'en'))->handle(new ToolRequest);
        $this->assertStringContainsString('Name: Alya Pengujian', $english);
        $this->assertStringContainsString('Tier: Navigator', $english);
        $this->assertStringContainsString('Stamps by pillar: technology=1, language=1, leadership=1', $english);
        $this->assertStringNotContainsString('alya.rahasia@example.test', $english);
    }

    public function test_guest_agent_has_no_tools_and_is_told_to_decline_personal_data(): void
    {
        config()->set('ai_guide.model', 'gemini-3.8-flash');
        config()->set('ai_guide.timeout_seconds', 30);

        $guest = new AerionAgent(user: null, locale: 'id');

        $this->assertSame([], $guest->tools());

        $instructions = (string) $guest->instructions();
        $this->assertStringContainsString('tamu', $instructions);
        $this->assertStringContainsString('DILARANG KERAS', $instructions);
        $this->assertStringContainsString('email', $instructions);
        $this->assertStringContainsString('kode undangan', $instructions);
        $this->assertStringContainsString('Bahasa Indonesia', $instructions);
        $this->assertStringNotContainsString('Konteks halaman misi', $instructions);
        $this->assertSame('gemini', $guest->provider());
        $this->assertSame('gemini-3.8-flash', $guest->model());
        $this->assertSame(30, $guest->timeout());
    }

    public function test_authenticated_agent_exposes_read_only_tools_and_mission_context(): void
    {
        $user = User::factory()->create(['role' => 'explorer']);
        $mission = Mission::query()->where('status', 'published')->with('steps')->firstOrFail();

        $agent = new AerionAgent(
            user: $user,
            locale: 'en',
            missionContext: [
                'slug' => $mission->slug,
                'title' => $mission->title_en,
                'category' => $mission->category,
                'difficulty' => $mission->difficulty,
                'estimated_minutes' => $mission->estimated_minutes,
                'points' => $mission->points,
                'verification_mode' => $mission->verification_mode,
                'summary' => $mission->summary_en,
                'steps' => $mission->steps->take(2)->pluck('text_en')->all(),
            ],
        );

        $tools = $agent->tools();
        $this->assertCount(2, $tools);
        $this->assertInstanceOf(MissionCatalogTool::class, $tools[0]);
        $this->assertInstanceOf(ExplorerSnapshotTool::class, $tools[1]);

        $instructions = (string) $agent->instructions();
        $this->assertStringContainsString('English', $instructions);
        $this->assertStringContainsString('sudah masuk', $instructions);
        $this->assertStringContainsString('Konteks halaman misi', $instructions);
        $this->assertStringContainsString($mission->slug, $instructions);
        $this->assertStringContainsString($mission->title_en, $instructions);
        $this->assertStringContainsString('explorer_snapshot', $instructions);
        $this->assertStringContainsString('mission_catalog', $instructions);
        $this->assertStringContainsString('DILARANG KERAS', $instructions);
        $this->assertStringContainsString('tidak dapat mengubah data', $instructions);
    }
}
