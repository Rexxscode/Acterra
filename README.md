# ACTERRA — Make Actions Matter

A Global Student Impact Passport built for the Web Design and Development Competition at IDN International Festival 2026 ("Young Innovators, Global Explorers" — Technology, Language, Leadership).

- Product requirements and architecture contract: [docs/PRD.md](docs/PRD.md)
- Brand and logo guidelines ("The Terrace"): [docs/brand.md](docs/brand.md), assets in `public/images/brand/`

## Why ACTERRA exists

Student clubs, social actions, and language exchanges usually vanish inside group chats, leaving nothing a school or scholarship committee can check. Points-and-badges apps have the opposite problem: they reward clicking, and new squads lose interest fast.

ACTERRA covers three gaps in one Laravel and Inertia application:

1. **Finding something worth doing.** Expedition Compass and the mission catalog list 12 bilingual missions across Technology, Language, and Leadership, with search, filters for pillar, difficulty, verification track, and duration, plus three starter recommendations after onboarding.
2. **Working across cultures.** The interface and mission content ship in Indonesian and English. Language Hub has 18 Phrase & Culture Cards with Web Speech API pronunciation, culture notes, and mastery tracking.
3. **Proving it happened.** Practice missions award an instant standard stamp. Impact missions go through mentor review and earn a Verified Gold Stamp. Both kinds land in the Impact Passport booklet as SVG ink stamps, with an MRZ strip and a printable summary card. The cross-school Teams board ranks squads by total impact points and by fastest growth over the last 7 days (computed from stamp award timestamps), and team pages include peer appreciation co-signs.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 13 (PHP 8.3+), modular Actions and role-gated controllers |
| Bridge | Inertia.js v3 (`inertia-laravel ^3.8` and `@inertiajs/react ^3.12`) |
| Frontend | React 19, TypeScript (strict), Tailwind CSS v4, Radix UI (shadcn/ui conventions), Lucide React |
| Fonts | `Manrope`, `Instrument Sans`, `JetBrains Mono` (bundled through `laravel-vite-plugin` Bunny fonts) |
| Database | PostgreSQL (production) or SQLite (local development and testing) |
| Offline and a11y | Service Worker (`public/sw.js`), Web Manifest, `localStorage` draft auto-save, WCAG 2.1 AA contrast, keyboard navigation |

## Quick Demo Accounts (1-Click Judge Switcher)

Use the **Judge Demo Mode** button in the top-right header or `/login` to enter any role without registering. Demo accounts are seeded with random passwords and no shared password is published:

| Account | Email | Role | Highlights |
|---|---|---|---|
| **Raka Pratama** (SMAN 3 Bandung, ID) | `raka@acterra.demo` | `team_leader` | 3 stamps (2 standard + 1 Gold), 1 pending submission, member of *Nusantara Bridges* |
| **Aiko Tanaka** (Osaka Senior High, JP) | `aiko@acterra.demo` | `explorer` | English default UI, 3 stamps, 1 pending submission, member of *Pacific Young Builders* |
| **Bu Sari Wijaya** (Coordinator, ID) | `mentor@acterra.demo` | `admin` | Access to the `/admin` Mentor & Coordinator Dashboard with 3 pending evidence submissions ready to approve |

The switcher is **disabled by default** (`DEMO_MODE=false`). Set `DEMO_MODE=true` only for local development or an explicit judge demo; `CommunitySeeder` is skipped in production unless `DEMO_MODE=true` is set deliberately. For a real administrator, configure `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (minimum 12 characters) before running the seeder.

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
#   DEMO_MODE=true   # enables the 1-click Judge Demo Switcher
php artisan key:generate
php artisan storage:link

# Local SQLite quick start (or set DB_CONNECTION=pgsql in .env for PostgreSQL)
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan migrate:fresh --seed

# Build assets and start the server
npm run build
php artisan serve
```

### Verification Commands

```bash
npm run typecheck   # Strict TypeScript check
npm run build       # Production Vite + Tailwind v4 bundle
php artisan test    # Feature tests: RBAC, instant and review stamps, teams, language hub
php vendor/bin/pint --test
```

## Project Structure

```text
Acterra/
├── docs/PRD.md                  # Complete PRD v2.1 & FE-BE contract
├── app/
│   ├── Actions/                 # Transactional business logic (CompleteOrSubmitMission, ReviewSubmission, JoinOrCreateTeam)
│   ├── Http/
│   │   ├── Controllers/         # Thin Inertia controllers (+ Admin/*)
│   │   ├── Middleware/          # HandleInertiaRequests, EnsureUserHasRole (RBAC)
│   │   └── Requests/            # FormRequest validation (including file MIME/size checks)
│   └── Models/                  # Eloquent models with Laravel 13 PHP attributes
├── database/
│   ├── migrations/              # PostgreSQL & SQLite compatible schema
│   └── seeders/                 # MissionSeeder (12), PhraseCardSeeder (18), CommunitySeeder (6 teams, 18 users)
├── resources/js/
│   ├── components/              # ui/, passport/ (InkStamp, StampModal), missions/ (MissionTicketCard)
│   ├── hooks/                   # useOnlineStatus, useOfflineDraft, useSpeech
│   ├── i18n/                    # Full ID & EN dictionaries + useT()
│   ├── layouts/                 # AppLayout (desktop + 5-tab mobile bottom nav, offline banner, demo switcher)
│   ├── pages/                   # Home, About, Auth/*, Onboarding, Missions/*, Passport, LanguageHub, Teams/*, Admin
│   └── types/models.ts          # Shared TypeScript interfaces
└── tests/Feature/               # End-to-end feature test suite
```

---

## AI Assistance Disclosure

Under the IDN International Festival 2026 guidelines, AI coding and strategy tools helped with research synthesis, PRD structuring, boilerplate scaffolding, and code review. The team reviewed the architecture, copy, tests, and final submission.
