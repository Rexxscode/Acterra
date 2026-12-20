# ACTERRA — Make Actions Matter

**Global Student Impact Passport** built for the **Web Design and Development Competition — IDN International Festival 2026** (*"Young Innovators, Global Explorers"* — Technology · Language · Leadership).

> **Full Product Requirements & Architecture Contract:** see [`docs/PRD.md`](docs/PRD.md).
>
> **Brand & logo guidelines ("The Terrace"):** see [`docs/brand.md`](docs/brand.md) — assets in `public/images/brand/`.

---

## Why ACTERRA?

Student clubs, social actions, and language exchanges often disappear inside group chats with no verifiable record. Meanwhile, shallow *Points–Badges–Leaderboard* apps can trigger click-farming and demotivate new squads.

**ACTERRA** solves three core student challenges in one cohesive web application:
1. **Discovery Gap → Expedition Compass & Mission Catalog:** 12 curated bilingual missions across **Technology**, **Language**, and **Leadership** with search, pillar/difficulty/verification filters, duration estimates, and onboarding recommendations.
2. **Cross-Cultural Friction → Full ID/EN Localization & Language Hub:** 18 interactive **Phrase & Culture Cards** with Web Speech API pronunciation, contextual **Culture Tips**, mastery tracking, and a 3-question cultural quiz.
3. **Credibility Gap → Impact Over Points & Digital Passport:** **Dual-Track Verification** (instant standard stamps for practice missions, mentor-reviewed **Verified Gold Stamps** for impact missions), an interactive **Impact Passport** booklet with custom SVG ink stamps + MRZ strip + printable summary card, and a **Cross-School Teams Board** featuring both **Top Impact Points** and **Fastest Growing (7 Days)**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 13 (PHP 8.3+), Modular Actions & Policies |
| Bridge | Inertia.js v3 (`inertia-laravel ^3.8` & `@inertiajs/react ^3.12`) |
| Frontend | React 19, TypeScript (strict), Tailwind CSS v4, Radix UI (`shadcn/ui` conventions), Lucide React |
| Fonts | `Manrope`, `Inter`, `JetBrains Mono` (bundled via `laravel-vite-plugin` Bunny fonts) |
| Database | PostgreSQL (Production) / SQLite (Local Development & Testing) |
| Offline & A11y | Service Worker (`public/sw.js`), Web Manifest, `localStorage` auto-save drafts, WCAG 2.1 AA contrast & keyboard navigation |

---

## Quick Demo Accounts (1-Click Judge Switcher)

Use the **Judge Demo Mode** floating button (bottom-right) or `/login` to test all roles instantly without registration:

| Account | Email | Password | Role | Highlights |
|---|---|---|---|---|
| **Raka Pratama** (SMAN 3 Bandung, ID) | `raka@acterra.demo` | `acterra2026` | `team_leader` | 3 stamps (2 standard + 1 Gold), 1 pending submission, member of *Nusantara Bridges* |
| **Aiko Tanaka** (Osaka Senior High, JP) | `aiko@acterra.demo` | `acterra2026` | `explorer` | English default UI, 3 stamps, 1 pending submission, member of *Pacific Young Builders* |
| **Bu Sari Wijaya** (Coordinator, ID) | `mentor@acterra.demo` | `acterra2026` | `admin` | Access to `/admin` Mentor Tower with 3 pending evidence submissions ready to approve |

---

## Local Setup

```bash
git clone https://github.com/Rexxscode/Acterra.git
cd Acterra

composer install
npm install

cp .env.example .env
php artisan key:generate
php artisan storage:link

# Local SQLite quick start (or configure DB_CONNECTION=pgsql in .env for PostgreSQL)
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan migrate:fresh --seed

# Build assets & start servers
npm run build
php artisan serve
```

### Verification Commands

```bash
npm run typecheck   # Strict TypeScript check
npm run build       # Production Vite + Tailwind v4 bundle
php artisan test    # Automated PHPUnit feature tests (RBAC, instant & review stamps, teams, language hub)
php vendor/bin/pint --test
```

---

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
│   ├── layouts/                 # AppLayout (Desktop + 5-tab Mobile bottom nav + Offline banner + Demo switcher)
│   ├── pages/                   # Home, About, Auth/*, Onboarding, Missions/*, Passport, LanguageHub, Teams/*, Admin
│   └── types/models.ts          # Shared TypeScript interfaces
└── tests/Feature/               # End-to-end feature test suite
```

---

## AI Assistance Disclosure

In accordance with the IDN International Festival 2026 guidelines, AI coding and strategy tools were used to assist with research synthesis, PRD structuring, boilerplate scaffolding, and code review. All architectural decisions, copy validation, testing, and final curation are reviewed and owned by the team.
