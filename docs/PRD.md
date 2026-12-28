# Acterra · Product Requirements Document (PRD v3.0)

> **Tagline:** *Make Actions Matter*
> **Status:** Implemented baseline for the IDN International Festival 2026 web build
> **Event:** Web Design and Development Competition · IDN International Festival 2026
> **Theme:** *Young Innovators, Global Explorers* · Technology × Language × Leadership
> **Final submission deadline:** 30 December 2026, 23:59 WIB
> **Stack:** Laravel 13.17 + Inertia.js v3 + React 19 + TypeScript + Tailwind CSS v4 + Vite 8 + PostgreSQL (SQLite for local/testing) + `laravel/ai` (Google Gemini) for the Aerion guide

---

## 0. Reading This Document

The committee's brief presents *Explorer Passport* for Young Explorers Network (YEN) as a reference case, and participants may shape their own solution. Acterra keeps every required capability from that brief but builds its own product identity, data model, interaction patterns, and extra features:

- **Own case framing.** Acterra treats YEN as one partner community inside a wider student-impact network, not as a fictional world to copy.
- **Own visual and motion language.** The *Professional Expedition* design system uses passport booklets, boarding-pass mission tickets, split-flap counters, and taped impact cards rather than a generic dashboard template.
- **Four originality differentiators on top of the required flow:**
  1. **Public Verified Passport via QR**: an opt-in, read-only page at `/p/{explorerCode}` that a school, mentor, or partner can open from the QR code on the Summary Card.
  2. **Pillar Balance Map + Next Mission**: the Passport page shows the stamp spread across the three pillars and recommends the easiest unearned mission from the weakest pillar.
  3. **Team Collaboration Profile**: a unified team-page section combining school/country distribution, pillar composition, and an appreciation highlight, followed by the full member contribution table.
  4. **Aerion — Acterra AI Guide**: a floating bilingual chat assistant available to guests, explorers, team leaders, and admins. It uses Google Gemini through `laravel/ai`, read-only tools, and cache-only quotas; chat content is never stored in the database.

The rest of this document records the product contract as implemented in the repository.

---

## 1. Product Overview

**Acterra** (*action + terra*) is a student impact passport. Learners in SMA/SMK/MA and international high schools pick a mission from three pillars (Technology, Language, and Leadership), work through guided steps, submit a short reflection or evidence, and collect ink stamps in a digital passport.

Two ideas separate Acterra from a simple points app:

1. **Impact over points.** Points mark progress, but the passport records what was actually done and whether someone verified it.
2. **Progress that stays credible.** Short practice missions issue a standard stamp immediately; impact missions wait for mentor review and earn a Verified Gold Stamp. Every stamp keeps its mission, category, timestamp, and reviewer state.

On top of those two ideas, **Aerion** (*Acterra AI Guide*) gives every visitor an on-demand guide to missions, platform rules, and their own progress in Indonesian or English. Aerion is read-only, keeps no chat history in the database, and is deliberately bounded by quotas, a cooldown, and a kill switch.

### 1.1 Why students and coordinators need it

| Tension | What usually happens | How Acterra responds |
|---|---|---|
| **Starting point is unclear** | Opportunities live in scattered group chats and separate forms; a newcomer cannot tell which activity fits their available time or interests. | A one-screen onboarding wizard produces three starter recommendations, and the mission catalog supports search plus filters for pillar, difficulty, duration, and verification track. |
| **Cross-cultural hesitation** | Students from different schools or countries avoid speaking up because they worry about tone, politeness, and unfamiliar habits, not only vocabulary. | The interface and mission copy switch between Indonesian and English, while Language Hub provides 18 Phrase & Culture Cards with pronunciation audio, context, and culture notes. |
| **Contribution disappears** | Small actions and teamwork fade inside chat threads or end up as attendance certificates; simple click-to-earn apps are easy to game, and newcomers give up against old leaderboard scores. | Dual-track verification separates practice from reviewed impact, the Passport keeps timestamped stamps, and the Teams board adds a 7-day growth ranking alongside total points. |

### 1.2 Theme alignment

