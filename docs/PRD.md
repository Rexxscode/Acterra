# ACTERRA — Product Requirements Document (PRD v3.0)

> **Tagline:** *Make Actions Matter*
> **Status:** Implemented baseline for the IDN International Festival 2026 web build
> **Event:** Web Design and Development Competition — IDN International Festival 2026
> **Theme:** *Young Innovators, Global Explorers* — Technology × Language × Leadership
> **Final submission deadline:** 30 December 2026, 23:59 WIB
> **Stack:** Laravel 13.17 + Inertia.js v3 + React 19 + TypeScript + Tailwind CSS v4 + Vite 8 + PostgreSQL (SQLite for local/testing)

---

## 0. Reading This Document

The committee's brief presents *Explorer Passport* for Young Explorers Network (YEN) as a reference case, and participants may shape their own solution. ACTERRA keeps every required capability from that brief but builds its own product identity, data model, interaction patterns, and extra features:

- **Own case framing.** ACTERRA treats YEN as one partner community inside a wider student-impact network, not as a fictional world to copy.
- **Own visual and motion language.** The *Professional Expedition* design system uses passport booklets, boarding-pass mission tickets, split-flap counters, and taped impact cards rather than a generic dashboard template.
- **Three originality differentiators on top of the required flow:**
  1. **Public Verified Passport via QR** — an opt-in, read-only page at `/p/{explorerCode}` that a school, mentor, or partner can open from the QR code on the Summary Card.
  2. **Pillar Balance Map + Next Mission** — the Passport page shows the stamp spread across the three pillars and recommends the easiest unearned mission from the weakest pillar.
  3. **Team Collaboration Profile** — a unified team-page section combining school/country distribution, pillar composition, and an appreciation highlight, followed by the full member contribution table.

The rest of this document records the product contract as implemented in the repository.

---

## 1. Product Overview

**ACTERRA** (*action + terra*) is a student impact passport. Learners in SMA/SMK/MA and international high schools pick a mission from three pillars — Technology, Language, and Leadership — work through guided steps, submit a short reflection or evidence, and collect ink stamps in a digital passport.

Two ideas separate ACTERRA from a simple points app:

1. **Impact over points.** Points mark progress, but the passport records what was actually done and whether someone verified it.
2. **Progress that stays credible.** Short practice missions issue a standard stamp immediately; impact missions wait for mentor review and earn a Verified Gold Stamp. Every stamp keeps its mission, category, timestamp, and reviewer state.

### 1.1 Why students and coordinators need it

| Tension | What usually happens | How ACTERRA responds |
|---|---|---|
| **Starting point is unclear** | Opportunities live in scattered group chats and separate forms; a newcomer cannot tell which activity fits their available time or interests. | A one-screen onboarding wizard produces three starter recommendations, and the mission catalog supports search plus filters for pillar, difficulty, duration, and verification track. |
| **Cross-cultural hesitation** | Students from different schools or countries avoid speaking up because they worry about tone, politeness, and unfamiliar habits, not only vocabulary. | The interface and mission copy switch between Indonesian and English, while Language Hub provides 18 Phrase & Culture Cards with pronunciation audio, context, and culture notes. |
| **Contribution disappears** | Small actions and teamwork fade inside chat threads or end up as attendance certificates; simple click-to-earn apps are easy to game, and newcomers give up against old leaderboard scores. | Dual-track verification separates practice from reviewed impact, the Passport keeps timestamped stamps, and the Teams board adds a 7-day growth ranking alongside total points. |

### 1.2 Theme alignment

- **Technology:** responsive mobile-first build, WCAG 2.1 AA contrast, strict TypeScript contract, transactional writes, offline draft backup, and a service worker for public shell assets.
- **Language:** full ID/EN dictionary for navigation, forms, missions, phrase cards, and new sections; Language Hub lets guests try cards and merge mastery after signing in.
- **Leadership:** students form or join cross-school teams, send peer appreciation co-signs, and read a collaboration profile that makes each school's and member's contribution visible.

---

## 2. Users and Roles

