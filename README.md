<p align="center">
  <img src="public/images/brand/acterra-lockup-horizontal.svg" alt="Acterra" width="320">
</p>

<h1 align="center">Acterra: Make Actions Matter</h1>

<p align="center">
  A verified digital Explorer Passport for cross-school student action.<br>
  Paspor digital terverifikasi untuk aksi nyata pelajar lintas sekolah.
</p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="Acterra home page / Beranda Acterra" width="100%">
</p>

<p align="center"><em>Home / Beranda</em></p>

<p align="center">
  <a href="https://github.com/Rexxscode/Acterra"><img alt="GitHub repository" src="https://img.shields.io/badge/GitHub-Rexxscode%2FActerra-10264C?logo=github"></a>
  <img alt="Laravel 13" src="https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="Tests 198 passed" src="https://img.shields.io/badge/tests-198%20passed-2E7D32">
</p>

**Languages / Bahasa:** [English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

## Team / Tim

| Team / Tim | Member / Anggota | Role / Peran |
|---|---|---|
| **Bismillah Juara** | Muhamad Adzka Lainufar | Fullstack Developer |
| **Bismillah Juara** | Ahsan Abdurrahman | Fullstack Developer |
| **Bismillah Juara** | Fauzan Aji Wibisono | Fullstack Developer |

---

## English

Acterra is built for the **Web Design and Development Competition at IDN International Festival 2026**, under the theme *Young Innovators, Global Explorers* (Technology, Language, Leadership) and the **Explorer Passport** case study.

### Quick Links

| Resource | Link |
|---|---|
| Public repository | [github.com/Rexxscode/Acterra](https://github.com/Rexxscode/Acterra) |
| Live website | **TBD**: add the deployed URL here before Final Submission |
| Product requirements | [docs/PRD.md](docs/PRD.md) |
| Brand and logo guidelines | [docs/brand.md](docs/brand.md) |
| Security audit notes | [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md) |
| Brand assets | `public/images/brand/` |
| Application screenshots | `docs/screenshots/` and the gallery at the end of this README |

### Project at a Glance

| Item | Details |
|---|---|
| Product | **Acterra**, a verified digital Explorer Passport for cross-school student action |
| Team | **Bismillah Juara**: Muhamad Adzka Lainufar, Ahsan Abdurrahman, Fauzan Aji Wibisono (Fullstack Developers) |
| Competition | Web Design and Development Competition, IDN International Festival 2026 |
| Theme and sub-themes | *Young Innovators, Global Explorers*: Technology, Language, Leadership |
| Case study | Explorer Passport (Young Explorers Network) |
| Users | Guests, explorers (`explorer`), team leaders (`team_leader`), and mentors/admins (`admin`) |
| Languages | Indonesian and English, including all seeded mission and Language Hub content |
| AI guide | **Aerion**, a read-only bilingual assistant powered by `laravel/ai` + Google Gemini |
| Database | PostgreSQL in production, SQLite for local development and tests; no AI chat table |

### What Acterra Does

Student actions often stay buried in group chats, where schools or scholarship reviewers cannot check them. Conversely, simple points apps reward clicks and make new teams give up against old scores. Acterra handles both problems with a verified digital passport:

1. **Find a relevant project.** The onboarding Compass recommends three starter missions, and the catalog lists 12 bilingual missions across Technology, Language, and Leadership with search, pillar/difficulty/duration/verification filters. The home hero features one published mission per pillar drawn from the database, and each mission is seeded with real steps, reflection prompts, and evidence requirements.
2. **Work across languages and schools.** The entire interface and all mission content switch between Indonesian and English. Language Hub offers 18 Phrase and Culture Cards with speech pronunciation, usage context, culture notes, and mastery tracking that merges from guest storage after login, plus community-created cards.
3. **Earn credible stamps.** Practice missions issue a standard stamp instantly after the checklist and a meaningful reflection are complete. Impact missions require a reflection plus an evidence link or an uploaded photo/PDF, then wait for mentor review and earn a Verified Gold Stamp. Both appear as ink stamps in the passport booklet alongside the timeline and printable Summary Card.
4. **Collaborate and show progress.** Teams can span schools and countries, with rankings for total points and 7-day growth (computed from stamp award dates), peer appreciation co-signs, and a collaboration profile that breaks down school/country spread, pillar balance, and appreciation highlights.
5. **Ask Aerion when stuck.** A floating bilingual AI guide named **Aerion** (half airplane, half cloud) is available to guests, explorers, team leaders, and admins on every page. It answers questions about missions, stamps, Language Hub, and teams in Indonesian or English, and signed-in users can ask about their own progress. Aerion is read-only: chat content is never stored in the database, quotas and the short answer cache live in the Laravel cache, and an admin can switch the assistant off with `AI_CHAT_ENABLED=false`.

### Feature Highlights

| Area | What is implemented |
|---|---|
| Onboarding and discovery | Three-mission Compass starter plan, 12 published missions, database-backed home hero, search and filters by pillar, difficulty, duration, and verification path |
| Participation | Mission checklist, reflection draft saved locally, meaningful-reflection validation for instant stamps, mandatory link or photo/PDF evidence for mentor-verified missions, instant practice stamps, mentor review queue with approve/revision decisions |
| Passport | Stamp booklet, points and tier progress, Pillar Balance Map, next-mission recommendation, printable Summary Card with QR code |
| Public passport | Opt-in read-only page at `/p/{explorerCode}` exposing only school identity, tier, points, stamps, category progress, and team name |
| Language Hub | 18 curated Phrase and Culture Cards, speech playback, usage and culture notes, mastery merge after login, community cards and likes |
| Teams | Cross-school membership via code or approved request, total-points and 7-day-growth rankings, collaboration profile, peer appreciation; hidden appreciations excluded from lists, counts, and activity feed |
| Admin | KPI dashboard, submission review with private evidence preview, bilingual mission management, content moderation tab for community phrase cards and team appreciations (hide, restore, delete, audit-logged), activity log |
| Accessibility and resilience | Responsive 320 to 1440 px layouts, keyboard-operable controls and modal, visible focus states, reduced-motion support, offline drafts and a service worker cache for public shell pages |
| AI guide | Aerion floating launcher and animated modal on every page, per-actor quotas (30/day signed-in, 10/day guest), global cap, cooldown, scoped answer cache, provider selected in config, kill switch, no database persistence |
| Friends and privacy | Friend requests between explorers; search matches name/school/city only for accounts that opt in with `is_searchable` (off by default), exact explorer-code lookup still works |

### Acterra Differentiators

- **Public Verified Passport via QR**: explorers can opt in from Profile to publish a read-only passport at `/p/{explorerCode}`. The Summary Card QR encodes this URL; private or unknown codes return 404. The public view exposes only school identity, tier, points, stamps, category progress, and team name; never email, role, locale, interests, timeline, or submissions.
- **Pillar Balance Map + Next Mission**: `/passport` visualizes stamp spread across the three pillars and recommends the easiest unearned published mission from the least-balanced pillar, with a fallback to the next pillar when one is complete.
- **Team Collaboration Profile**: `/teams/{slug}` combines school and country distribution, pillar composition, and an appreciation highlight (total co-signs, top appreciated member, latest message) above the full member contribution list.
- **Tentang Acterra**: the Home `#tentang` section explains Acterra's five product principles and transparent scoring and stamp rules in Indonesian and English; `/about` redirects there.
- **Aerion, the Acterra AI Guide**: a custom SVG mascot and accessible chat modal (`POST /ai/chat`) powered by `laravel/ai` and Google Gemini by default, with the provider resolved from `AI_GUIDE_PROVIDER` against `config/ai.php`. It enforces a 20/min named limiter, per-actor daily quota (30 for signed-in explorers, 10 for guests), global daily cap (500), 10-second cooldown, scoped 60-minute answer cache, and a kill switch. Signed-in users get read-only tools for published missions and their own non-sensitive snapshot; guests get no tools. No `ai_chats` table exists and no chat content is persisted in the database. The modal opens and closes with a short fade/scale/slide animation and a soft backdrop, disabled under `prefers-reduced-motion`.

### Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 13 (PHP 8.3+), thin Inertia controllers, transactional Actions |
| Bridge | Inertia.js v3 (`inertia-laravel ^3.8`, `@inertiajs/react ^3.12`) |
| Frontend | React 19, TypeScript (strict), Tailwind CSS v4, Radix UI primitives, Lucide icons, GSAP (`@gsap/react`), `react-qr-code` |
| AI guide | `laravel/ai` v1.7.0 (constraint `^1.0.1`) with Google Gemini; read-only agent tools; cache-only quotas and answer cache (no AI tables) |
| Fonts | `Manrope`, `Instrument Sans`, `JetBrains Mono` via `laravel-vite-plugin` Bunny fonts |
| Database | PostgreSQL in production; SQLite for local development and tests |
| Offline and accessibility | Service Worker (`public/sw.js`), Web Manifest, `localStorage` drafts/pending steps, WCAG 2.1 AA contrast, keyboard navigation, `prefers-reduced-motion` |
| Tooling | Vite 8, PHPUnit 12, Laravel Pint |

### Responsive Layout and Browser Support

- Layouts are designed for mobile-first use and verified from **320 px to 1440 px** (320, 390, 768, and 1440 px), including the Aerion modal at all four widths.
- Automated viewport checks cover **52 of 52** combinations of 13 core pages across 4 widths with no horizontal overflow.
- Target browsers are current **Chrome, Edge, and Firefox** on desktop and mobile. Automated layout checks are run in headless Chromium; the interface uses standard CSS and React features supported by current evergreen browsers.
- Interactive transitions respect `prefers-reduced-motion`; the Aerion modal, GSAP transitions, and page reveals disable or shorten motion when requested.

### Demo Accounts

Use the demo entry on `/login` or the header switcher to enter a role without registering. Seeded accounts have random passwords; no shared password is published. Demo mode is **off by default** (`DEMO_MODE=false`); set it to `true` only for local development or an explicit judge demo. `CommunitySeeder` is skipped in production unless demo mode is deliberately enabled. For a real production administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (minimum 12 characters) before seeding.

| Account | Email | Role | Highlights |
|---|---|---|---|
| **Raka Pratama** (SMAN 3 Bandung, ID) | `raka@acterra.demo` | `team_leader` | 400 points, 3 stamps (2 standard + 1 Gold), public passport at `/p/ACT-2026-0101`, leads *Nusantara Bridges* |
| **Aiko Tanaka** (Osaka Senior High, JP) | `aiko@acterra.demo` | `explorer` | English UI, 450 points, 3 stamps across Language and Leadership, public passport at `/p/ACT-2026-0102`, leads *Pacific Young Builders* |
| **Bu Sari Wijaya** (Coordinator, ID) | `mentor@acterra.demo` | `admin` | Access to `/admin` with KPI tiles, review queue containing 3 pending submissions, mission management, content moderation tab, and activity log |

### Local Setup

Prerequisites: PHP 8.3+ with the usual Laravel extensions (`pdo`, `sqlite3` or `pdo_pgsql`, `mbstring`, `openssl`, `fileinfo`), Composer, Node.js 20+, and npm.

```bash
git clone https://github.com/Rexxscode/Acterra.git
cd Acterra

composer install
npm install

cp .env.example .env
# Edit .env for local development:
#   APP_ENV=local
#   APP_DEBUG=true
#   DEMO_MODE=true   # enables demo account switching
# Optional Aerion AI guide (server-side only; never commit the key):
#   AI_CHAT_ENABLED=true
#   AI_GUIDE_PROVIDER=gemini
#   GEMINI_API_KEY=your-local-gemini-key
#   GEMINI_MODEL=gemini-3.8-flash
#   AI_USER_HARIAN=30
#   AI_GUEST_HARIAN=10
php artisan key:generate
php artisan storage:link

# Local SQLite quick start (or configure DB_CONNECTION=pgsql for PostgreSQL)
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan migrate:fresh --seed

# Build assets and start the server
npm run build
php artisan serve
```

Open `http://127.0.0.1:8000` (or the URL printed by `php artisan serve`). For frontend hot reload during development, run `npm run dev` in a second terminal.

#### Environment Variables

| Variable | Purpose |
|---|---|
| `APP_ENV`, `APP_DEBUG`, `APP_URL` | Runtime mode, debug flag, and public URL |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE` | Default interface locale (`id` or `en`) and fallback |
| `DEMO_MODE` | Enables the one-click demo account switcher; keep `false` in production |
| `DB_CONNECTION` and `DB_*` | `sqlite` locally/tests or `pgsql` with PostgreSQL credentials |
| `SESSION_SECURE_COOKIE` | Set `true` when served over HTTPS in production |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional real production administrator bootstrap for `AdminUserSeeder` (password 12+ characters) |
| `GEMINI_API_KEY` | Server-side API key for the default Google AI Studio / Gemini provider; never commit or expose to the browser. Empty means friendly "not configured" replies. Other providers read their own key from `config/ai.php` |
| `GEMINI_MODEL` | Gemini model name, default `gemini-3.8-flash` |
| `AI_CHAT_ENABLED` | Emergency kill switch for Aerion; set `false` to disable live answers while keeping the widget visible |
| `AI_GUIDE_PROVIDER` | Provider key used by Aerion, matched against `config/ai.php` providers; default `gemini` |
| `AI_USER_HARIAN`, `AI_GUEST_HARIAN`, `AI_GLOBAL_HARIAN` | Daily question quotas: 30 per signed-in explorer, 10 per guest actor (hashed session, IP, and user agent), and global daily cap (500) |
| `AI_COOLDOWN_DETIK`, `AI_CACHE_MENIT` | Cooldown in seconds (10) and answer-cache lifetime in minutes (60) |

### Deployment

The repository does not include a hosting-specific config (`vercel.json`, `netlify.toml`, `Dockerfile`, or CI/CD workflow), so deployment is a standard Laravel + Vite release. A live URL is **not yet published**; update the Quick Links table once deployed.

Production checklist:

1. Provision PHP 8.3+, Composer, Node.js 20+, and a PostgreSQL database.
2. Set `.env` values: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://your-domain.example`, `DB_CONNECTION=pgsql` with credentials, `SESSION_SECURE_COOKIE=true`, and `DEMO_MODE=false`. For a real admin, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` before seeding.
3. Install and build: `composer install --no-dev --optimize-autoloader`, `npm ci`, `npm run build`.
4. Prepare storage and database: `php artisan storage:link`, `php artisan migrate --force --seed`.
5. Cache configuration/routes/views (for example `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`) and serve `public/` behind HTTPS with a web server such as Nginx or Apache.
6. Configure Aerion server-side only: set `AI_CHAT_ENABLED=true`, `AI_GUIDE_PROVIDER` (default `gemini`), and the matching provider key (for example `GEMINI_API_KEY`) in the server environment, or set `AI_CHAT_ENABLED=false` to keep the guide off. Optionally tune `AI_USER_HARIAN`, `AI_GUEST_HARIAN`, and `AI_GLOBAL_HARIAN`. Do not commit `.env` or the key.
7. Verify the live site: public pages, login/demo, mission submission, passport, admin review, and one Aerion question.

### Verification Commands

```bash
npx tsc --noEmit              # strict TypeScript check
npx vite build                # production Vite + Tailwind bundle
php -d memory_limit=256M artisan test
php vendor/bin/pint --test
```

The test suite runs against the isolated test database configured in `phpunit.xml` and covers auth/RBAC, privacy headers, public passport access control, passport recommendation algorithm, team collaboration aggregation, mission flow, submission evidence and reflection rules, the database-backed home hero, friend-search privacy, content moderation for community cards and team appreciations, language mastery merge, onboarding/locale, profile updates, and Aerion (chat endpoint, provider resolved from config, signed-in and guest quotas, cooldown/cache rollback, error mapping, published-only catalog, safe explorer snapshot, guest tool denial). Latest full run: **198 tests, 198 passed, 2,000 assertions** in 30 feature files (+2 unit files), about 2 to 4 minutes on the development machine. The AI tests use `AerionAgent::fake(...)`; live provider connectivity is still unverified because no provider API key is configured in this workspace and the local attempt on 28 December 2026 timed out at the provider connection.

### Project Structure

```text
Acterra/
├── docs/                          # PRD, brand guidelines, security audit, app screenshots
├── app/
│   ├── Actions/                   # CompleteOrSubmitMission, ReviewSubmission, JoinOrCreateTeam, InvalidateUserSessions
│   ├── Ai/                        # AerionAgent (Gemini) + read-only MissionCatalogTool and ExplorerSnapshotTool
│   ├── Http/
│   │   ├── Controllers/           # Home, Auth, Mission, Participation, Submission, Passport, PublicPassport, Team, TeamAppreciation, LanguageHub, Onboarding, Profile, Locale, DemoAuth, AiGuide, Admin/*
│   │   ├── Middleware/            # HandleInertiaRequests, EnsureUserHasRole, NoStoreAuthenticatedResponses, SecurityHeaders
│   │   └── Requests/              # StoreSubmissionRequest
│   ├── Services/                  # AiGuideService, AiGuideException
│   └── Models/                    # User, Team, TeamAppreciation, Mission, MissionStep, Participation, Submission, PassportStamp, PhraseCard, UserPhraseProgress, ActivityLog
├── config/
│   ├── ai.php                     # Laravel AI provider config (Gemini)
│   └── ai_guide.php               # Aerion kill switch, quotas, cooldown, cache limits
├── database/
│   ├── migrations/                # Schema including avatar_path, passport_is_public, is_searchable, hidden_at (no AI chat table)
│   └── seeders/                   # MissionSeeder (12), PhraseCardSeeder (18), CommunitySeeder (6 teams, demo + community users), AdminUserSeeder
├── resources/js/
│   ├── components/                # ai/ (AerionChatWidget, AerionMascot), auth/, brand/, home/, missions/, passport/, ui/
│   ├── hooks/                     # useOnlineStatus, useOfflineDraft, useSpeech, useTheme, usePageReveal
│   ├── i18n/                      # Full ID & EN dictionaries + useT()
│   ├── layouts/                   # AppLayout: header, mobile dock, theme toggle, offline flag, flight overlay
│   ├── lib/                       # gsap helpers, auth/mission transitions, utils
│   ├── pages/                     # Home, Auth/*, Onboarding, Missions/*, Passport/{Show,Public}, Profile, Teams/*, LanguageHub, Admin/Dashboard, Error
│   └── types/models.ts            # Shared TypeScript interfaces
├── public/
│   ├── images/brand/              # Original Acterra logo SVGs and icons
│   ├── sw.js                      # Service worker caching public shell pages only
│   └── manifest.webmanifest
└── tests/
    ├── Feature/                   # 30 PHPUnit feature test files
    └── Unit/                      # 2 PHPUnit unit test files
```

### AI Usage Disclosure

Acterra uses AI in two separate ways, disclosed here and in the competition proposal:

- **In the product (Aerion).** When a visitor sends a message, Aerion forwards the message, a short window of prior turns, the selected locale, and optional published-mission context to the provider selected in server config (`AI_GUIDE_PROVIDER`, default Google Gemini) through `laravel/ai`. Signed-in users also have access to two read-only allow-listed tools: published mission catalog lookup and their own non-sensitive explorer snapshot. Guests receive no tools. Aerion never writes chat content to the database, quotas/cooldown/cache use the Laravel cache, and the widget keeps no chat history in browser storage. `GEMINI_API_KEY` and other provider keys belong only in the server's local environment.
- **In development.** AI tools helped with research synthesis, document structuring, boilerplate scaffolding, test suggestions, and code review. The team reviewed the architecture, product copy, tests, and final submission. Automated AI tests fake the provider gateway; a live provider smoke test is still pending because no provider API key is configured in this workspace and the local attempt on 28 December 2026 timed out at the provider connection.

### Privacy and Security Notes

- Public passport sharing is opt-in and defaults to private. Only the allow-listed public fields are rendered for active pages; private or unknown codes return 404.
- Friend search matches name, school, or city only for accounts with `is_searchable` enabled (off by default); exact explorer-code lookup still works.
- Impact evidence is stored on a private disk and is accessible only to the owner and reviewing mentors; private responses use `Cache-Control: no-store` headers.
- Moderators can hide, restore, or delete community phrase cards and team appreciations; hidden items are filtered from Language Hub, Home, team pages, counts, and activity feeds, and every moderation action is written to the activity log.
- Authentication sessions are invalidated when roles or credentials change; admin routes are protected by role middleware and rate-limited writes.
- Aerion rate limits: `throttle:ai-chat` at 20 requests/minute per actor plus the cache-based daily quota, global cap, cooldown, and kill switch described above.
- Security headers, state-changing CSRF protection, and seed safety are covered by feature tests and documented in [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md).

### Notes

- Auth views keep the airplane flight transition, and mission cards keep the ticket tear transition. Animations use scoped GSAP `useGSAP()` with cleanup and reduced-motion handling; ScrollSmoother is not used.
- Theme (light/dark/system) is stored locally; language preference follows the Laravel session and locale routes.
- Demo data is clearly seeded sample data, not real student records. Do not enable `DEMO_MODE` in public production.

---

## Bahasa Indonesia

Acterra dibuat untuk **Web Design and Development Competition di IDN International Festival 2026**, dengan tema *Young Innovators, Global Explorers* (Technology, Language, Leadership) dan studi kasus **Explorer Passport**.

### Tautan Cepat

| Sumber | Tautan |
|---|---|
| Repositori publik | [github.com/Rexxscode/Acterra](https://github.com/Rexxscode/Acterra) |
| Website live | **TBD**: tambahkan URL deployment di sini sebelum Final Submission |
| Kebutuhan produk | [docs/PRD.md](docs/PRD.md) |
| Panduan brand dan logo | [docs/brand.md](docs/brand.md) |
| Catatan audit keamanan | [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md) |
| Aset brand | `public/images/brand/` |
| Tangkapan layar aplikasi | `docs/screenshots/` dan galeri di bagian akhir README ini |

### Ringkasan Proyek

| Item | Keterangan |
|---|---|
| Produk | **Acterra**, paspor dampak digital terverifikasi untuk aksi nyata pelajar lintas sekolah |
| Tim | **Bismillah Juara**: Muhamad Adzka Lainufar, Ahsan Abdurrahman, Fauzan Aji Wibisono (Fullstack Developer) |
| Lomba | Web Design and Development Competition, IDN International Festival 2026 |
| Tema dan sub-tema | *Young Innovators, Global Explorers*: Technology, Language, Leadership |
| Studi kasus | Explorer Passport (Young Explorers Network) |
| Pengguna | Tamu, explorer (`explorer`), ketua tim (`team_leader`), dan mentor/admin (`admin`) |
| Bahasa | Indonesia dan Inggris, termasuk seluruh konten misi dan Language Hub yang di-seed |
| Pemandu AI | **Aerion**, asisten dwibahasa baca-saja berbasis `laravel/ai` + Google Gemini |
| Basis data | PostgreSQL di production, SQLite untuk pengembangan lokal dan pengujian; tanpa tabel chat AI |

### Apa yang Dilakukan Acterra

Aksi pelajar sering terkubur di grup chat sehingga sekolah atau penilai beasiswa tidak dapat memeriksanya. Sebaliknya, aplikasi poin biasa memberi hadiah untuk klik dan membuat tim baru menyerah melawan skor tim lama. Acterra menjawab kedua masalah itu dengan paspor digital terverifikasi:

1. **Menemukan proyek yang relevan.** Kompas onboarding merekomendasikan tiga misi awal, dan katalog memuat 12 misi dwibahasa di pilar Technology, Language, dan Leadership dengan pencarian serta filter pilar, kesulitan, durasi, dan jalur verifikasi. Hero beranda menampilkan satu misi terbit per pilar yang diambil dari basis data, dan setiap misi di-seed dengan langkah nyata, panduan refleksi, dan syarat bukti.
2. **Bekerja lintas bahasa dan sekolah.** Seluruh antarmuka dan konten misi dapat berganti antara Bahasa Indonesia dan Inggris. Language Hub menyediakan 18 Phrase and Culture Card dengan pelafalan suara, konteks pemakaian, catatan budaya, dan pelacakan penguasaan yang digabungkan dari penyimpanan tamu setelah login, ditambah kartu komunitas.
3. **Mengumpulkan stempel yang kredibel.** Misi latihan langsung memberi stempel standar setelah checklist dan refleksi bermakna selesai. Misi dampak wajib berisi refleksi plus tautan bukti atau foto/PDF yang diunggah, lalu menunggu tinjauan mentor dan mendapat Verified Gold Stamp. Keduanya tampil sebagai stempel tinta di buku paspor bersama linimasa dan Kartu Ringkasan siap cetak.
4. **Berkolaborasi dan menunjukkan progres.** Tim dapat melintasi sekolah dan negara, dengan peringkat total poin dan pertumbuhan 7 hari (dihitung dari tanggal pemberian stempel), apresiasi antarteman, dan profil kolaborasi yang menampilkan sebaran sekolah/negara, keseimbangan pilar, serta sorotan apresiasi.
5. **Bertanya ke Aerion saat bingung.** Pemandu AI dwibahasa bernama **Aerion** (setengah pesawat, setengah awan) tersedia untuk tamu, explorer, ketua tim, dan admin di setiap halaman. Aerion menjawab pertanyaan tentang misi, stempel, Language Hub, dan tim dalam Bahasa Indonesia atau Inggris, serta progres pribadi untuk pengguna yang masuk. Aerion bersifat baca-saja: isi percakapan tidak pernah disimpan di basis data, kuota dan cache jawaban singkat berada di cache Laravel, dan admin dapat mematikan asisten dengan `AI_CHAT_ENABLED=false`.

### Sorotan Fitur

| Area | Yang diimplementasikan |
|---|---|
| Onboarding dan eksplorasi | Kompas berisi tiga misi awal, 12 misi terbit, hero beranda dari basis data, pencarian dan filter pilar, kesulitan, durasi, serta jalur verifikasi |
| Partisipasi | Checklist misi, draf refleksi tersimpan lokal, validasi refleksi bermakna untuk stempel instan, bukti tautan atau foto/PDF wajib untuk misi verifikasi mentor, stempel latihan instan, antrean tinjauan mentor dengan keputusan setujui/revisi |
| Paspor | Buku stempel, poin dan progres tier, Peta Keseimbangan Pilar, rekomendasi misi berikutnya, Kartu Ringkasan siap cetak dengan kode QR |
| Paspor publik | Halaman baca-saja opt-in di `/p/{explorerCode}` yang hanya menampilkan identitas sekolah, tier, poin, stempel, progres kategori, dan nama tim |
| Language Hub | 18 Phrase and Culture Card kurasi, pemutaran suara, konteks pemakaian dan budaya, penggabungan penguasaan setelah login, kartu komunitas dan suka |
| Tim | Keanggotaan lintas sekolah lewat kode atau permintaan yang disetujui, peringkat total poin dan pertumbuhan 7 hari, profil kolaborasi, apresiasi antarteman; apresiasi tersembunyi dikeluarkan dari daftar, hitungan, dan feed aktivitas |
| Admin | Dasbor KPI, tinjauan submission dengan pratinjau bukti privat, pengelolaan misi dwibahasa, tab moderasi konten untuk kartu ungkapan komunitas dan apresiasi tim (sembunyikan, tampilkan, hapus, tercatat di log aktivitas), log aktivitas |
| Aksesibilitas dan ketahanan | Tata letak responsif 320 sampai 1440 px, kontrol dan modal ramah keyboard, fokus terlihat, dukungan reduced-motion, draf offline, dan cache service worker untuk halaman publik |
| Pemandu AI | Tombol Aerion dan modal beranimasi di setiap halaman, kuota per aktor (30/hari pengguna masuk, 10/hari tamu), batas global, jeda, cache jawaban terbatas, provider dari config, kill switch, tanpa penyimpanan basis data |
| Pertemanan dan privasi | Permintaan pertemanan antar-explorer; pencarian mencocokkan nama/sekolah/kota hanya untuk akun yang mengaktifkan `is_searchable` (default mati), pencarian kode explorer persis tetap berfungsi |

### Pembeda Acterra

- **Paspor Publik Terverifikasi lewat QR**: explorer dapat mengaktifkannya dari Profil untuk menerbitkan paspor baca-saja di `/p/{explorerCode}`. Kode QR di Kartu Ringkasan mengarah ke URL ini; kode privat atau tidak dikenal mengembalikan 404. Halaman publik hanya menampilkan identitas sekolah, tier, poin, stempel, progres kategori, dan nama tim; tidak pernah email, peran, locale, minat, linimasa, atau submission.
- **Peta Keseimbangan Pilar + Misi Berikutnya**: `/passport` memvisualisasikan sebaran stempel di tiga pilar dan merekomendasikan misi terbit termudah yang belum dikerjakan dari pilar paling belum seimbang, dengan cadangan ke pilar berikutnya saat satu pilar selesai.
- **Profil Kolaborasi Tim**: `/teams/{slug}` menggabungkan sebaran sekolah dan negara, komposisi pilar, dan sorotan apresiasi (total co-sign, anggota paling diapresiasi, pesan terbaru) di atas daftar kontribusi seluruh anggota.
- **Tentang Acterra**: bagian `#tentang` di Beranda menjelaskan lima prinsip produk Acterra serta aturan poin dan stempel secara transparan dalam Bahasa Indonesia dan Inggris; `/about` mengarah ke sana.
- **Aerion, Pemandu AI Acterra**: maskot SVG khusus dan modal chat aksesibel (`POST /ai/chat`) berbasis `laravel/ai` dan Google Gemini secara default, dengan provider yang dibaca dari `AI_GUIDE_PROVIDER` terhadap `config/ai.php`. Aerion menerapkan limiter bernama 20 permintaan/menit, kuota harian per aktor (30 untuk pengguna masuk, 10 untuk tamu), batas harian global (500), jeda 10 detik, cache jawaban 60 menit dengan cakupan terbatas, dan kill switch. Pengguna masuk mendapat tool baca-saja untuk misi terbit dan snapshot aman miliknya sendiri; tamu tidak mendapat tool. Tidak ada tabel `ai_chats` dan tidak ada konten chat yang disimpan di basis data. Modal dibuka dan ditutup dengan animasi fade/scale/slide singkat serta backdrop lembut, dan dinonaktifkan saat `prefers-reduced-motion` aktif.

### Teknologi yang Digunakan

| Lapisan | Teknologi |
|---|---|
| Backend | Laravel 13 (PHP 8.3+), controller Inertia tipis, Action transaksional |
| Jembatan | Inertia.js v3 (`inertia-laravel ^3.8`, `@inertiajs/react ^3.12`) |
| Frontend | React 19, TypeScript (strict), Tailwind CSS v4, Radix UI primitives, Lucide icons, GSAP (`@gsap/react`), `react-qr-code` |
| Pemandu AI | `laravel/ai` v1.7.0 (constraint `^1.0.1`) dengan Google Gemini; tool agent baca-saja; kuota dan cache jawaban hanya di cache (tanpa tabel AI) |
| Font | `Manrope`, `Instrument Sans`, `JetBrains Mono` via font Bunny `laravel-vite-plugin` |
| Basis data | PostgreSQL di production; SQLite untuk pengembangan lokal dan pengujian |
| Offline dan aksesibilitas | Service Worker (`public/sw.js`), Web Manifest, draf draf langkah di `localStorage`, kontras WCAG 2.1 AA, navigasi keyboard, `prefers-reduced-motion` |
| Perangkat | Vite 8, PHPUnit 12, Laravel Pint |

### Tata Letak Responsif dan Dukungan Browser

- Tata letak dirancang mobile-first dan diverifikasi dari **320 px sampai 1440 px** (320, 390, 768, dan 1440 px), termasuk modal Aerion pada keempat lebar tersebut.
- Pemeriksaan viewport otomatis mencakup **52 dari 52** kombinasi 13 halaman inti pada 4 lebar layar tanpa overflow horizontal.
- Browser target adalah **Chrome, Edge, dan Firefox** versi terkini di desktop dan mobile. Pemeriksaan tata letak otomatis dijalankan di Chromium headless; antarmuka menggunakan CSS dan fitur React standar yang didukung browser evergreen terkini.
- Transisi interaktif menghormati `prefers-reduced-motion`; modal Aerion, transisi GSAP, dan page reveal menonaktifkan atau memperpendek gerakan saat diminta.

### Akun Demo

Gunakan pintasan demo di `/login` atau pemilih di header untuk masuk ke suatu peran tanpa mendaftar. Akun hasil seed memiliki kata sandi acak; tidak ada kata sandi bersama yang dipublikasikan. Mode demo **nonaktif secara default** (`DEMO_MODE=false`); aktifkan hanya untuk pengembangan lokal atau demo juri yang disengaja. `CommunitySeeder` dilewati di production kecuali mode demo sengaja diaktifkan. Untuk administrator production sungguhan, isi `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` (minimal 12 karakter) sebelum seeding.

| Akun | Email | Peran | Sorotan |
|---|---|---|---|
| **Raka Pratama** (SMAN 3 Bandung, ID) | `raka@acterra.demo` | `team_leader` | 400 poin, 3 stempel (2 standar + 1 Gold), paspor publik di `/p/ACT-2026-0101`, memimpin *Nusantara Bridges* |
| **Aiko Tanaka** (Osaka Senior High, JP) | `aiko@acterra.demo` | `explorer` | UI Inggris, 450 poin, 3 stempel di Language dan Leadership, paspor publik di `/p/ACT-2026-0102`, memimpin *Pacific Young Builders* |
| **Bu Sari Wijaya** (Koordinator, ID) | `mentor@acterra.demo` | `admin` | Akses ke `/admin` dengan kartu KPI, antrean tinjauan berisi 3 submission menunggu, pengelolaan misi, tab moderasi konten, dan log aktivitas |

### Menjalankan Proyek Secara Lokal

Prasyarat: PHP 8.3+ dengan ekstensi Laravel umum (`pdo`, `sqlite3` atau `pdo_pgsql`, `mbstring`, `openssl`, `fileinfo`), Composer, Node.js 20+, dan npm.

```bash
git clone https://github.com/Rexxscode/Acterra.git
cd Acterra

composer install
npm install

cp .env.example .env
# Edit .env untuk pengembangan lokal:
#   APP_ENV=local
#   APP_DEBUG=true
#   DEMO_MODE=true   # mengaktifkan pemilih akun demo
# Opsional untuk pemandu AI Aerion (hanya di server; jangan pernah commit kuncinya):
#   AI_CHAT_ENABLED=true
#   AI_GUIDE_PROVIDER=gemini
#   GEMINI_API_KEY=your-local-gemini-key
#   GEMINI_MODEL=gemini-3.8-flash
#   AI_USER_HARIAN=30
#   AI_GUEST_HARIAN=10
php artisan key:generate
php artisan storage:link

# Mulai cepat SQLite lokal (atau atur DB_CONNECTION=pgsql untuk PostgreSQL)
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan migrate:fresh --seed

# Build aset dan jalankan server
npm run build
php artisan serve
```

Buka `http://127.0.0.1:8000` (atau URL yang dicetak `php artisan serve`). Untuk hot reload frontend saat pengembangan, jalankan `npm run dev` di terminal kedua.

#### Variabel Lingkungan

| Variabel | Fungsi |
|---|---|
| `APP_ENV`, `APP_DEBUG`, `APP_URL` | Mode runtime, flag debug, dan URL publik |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE` | Locale antarmuka default (`id` atau `en`) dan cadangannya |
| `DEMO_MODE` | Mengaktifkan pemilih akun demo sekali klik; biarkan `false` di production |
| `DB_CONNECTION` dan `DB_*` | `sqlite` untuk lokal/tes atau `pgsql` dengan kredensial PostgreSQL |
| `SESSION_SECURE_COOKIE` | Atur `true` jika dilayani lewat HTTPS di production |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Bootstrap administrator production sungguhan untuk `AdminUserSeeder` (kata sandi minimal 12 karakter) |
| `GEMINI_API_KEY` | Kunci API sisi server untuk provider default Google AI Studio / Gemini; jangan pernah di-commit atau diekspos ke browser. Kosong berarti balasan ramah "belum dikonfigurasi". Provider lain membaca kuncinya masing-masing dari `config/ai.php` |
| `GEMINI_MODEL` | Nama model Gemini, default `gemini-3.8-flash` |
| `AI_CHAT_ENABLED` | Kill switch darurat Aerion; atur `false` untuk menonaktifkan jawaban live sambil tetap menampilkan widget |
| `AI_GUIDE_PROVIDER` | Kunci provider yang dipakai Aerion, dicocokkan dengan provider di `config/ai.php`; default `gemini` |
| `AI_USER_HARIAN`, `AI_GUEST_HARIAN`, `AI_GLOBAL_HARIAN` | Kuota harian: 30 per pengguna masuk, 10 per aktor tamu (hash sesi, IP, dan user agent), serta batas harian global (500) |
| `AI_COOLDOWN_DETIK`, `AI_CACHE_MENIT` | Jeda dalam detik (10) dan masa hidup cache jawaban dalam menit (60) |

### Deployment

Repositori tidak menyertakan konfigurasi hosting khusus (`vercel.json`, `netlify.toml`, `Dockerfile`, atau workflow CI/CD), sehingga deployment mengikuti rilis Laravel + Vite standar. URL live **belum diterbitkan**; perbarui tabel Tautan Cepat setelah deployment.

Daftar periksa production:

1. Siapkan PHP 8.3+, Composer, Node.js 20+, dan basis data PostgreSQL.
2. Atur nilai `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://domain-anda.example`, `DB_CONNECTION=pgsql` beserta kredensial, `SESSION_SECURE_COOKIE=true`, dan `DEMO_MODE=false`. Untuk admin sungguhan, isi `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` sebelum seeding.
3. Instal dan build: `composer install --no-dev --optimize-autoloader`, `npm ci`, `npm run build`.
4. Siapkan storage dan basis data: `php artisan storage:link`, `php artisan migrate --force --seed`.
5. Cache konfigurasi/rute/view (misalnya `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`) dan layani `public/` di balik HTTPS dengan web server seperti Nginx atau Apache.
6. Konfigurasi Aerion hanya di sisi server: atur `AI_CHAT_ENABLED=true`, `AI_GUIDE_PROVIDER` (default `gemini`), dan kunci provider yang sesuai (misalnya `GEMINI_API_KEY`) di environment server, atau atur `AI_CHAT_ENABLED=false` untuk mematikan pemandu. Opsional: sesuaikan `AI_USER_HARIAN`, `AI_GUEST_HARIAN`, dan `AI_GLOBAL_HARIAN`. Jangan commit `.env` atau kuncinya.
7. Verifikasi situs live: halaman publik, login/demo, pengumpulan misi, paspor, tinjauan admin, dan satu pertanyaan ke Aerion.

### Perintah Verifikasi

```bash
npx tsc --noEmit              # pemeriksaan TypeScript strict
npx vite build                # bundel produksi Vite + Tailwind
php -d memory_limit=256M artisan test
php vendor/bin/pint --test
```

Test suite berjalan pada basis data tes terisolasi yang dikonfigurasi di `phpunit.xml` dan mencakup autentikasi/RBAC, header privasi, kontrol akses paspor publik, algoritma rekomendasi paspor, agregasi kolaborasi tim, alur misi, bukti submission dan aturan refleksi, hero beranda dari basis data, privasi pencarian teman, moderasi konten kartu komunitas dan apresiasi tim, penggabungan penguasaan bahasa, onboarding/locale, pembaruan profil, dan Aerion (endpoint chat, provider dari config, kuota pengguna masuk dan tamu, kuota/jeda/rollback cache, pemetaan error, katalog khusus misi terbit, snapshot explorer aman, penolakan tool untuk tamu). Hasil lengkap terbaru: **198 tes, 198 lulus, 2.000 assertion** di 30 file feature (+2 file unit), sekitar 2 sampai 4 menit di mesin pengembangan. Tes AI menggunakan `AerionAgent::fake(...)`; konektivitas provider live masih belum terverifikasi karena tidak ada kunci API provider di workspace ini dan uji lokal pada 28 Desember 2026 timeout saat koneksi ke provider.

### Struktur Proyek

```text
Acterra/
├── docs/                          # PRD, panduan brand, audit keamanan, tangkapan layar aplikasi
├── app/
│   ├── Actions/                   # CompleteOrSubmitMission, ReviewSubmission, JoinOrCreateTeam, InvalidateUserSessions
│   ├── Ai/                        # AerionAgent (Gemini) + MissionCatalogTool dan ExplorerSnapshotTool baca-saja
│   ├── Http/
│   │   ├── Controllers/           # Home, Auth, Mission, Participation, Submission, Passport, PublicPassport, Team, TeamAppreciation, LanguageHub, Onboarding, Profile, Locale, DemoAuth, AiGuide, Admin/*
│   │   ├── Middleware/            # HandleInertiaRequests, EnsureUserHasRole, NoStoreAuthenticatedResponses, SecurityHeaders
│   │   └── Requests/              # StoreSubmissionRequest
│   ├── Services/                  # AiGuideService, AiGuideException
│   └── Models/                    # User, Team, TeamAppreciation, Mission, MissionStep, Participation, Submission, PassportStamp, PhraseCard, UserPhraseProgress, ActivityLog
├── config/
│   ├── ai.php                     # Konfigurasi provider Laravel AI (Gemini)
│   └── ai_guide.php               # Kill switch Aerion, kuota, jeda, batas cache
├── database/
│   ├── migrations/                # Skema termasuk avatar_path, passport_is_public, is_searchable, hidden_at (tanpa tabel chat AI)
│   └── seeders/                   # MissionSeeder (12), PhraseCardSeeder (18), CommunitySeeder (6 tim, pengguna demo + komunitas), AdminUserSeeder
├── resources/js/
│   ├── components/                # ai/ (AerionChatWidget, AerionMascot), auth/, brand/, home/, missions/, passport/, ui/
│   ├── hooks/                     # useOnlineStatus, useOfflineDraft, useSpeech, useTheme, usePageReveal
│   ├── i18n/                      # Kamus ID & EN lengkap + useT()
│   ├── layouts/                   # AppLayout: header, dock mobile, pemilih tema, penanda offline, flight overlay
│   ├── lib/                       # helper gsap, transisi auth/misi, utils
│   ├── pages/                     # Home, Auth/*, Onboarding, Missions/*, Passport/{Show,Public}, Profile, Teams/*, LanguageHub, Admin/Dashboard, Error
│   └── types/models.ts            # Interface TypeScript bersama
├── public/
│   ├── images/brand/              # SVG logo dan ikon asli Acterra
│   ├── sw.js                      # Service worker caching halaman shell publik saja
│   └── manifest.webmanifest
└── tests/
    ├── Feature/                   # 30 file feature test PHPUnit
    └── Unit/                      # 2 file unit test PHPUnit
```

### Pengungkapan Penggunaan AI

Acterra menggunakan AI dalam dua hal terpisah, yang diungkapkan di sini dan di proposal lomba:

- **Di dalam produk (Aerion).** Saat pengunjung mengirim pesan, Aerion meneruskan pesan, jendela percakapan sebelumnya yang singkat, locale terpilih, dan konteks misi terbit opsional ke provider yang dipilih di config server (`AI_GUIDE_PROVIDER`, default Google Gemini) melalui `laravel/ai`. Pengguna yang masuk juga memiliki akses ke dua tool baca-saja yang diizinkan: pencarian katalog misi terbit dan snapshot explorer aman miliknya sendiri. Tamu tidak mendapat tool. Aerion tidak pernah menulis konten chat ke basis data, kuota/jeda/cache memakai cache Laravel, dan widget tidak menyimpan riwayat chat di penyimpanan browser. `GEMINI_API_KEY` dan kunci provider lain hanya berada di environment lokal server.
- **Dalam pengembangan.** Tool AI membantu sintesis riset, penyusunan dokumen, scaffolding boilerplate, saran pengujian, dan review kode. Tim meninjau arsitektur, copy produk, tes, dan submission akhir. Tes AI otomatis memalsukan gateway provider; smoke test provider live masih tertunda karena tidak ada kunci API provider di workspace ini dan percobaan lokal pada 28 Desember 2026 timeout saat koneksi ke provider.

### Catatan Privasi dan Keamanan

- Berbagi paspor publik bersifat opt-in dan default-nya privat. Hanya field publik yang masuk allow-list yang dirender untuk halaman aktif; kode privat atau tidak dikenal mengembalikan 404.
- Pencarian teman mencocokkan nama, sekolah, atau kota hanya untuk akun yang mengaktifkan `is_searchable` (default mati); pencarian kode explorer persis tetap berfungsi.
- Bukti misi dampak disimpan di disk privat dan hanya dapat diakses pemilik serta mentor yang meninjau; respons privat memakai header `Cache-Control: no-store`.
- Moderator dapat menyembunyikan, menampilkan kembali, atau menghapus kartu ungkapan komunitas dan apresiasi tim; konten tersembunyi difilter dari Language Hub, Beranda, halaman tim, hitungan, dan feed aktivitas, dan setiap aksi moderasi tercatat di log aktivitas.
- Sesi autentikasi diinvalidasi saat peran atau kredensial berubah; rute admin dilindungi middleware peran dan operasi tulis dibatasi laju.
- Batas laju Aerion: `throttle:ai-chat` 20 permintaan/menit per aktor ditambah kuota harian berbasis cache, batas global, jeda, dan kill switch yang dijelaskan di atas.
- Header keamanan, proteksi CSRF untuk perubahan state, dan keamanan seed dicakup tes feature serta didokumentasikan di [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md).

### Catatan

- Halaman autentikasi mempertahankan transisi terbang pesawat, dan kartu misi mempertahankan transisi sobekan tiket. Animasi memakai `useGSAP()` terbatas dengan cleanup dan penanganan reduced-motion; ScrollSmoother tidak digunakan.
- Tema (terang/gelap/sistem) disimpan lokal; preferensi bahasa mengikuti sesi Laravel dan rute locale.
- Data demo adalah data sampel hasil seed yang jelas, bukan data pelajar nyata. Jangan aktifkan `DEMO_MODE` di production publik.

---

## Screenshots / Tangkapan Layar

Tangkapan layar berikut diambil dari aplikasi Acterra yang berjalan lokal dengan data demo pada 28 Desember 2026 menggunakan Chromium headless. Tangkapan percakapan Aerion memakai respons `/ai/chat` simulasi untuk verifikasi visual, bukan jawaban Gemini live.
The screenshots below were captured from the locally running Acterra app with demo data on 28 December 2026 using headless Chromium. The Aerion conversation capture uses a simulated `/ai/chat` response for visual verification, not a live Gemini answer.

### Desktop

#### Home / Beranda (`/`)

<img src="docs/screenshots/home.png" alt="Acterra home page / Beranda Acterra" width="100%">

Hero, expedition telemetry, pillars, featured missions, language cards, and the `#tentang` section. / Hero, telemetri ekspedisi, pilar, misi pilihan, kartu bahasa, dan bagian `#tentang`.

#### Missions / Daftar Misi (`/missions`)

<img src="docs/screenshots/missions.png" alt="Acterra missions page / Halaman daftar misi Acterra" width="100%">

12 bilingual missions with search and filters by pillar, difficulty, duration, and verification path. / 12 misi dwibahasa dengan pencarian dan filter pilar, kesulitan, durasi, serta jalur verifikasi.

#### Mission Detail / Detail Misi (`/missions/campus-micro-action-plan`)

<img src="docs/screenshots/mission-detail.png" alt="Acterra mission detail page / Halaman detail misi Acterra" width="100%">

Mission steps, reflection field, evidence upload, and submission controls. / Langkah misi, kolom refleksi, unggah bukti, dan kontrol pengumpulan.

#### Passport / Paspor Saya (`/passport`)

<img src="docs/screenshots/passport.png" alt="Acterra passport page / Halaman paspor Acterra" width="100%">

Stamp booklet, tier progress, pillar progress, and the printable summary card entry point. / Buku stempel, progres tier, progres pilar, dan akses Kartu Ringkasan siap cetak.

#### Pillar Balance and Next Mission / Peta Keseimbangan Pilar dan Misi Berikutnya

<img src="docs/screenshots/passport-balance.png" alt="Acterra pillar balance and next mission / Peta keseimbangan pilar dan misi berikutnya" width="100%">

Pillar balance visualization and recommendation of the easiest unearned mission from the least-balanced pillar. / Visualisasi keseimbangan pilar dan rekomendasi misi termudah yang belum dikerjakan dari pilar paling belum seimbang.

#### Public Passport / Paspor Publik (`/p/ACT-2026-0101`)

<img src="docs/screenshots/public-passport.png" alt="Acterra public passport page / Halaman paspor publik Acterra" width="100%">

Opt-in read-only passport with only the allow-listed public fields. / Paspor baca-saja opt-in dengan hanya field publik yang diizinkan.

#### Language Hub (`/language-hub`)

<img src="docs/screenshots/language-hub.png" alt="Acterra Language Hub page / Halaman Language Hub Acterra" width="100%">

Curated Phrase and Culture Cards with pronunciation, usage context, culture notes, and mastery controls. / Kartu ungkapan dan budaya kurasi dengan pelafalan, konteks pemakaian, catatan budaya, dan kontrol penguasaan.

#### Language Hub Community Cards / Kartu Komunitas Language Hub

<img src="docs/screenshots/language-hub-community.png" alt="Acterra Language Hub community cards / Kartu komunitas Language Hub Acterra" width="100%">

Community-created cards with author identity, likes, and owner edit/delete actions. / Kartu buatan komunitas dengan identitas penulis, suka, serta aksi sunting/hapus milik sendiri.

#### Teams / Papan Tim (`/teams`)

<img src="docs/screenshots/teams.png" alt="Acterra teams page / Halaman tim Acterra" width="100%">

Team rankings for total points and 7-day growth, country filters, and join/create actions. / Peringkat tim untuk total poin dan pertumbuhan 7 hari, filter negara, serta aksi gabung/buat tim.

#### Team Detail / Detail Tim (`/teams/nusantara-bridges`)

<img src="docs/screenshots/team-detail.png" alt="Acterra team detail page / Halaman detail tim Acterra" width="100%">

Team identity, leader, members, invite code, and role-aware team management actions. / Identitas tim, ketua, anggota, kode undangan, dan aksi pengelolaan tim sesuai peran.

#### Team Collaboration Profile / Profil Kolaborasi Tim

<img src="docs/screenshots/team-collaboration.png" alt="Acterra team collaboration profile / Profil kolaborasi tim Acterra" width="100%">

School/country distribution, pillar composition, appreciation highlight, and member contribution list. / Sebaran sekolah/negara, komposisi pilar, sorotan apresiasi, dan daftar kontribusi anggota.

#### Mentor Dashboard / Dasbor Mentor (`/admin`)

<img src="docs/screenshots/admin.png" alt="Acterra mentor dashboard / Dasbor mentor Acterra" width="100%">

KPI tiles, submission review queue with private evidence preview, mission management, content moderation tab, and activity log. / Kartu KPI, antrean tinjauan submission dengan pratinjau bukti privat, pengelolaan misi, tab moderasi konten, dan log aktivitas.

#### Login / Halaman Masuk (`/login`)

<img src="docs/screenshots/login.png" alt="Acterra login page / Halaman masuk Acterra" width="100%">

Login and registration entry with the airplane flight transition and optional local demo shortcuts. / Pintu masuk dan daftar dengan transisi terbang pesawat dan pintasan demo lokal opsional.

#### Aerion Widget / Widget Aerion

<img src="docs/screenshots/aerion-widget.png" alt="Acterra Aerion widget / Widget Aerion Acterra" width="100%">

Accessible chat modal with mascot, quick questions, character counter, and no-store requests. / Modal chat aksesibel dengan maskot, pertanyaan cepat, penghitung karakter, dan permintaan no-store.

#### Aerion Conversation / Contoh Percakapan Aerion

<img src="docs/screenshots/aerion-conversation.png" alt="Acterra Aerion conversation / Contoh percakapan Aerion Acterra" width="100%">

Simulated `/ai/chat` response for visual verification of chat bubbles and quick suggestions, not a live Gemini answer. / Respons `/ai/chat` simulasi untuk verifikasi visual gelembung chat dan saran cepat, bukan jawaban Gemini live.

### Mobile / Seluler (390 x 844 px)

#### Home / Beranda

<img src="docs/screenshots/home-mobile.png" alt="Acterra mobile home page / Beranda Acterra seluler" width="320">

#### Missions / Daftar Misi

<img src="docs/screenshots/missions-mobile.png" alt="Acterra mobile missions page / Daftar misi Acterra seluler" width="320">

#### Passport / Paspor Saya

<img src="docs/screenshots/passport-mobile.png" alt="Acterra mobile passport page / Paspor Acterra seluler" width="320">

#### Language Hub

<img src="docs/screenshots/language-hub-mobile.png" alt="Acterra mobile Language Hub / Language Hub Acterra seluler" width="320">

#### Team Detail / Detail Tim

<img src="docs/screenshots/team-detail-mobile.png" alt="Acterra mobile team detail / Detail tim Acterra seluler" width="320">

#### Aerion Widget / Widget Aerion

<img src="docs/screenshots/aerion-widget-mobile.png" alt="Acterra mobile Aerion widget / Widget Aerion Acterra seluler" width="320">

---

Acterra: *Make Actions Matter*. Made by **Bismillah Juara** for IDN International Festival 2026.