- **Technology:** responsive mobile-first build, WCAG 2.1 AA contrast, strict TypeScript contract, transactional writes, offline draft backup, a service worker for public shell assets, and a guarded AI guide (`laravel/ai` + Gemini) with cache-only quotas and read-only tools.
- **Language:** full ID/EN dictionary for navigation, forms, missions, phrase cards, and new sections; Language Hub lets guests try cards and merge mastery after signing in; Aerion answers in the visitor's chosen language.
- **Leadership:** students form or join cross-school teams, send peer appreciation co-signs, and read a collaboration profile that makes each school's and member's contribution visible.

---

## 2. Users and Roles

| Role | Who they are | What they need |
|---|---|---|
| `explorer` | Secondary-school learner, often on a phone and sometimes on a weak connection. | A clear next step, safe draft saving, and a passport worth sharing. |
| `team_leader` | An explorer who created or leads a team. | A fair view of members' contributions, school spread, and team growth. |
| `admin` | Teacher, mentor, or YEN coordinator. | Fast review of evidence, mission management in both languages, and a record of decisions. |
| Guest | Judge, prospective student, school partner, or public passport visitor. | Browse public pages, try public passport links, ask Aerion general questions, and use demo accounts in demo mode. |

All four roles — guest, `explorer`, `team_leader`, and `admin` — can open the Aerion widget on every page. Guests receive general guidance only and no personal-data tools; signed-in users can ask Aerion about their own non-sensitive progress and published missions.

### Personas seeded for demonstration

- **Raka Pratama**: SMAN 3 Bandung, Indonesia; team leader of *Nusantara Bridges*; public passport active; 400 points and 3 stamps (2 standard, 1 gold).
- **Aiko Tanaka**: Osaka Senior High, Japan; English UI; public passport active; 450 points and 3 stamps across Language and Leadership; leads *Pacific Young Builders*.
- **Bu Sari Wijaya**: coordinator account with access to the `/admin` dashboard and a queue of pending evidence.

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

- **`instant`: practice missions (6 of 12).** Complete every step and write a reflection of at least 20 characters; the participation becomes `approved` and a standard stamp is issued immediately, triggering the stamp modal.
- **`admin_review`: impact missions (6 of 12).** Submit a reflection plus an evidence URL or uploaded file (JPG, PNG, WebP, or PDF; up to 5 MB). The participation waits as `under_review` until a mentor approves it (Verified Gold Stamp) or requests a revision with feedback.

### 3.2 Demo mode

`DemoAuthController` exposes one-click account switching at `/login` and from the header when `DEMO_MODE=true`. Seeded demo passwords are random; no shared password is published. The endpoint responds with 404 in production unless demo mode is deliberately enabled, and login attempts are throttled.

---

## 4. Pages and Routes

| Page | Route | Access | What it contains |
|---|---|---|---|
| Home | `GET /` | Public / auth-aware | Hero scene with one published mission per pillar drawn from the database, split-flap telemetry board, three pillar directory, featured mission ticket cards, daily phrase and culture tip, five-step journey, and the `#tentang` section with **Tentang Acterra**, five product principles, and scoring rules. |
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
| Profile | `GET/PATCH /profile`, `POST/DELETE /profile/avatar` | Auth | School/city/country, locale, interests, avatar upload/removal (JPG/PNG/WebP up to 2 MB), optional password change requiring current password, the public passport privacy switch with URL preview, and the friend-search visibility switch (`is_searchable`, off by default). |
| Friends | `GET /friends`, `GET /friends/search`, `POST /friends`, `POST /friends/{friendship}/accept\|decline\|cancel`, `DELETE /friends/{friendship}` | Auth (throttled writes) | Explorer search and friend requests; name/school/city matching only covers accounts with `is_searchable` enabled, while exact explorer-code lookup still works; admins excluded. |
| Notifications | `GET /notifications`, `POST /notifications/{notification}/read`, `POST /notifications/read-all` | Auth (throttled writes) | In-app notifications for friend requests and accepts, newest first (50), unread count, mark-one-read redirecting to the related URL, and mark-all-read. |
| Mentor dashboard | `GET /admin` | `admin` | KPI tiles, pending review queue, approve/request revision actions, bilingual mission CRUD, publish/archive toggle, content moderation tab for community phrase cards and team appreciations (hide/restore/delete), activity log. |
| Admin content moderation | `PATCH /admin/content/phrase-cards/{phraseCard}/visibility`, `DELETE /admin/content/phrase-cards/{phraseCard}`, `PATCH /admin/content/appreciations/{teamAppreciation}/visibility`, `DELETE /admin/content/appreciations/{teamAppreciation}` | `admin` (throttled `admin-write`) | Hide, restore, or delete community phrase cards and team appreciations with activity-log entries; curated phrase cards are rejected with 403. |
| Submission attachment | `GET /submissions/{submission}/attachment` | Authorized | Serves stored evidence files with access checks. |
| Aerion AI guide | Floating widget on all app pages → `POST /ai/chat` | Public (session + CSRF, named limiter `ai-chat` 20/min) | Bilingual chat dialog with quick suggestions, 2,000-character input, typing state, plain-text replies, one transient retry, and friendly localized errors. Chat content is not persisted in the database. |