| Role | Who they are | What they need |
|---|---|---|
| `explorer` | Secondary-school learner, often on a phone and sometimes on a weak connection. | A clear next step, safe draft saving, and a passport worth sharing. |
| `team_leader` | An explorer who created or leads a team. | A fair view of members' contributions, school spread, and team growth. |
| `admin` | Teacher, mentor, or YEN coordinator. | Fast review of evidence, mission management in both languages, and a record of decisions. |
| Guest | Judge, prospective student, school partner, or public passport visitor. | Browse public pages, try public passport links, and use demo accounts in demo mode. |

### Personas seeded for demonstration

- **Raka Pratama** — SMAN 3 Bandung, Indonesia; team leader of *Nusantara Bridges*; public passport active; 400 points and 3 stamps (2 standard, 1 gold).
- **Aiko Tanaka** — Osaka Senior High, Japan; English UI; public passport active; 450 points and 3 stamps across Language and Leadership; leads *Pacific Young Builders*.
- **Bu Sari Wijaya** — coordinator account with access to the `/admin` dashboard and a queue of pending evidence.

---

## 3. End-to-End Journey

```mermaid
flowchart LR
  A["Sign in or onboarding\nlanguage, school, interests"] --> B["Pick a mission\nsearch, filters, 3 starter suggestions"]
  B --> C["Work through steps\nauto-saved checklist and drafts"]
  C --> D["Submit reflection or evidence\ninstant stamp or mentor review"]
  D --> E["View Passport\ntotal points, stamps, pillar map, next mission"]
  E --> F["Share or collaborate\npublic passport QR, team profile, appreciation"]
```

### 3.1 Verification tracks

- **`instant` — practice missions (6 of 12).** Complete every step and write a reflection of at least 20 characters; the participation becomes `approved` and a standard stamp is issued immediately, triggering the stamp modal.
- **`admin_review` — impact missions (6 of 12).** Submit a reflection plus an evidence URL or uploaded file (JPG, PNG, WebP, or PDF; up to 5 MB). The participation waits as `under_review` until a mentor approves it (Verified Gold Stamp) or requests a revision with feedback.

### 3.2 Demo mode

`DemoAuthController` exposes one-click account switching at `/login` and from the header when `DEMO_MODE=true`. Seeded demo passwords are random; no shared password is published. The endpoint responds with 404 in production unless demo mode is deliberately enabled, and login attempts are throttled.

---

## 4. Pages and Routes

| Page | Route | Access | What it contains |
|---|---|---|---|
| Home | `GET /` | Public / auth-aware | Hero scene, split-flap telemetry board, three pillar directory, featured mission ticket cards, daily phrase and culture tip, five-step journey, and the `#tentang` section with **Tentang ACTERRA** and **Tentang YEN**. |
| About redirect | `GET /about` | Public | Redirects to `/#tentang`. |
| Mission catalog | `GET /missions` | Public | 12 bilingual missions; debounced search; filters for pillar, difficulty, max duration, and verification mode stored in the query string; onboarding recommendation banner. |
| Mission detail | `GET /missions/{slug}` | Public view / auth actions | Objective, guided steps, local draft and pending-step sync, reflection/evidence form, participation status, mentor feedback. |
| My Passport | `GET /passport` | Auth | Passport booklet identity, tier, stamp gallery with category tabs, **Pillar Balance Map + Next Mission**, timeline, and printable Summary Card (Kartu Ringkasan) modal with public QR. |
| Public Passport | `GET /p/{explorerCode}` | Public if owner opted in | Read-only verified passport booklet with identity, school/city/country, tier, points, stamps, pillar progress, and team link. Returns 404 when private or unknown. |
| Teams board | `GET /teams` | Public / auth-aware | Top points and Fastest Growing (7 days) tabs, team cards with school/country badges and distribution data, join or create team flows. |
| Team detail | `GET /teams/{slug}` | Public view / auth actions | **Team Collaboration Profile** (school and country spread, pillar composition, appreciation highlight), full-width member contribution list/table, peer appreciation form and history. |
| Language Hub | `GET /language-hub` | Public / auth-aware | 18 Phrase & Culture Cards across ice breaker, collaboration, polite feedback, and daily categories; speech playback; culture tips; mastery tracking with guest-to-account merge. |
| Auth | `GET/POST /login`, `/register`, `/forgot-password`, `/reset-password/{token}`, `/reset-password` | Guest | Session auth, throttled login/register/reset, demo login shortcuts, email password reset. |
| Onboarding | `GET/POST /onboarding` | Auth | Expedition Compass wizard: language, school identity, country, and up to three pillar interests. |
| Profile | `GET/PATCH /profile`, `POST/DELETE /profile/avatar` | Auth | School/city/country, locale, interests, avatar upload/removal (JPG/PNG/WebP up to 2 MB), optional password change requiring current password, and the public passport privacy switch with URL preview. |
| Mentor dashboard | `GET /admin` | `admin` | KPI tiles, pending review queue, approve/request revision actions, bilingual mission CRUD, publish/archive toggle, activity log. |
| Submission attachment | `GET /submissions/{submission}/attachment` | Authorized | Serves stored evidence files with access checks. |

