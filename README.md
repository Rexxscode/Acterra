<p align="center">
  <img src="public/images/brand/acterra-lockup-horizontal.svg" alt="Acterra — Make Actions Matter" width="320">
</p>

<h1 align="center">Acterra — Make Actions Matter</h1>

<p align="center">
  A bilingual Explorer Passport that helps students find meaningful missions, learn across languages and cultures, earn verified stamps, and prove real impact.
</p>

Built for the **Web Design and Development Competition at IDN International Festival 2026**, under the theme *Young Innovators, Global Explorers* (Technology, Language, Leadership) and the **Explorer Passport** case study.

<p>
  <a href="https://github.com/Rexxscode/Acterra"><img alt="GitHub repository" src="https://img.shields.io/badge/GitHub-Rexxscode%2FActerra-10264C?logo=github"></a>
  <img alt="Laravel 13" src="https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="Tests 179 passed" src="https://img.shields.io/badge/tests-179%20passed-2E7D32">
</p>

## Quick Links

| Resource | Link |
|---|---|
| Public repository | [github.com/Rexxscode/Acterra](https://github.com/Rexxscode/Acterra) |
| Live website | **TBD** — add the deployed URL here before Final Submission |
| Product requirements | [docs/PRD.md](docs/PRD.md) |
| Brand and logo guidelines | [docs/brand.md](docs/brand.md) |
| Security audit notes | [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md) |
| Brand assets | `public/images/brand/` |

### Project at a Glance

| Item | Details |
|---|---|
| Product | **Acterra** — a verified digital Explorer Passport for cross-school student action |
| Competition | Web Design and Development Competition, IDN International Festival 2026 |
| Theme and sub-themes | *Young Innovators, Global Explorers* — Technology, Language, Leadership |
| Case study | Explorer Passport (Young Explorers Network) |
| Users | Guests, explorers (`explorer`), team leaders (`team_leader`), and mentors/admins (`admin`) |
| Languages | Indonesian and English, including all seeded mission and Language Hub content |
| AI guide | **Aerion**, a read-only bilingual assistant powered by `laravel/ai` + Google Gemini |
| Database | PostgreSQL in production, SQLite for local development and tests; no AI chat table |

## What Acterra Does

Student actions often stay buried in group chats, where schools or scholarship reviewers cannot check them. Conversely, simple points apps reward clicks and make new teams give up against old scores. Acterra handles both problems with a verified digital passport:

1. **Find a relevant project.** The onboarding Compass recommends three starter missions, and the catalog lists 12 bilingual missions across Technology, Language, and Leadership with search, pillar/difficulty/duration/verification filters. Each mission is seeded with real steps, reflection prompts, and evidence requirements.
2. **Work across languages and schools.** The entire interface and all mission content switch between Indonesian and English. Language Hub offers 18 Phrase & Culture Cards with speech pronunciation, usage context, culture notes, and mastery tracking that merges from guest storage after login, plus community-created cards.
3. **Earn credible stamps.** Practice missions issue a standard stamp instantly after the checklist and reflection are complete. Impact missions wait for mentor review and earn a Verified Gold Stamp. Both appear as ink stamps in the passport booklet alongside the timeline and printable Summary Card.
4. **Collaborate and show progress.** Teams can span schools and countries, with rankings for total points and 7-day growth (computed from stamp award dates), peer appreciation co-signs, and a collaboration profile that breaks down school/country spread, pillar balance, and appreciation highlights.
5. **Ask Aerion when stuck.** A floating bilingual AI guide named **Aerion** (half airplane, half cloud) is available to guests, explorers, team leaders, and admins on every page. It answers questions about missions, stamps, Language Hub, and teams in Indonesian or English, and signed-in users can ask about their own progress. Aerion is read-only: chat content is never stored in the database, quotas and the short answer cache live in the Laravel cache, and an admin can switch the assistant off with `AI_CHAT_ENABLED=false`.

### Feature Highlights

| Area | What is implemented |
|---|---|
| Onboarding and discovery | Three-mission Compass starter plan, 12 published missions, search and filters by pillar, difficulty, duration, and verification path |
| Participation | Mission checklist, reflection draft saved locally, evidence upload for impact missions, instant practice stamps, mentor review queue with approve/revision decisions |
| Passport | Stamp booklet, points and tier progress, Pillar Balance Map, next-mission recommendation, printable Summary Card with QR code |
| Public passport | Opt-in read-only page at `/p/{explorerCode}` exposing only school identity, tier, points, stamps, category progress, and team name |
| Language Hub | 18 curated Phrase & Culture Cards, speech playback, usage and culture notes, mastery merge after login, community cards and likes |
| Teams | Cross-school membership via code or approved request, total-points and 7-day-growth rankings, collaboration profile, peer appreciation |
| Admin | KPI dashboard, submission review with private evidence preview, bilingual mission management, activity log |
| Accessibility and resilience | Responsive 320–1440 px layouts, keyboard-operable controls and modal, visible focus states, reduced-motion support, offline drafts and a service worker cache for public shell pages |
| AI guide | Aerion floating launcher and animated modal on every page, per-actor quotas, global cap, cooldown, scoped answer cache, kill switch, no database persistence |

### Acterra Differentiators

- **Public Verified Passport via QR**: explorers can opt in from Profile to publish a read-only passport at `/p/{explorerCode}`. The Summary Card QR encodes this URL; private or unknown codes return 404. The public view exposes only school identity, tier, points, stamps, category progress, and team name; never email, role, locale, interests, timeline, or submissions.
- **Pillar Balance Map + Next Mission**: `/passport` visualizes stamp spread across the three pillars and recommends the easiest unearned published mission from the least-balanced pillar, with a fallback to the next pillar when one is complete.
- **Team Collaboration Profile**: `/teams/{slug}` combines school and country distribution, pillar composition, and an appreciation highlight (total co-signs, top appreciated member, latest message) above the full member contribution list.
- **Tentang Acterra**: the Home `#tentang` section explains Acterra's five product principles and transparent scoring and stamp rules in Indonesian and English; `/about` redirects there.
- **Aerion — Acterra AI Guide**: a custom SVG mascot and accessible chat modal (`POST /ai/chat`) powered by `laravel/ai` and Google Gemini. It enforces a 20/min named limiter, per-actor daily quota (30), global daily cap (500), 10-second cooldown, scoped 60-minute answer cache, and a kill switch. Signed-in users get read-only tools for published missions and their own non-sensitive snapshot; guests get no tools. No `ai_chats` table exists and no chat content is persisted in the database. The modal opens and closes with a short fade/scale/slide animation and a soft backdrop, disabled under `prefers-reduced-motion`.

## Tech Stack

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

## Responsive Layout and Browser Support

- Layouts are designed for mobile-first use and verified from **320 px to 1440 px** (320, 390, 768, and 1440 px), including the Aerion modal at all four widths.
- Automated viewport checks cover **52 of 52** combinations of 13 core pages across 4 widths with no horizontal overflow.
- Target browsers are current **Chrome, Edge, and Firefox** on desktop and mobile. Automated layout checks are run in headless Chromium; the interface uses standard CSS and React features supported by current evergreen browsers.
- Interactive transitions respect `prefers-reduced-motion`; the Aerion modal, GSAP transitions, and page reveals disable or shorten motion when requested.

## Demo Accounts

Use the demo entry on `/login` or the header switcher to enter a role without registering. Seeded accounts have random passwords; no shared password is published. Demo mode is **off by default** (`DEMO_MODE=false`); set it to `true` only for local development or an explicit judge demo. `CommunitySeeder` is skipped in production unless demo mode is deliberately enabled. For a real production administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (minimum 12 characters) before seeding.

| Account | Email | Role | Highlights |
|---|---|---|---|
| **Raka Pratama** (SMAN 3 Bandung, ID) | `raka@acterra.demo` | `team_leader` | 400 points, 3 stamps (2 standard + 1 Gold), public passport at `/p/ACT-2026-0101`, leads *Nusantara Bridges* |
| **Aiko Tanaka** (Osaka Senior High, JP) | `aiko@acterra.demo` | `explorer` | English UI, 450 points, 3 stamps across Language and Leadership, public passport at `/p/ACT-2026-0102`, leads *Pacific Young Builders* |
| **Bu Sari Wijaya** (Coordinator, ID) | `mentor@acterra.demo` | `admin` | Access to `/admin` with KPI tiles, review queue containing 3 pending submissions, mission management, and activity log |

## Local Setup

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
#   GEMINI_API_KEY=your-local-gemini-key
#   GEMINI_MODEL=gemini-3.8-flash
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

### Environment Variables

| Variable | Purpose |
|---|---|
| `APP_ENV`, `APP_DEBUG`, `APP_URL` | Runtime mode, debug flag, and public URL |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE` | Default interface locale (`id` or `en`) and fallback |
| `DEMO_MODE` | Enables the one-click demo account switcher; keep `false` in production |
| `DB_CONNECTION` and `DB_*` | `sqlite` locally/tests or `pgsql` with PostgreSQL credentials |
| `SESSION_SECURE_COOKIE` | Set `true` when served over HTTPS in production |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional real production administrator bootstrap for `AdminUserSeeder` (password 12+ characters) |
| `GEMINI_API_KEY` | Server-side Google AI Studio / Gemini key; never commit or expose to the browser. Empty means friendly “not configured” replies |
| `GEMINI_MODEL` | Gemini model name, default `gemini-3.8-flash` |
| `AI_CHAT_ENABLED` | Emergency kill switch for Aerion; set `false` to disable live answers while keeping the widget visible |
| `AI_USER_HARIAN`, `AI_GLOBAL_HARIAN` | Per-actor daily question quota (30) and global daily cap (500) |
| `AI_COOLDOWN_DETIK`, `AI_CACHE_MENIT` | Cooldown in seconds (10) and answer-cache lifetime in minutes (60) |

## Deployment

The repository does not include a hosting-specific config (`vercel.json`, `netlify.toml`, `Dockerfile`, or CI/CD workflow), so deployment is a standard Laravel + Vite release. A live URL is **not yet published**; update the Quick Links table once deployed.

Production checklist:

1. Provision PHP 8.3+, Composer, Node.js 20+, and a PostgreSQL database.
2. Set `.env` values: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://your-domain.example`, `DB_CONNECTION=pgsql` with credentials, `SESSION_SECURE_COOKIE=true`, and `DEMO_MODE=false`. For a real admin, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` before seeding.
3. Install and build: `composer install --no-dev --optimize-autoloader`, `npm ci`, `npm run build`.
4. Prepare storage and database: `php artisan storage:link`, `php artisan migrate --force --seed`.
5. Cache configuration/routes/views (for example `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`) and serve `public/` behind HTTPS with a web server such as Nginx or Apache.
6. Configure Aerion server-side only: set `AI_CHAT_ENABLED=true` and `GEMINI_API_KEY` in the server environment, or set `AI_CHAT_ENABLED=false` to keep the guide off. Do not commit `.env` or the key.
7. Verify the live site: public pages, login/demo, mission submission, passport, admin review, and one Aerion question.

## Verification Commands

```bash
npx tsc --noEmit              # strict TypeScript check
npx vite build                # production Vite + Tailwind bundle
php -d memory_limit=256M artisan test
php vendor/bin/pint --test
```

The test suite runs against the isolated test database configured in `phpunit.xml` and covers auth/RBAC, privacy headers, public passport access control, passport recommendation algorithm, team collaboration aggregation, mission flow, submission evidence, language mastery merge, onboarding/locale, profile updates, and Aerion (chat endpoint, quotas/cooldown/cache rollback, error mapping, published-only catalog, safe explorer snapshot, guest tool denial). Latest full run: **179 tests, 179 passed, 1,721 assertions** in 28 feature files (+2 unit files), about 82 seconds. The AI tests use `AerionAgent::fake(...)`; live Gemini connectivity still needs a smoke test on a host with outbound access because a local test on 28 December 2026 timed out at the provider connection.

## Project Structure

```text
Acterra/
├── docs/                          # PRD, brand guidelines, security audit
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
│   ├── migrations/                # Schema including avatar_path and passport_is_public (no AI chat table)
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
    ├── Feature/                   # 28 PHPUnit feature test files
    └── Unit/                      # 2 PHPUnit unit test files
```

## AI Usage Disclosure

Acterra uses AI in two separate ways, disclosed here and in the competition proposal:

- **In the product (Aerion).** When a visitor sends a message, Aerion forwards the message, a short window of prior turns, the selected locale, and optional published-mission context to Google Gemini through `laravel/ai`. Signed-in users also have access to two read-only allow-listed tools: published mission catalog lookup and their own non-sensitive explorer snapshot. Guests receive no tools. Aerion never writes chat content to the database, quotas/cooldown/cache use the Laravel cache, and the widget keeps no chat history in browser storage. `GEMINI_API_KEY` belongs only in the server's local environment.
- **In development.** AI tools helped with research synthesis, document structuring, boilerplate scaffolding, test suggestions, and code review. The team reviewed the architecture, product copy, tests, and final submission. Automated AI tests fake the Gemini gateway; a live Gemini smoke test is still pending because the local attempt on 28 December 2026 timed out at the provider connection.

## Privacy and Security Notes

- Public passport sharing is opt-in and defaults to private. Only the allow-listed public fields are rendered for active pages; private or unknown codes return 404.
- Impact evidence is stored on a private disk and is accessible only to the owner and reviewing mentors; private responses use `Cache-Control: no-store` headers.
- Authentication sessions are invalidated when roles or credentials change; admin routes are protected by role middleware and rate-limited writes.
- Aerion rate limits: `throttle:ai-chat` at 20 requests/minute per actor plus the cache-based daily quota, global cap, cooldown, and kill switch described above.
- Security headers, state-changing CSRF protection, and seed safety are covered by feature tests and documented in [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md).

## Notes

- Auth views keep the airplane flight transition, and mission cards keep the ticket tear transition. Animations use scoped GSAP `useGSAP()` with cleanup and reduced-motion handling; ScrollSmoother is not used.
- Theme (light/dark/system) is stored locally; language preference follows the Laravel session and locale routes.
- Demo data is clearly seeded sample data, not real student records. Do not enable `DEMO_MODE` in public production.

---

Acterra — *Make Actions Matter*. Made for IDN International Festival 2026.
