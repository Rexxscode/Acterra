# Acterra · Make Actions Matter

A student impact passport built for the Web Design and Development Competition at IDN International Festival 2026, under the theme *Young Innovators, Global Explorers* (Technology, Language, Leadership).

- Product requirements and implementation contract: [docs/PRD.md](docs/PRD.md)
- Brand and logo guidelines: [docs/brand.md](docs/brand.md), assets in `public/images/brand/`
- Security audit notes: [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md)

## What Acterra Does

Student actions often stay buried in group chats, where schools or scholarship reviewers cannot check them. Conversely, simple points apps reward clicks and make new teams give up against old scores. Acterra handles both problems with a verified digital passport:

1. **Find a relevant project.** The onboarding Compass recommends three starter missions, and the catalog lists 12 bilingual missions across Technology, Language, and Leadership with search, pillar/difficulty/duration/verification filters. Each mission is seeded with real steps, reflection prompts, and evidence requirements.
2. **Work across languages and schools.** The entire interface and all mission content switch between Indonesian and English. Language Hub offers 18 Phrase & Culture Cards with speech pronunciation, usage context, culture notes, and mastery tracking that merges from guest storage after login.
3. **Earn credible stamps.** Practice missions issue a standard stamp instantly after the checklist and reflection are complete. Impact missions wait for mentor review and earn a Verified Gold Stamp. Both appear as ink stamps in the passport booklet alongside the timeline and printable Summary Card.
4. **Collaborate and show progress.** Teams can span schools and countries, with rankings for total points and 7-day growth (computed from stamp award dates), peer appreciation co-signs, and a collaboration profile that breaks down school/country spread, pillar balance, and appreciation highlights.

### Acterra Differentiators

- **Public Verified Passport via QR**: explorers can opt in from Profile to publish a read-only passport at `/p/{explorerCode}`. The Summary Card QR encodes this URL; private or unknown codes return 404. The public view exposes only school identity, tier, points, stamps, category progress, and team name; never email, role, locale, interests, timeline, or submissions.
- **Pillar Balance Map + Next Mission**: `/passport` visualizes stamp spread across the three pillars and recommends the easiest unearned published mission from the least-balanced pillar, with a fallback to the next pillar when one is complete.
- **Team Collaboration Profile**: `/teams/{slug}` combines school and country distribution, pillar composition, and an appreciation highlight (total co-signs, top appreciated member, latest message) above the full member contribution list.
- **Tentang Acterra**: the Home `#tentang` section explains Acterra's five product principles and transparent scoring and stamp rules in Indonesian and English; `/about` redirects there.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 13 (PHP 8.3+), thin Inertia controllers, transactional Actions |
| Bridge | Inertia.js v3 (`inertia-laravel ^3.8`, `@inertiajs/react ^3.12`) |
| Frontend | React 19, TypeScript (strict), Tailwind CSS v4, Radix UI primitives, Lucide icons, GSAP (`@gsap/react`), `react-qr-code` |
| Fonts | `Manrope`, `Instrument Sans`, `JetBrains Mono` via `laravel-vite-plugin` Bunny fonts |
| Database | PostgreSQL in production; SQLite for local development and tests |
| Offline and accessibility | Service Worker (`public/sw.js`), Web Manifest, `localStorage` drafts/pending steps, WCAG 2.1 AA contrast, keyboard navigation, `prefers-reduced-motion` |
| Tooling | Vite 8, PHPUnit 12, Laravel Pint |

## Demo Accounts

Use the demo entry on `/login` or the header switcher to enter a role without registering. Seeded accounts have random passwords; no shared password is published. Demo mode is **off by default** (`DEMO_MODE=false`); set it to `true` only for local development or an explicit judge demo. `CommunitySeeder` is skipped in production unless demo mode is deliberately enabled. For a real production administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (minimum 12 characters) before seeding.