---

## 5. Functional Requirements

### 5.1 Core flow (required baseline)

- **FR-01 Account, session, and onboarding** — register/login/logout, password reset by email, session invalidation on credential change, role middleware, onboarding wizard, and optional demo switcher. Auth views keep the airplane flight transition.
- **FR-02 Mission discovery** — at least nine bilingual missions across three pillars; seeded with 12 (4 per pillar). Search, pillar/difficulty/duration/mode filters, and URL-synced state.
- **FR-03 Guided mission work and evidence** — every mission has ordered steps; toggling steps saves to the database and mirrors pending state locally. Reflection drafting is auto-saved per user and mission. Instant missions require a reflection before issuing a stamp; reviewed missions accept a reflection and either a link or an uploaded file validated on the server.
- **FR-04 Impact Passport** — booklet-style page with identity block, explorer code, tier thresholds (Explorer, Navigator, Captain), total points, category progress, stamp gallery using textured SVG ink stamps, and chronological timeline. The Summary Card modal stays printable under `impact-card-printable`.
- **FR-05 Bilingual interface + language learning** — complete `id`/`en` dictionaries typed by `TranslationSchema`; locale switcher persisted in session and profile; 12 missions with `_id`/`_en` content; 18 phrase cards with `culture_tip_*`, speech synthesis, and mastery toggles. Guest mastery stored in `localStorage` merges into the account after login.
- **FR-06 Cross-school Teams** — join/create/leave teams, leader assignment, two ranking tabs (`Top Impact Points` and `Fastest Growing` computed from stamps awarded within 7 days), team pages with school/country spread and individual contributions, and peer appreciation co-signs limited to one per sender-recipient pair per team.
- **FR-07 Mentor dashboard** — KPI summary, review queue with evidence preview and feedback, approve/revision actions inside transactions that update participation, submission, stamp, user points, team points, and activity log; mission CRUD with validation; publish/archive toggling.
- **FR-08 Resilience and accessibility** — PWA manifest and service worker caching public shell pages only, offline banner, local draft auto-save, skip link, visible focus rings, semantic forms and tables, keyboard-operable modals and tabs, ARIA progress bars, `prefers-reduced-motion` support, and contrast-validated palette.

### 5.2 ACTERRA differentiators

#### D-01 Public Verified Passport via QR

- **Data:** `users.passport_is_public` boolean, default `false`.
- **Privacy default:** existing accounts stay private until they opt in from Profile; seeded demo accounts Raka and Aiko are public for judging, while the admin account remains private.
- **Route:** `GET /p/{explorerCode}` resolves only users with `passport_is_public = true`; private or missing codes return 404.
- **Exposed fields:** name, avatar, school, city, country code, explorer code, total points, stamps count, gold count, stamps (mission title/slug/category/stamp code/verification badge/points/award date), category progress, and team name/slug/points.
- **Never exposed:** email, role, locale, interests, timeline, participations, submissions, password reset data, or account settings.
- **QR integration:** the Summary Card QR encodes `${origin}/p/{explorerCode}`. The modal indicates whether the public page is active, offers a copy-link action when active, and links to Profile privacy settings when inactive. Print layout is unchanged.
- **Tests:** `tests/Feature/PublicPassportTest.php` verifies guest rendering, private/unknown 404, profile toggle plus shared prop update, and validation.

#### D-02 Pillar Balance Map + Next Mission