---

## 5. Functional Requirements

### 5.1 Core flow (required baseline)

- **FR-01 Account, session, and onboarding**: register/login/logout, password reset by email, session invalidation on credential change, role middleware, onboarding wizard, and optional demo switcher. Auth views keep the airplane flight transition.
- **FR-02 Mission discovery**: at least nine bilingual missions across three pillars; seeded with 12 (4 per pillar). Search, pillar/difficulty/duration/mode filters, and URL-synced state.
- **FR-03 Guided mission work and evidence**: every mission has ordered steps; toggling steps saves to the database and mirrors pending state locally. Reflection drafting is auto-saved per user and mission. Reflection text is required (20–2,000 characters); instant missions additionally pass the `InstantReflection` rule (at least 8 words, natural character variety, no repeated-character spam, at least 4 unique words) before issuing a stamp. Reviewed missions require a reflection plus either an evidence URL or an uploaded JPG/PNG/WebP/PDF file (5 MB max), enforced server-side by `StoreSubmissionRequest`.
- **FR-04 Impact Passport**: booklet-style page with identity block, explorer code, tier thresholds (Explorer, Navigator, Captain), total points, category progress, stamp gallery using textured SVG ink stamps, and chronological timeline. The Summary Card modal stays printable under `impact-card-printable`.
- **FR-05 Bilingual interface + language learning**: complete `id`/`en` dictionaries typed by `TranslationSchema`; locale switcher persisted in session and profile; 12 missions with `_id`/`_en` content; 18 phrase cards with `culture_tip_*`, speech synthesis, and mastery toggles. Guest mastery stored in `localStorage` merges into the account after login.
- **FR-06 Cross-school Teams**: join/create/leave teams, leader assignment, two ranking tabs (`Top Impact Points` and `Fastest Growing` computed from stamps awarded within 7 days), team pages with school/country spread and individual contributions, and peer appreciation co-signs limited to one per sender-recipient pair per team.
- **FR-07 Mentor dashboard**: KPI summary, review queue with evidence preview and feedback, approve/revision actions inside transactions that update participation, submission, stamp, user points, team points, and activity log; mission CRUD with validation; publish/archive toggling; content moderation tab where admins hide, restore, or delete community phrase cards and team appreciations, with each action logged (`content.*`).
- **FR-08 Resilience and accessibility**: PWA manifest and service worker caching public shell pages only, offline banner, local draft auto-save, skip link, visible focus rings, semantic forms and tables, keyboard-operable modals and tabs, ARIA progress bars, `prefers-reduced-motion` support, and contrast-validated palette.
- **FR-09 Friends and notifications**: friend requests between non-admin explorers (accept, decline, cancel, remove) with in-app notifications on request and acceptance; search matches name, school, or city only for accounts with `is_searchable` enabled (default off), exact explorer-code lookup remains available, and mutations are throttled by dedicated named limiters.

### 5.2 Acterra differentiators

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

#### D-04 Aerion — Acterra AI Guide (no DB persistence)

