<?php

namespace Database\Seeders;

use App\Actions\JoinOrCreateTeamAction;
use App\Models\ActivityLog;
use App\Models\Mission;
use App\Models\Participation;
use App\Models\PassportStamp;
use App\Models\PhraseCard;
use App\Models\PhraseCardLike;
use App\Models\Submission;
use App\Models\Team;
use App\Models\User;
use App\Models\UserPhraseProgress;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class CommunitySeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make(Str::password(32));

        // 1. Create 6 Cross-School & Cross-Country Teams
        $teamSpecs = [
            [
                'name' => 'Nusantara Bridges',
                'slug' => 'nusantara-bridges',
                'description_id' => 'Tim pelajar Indonesia & Malaysia yang fokus pada aksesibilitas digital sekolah dan pertukaran budaya.',
                'description_en' => 'Indonesian and Malaysian high school squad focusing on school web accessibility and cultural exchange.',
                'total_points' => 1450,
            ],
            [
                'name' => 'Pacific Young Builders',
                'slug' => 'pacific-young-builders',
                'description_id' => 'Kolaborasi pelajar Jakarta, Osaka, dan Singapura yang merancang prototipe teknologi ramah lingkungan.',
                'description_en' => 'Jakarta, Osaka, and Singapore students building lightweight eco-community web prototypes.',
                'total_points' => 1320,
            ],
            [
                'name' => 'Archipelago Voices',
                'slug' => 'archipelago-voices',
                'description_id' => 'Komunitas pelajar lintas pulau yang menerjemahkan panduan lokal dan melatih kepemimpinan inklusif.',
                'description_en' => 'Cross-island youth collective translating local guides and practicing inclusive leadership.',
                'total_points' => 1180,
            ],
            [
                'name' => 'Meridian Civic Lab',
                'slug' => 'meridian-civic-lab',
                'description_id' => 'Tim Bogor & Melbourne yang aktif memetakan masalah lingkungan sekolah dan aksi sosial lintas kelas.',
                'description_en' => 'Bogor and Melbourne students mapping local school challenges and leading cross-class actions.',
                'total_points' => 940,
            ],
            [
                'name' => 'Lentera Digital',
                'slug' => 'lentera-digital',
                'description_id' => 'Pelajar SMK Semarang & Penang yang membagikan panduan keamanan digital bagi siswa baru.',
                'description_en' => 'Vocational students from Semarang and Penang sharing digital safety guides for new students.',
                'total_points' => 860,
            ],
            [
                'name' => 'Horizon Youth Collective',
                'slug' => 'horizon-youth-collective',
                'description_id' => 'Tim baru asal Malang & Tokyo yang baru bergabung minggu ini dan melesat lewat misi bahasa & aksi mikro.',
                'description_en' => 'Fresh squad from Malang and Tokyo accelerating rapidly through language and micro-action missions.',
                'total_points' => 650,
            ],
        ];

        $teams = [];
        foreach ($teamSpecs as $spec) {
            $team = Team::firstOrNew(['slug' => $spec['slug']]);
            $team->fill($spec);
            if (! $team->invite_code) {
                $team->invite_code = JoinOrCreateTeamAction::generateInviteCode();
            }
            $team->save();
            $teams[$spec['slug']] = $team;
        }

        // 2. Create 3 Demo Accounts (matches PRD & Quick Demo Switcher)
        $raka = User::updateOrCreate(
            ['email' => 'raka@acterra.demo'],
            [
                'name' => 'Raka Pratama',
                'password' => $password,
                'role' => 'team_leader',
                'school_name' => 'SMAN 3 Bandung',
                'city' => 'Bandung',
                'country_code' => 'ID',
                'explorer_code' => 'ACT-2026-0101',
                'passport_is_public' => true,
                'locale' => 'id',
                'interests_json' => ['technology', 'leadership'],
                'team_id' => $teams['nusantara-bridges']->id,
                'total_points' => 400,
                'onboarding_completed_at' => now()->subDays(5),
            ]
        );

        $aiko = User::updateOrCreate(
            ['email' => 'aiko@acterra.demo'],
            [
                'name' => 'Aiko Tanaka',
                'password' => $password,
                'role' => 'explorer',
                'school_name' => 'Osaka Senior High',
                'city' => 'Osaka',
                'country_code' => 'JP',
                'explorer_code' => 'ACT-2026-0102',
                'passport_is_public' => true,
                'locale' => 'en',
                'interests_json' => ['language', 'technology'],
                'team_id' => $teams['pacific-young-builders']->id,
                'total_points' => 450,
                'onboarding_completed_at' => now()->subDays(4),
            ]
        );

        $buSari = User::updateOrCreate(
            ['email' => 'mentor@acterra.demo'],
            [
                'name' => 'Bu Sari Wijaya',
                'password' => $password,
                'role' => 'admin',
                'school_name' => 'Acterra Coordinator',
                'city' => 'Bogor',
                'country_code' => 'ID',
                'explorer_code' => 'ACT-2026-0001',
                'locale' => 'id',
                'interests_json' => ['leadership', 'language', 'technology'],
                'team_id' => null,
                'total_points' => 0,
                'onboarding_completed_at' => now()->subDays(10),
            ]
        );

        // 3. Create 15 Community Explorers across schools & countries
        $communityMembers = [
            ['Nadia Kusuma', 'nadia@acterra.demo', 'SMKN 1 Surabaya', 'Surabaya', 'ID', 'nusantara-bridges', 350, 'ACT-2026-0201'],
            ['Farhan Hakim', 'farhan@acterra.demo', 'SMK Bandar Utama', 'Kuala Lumpur', 'MY', 'nusantara-bridges', 400, 'ACT-2026-0202'],
            ['Lina Wulandari', 'lina@acterra.demo', 'MAN 2 Kota Malang', 'Malang', 'ID', 'nusantara-bridges', 300, 'ACT-2026-0203'],
            ['Dimas Saputra', 'dimas@acterra.demo', 'SMAN 8 Jakarta', 'Jakarta', 'ID', 'pacific-young-builders', 420, 'ACT-2026-0204'],
            ['Chloe Lim', 'chloe@acterra.demo', 'Raffles Girls School', 'Singapore', 'SG', 'pacific-young-builders', 450, 'ACT-2026-0205'],
            ['Bima Aditya', 'bima@acterra.demo', 'SMAN 1 Yogyakarta', 'Yogyakarta', 'ID', 'archipelago-voices', 400, 'ACT-2026-0206'],
            ['Alya Rahman', 'alya@acterra.demo', 'SMAN 5 Makassar', 'Makassar', 'ID', 'archipelago-voices', 380, 'ACT-2026-0207'],
            ['Miguel Santos', 'miguel@acterra.demo', 'Philippine Science High', 'Manila', 'PH', 'archipelago-voices', 400, 'ACT-2026-0208'],
            ['Zaki Maulana', 'zaki@acterra.demo', 'SMK IDN Boarding School', 'Bogor', 'ID', 'meridian-civic-lab', 500, 'ACT-2026-0209'],
            ['Liam Carter', 'liam@acterra.demo', 'Melbourne High School', 'Melbourne', 'AU', 'meridian-civic-lab', 440, 'ACT-2026-0210'],
            ['Putri Maharani', 'putri@acterra.demo', 'SMKN 7 Semarang', 'Semarang', 'ID', 'lentera-digital', 460, 'ACT-2026-0211'],
            ['Daniel Tan', 'daniel@acterra.demo', 'Penang Free School', 'Penang', 'MY', 'lentera-digital', 400, 'ACT-2026-0212'],
            ['Salma Aziza', 'salma@acterra.demo', 'SMAN 3 Malang', 'Malang', 'ID', 'horizon-youth-collective', 350, 'ACT-2026-0213'],
            ['Haruto Sato', 'haruto@acterra.demo', 'Shibuya Senior High', 'Tokyo', 'JP', 'horizon-youth-collective', 300, 'ACT-2026-0214'],
            ['Rendra Putra', 'rendra@acterra.demo', 'SMAN 1 Denpasar', 'Denpasar', 'ID', null, 150, 'ACT-2026-0215'],
        ];

        $seededUsers = ['raka' => $raka, 'aiko' => $aiko];
        foreach ($communityMembers as [$name, $email, $school, $city, $country, $teamSlug, $points, $code]) {
            $user = User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'password' => $password,
                    'role' => 'explorer',
                    'school_name' => $school,
                    'city' => $city,
                    'country_code' => $country,
                    'explorer_code' => $code,
                    'locale' => $country === 'ID' ? 'id' : 'en',
                    'interests_json' => ['technology', 'language'],
                    'team_id' => $teamSlug ? $teams[$teamSlug]->id : null,
                    'total_points' => $points,
                    'onboarding_completed_at' => now()->subDays(3),
                ]
            );
            $seededUsers[$email] = $user;
        }

        // Assign team leaders cleanly
        $teams['nusantara-bridges']->update(['leader_id' => $raka->id]);
        $teams['pacific-young-builders']->update(['leader_id' => $aiko->id]);
        $teams['archipelago-voices']->update(['leader_id' => $seededUsers['bima@acterra.demo']->id]);
        $teams['meridian-civic-lab']->update(['leader_id' => $seededUsers['zaki@acterra.demo']->id]);
        $teams['lentera-digital']->update(['leader_id' => $seededUsers['putri@acterra.demo']->id]);
        $teams['horizon-youth-collective']->update(['leader_id' => $seededUsers['salma@acterra.demo']->id]);

        // 4. Pre-seed Realistic Stamps & Participations for Raka and Aiko
        $missions = Mission::with('steps')->get()->keyBy('slug');

        $awardCompleted = function (User $user, string $slug, string $badge, int $daysAgo) use ($missions, $buSari): void {
            $mission = $missions->get($slug);
            if (! $mission) {
                return;
            }
            $stepIds = $mission->steps->pluck('id')->all();

            $participation = Participation::updateOrCreate(
                ['user_id' => $user->id, 'mission_id' => $mission->id],
                [
                    'completed_step_ids' => $stepIds,
                    'status' => 'approved',
                    'started_at' => now()->subDays($daysAgo + 1),
                    'completed_at' => now()->subDays($daysAgo),
                ]
            );

            if (! $participation->submissions()->exists()) {
                Submission::create([
                    'participation_id' => $participation->id,
                    'reflection_text' => $user->locale === 'en'
                        ? 'Completed all mission steps with teammates and documented key takeaways for our impact passport.'
                        : 'Menyelesaikan seluruh langkah misi bersama teman sekolah dan mencatat pelajaran utama untuk paspor dampak.',
                    'evidence_url' => $badge === 'verified_gold' ? 'https://github.com/Rexxscode/Acterra' : null,
                    'status' => 'approved',
                    'reviewer_id' => $badge === 'verified_gold' ? $buSari->id : null,
                    'reviewer_feedback' => $badge === 'verified_gold'
                        ? 'Dokumentasi rapi dan dampaknya terukur dengan baik. Pertahankan!'
                        : null,
                    'reviewed_at' => now()->subDays($daysAgo),
                ]);
            }

            PassportStamp::updateOrCreate(
                ['user_id' => $user->id, 'mission_id' => $mission->id],
                [
                    'team_id' => $user->team_id,
                    'stamp_code' => $mission->stamp_code,
                    'verification_badge' => $badge,
                    'points_awarded' => $mission->points,
                    'awarded_at' => now()->subDays($daysAgo),
                ]
            );
        };

        // Raka starts with 3 stamps (1 Tech instant, 1 Tech verified gold, 1 Language instant = 400 pts)
        $awardCompleted($raka, 'school-web-accessibility-audit', 'standard', 4);
        $awardCompleted($raka, 'neighborhood-issue-micro-map', 'verified_gold', 2);
        $awardCompleted($raka, 'master-five-cross-culture-phrases', 'standard', 1);

        // Aiko starts with 3 stamps (1 Language instant, 1 Language verified gold, 1 Leadership instant = 450 pts)
        $awardCompleted($aiko, 'sixty-second-bilingual-intro', 'standard', 4);
        $awardCompleted($aiko, 'cross-border-culture-exchange-log', 'verified_gold', 2);
        $awardCompleted($aiko, 'inclusive-leadership-reflection', 'standard', 1);

        // Give community members sample stamps so team breakdowns look realistic
        $awardCompleted($seededUsers['zaki@acterra.demo'], 'community-digital-prototype', 'verified_gold', 2);
        $awardCompleted($seededUsers['zaki@acterra.demo'], 'neighborhood-issue-micro-map', 'verified_gold', 3);
        $awardCompleted($seededUsers['liam@acterra.demo'], 'lead-cross-class-mini-social-action', 'verified_gold', 1);
        $awardCompleted($seededUsers['chloe@acterra.demo'], 'translate-local-tips-global-peers', 'verified_gold', 2);
        $awardCompleted($seededUsers['farhan@acterra.demo'], 'lead-cross-class-mini-social-action', 'verified_gold', 3);
        $awardCompleted($seededUsers['salma@acterra.demo'], 'cross-border-culture-exchange-log', 'verified_gold', 1);
        $awardCompleted($seededUsers['putri@acterra.demo'], 'student-digital-safety-guide', 'standard', 1);
        $awardCompleted($seededUsers['daniel@acterra.demo'], 'master-five-cross-culture-phrases', 'standard', 2);
        $awardCompleted($seededUsers['haruto@acterra.demo'], 'campus-micro-action-plan', 'standard', 1);
        $awardCompleted($seededUsers['haruto@acterra.demo'], 'community-digital-prototype', 'verified_gold', 2);

        // Team scores come only from stamps awarded while the explorer belonged to the team.
        foreach ($teams as $team) {
            $team->update([
                'total_points' => (int) PassportStamp::where('team_id', $team->id)->sum('points_awarded'),
            ]);
        }

        // 5. Seed 3 Under-Review Submissions Ready for Judges in Mentor Dashboard!
        $seedPending = function (User $user, string $slug, string $reflection, ?string $url) use ($missions): void {
            $mission = $missions->get($slug);
            if (! $mission) {
                return;
            }
            $participation = Participation::updateOrCreate(
                ['user_id' => $user->id, 'mission_id' => $mission->id],
                [
                    'completed_step_ids' => $mission->steps->pluck('id')->all(),
                    'status' => 'under_review',
                    'started_at' => now()->subHours(8),
                    'completed_at' => null,
                ]
            );

            if (! $participation->submissions()->where('status', 'submitted')->exists()) {
                Submission::create([
                    'participation_id' => $participation->id,
                    'reflection_text' => $reflection,
                    'evidence_url' => $url,
                    'status' => 'submitted',
                ]);
            }
        };

        $seedPending(
            $raka,
            'lead-cross-class-mini-social-action',
            'Kami mengoordinasikan pojok tukar buku lintas 3 kelas di SMAN 3 Bandung. Terkumpul 42 buku pelajaran dan novel yang langsung dipinjam 18 siswa kelas X.',
            'https://docs.google.com/document/d/demo-acterra-book-drive'
        );

        $seedPending(
            $aiko,
            'translate-local-tips-global-peers',
            'Created a 4-point bilingual etiquette pocket guide comparing Osaka school club greetings and Indonesian teamwork phrases, reviewed with my teammate Dimas.',
            'https://docs.google.com/document/d/demo-acterra-osaka-guide'
        );

        $seedPending(
            $seededUsers['nadia@acterra.demo'],
            'community-digital-prototype',
            'Membuat prototipe jadwal piket & peminjaman alat lab SMK yang bisa diakses tanpa login di HP kelas. Sudah diuji coba ke 6 teman kelas XI RPL.',
            'https://figma.com/file/demo-acterra-lab-scheduler'
        );

        // 6. Seed Community Phrase Cards written by demo explorers
        $communityCards = [
            [
                $raka,
                'collaboration',
                'Aku bisa ambil bagian riset lapangan, nanti hasilnya kita bagi ke semua anggota.',
                'I can take the field research part, then we share the findings with every member.',
                'a-ku bi-sa am-bil ba-gi-an ri-set la-pang-an · nan-ti ha-sil-nya ki-ta ba-gi ke se-mu-a ang-go-ta',
                'Dipakai saat membagi tugas proyek agar setiap orang tahu kontribusi dan alur informasinya.',
                'Used when splitting project tasks so everyone knows their contribution and how information flows.',
                'Di tim lintas sekolah, menyebut pembagian tugas secara terbuka mencegah ada anggota yang merasa tertinggal.',
                'In cross-school teams, naming task ownership openly keeps anyone from feeling left out.',
            ],
            [
                $aiko,
                'polite_feedback',
                'Idemu menarik! Boleh aku tambahkan satu contoh supaya lebih mudah dipahami?',
                'That is a great idea! May I add one example to make it easier to understand?',
                'i-de-mu me-na-rik · bo-leh a-ku tam-bah-kan sa-tu con-toh su-pa-ya le-bih mu-dah di-pa-ham-i',
                'Dipakai saat ingin memberi masukan tambahan tanpa terkesan mengkritik ide rekan.',
                'Used when adding feedback without sounding like you are criticizing a teammate’s idea.',
                'Di Jepang, mengajukan pertanyaan sebelum memberi saran membuat percakapan terasa lebih sopan dan kolaboratif.',
                'In Japan, asking permission before suggesting a change makes the conversation feel more respectful and collaborative.',
            ],
            [
                $seededUsers['nadia@acterra.demo'],
                'daily',
                'Maaf, aku terlambat masuk ruang diskusi karena kelas baru selesai.',
                'Sorry I joined the discussion late, my class just finished.',
                'ma-af · a-ku ter-lam-bat ma-suk ru-ang dis-ku-si ka-re-na ke-las ba-ru se-le-sai',
                'Dipakai saat bergabung terlambat ke sesi diskusi daring atau tatap muka.',
                'Used when joining an online or in-person discussion session late.',
                'Menjelaskan alasan singkat lalu langsung menyimak ulang poin yang terlewat dihargai di banyak budaya kerja.',
                'Giving a brief reason and then catching up on missed points is appreciated in many work cultures.',
            ],
            [
                $seededUsers['liam@acterra.demo'],
                'ice_breaker',
                'Hai, aku Liam dari Melbourne. Aku suka desain aplikasi dan main sepak bola.',
                'Hi, I am Liam from Melbourne. I enjoy app design and playing football.',
                'hai · a-ku li-am da-ri mel-born · a-ku su-ka de-sain ap-li-ka-si dan ma-in se-pak bo-la',
                'Dipakai saat memperkenalkan diri di awal proyek kolaborasi lintas negara.',
                'Used when introducing yourself at the start of a cross-country collaboration.',
                'Di Australia, menyebut minat pribadi membantu mencairkan suasana sebelum membahas pekerjaan.',
                'In Australia, sharing personal interests helps break the ice before getting into the task.',
            ],
            [
                $seededUsers['salma@acterra.demo'],
                'collaboration',
                'Kita cek dulu perbedaan zona waktu sebelum menentukan jam rapat mingguan.',
                'Let us check the time zone difference first before setting our weekly meeting time.',
                'ki-ta cek du-lu per-be-da-an zo-na wak-tu se-be-lum me-nen-tu-kan jam ra-pat ming-gu-an',
                'Dipakai saat tim beranggotakan pelajar dari beberapa negara perlu menjadwalkan pertemuan rutin.',
                'Used when a team with members from several countries needs to schedule a regular meeting.',
                'Menyebut jam dalam zona waktu masing-masing anggota menghindari kesalahpahaman jadwal.',
                'Listing times in each member’s local zone prevents scheduling mix-ups.',
            ],
            [
                $seededUsers['daniel@acterra.demo'],
                'polite_feedback',
                'Menurutku presentasi kita sudah kuat, mungkin bagian kesimpulan bisa lebih singkat.',
                'I think our presentation is already strong; maybe the conclusion could be a bit shorter.',
                'me-nu-rut-ku pre-sen-ta-si ki-ta su-dah ku-at · mung-kin ba-gi-an ke-sim-pu-lan bi-sa le-bih sing-kat',
                'Dipakai saat memberi saran perbaikan presentasi kepada tim.',
                'Used when suggesting an improvement to a team presentation.',
                'Awali dengan pujian lalu ajukan saran sebagai kemungkinan, bukan perintah.',
                'Lead with praise, then offer the suggestion as a possibility rather than an order.',
            ],
        ];

        foreach ($communityCards as [
            $author,
            $category,
            $phraseId,
            $phraseEn,
            $pronunciationHint,
            $contextId,
            $contextEn,
            $cultureTipId,
            $cultureTipEn,
        ]) {
            PhraseCard::updateOrCreate(
                [
                    'user_id' => $author->id,
                    'source' => PhraseCard::SOURCE_COMMUNITY,
                    'phrase_id' => $phraseId,
                ],
                [
                    'category' => $category,
                    'phrase_en' => $phraseEn,
                    'pronunciation_hint' => $pronunciationHint,
                    'context_id' => $contextId,
                    'context_en' => $contextEn,
                    'culture_tip_id' => $cultureTipId,
                    'culture_tip_en' => $cultureTipEn,
                ]
            );
        }

        // 7. Seed Phrase Mastery for Raka & Aiko
        $firstCards = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)
            ->orderBy('id')
            ->take(5)
            ->get();
        foreach ($firstCards as $card) {
            UserPhraseProgress::updateOrCreate(
                ['user_id' => $raka->id, 'phrase_card_id' => $card->id],
                ['mastered_at' => now()->subDay()]
            );
            UserPhraseProgress::updateOrCreate(
                ['user_id' => $aiko->id, 'phrase_card_id' => $card->id],
                ['mastered_at' => now()->subDay()]
            );
        }

        // 8. Seed Phrase Likes (curated and community cards)
        $likePool = [
            $raka,
            $aiko,
            $seededUsers['liam@acterra.demo'],
            $seededUsers['salma@acterra.demo'],
            $seededUsers['daniel@acterra.demo'],
            $seededUsers['nadia@acterra.demo'],
        ];

        $curatedForLikes = PhraseCard::where('source', PhraseCard::SOURCE_CURATED)
            ->orderBy('id')
            ->take(6)
            ->get();
        foreach ($curatedForLikes as $index => $card) {
            $likerCount = min(count($likePool), ($index % 4) + 2);
            foreach (array_slice($likePool, 0, $likerCount) as $liker) {
                PhraseCardLike::firstOrCreate([
                    'user_id' => $liker->id,
                    'phrase_card_id' => $card->id,
                ]);
            }
        }

        $communityForLikes = PhraseCard::where('source', PhraseCard::SOURCE_COMMUNITY)
            ->whereNotNull('user_id')
            ->orderBy('id')
            ->get();
        foreach ($communityForLikes as $card) {
            foreach ($likePool as $index => $liker) {
                if ((int) $liker->id === (int) $card->user_id) {
                    continue;
                }
                if (($index + $card->id) % 2 === 0) {
                    PhraseCardLike::firstOrCreate([
                        'user_id' => $liker->id,
                        'phrase_card_id' => $card->id,
                    ]);
                }
            }
        }

        // 9. Seed Initial Activity Logs
        if (ActivityLog::count() === 0) {
            ActivityLog::create([
                'actor_id' => $buSari->id,
                'action' => 'submission.approved',
                'subject_type' => Mission::class,
                'subject_id' => $missions->get('neighborhood-issue-micro-map')?->id,
                'meta_json' => ['explorer' => 'Raka Pratama', 'stamp' => 'CIVIC-MAP', 'points' => 200],
            ]);
            ActivityLog::create([
                'actor_id' => $buSari->id,
                'action' => 'submission.approved',
                'subject_type' => Mission::class,
                'subject_id' => $missions->get('cross-border-culture-exchange-log')?->id,
                'meta_json' => ['explorer' => 'Aiko Tanaka', 'stamp' => 'GLOBAL-TANDEM', 'points' => 250],
            ]);
            ActivityLog::create([
                'actor_id' => $raka->id,
                'action' => 'submission.submitted',
                'subject_type' => Mission::class,
                'subject_id' => $missions->get('lead-cross-class-mini-social-action')?->id,
                'meta_json' => ['explorer' => 'Raka Pratama', 'mission' => 'ACT-LEAD-03'],
            ]);
        }
    }
}