- **Computation (`PassportController@pickNextMission`):**
  1. Sort pillars by earned/total ratio ascending, then by lowest earned count, then by fixed pillar order (`technology`, `language`, `leadership`).
  2. In each pillar, filter to published missions the user has not earned and choose the lowest difficulty first (`beginner`, `intermediate`, `advanced`), breaking ties by mission ID.
  3. If the weakest pillar has no unearned mission, continue to the next pillar; return `null` when all published missions are earned.
- **UI:** three pillar cards with icon, percentage, ARIA progress bar, earned/total stamp count, and a "Fokus berikutnya" badge on the recommended pillar. A navy recommendation card shows the reason, mission code, points, duration, difficulty, verification mode, title, summary, and a link to the mission; an all-balanced state appears when `nextMission` is null.
- **Seeded example:** Raka has Technology 2/4, Language 1/4, Leadership 0/4, so the recommendation is `campus-micro-action-plan` (Leadership, beginner).
- **Tests:** `tests/Feature/PassportRecommendationTest.php` covers weakest-pillar selection, fallthrough when a pillar is complete, and the all-earned null state.

#### D-03 Team Collaboration Profile

- **Payload additions in `TeamController@serializeTeam`:** `school_distribution` (school, country code, member count, stamps count, total points), `country_distribution` (country code, member count, distinct schools count), alongside existing `category_breakdown`.
- **Detail additions in `TeamController@show`:** `appreciation_total` and `top_appreciated_member` (id, name, school, country code, co-sign count), grouped by recipient with deterministic ordering.
- **UI on `Teams/Show`:** one collaboration section with school/country distribution, pillar composition bars, and a navy appreciation highlight (total co-signs, top appreciated member, latest appreciation message or empty-state invitation). The individual member contribution section sits full-width below; mobile uses stacked rows and desktop uses a table. The existing peer appreciation form, validation, and history remain unchanged.
- **Tests:** `tests/Feature/TeamCollaborationProfileTest.php` asserts distributions, zero-appreciation state, top-member aggregation after two co-signs, and Teams index payloads.

---

## 6. Design System and Motion

### 6.1 Brand and palette

ACTERRA uses *The Terrace* identity: a geometric "A" whose left leg climbs three terraces (*act + terra*). Logo files live in `public/images/brand/`; React components (`BrandIcon`, `BrandLockup`, `BrandSymbol`) use `currentColor`. Amber is reserved for accents, gold stamps, and dark-navy surfaces where contrast is sufficient.

| Token | Hex | Role |
|---|---|---|
| `--brand-navy` | `#10264C` | Primary headings, brand surfaces, dark panels |
| `--brand-blue` | `#2864DB` | Primary actions, links, active tabs |
| `--accent-amber` | `#F2A93B` | Gold badge, highlights, accents on navy |
| `--surface-bg` | `#F4F6FA` | Page canvas; cards use white with `#E0E5EE` hairline border |
| `--status-success-text` | `#157557` | Verified/success text and badge on light surfaces |
| `--status-success-fill` | `#168362` | Success fills and progress |
| `--text-body` | `#374151` | Body copy; muted text uses `#596375` |

Pillar colors: Technology = Atlas Blue (`#2864DB`, `Cpu`), Language = Deep Teal (`#0F766E`, `Languages`), Leadership = Navy on warm amber surfaces (`#FEF3C7` / `#92400E`, `Compass`).

Typefaces: `Manrope` for display headings and numerals, `Instrument Sans` for body/forms/tables, `JetBrains Mono` for explorer codes, MRZ lines, and stamp metadata.

### 6.2 Motion rules

- Use GSAP through the scoped `useGSAP()` hook with automatic cleanup, plus `prefers-reduced-motion` guards. ScrollSmoother is intentionally not used.
- CSS shell animations (theme transition, CSS reveal states, flight scrollbar) stay in CSS.
- Preserve signature transitions: the auth airplane flight (`AuthFlightOverlay`, `AuthSkyBackdrop`, `authFlightTransition`) and the mission ticket tear (`MissionTicketCard`, `missionTransition`).
- Keep `FlightScrollbar` accessible and keyboard-visible.
- New sections use the existing reveal utilities, subtle progress-bar animations, and `CountUp`; they avoid decorative emoji and generic icon confetti.