- **Availability:** a floating launcher and accessible modal (`role="dialog"`, `aria-modal`, focus trap, Escape close, `aria-expanded` on the launcher) mounted in `AppLayout`, so guests, explorers, team leaders, and admins can chat from any page. On a published mission detail page, the widget sends that mission's slug as optional context; other pages send no mission context.
- **Backend route:** `POST /ai/chat` (`ai.chat`) behind `web` middleware (session + CSRF) with the named limiter `ai-chat` (20 requests/minute). Actor key is `user:{id}` for signed-in users and `guest:sha256(sessionId|ip|userAgent)` for guests.
- **Model and provider:** `laravel/ai` v1.7.0 (constraint `^1.0.1`) calls the provider selected by `ai_guide.provider` (`AI_GUIDE_PROVIDER`, default `gemini`) against `config/ai.php`, with `GEMINI_MODEL` (default `gemini-3.8-flash`) through `AerionAgent`. `AiGuideService` checks the selected provider's server-side key (for example `GEMINI_API_KEY`) and never exposes it to the client or repository.
- **No database storage:** there is no `ai_chats` table, model, or migration, and chat messages/replies are not written to any database table. Quotas, cooldown, locks, and the optional 60-minute answer cache live only in the Laravel cache store.
- **Guardrails:** kill switch `AI_CHAT_ENABLED`; daily quota 30 per signed-in explorer (`AI_USER_HARIAN`) and a separate tighter quota 10 per guest actor (`AI_GUEST_HARIAN`) returning `AI_GUEST_LIMIT`; global daily cap 500; 10-second cooldown per actor; answer cache keyed by actor + locale + mission + normalized message + history + provider/model so personal answers never leak between visitors; failed provider calls roll back the quota, global counter, and cooldown. Validation rejects messages over 2,000 characters, history over 20 items, non-`user`/`model` roles, invalid locales, and draft/unknown mission slugs.
- **Read-only tools and privacy:** signed-in users get `MissionCatalogTool` (published missions only, filterable by pillar/difficulty/verification mode) and `ExplorerSnapshotTool` (the user's own safe fields and aggregates: name, school, city, country, tier, points, stamp counts, team name). Email, explorer code, invite codes, passwords, other users' data, and team-leader roles are never returned. Guests receive no tools and are instructed to decline personal-data questions. The agent cannot write to the database.
- **Responses and errors:** plain text with Markdown decoration stripped; `Cache-Control: no-store, private` on every response. Machine codes with bilingual messages cover disabled/not configured (503), quota/cooldown/provider rate limit (429 + `Retry-After`), invalid key/model/unavailable provider (502), busy (503), timeout (504), and empty response (502).
- **Widget behavior:** plain-text bubbles, quick suggestion chips, Enter to send / Shift+Enter for newline with IME composition guard, auto-resizing textarea, character counter after 1,500 characters, one retry on transient network/5xx errors, and no `localStorage`/`sessionStorage` use for chat content. Opening and closing animate with a short fade, scale, and slide plus a soft backdrop; the animation is skipped when `prefers-reduced-motion: reduce` is active. `missionSlug` is only sent for `/missions/{slug}` pages whose mission status is `published`.
- **Tests:** `tests/Feature/AiGuideChatTest.php` (20 tests) and `AiGuideToolsTest.php` (6 tests) — 26 tests — cover guest/all-role access, validation, published mission context, history roles, kill switch, missing key, cooldown, per-actor quota, separate guest quota with `AI_GUEST_LIMIT`, global cap, provider/key resolved from config, cache scoping, quota rollback on provider failure, error mapping, Markdown cleanup, locale handling, named limiter, published-only catalog, safe explorer snapshot, and guest tool denial. Tests use `AerionAgent::fake(...)`; live provider connectivity remains unverified because no provider API key is configured in this workspace and the local attempt on 28 December 2026 timed out at the provider connection (see §9).

---

## 6. Design System and Motion

### 6.1 Brand and palette

Acterra uses *The Terrace* identity: a geometric "A" whose left leg climbs three terraces (*act + terra*). Logo files live in `public/images/brand/`; React components (`BrandIcon`, `BrandLockup`, `BrandSymbol`) use `currentColor`. Amber is reserved for accents, gold stamps, and dark-navy surfaces where contrast is sufficient.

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
| AI guide | `laravel/ai` v1.7.0 (constraint `^1.0.1`) with provider selected by `AI_GUIDE_PROVIDER` (default Google Gemini, `GEMINI_MODEL` default `gemini-3.8-flash`); read-only agent tools; cache-only quotas and answer cache |
| Database | PostgreSQL in production; SQLite in local development and PHPUnit; no AI chat tables |
| Build | Vite 8 with Laravel plugin and Bunny font fallback setup |
| Auth and security | Session auth, CSRF, throttled auth/demo/profile/friends/notifications/admin-write routes, named limiters `ai-chat`, `friendships`, `notifications`, role middleware, security headers, `NoStoreAuthenticatedResponses` for logged-in responses |
| Tests | PHPUnit 12 feature tests with `RefreshDatabase` and `DatabaseSeeder`; Laravel Pint for PHP style; 198 tests / 2,000 assertions in 30 feature files (+2 unit files) |

### 7.2 Repository layout

```text
acterra-apps/
├── app/
│   ├── Actions/                    # CompleteOrSubmitMissionAction, ReviewSubmissionAction, JoinOrCreateTeamAction, InvalidateUserSessionsAction
│   ├── Ai/
│   │   ├── Agents/AerionAgent.php  # Bilingual instructions, Gemini provider/model, read-only tool registration
│   │   └── Tools/                  # MissionCatalogTool (published only), ExplorerSnapshotTool (own safe data)
│   ├── Http/
│   │   ├── Controllers/            # Home, Auth, Mission, Participation, Submission, Passport, PublicPassport, Team, TeamAppreciation, LanguageHub, Onboarding, Profile, Friendship, Notification, Locale, DemoAuth, AiGuide, Admin/* (Dashboard, Mission, Review, ContentModeration)
│   │   ├── Middleware/             # HandleInertiaRequests, EnsureUserHasRole, NoStoreAuthenticatedResponses, SecurityHeaders
│   │   └── Requests/               # StoreSubmissionRequest (evidence + file rules); App\Rules\InstantReflection
│   ├── Services/                   # AiGuideService (provider, cache, error mapping), AiGuideException, NotificationService
│   └── Models/                     # User, Friendship, Team, TeamAppreciation, TeamJoinRequest, Mission, MissionStep, Participation, Submission, PassportStamp, PhraseCard, PhraseCardLike, UserPhraseProgress, ActivityLog
├── config/
│   ├── ai.php                      # Laravel AI provider config (keys from server env)
│   └── ai_guide.php                # Aerion kill switch, provider, signed-in/guest quotas, cooldown, cache, limits
├── database/
│   ├── migrations/                 # Schema, avatar_path, passport_is_public, is_searchable, hidden_at, friendships, notifications (no AI chat tables)
│   └── seeders/                    # MissionSeeder (12), PhraseCardSeeder (18), CommunitySeeder (demo + community), AdminUserSeeder
├── docs/
│   ├── PRD.md                      # This document
│   ├── brand.md                    # Brand and logo guidelines
│   └── security-audit-2026-12-24.md
├── public/
│   ├── sw.js                       # Service worker; caches public shell pages only
│   └── manifest.webmanifest
├── resources/js/
│   ├── components/                 # ai/ (AerionChatWidget, AerionMascot), auth/, brand/, home/, missions/, passport/, ui/
│   ├── hooks/                      # useOnlineStatus, useOfflineDraft, useSpeech, useTheme, usePageReveal
│   ├── i18n/                       # id.ts, en.ts, useT.ts (includes Aerion copy)
│   ├── layouts/AppLayout.tsx       # Header, mobile dock, theme toggle, offline flag, flight overlay, demo entry, Aerion widget mount
│   ├── lib/                        # gsap.ts, authFlightTransition.ts, missionTransition.ts, utils.ts
│   ├── pages/                      # Home, Auth/*, Onboarding, Missions/*, Passport/*, Profile, Teams/*, LanguageHub, Admin/Dashboard, Error
│   └── types/models.ts             # Single source of truth for shared TypeScript contracts
└── tests/Feature/                  # 30 feature test files: auth, RBAC, flow, privacy headers, passports, teams, recommendations, security, AI guide, moderation, hero, friends
```

### 7.3 Shared Inertia props

`HandleInertiaRequests` shares `auth.user` (including `avatar_url`, `passport_is_public`, `is_searchable`, locale, interests, team, points, onboarding flag), `locale`, `flash` (including `new_stamp`), and `demo_accounts` when enabled.

### 7.4 Data model highlights

- `users`: role, school identity, `explorer_code`, `avatar_path`, `passport_is_public` (default false), `is_searchable` (default false), locale, `interests_json`, team foreign key, total points, onboarding timestamp.
- `teams`: bilingual descriptions, leader, total points; 7-day growth computed from `passport_stamps.awarded_at`, not a stored counter.
- `missions` and `mission_steps`: bilingual title/summary/objective/evidence prompt, category, difficulty, duration, points, verification mode, stamp code, featured flag, status; ordered bilingual steps.
- `participations`: unique `(user_id, mission_id)`, completed step IDs JSON, status, timestamps.
- `submissions`: reflection text, optional URL, attachment path/MIME, status, reviewer, feedback, reviewed timestamp.
- `passport_stamps`: unique `(user_id, mission_id)`, stamp code, badge type, points, award timestamp.
- `phrase_cards` and `user_phrase_progress`: bilingual phrases, pronunciation hint, context, culture tip, author and `source` (`curated` or `community`), optional `hidden_at` moderation timestamp for community cards, likes, mastery unique per user/card.
- `team_appreciations`: unique `(team_id, sender_id, recipient_id)`, message up to 240 characters, optional `hidden_at` moderation timestamp.
- `friendships` and `notifications`: directional friend requests with `status` (`pending` or `accepted`), unique requester/addressee pair; Laravel database notifications with UUID, type, data payload, and `read_at`.
- `activity_logs`: actor, action string, subject type/id, metadata JSON (including `content.*` moderation actions).
- **No AI chat table:** Aerion conversations, prompts, replies, quotas, cooldown timestamps, and cached answers are never stored in the relational schema; only cache entries exist (keys/counters plus an optional 60-minute answer cache scoped per actor).

All state-changing mission/review/team operations run inside `DB::transaction()`.

### 7.5 Privacy and response caching

- Authenticated responses pass through `NoStoreAuthenticatedResponses`, receiving `Cache-Control: private, no-store, max-age=0, must-revalidate`, `Pragma: no-cache`, and `X-Acterra-Private: 1`.
- Guest responses such as `/p/{explorerCode}` are not marked private; the service worker only caches the public shell paths (`/`, `/missions`, `/language-hub`, `/teams`, `/about`) and static assets, never Inertia XHR responses.
- `POST /ai/chat` responses (success and error) always send `Cache-Control: no-store, private`; the widget sends `cache: 'no-store'` and keeps no chat content in browser storage. The server-side 60-minute answer cache is scoped per actor and keyed by actor, locale, mission context, history, message, and model.
- Public passport serialization is allow-list based; no private fields are passed to the page. Aerion's guest mode has no tools; signed-in tools are read-only and allow-list based.
- Friend search returns non-admin accounts by exact `explorer_code`, or by name/school/city only when the target has `is_searchable = true`; the flag defaults to false and is toggled from Profile.
- Moderated content is filtered at read time: community phrase cards with `hidden_at` are excluded from Language Hub and curated card lists, and hidden team appreciations are excluded from team pages, appreciation counts, top-member aggregation, and the activity feed. Deleting a moderated item removes the row; every action is recorded in `activity_logs`.

### 7.6 Seed catalog

- **12 missions**, 4 per pillar:
  - Technology: School Web Accessibility Audit, Student Digital Safety Guide, Neighborhood Issue Micro-Map, Community Digital Prototype.
  - Language: Master 5 Cross-Culture Phrases, 60-Second Bilingual Intro, Translate Local Tips for Global Peers, Cross-Border Culture Exchange Log.
  - Leadership: Campus Micro-Action Plan, Inclusive Leadership Reflection, Lead a Cross-Class Mini Social Action, Cross-School Team Impact Project.
- **18 phrase cards**: 5 ice breaker, 5 collaboration, 4 polite feedback, 4 daily.
- **Community seed**: 6 cross-school teams, 3 demo accounts, 15 community explorers, 6 community phrase cards authored by demo explorers, timestamped stamps in the last 7 days so Fastest Growing differs from total points, and 3 pending submissions ready for mentor review.
- Raka and Aiko are seeded with `passport_is_public = true` for demo QR links; `AdminUserSeeder` and other explorers remain private.

---

## 8. Testing and Verification

| Command | Purpose |
|---|---|
| `npx tsc --noEmit` | Strict TypeScript check of pages, types, and dictionaries |
| `npx vite build` | Production asset build through Vite 8 and Tailwind v4 |
| `php -d memory_limit=256M artisan test` | Feature suite with SQLite test database |
| `php vendor/bin/pint --test` | PHP formatting check |

Feature coverage includes public passport privacy, passport recommendation logic, team collaboration payloads, auth and password reset, demo mode guards, participation guards, submission evidence and reflection rules, the database-backed home hero, friend-search privacy, content moderation for community cards and team appreciations, team membership and appreciation, language mastery merge, onboarding and locale, profile updates, error pages, security headers, private response headers, seed security, notifications, the main end-to-end flow, and Aerion (26 tests: chat endpoint, provider resolved from config, signed-in and guest quotas with `AI_GUEST_LIMIT`, cooldown/cache rollback, error mapping, published-only catalog, safe explorer snapshot, guest tool denial).

Latest full verification (28 December 2026): **198 tests, 198 passed, 2,000 assertions** in 30 feature test files (+2 unit files), roughly 100–220 seconds on the development machine. `npx tsc --noEmit` and `php vendor/bin/pint --test` pass; `npm run build` succeeds.

Manual/browser checks (when local MySQL or SQLite is available): desktop and 390 px/320 px layouts, 200% zoom reflow, keyboard modal handling, QR link opening from the Summary Card, and print preview of the impact card. The Aerion widget was checked in headless Chromium at 320, 390, 768, and 1440 px (dialog open and closed, focus moved to the textarea, no horizontal overflow, no page errors); screenshots live in `docs/screenshots/aerion-*.png`. The conversation screenshot was captured with a stubbed `/ai/chat` response for visual verification and must not be read as a live Gemini reply. The admin dashboard screenshot (`docs/screenshots/admin.png`, 1440 × 960) was refreshed in headless Chrome on 28 December 2026 to show the content moderation tab listing the six seeded community phrase cards, with no horizontal overflow.

---

## 9. Delivery Notes and Remaining Work

- **Repository hygiene:** keep `.env`, credentials, and local database files out of version control; publish a clean public repository with this README and PRD.
- **Deployment:** run migrations with `php artisan migrate --force`, build assets, enable HTTPS, keep `DEMO_MODE=false` unless a judge demo requires seeded accounts, and configure a real `ADMIN_*` account for production. For Aerion, set `AI_CHAT_ENABLED=true`, choose `AI_GUIDE_PROVIDER` (default `gemini`), and set that provider's server-only key (for example `GEMINI_API_KEY`; never commit keys, `.env.example` keeps them empty); optionally tune `GEMINI_MODEL`, `AI_USER_HARIAN`, `AI_GUEST_HARIAN`, `AI_GLOBAL_HARIAN`, `AI_COOLDOWN_DETIK`, and `AI_CACHE_MENIT`. Set `AI_CHAT_ENABLED=false` to switch the assistant off at any time.
- **Aerion live-provider verification:** the automated suite fakes the Laravel AI gateway (`AerionAgent::fake(...)`), so it verifies application behavior but not provider connectivity. No provider API key is configured in the development workspace, and a live smoke test on 28 December 2026 failed with `AI_TIMEOUT` (504, `Could not connect to AI provider [gemini]`), so the API key/network path still needs verification on a host with outbound access before claiming live answers work.
- **Submission package:** proposal (max 30 pages) covering the six required process stages, AI usage disclosure, signed originality letter, test evidence, and a public pitch video under 5 minutes.
- **Post-competition roadmap:** richer public passport verification metadata for scholarship reviewers, optional third interface language, curator accounts for partner schools, and email/WhatsApp review notifications. Real-time collaboration and payment features remain intentionally out of scope for this release; Aerion stays deliberately bounded as a read-only, cache-only assistant with no database chat history.

---

## 10. AI Assistance Disclosure

**In-product AI.** Acterra includes an optional assistant named **Aerion** (`POST /ai/chat`) that sends the visitor's message, a short window of prior turns, locale, and optional published-mission context to Google Gemini through `laravel/ai`. Chat content is not persisted in Acterra's database; quotas and a short-lived answer cache use the cache store, and signed-in users' read-only tools return only published missions and their own non-sensitive snapshot fields. The feature can be disabled with `AI_CHAT_ENABLED=false`; the API key stays server-side and is never committed. The widget labels Aerion as an AI guide and tells visitors that chats are not stored on the server, disappear when the page reloads, and should not contain personal data.

**During development.** AI coding and writing tools assisted with research synthesis, document restructuring, boilerplate scaffolding, test suggestions, and code review. The team reviewed the product decisions, copy, architecture, test results, and final deliverables, and remains responsible for the submitted work. Automated tests fake the Gemini gateway; live Gemini verification is tracked as pending work in §9.