| Account | Email | Role | Highlights |
|---|---|---|---|
| **Raka Pratama** (SMAN 3 Bandung, ID) | `raka@acterra.demo` | `team_leader` | 400 points, 3 stamps (2 standard + 1 Gold), public passport at `/p/ACT-2026-0101`, leads *Nusantara Bridges* |
| **Aiko Tanaka** (Osaka Senior High, JP) | `aiko@acterra.demo` | `explorer` | English UI, 450 points, 3 stamps across Language and Leadership, public passport at `/p/ACT-2026-0102`, leads *Pacific Young Builders* |
| **Bu Sari Wijaya** (Coordinator, ID) | `mentor@acterra.demo` | `admin` | Access to `/admin` with KPI tiles, review queue containing 3 pending submissions, mission management, and activity log |

## Local Setup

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
php artisan key:generate
php artisan storage:link

# Local SQLite quick start (or configure DB_CONNECTION=pgsql for PostgreSQL)
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan migrate:fresh --seed

# Build assets and start the server
npm run build
php artisan serve
```

## Verification Commands

```bash
npx tsc --noEmit              # strict TypeScript check
npx vite build                # production Vite + Tailwind bundle
php -d memory_limit=256M artisan test
php vendor/bin/pint --test
```

The test suite runs against the isolated test database configured in `phpunit.xml` and covers auth/RBAC, privacy headers, public passport access control, passport recommendation algorithm, team collaboration aggregation, mission flow, submission evidence, language mastery merge, onboarding/locale, and profile updates.

## Project Structure

```text
Acterra/
├── docs/                          # PRD, brand guidelines, security audit
├── app/
│   ├── Actions/                   # CompleteOrSubmitMission, ReviewSubmission, JoinOrCreateTeam, InvalidateUserSessions
│   ├── Http/
│   │   ├── Controllers/           # Home, Auth, Mission, Participation, Submission, Passport, PublicPassport, Team, TeamAppreciation, LanguageHub, Onboarding, Profile, Locale, DemoAuth, Admin/*
│   │   ├── Middleware/            # HandleInertiaRequests, EnsureUserHasRole, NoStoreAuthenticatedResponses, SecurityHeaders
│   │   └── Requests/              # StoreSubmissionRequest
│   └── Models/                    # User, Team, TeamAppreciation, Mission, MissionStep, Participation, Submission, PassportStamp, PhraseCard, UserPhraseProgress, ActivityLog
├── database/
│   ├── migrations/                # Schema including avatar_path and passport_is_public
│   └── seeders/                   # MissionSeeder (12), PhraseCardSeeder (18), CommunitySeeder (6 teams, demo + community users), AdminUserSeeder
├── resources/js/
│   ├── components/                # auth/, brand/, home/, missions/, passport/, ui/
│   ├── hooks/                     # useOnlineStatus, useOfflineDraft, useSpeech, useTheme, usePageReveal
│   ├── i18n/                      # Full ID & EN dictionaries + useT()
│   ├── layouts/                   # AppLayout: header, mobile dock, theme toggle, offline flag, flight overlay
│   ├── lib/                       # gsap helpers, auth/mission transitions, utils
│   ├── pages/                     # Home, Auth/*, Onboarding, Missions/*, Passport/{Show,Public}, Profile, Teams/*, LanguageHub, Admin/Dashboard, Error
│   └── types/models.ts            # Shared TypeScript interfaces
├── public/
│   ├── sw.js                      # Service worker caching public shell pages only
│   └── manifest.webmanifest
└── tests/Feature/                 # PHPUnit feature test suite
```

## Notes

- Auth views keep the airplane flight transition, and mission cards keep the ticket tear transition. Animations use scoped GSAP `useGSAP()` with cleanup and reduced-motion handling; ScrollSmoother is not used.
- Public passport sharing is opt-in and defaults to private. Only the public allow-listed fields are rendered for active pages.
- AI assistance is disclosed under the competition guidelines: tools helped with research synthesis, document structuring, boilerplate scaffolding, test suggestions, and code review. The team reviewed the architecture, copy, tests, and final submission.