---

## 7. Architecture

### 7.1 Stack

| Layer | Choice |
|---|---|
| Backend | PHP 8.3+, Laravel 13.17, Actions for transactional domain logic, thin Inertia controllers |
| Bridge | Inertia.js v3 (`inertia-laravel ^3.8`, `@inertiajs/react ^3.12`) |
| Frontend | React 19, TypeScript (strict), Tailwind CSS v4, Radix UI primitives, Lucide icons, GSAP (`@gsap/react`), `react-qr-code` |
| Database | PostgreSQL in production; SQLite in local development and PHPUnit |
| Build | Vite 8 with Laravel plugin and Bunny font fallback setup |
| Auth and security | Session auth, CSRF, throttled auth/demo/profile routes, role middleware, security headers, `NoStoreAuthenticatedResponses` for logged-in responses |
| Tests | PHPUnit 12 feature tests with `RefreshDatabase` and `DatabaseSeeder`; Laravel Pint for PHP style |

### 7.2 Repository layout

```text
acterra-apps/
├── app/
│   ├── Actions/                    # CompleteOrSubmitMissionAction, ReviewSubmissionAction, JoinOrCreateTeamAction, InvalidateUserSessionsAction
│   ├── Http/
│   │   ├── Controllers/            # Home, Auth, Mission, Participation, Submission, Passport, PublicPassport, Team, TeamAppreciation, LanguageHub, Onboarding, Profile, Locale, DemoAuth, Admin/*
│   │   ├── Middleware/             # HandleInertiaRequests, EnsureUserHasRole, NoStoreAuthenticatedResponses, SecurityHeaders
│   │   └── Requests/               # StoreSubmissionRequest (evidence + file rules)
│   └── Models/                     # User, Team, TeamAppreciation, Mission, MissionStep, Participation, Submission, PassportStamp, PhraseCard, UserPhraseProgress, ActivityLog
├── database/
│   ├── migrations/                 # Schema, avatar_path, passport_is_public
│   └── seeders/                    # MissionSeeder (12), PhraseCardSeeder (18), CommunitySeeder (demo + community), AdminUserSeeder
├── docs/
│   ├── PRD.md                      # This document
│   ├── brand.md                    # Brand and logo guidelines
│   └── security-audit-2026-12-24.md
├── public/
│   ├── sw.js                       # Service worker; caches public shell pages only
│   └── manifest.webmanifest
├── resources/js/
│   ├── components/                 # auth/, brand/, home/, missions/, passport/, ui/
│   ├── hooks/                      # useOnlineStatus, useOfflineDraft, useSpeech, useTheme, usePageReveal
│   ├── i18n/                       # id.ts, en.ts, useT.ts
│   ├── layouts/AppLayout.tsx       # Header, mobile dock, theme toggle, offline flag, flight overlay, demo entry
│   ├── lib/                        # gsap.ts, authFlightTransition.ts, missionTransition.ts, utils.ts
│   ├── pages/                      # Home, Auth/*, Onboarding, Missions/*, Passport/*, Profile, Teams/*, LanguageHub, Admin/Dashboard, Error
│   └── types/models.ts             # Single source of truth for shared TypeScript contracts
└── tests/Feature/                  # Feature coverage for auth, RBAC, flow, privacy headers, passports, teams, recommendations, security
```

### 7.3 Shared Inertia props

`HandleInertiaRequests` shares `auth.user` (including `avatar_url`, `passport_is_public`, locale, interests, team, points, onboarding flag), `locale`, `flash` (including `new_stamp`), and `demo_accounts` when enabled.

### 7.4 Data model highlights

- `users` — role, school identity, `explorer_code`, `avatar_path`, `passport_is_public` (default false), locale, `interests_json`, team foreign key, total points, onboarding timestamp.
- `teams` — bilingual descriptions, leader, total points; 7-day growth computed from `passport_stamps.awarded_at`, not a stored counter.
- `missions` and `mission_steps` — bilingual title/summary/objective/evidence prompt, category, difficulty, duration, points, verification mode, stamp code, featured flag, status; ordered bilingual steps.
- `participations` — unique `(user_id, mission_id)`, completed step IDs JSON, status, timestamps.
- `submissions` — reflection text, optional URL, attachment path/MIME, status, reviewer, feedback, reviewed timestamp.
- `passport_stamps` — unique `(user_id, mission_id)`, stamp code, badge type, points, award timestamp.
- `phrase_cards` and `user_phrase_progress` — bilingual phrases, pronunciation hint, context, culture tip, mastery unique per user/card.
- `team_appreciations` — unique `(team_id, sender_id, recipient_id)`, message up to 240 characters.
- `activity_logs` — actor, action string, subject type/id, metadata JSON.

All state-changing mission/review/team operations run inside `DB::transaction()`.

### 7.5 Privacy and response caching

- Authenticated responses pass through `NoStoreAuthenticatedResponses`, receiving `Cache-Control: private, no-store, max-age=0, must-revalidate`, `Pragma: no-cache`, and `X-Acterra-Private: 1`.
- Guest responses such as `/p/{explorerCode}` are not marked private; the service worker only caches the public shell paths (`/`, `/missions`, `/language-hub`, `/teams`, `/about`) and static assets, never Inertia XHR responses.
- Public passport serialization is allow-list based; no private fields are passed to the page.

### 7.6 Seed catalog

- **12 missions**, 4 per pillar:
  - Technology: School Web Accessibility Audit, Student Digital Safety Guide, Neighborhood Issue Micro-Map, Community Digital Prototype.
  - Language: Master 5 Cross-Culture Phrases, 60-Second Bilingual Intro, Translate Local Tips for Global Peers, Cross-Border Culture Exchange Log.
  - Leadership: Campus Micro-Action Plan, Inclusive Leadership Reflection, Lead a Cross-Class Mini Social Action, Cross-School Team Impact Project.
- **18 phrase cards**: 5 ice breaker, 5 collaboration, 4 polite feedback, 4 daily.
- **Community seed**: 6 cross-school teams, 3 demo accounts, 15 community explorers, timestamped stamps in the last 7 days so Fastest Growing differs from total points, and 3 pending submissions ready for mentor review.
- Raka and Aiko are seeded with `passport_is_public = true` for demo QR links; `AdminUserSeeder` and other explorers remain private.

---

## 8. Testing and Verification

| Command | Purpose |
|---|---|
| `npx tsc --noEmit` | Strict TypeScript check of pages, types, and dictionaries |
| `npx vite build` | Production asset build through Vite 8 and Tailwind v4 |
| `php -d memory_limit=256M artisan test` | Feature suite with SQLite test database |
| `php vendor/bin/pint --test` | PHP formatting check |

Feature coverage includes public passport privacy, passport recommendation logic, team collaboration payloads, auth and password reset, demo mode guards, participation guards, submission evidence rules, team membership and appreciation, language mastery merge, onboarding and locale, profile updates, error pages, security headers, private response headers, seed security, and the main end-to-end flow.

Manual/browser checks (when local MySQL or SQLite is available): desktop and 390 px/320 px layouts, 200% zoom reflow, keyboard modal handling, QR link opening from the Summary Card, and print preview of the impact card.

---

## 9. Delivery Notes and Remaining Work

- **Repository hygiene:** keep `.env`, credentials, and local database files out of version control; publish a clean public repository with this README and PRD.
- **Deployment:** run migrations with `php artisan migrate --force`, build assets, enable HTTPS, keep `DEMO_MODE=false` unless a judge demo requires seeded accounts, and configure a real `ADMIN_*` account for production.
- **Submission package:** proposal (max 30 pages) covering the six required process stages, AI usage disclosure, signed originality letter, test evidence, and a public pitch video under 5 minutes.
- **Post-competition roadmap:** richer public passport verification metadata for scholarship reviewers, optional third interface language, curator accounts for partner schools, and email/WhatsApp review notifications. Chat, AI generation, real-time collaboration, and payment features are intentionally out of scope for this release to protect reliability before the deadline.

---

## 10. AI Assistance Disclosure

AI coding and writing tools assisted with research synthesis, document restructuring, boilerplate scaffolding, test suggestions, and code review. The team reviewed the product decisions, copy, architecture, test results, and final deliverables, and remains responsible for the submitted work.
