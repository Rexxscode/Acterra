# ACTERRA — Product Requirements Document (PRD v2.1)

> **Tagline:** *Make Actions Matter — Global Student Impact Passport*
> **Status:** Final Baseline (Studi Kasus Orisinal · Competition-Ready & AI-Execution-Ready)
> **Kompetisi:** Web Design and Development Competition — IDN International Festival 2026
> **Tema Resmi:** *"Young Innovators, Global Explorers"* — Subtema: **Technology × Language × Leadership**
> **Deadline Final Submission:** **30 Desember 2026, 23.59 WIB** *(Batas pendaftaran: 25 Desember 2026)*
> **Arsitektur:** Laravel 13.17 Modular Monolith + Inertia.js v3 (`inertia-laravel ^3.8` & `@inertiajs/react ^3.12`) + React 19 + TypeScript + PostgreSQL + Tailwind CSS v4 + shadcn/ui + Vite 8

---

## Catatan Posisi Kompetisi (Hasil Klarifikasi Panitia)

Berdasarkan klarifikasi resmi panitia, studi kasus *Explorer Passport (YEN)* di dokumen brief bersifat **contoh dan referensi**, sehingga peserta diperbolehkan menentukan studi kasus sendiri sesuai kreativitas dan inovasi tim.

**Strategi ACTERRA:**
1. **Studi kasus, identitas merek, dan mekanisme 100% orisinal milik tim** (tidak menyalin narasi fiktif YEN) agar memaksimalkan skor **Orisinalitas (30%)**.
2. **Mengadopsi seluruh standar kualitas tertinggi dari brief referensi** (alur end-to-end 5 langkah, ≥ 12 misi dengan tingkat kesulitan & estimasi waktu, paspor digital, dwibahasa ID/EN + fitur belajar bahasa, papan tim lintas sekolah, dashboard mentor/koordinator, aksesibilitas WCAG 2.1 AA, dan ketahanan sinyal lemah) agar memaksimalkan **UI (30%), UX (30%), dan Clean Code (10%)**.

> **2 Hal Administratif yang Wajib Dijaga:**
> 1. Konfirmasi singkat ke panitia (Mr. Azrul / Mr. Rizal) bahwa deploy Laravel + PostgreSQL di **server pribadi ber-HTTPS aktif 24/7** sampai pengumuman final (17 Jan 2027) aman terhadap ketentuan hosting.
> 2. **Cantumkan penggunaan bantuan AI secara transparan** di Bab Penutup/Lampiran Proposal Final dan Surat Orisinalitas (diperbolehkan dan diwajibkan melapor, Guidebook hlm. 6 & Brief hlm. 5).

---

## 1. Executive Summary & Studi Kasus Orisinal

**ACTERRA** (*Action + Terra / Bumi*) adalah platform web **Global Student Impact Passport** untuk pelajar SMA/SMK/MA dan sekolah internasional. ACTERRA membantu pelajar menemukan misi berdampak di tiga pilar (*Technology, Language, Leadership*), menjembatani komunikasi lintas budaya, berkolaborasi dalam tim lintas sekolah/negara, dan membangun **rekam jejak kontribusi terverifikasi** dalam wujud buku paspor digital.

### 1.1 Pernyataan Masalah Nyata & Solusi ACTERRA
| Masalah Nyata Pelajar | Mengapa Solusi Lama Gagal | Solusi Konkret ACTERRA |
|---|---|---|
| **1. Peluang aksi tersebar & membingungkan (*Discovery Gap*)** | Kegiatan sosial, pelatihan bahasa, dan proyek sekolah tersebar di grup chat & formulir terpisah; pelajar pemula bingung harus mulai dari mana sesuai waktu luangnya. | **Expedition Compass** (onboarding singkat → rekomendasi 3 misi awal) + **Katalog Misi** dengan pencarian, filter kategori, tingkat kesulitan, dan estimasi waktu. |
| **2. Hambatan bahasa & canggung lintas budaya (*Cross-Cultural Friction*)** | Pelajar lintas negara/daerah ragu memulai kolaborasi bukan hanya karena kosakata, melainkan takut salah gaya komunikasi dan sopan santun. | **Antarmuka Dwibahasa Penuh (ID ↔ EN)** + **Phrase & Culture Deck** (18 kartu ungkapan kolaborasi lintas budaya + audio pelafalan *Web Speech API* + *Culture Tip*). |
| **3. Kontribusi tak terdokumentasi secara kredibel (*Credibility Gap*)** | Aksi nyata dan kerja tim pelajar hilang di obrolan grup atau hanya jadi sertifikat kehadiran. Sebaliknya, aplikasi gamifikasi biasa mudah dicurangi (klik tombol langsung dapat poin) dan papan peringkat biasa membuat tim baru menyerah. | **Impact Over Points (*Dual-Track Verification*):** misi latihan memberi stempel instan, misi dampak nyata butuh bukti & ulasan mentor untuk meraih **Verified Gold Stamp** di **Impact Passport**, ditambah **Papan Tim** dengan tab **Tim Paling Berkembang (7 hari)**. |

### 1.2 Kaitan dengan Tema *"Young Innovators, Global Explorers"*
- **Technology:** Website cepat, responsif *mobile-first*, aksesibel (WCAG 2.1 AA), terstruktur bersih (Modular Monolith + TypeScript), dan tahan sinyal lemah (*auto-save draft* & PWA cache).
- **Language:** Lokalisasi penuh ID ↔ EN (UI + seluruh konten misi) dan *Phrase & Culture Deck* untuk membekali pelajar berkomunikasi lintas budaya dengan percaya diri.
- **Leadership:** Menggeser budaya *"sekadar ikut"* menjadi *"aksi nyata yang terverifikasi"*, kolaborasi tim lintas sekolah/negara, serta portofolio dampak yang siap dipakai untuk pendaftaran organisasi atau beasiswa.

### 1.3 Dasar Riset (Bahan Kuat untuk Proposal Bab 2 & Q&A Final)
- **Mengapa *Impact Over Points* & Tab *Fastest Growing*?** Kajian gamifikasi pendidikan (seperti *Hanus & Fox, 2015* dan kerangka *Self-Determination Theory*) menunjukkan bahwa sistem *Points–Badges–Leaderboard* dangkal dapat memicu *overjustification effect* (mengejar poin tanpa makna) dan membuat kelompok peringkat bawah kehilangan motivasi. Karena itu, ACTERRA memisahkan misi latihan dari misi berdampak terverifikasi dan menambahkan peringkat **pertumbuhan 7 hari** yang adil bagi tim baru.
- **Mengapa *Phrase & Culture Deck* (bukan sekadar kamus)?** Literatur *interlanguage pragmatics* dan *Foreign Language Anxiety* menunjukkan bahwa kecemasan berkomunikasi lintas negara paling sering dipicu ketakutan melanggar norma sosial/kesopanan, bukan semata kesalahan tata bahasa. Kartu ungkapan ACTERRA menyertakan **Culture Tip** dan konteks nyata agar pelajar berani memulai kolaborasi.

---

## 2. Target Pengguna & Persona

| Persona | Role di Sistem | Karakteristik & Kebutuhan Utama |
|---|---|---|
| **Pelajar Penjelajah** *(15–18 th)* | `explorer` | Mengakses dari HP (360px–430px), kadang di sinyal sekolah yang lemah. Ingin panduan mulai yang jelas, progres misi tersimpan aman, dan paspor yang membanggakan untuk dibagikan. |
| **Pelajar Lintas Bahasa / Internasional** | `explorer` (`en`/`id`) | Pelajar luar negeri atau sekolah internasional yang belum fasih Bahasa Indonesia. Butuh pergantian bahasa ID ↔ EN secara menyeluruh plus panduan frasa & kebiasaan lokal. |
| **Ketua Tim / Koordinator Pelajar** | `team_leader` | Mengoordinasi tim lintas sekolah/negara, melihat kontribusi individu tiap anggota secara adil, dan memantau perkembangan timnya. |
| **Mentor / Koordinator Komunitas** | `admin` | Guru pendamping atau koordinator organisasi pelajar yang ingin memantau anggota aktif, misi terpopuler, tim berkembang, mengelola misi, dan mengulas bukti kontribusi secara cepat. |

---

## 3. Alur Pengguna Inti (End-to-End < 2 Menit)

```mermaid
flowchart LR
  S1["1. Masuk & Compass\nProfil singkat / Demo 1-Klik\n+ Bahasa ID/EN + Minat"] --> S2["2. Pilih Misi\nJelajah 12 misi\nFilter kategori, kesulitan, waktu"]
  S2 --> S3["3. Kerjakan Misi\nCentang langkah interaktif\n+ refleksi / kirim bukti"]
  S3 --> S4["4. Raih Stempel\nAnimasi cap tinta di Paspor\n(Instant atau Verified Gold)"]
  S4 --> S5["5. Pantau Dampak\nImpact Passport + Papan Tim\n(Top Points & Fastest Growing)"]
```

### Mekanisme Kunci: *Dual-Track Verification* + *Quick Demo Switcher*
1. **Verifikasi Dua Jalur (`verification_mode`):**
   - **`instant` (6 misi pemanasan/latihan):** Peserta mencentang seluruh langkah + menulis refleksi singkat (≥ 20 karakter) → langsung `approved` → **Modal Animasi Cap Stempel** muncul seketika! Menjamin juri bisa merasakan pengalaman penuh tanpa terhambat.
   - **`admin_review` (6 misi dampak/kolaborasi):** Peserta mengirim bukti (refleksi + tautan atau file foto/PDF ≤ 5 MB) → status `under_review` → Mentor/Admin menyetujui atau meminta revisi → stempel **Verified Gold Stamp** terbuka di Paspor.
2. **Demo Switcher 1-Klik (Khusus Pengujian Juri):**
   - Tersedia di `/login` dan tombol *Demo Switcher* ringkas di kanan atas header (bisa dibuka/tutup) dengan 3 akun siap pakai:
     - `Explorer (Raka — SMAN 3 Bandung, ID)`
     - `International Explorer (Aiko — Osaka High, EN)`
     - `Mentor / Admin (Bu Sari — Coordinator)`
   - Juri bisa menguji siklus penuh (*Explorer kirim bukti → 1 klik pindah ke Admin → Approve → kembali ke Explorer melihat Gold Stamp masuk Paspor*) dalam **< 45 detik**.

---

## 4. Sitemap & Struktur Halaman

| Halaman | Route Laravel/Inertia | Akses | Fungsi Utama |
|---|---|---|---|
| **Beranda** | `/` | Publik & Login | Hero *Professional Expedition*, 3 masalah & pilar ACTERRA, pratinjau 3 misi unggulan, widget *Daily Phrase & Culture*, CTA *"Mulai Ekspedisi"* & *"Coba Mode Demo"*. |
| **Daftar Misi** | `/missions` | Publik & Login | Katalog 12 misi, pencarian, filter Kategori (`Technology`, `Language`, `Leadership`), Kesulitan, Estimasi Waktu, Jalur Verifikasi, dan banner rekomendasi *Expedition Compass*. |
| **Detail Misi** | `/missions/{slug}` | Publik (lihat) / Login (kerjakan) | Tujuan, checklist langkah tersimpan otomatis, syarat bukti, tombol Mulai/Klaim/Kirim Bukti (*auto-save draft offline*), serta riwayat status & catatan mentor. |
| **Paspor Saya** | `/passport` | Login | **Buku Impact Passport interaktif**: halaman identitas (`ACT-2026-XXXX`), total poin & level, progres 3 pilar, galeri stempel SVG bertekstur tinta, linimasa terverifikasi, & kartu ringkasan portofolio siap bagikan/cetak. |
| **Papan Tim** | `/teams` & `/teams/{slug}` | Publik (lihat) / Login (gabung) | Tab **Top Impact Points** & tab **Fastest Growing (7 Hari)**, tombol **Gabung / Buat Tim Lintas Sekolah**, daftar anggota beserta nama negara/sekolah, dan rincian kontribusi tiap anggota. |
| **Language Hub** | `/language-hub` | Publik & Login | **Phrase & Culture Deck**: 18 kartu ungkapan kolaborasi lintas budaya (ID ↔ EN), audio *Web Speech API*, *Culture Tip*, dan status penguasaan. |
| **Tentang ACTERRA** | `/about` | Publik | Latar belakang studi kasus, filosofi *Impact Over Points*, transparansi aturan poin & verifikasi, serta komitmen aksesibilitas WCAG. |
| **Auth & Onboarding** | `/login`, `/register`, `/forgot-password`, `/reset-password/{token}`, `/onboarding` | Tamu / Baru | Masuk/Daftar, tombol **Quick Demo Login**, pemulihan kata sandi lewat email, dan wizard *Expedition Compass* 1 layar (Bahasa, Sekolah, Negara, Minat). |
| **Profil Penjelajah** | `/profile` | Login | Perbarui identitas sekolah/kota/negara, bahasa, minat pilar, dan ubah kata sandi (butuh kata sandi saat ini). |
| **Dashboard Mentor** | `/admin` (tab Ringkasan, Antrean Review, Kelola Misi) | `admin` | 4 kartu KPI (penjelajah aktif, misi terpopuler, tim paling berkembang, antrean bukti), layar **Review Queue** (Approve / Request Revision), CRUD Misi dwibahasa, & Activity Logs. |

---

## 5. Spesifikasi Fitur Fungsional (Prioritas P0 / P1 / P2)

### `P0 — WAJIB SELESAI SEBELUM HARI KE-6`
1. **`FR-01` Auth, Onboarding *Expedition Compass* & *Quick Demo Switcher*:** Session auth aman (CSRF + middleware peran & pengecekan kepemilikan di controller/action), wizard profil 1 layar yang merekomendasikan 3 misi awal, serta tombol 1-klik pindah akun demo.
2. **`FR-02` Katalog Misi (`Daftar Misi`):** 12 misi dwibahasa ID/EN dengan pencarian (debounce 250ms), filter Kategori, **Tingkat Kesulitan** (`Beginner`/`Intermediate`/`Advanced`), **Estimasi Waktu**, dan Jalur Verifikasi (`Instant`/`Verified Review`) yang tersinkron di query URL.
3. **`FR-03` Detail Misi, Checklist Interaktif & Pengiriman Bukti:** Progres langkah tersimpan di DB & dicadangkan di `localStorage`. Jalur `instant` langsung memicu `approved` + animasi stempel; jalur `admin_review` mendukung teks refleksi + tautan/upload file (`.jpg`, `.png`, `.webp`, `.pdf`, maks. 5 MB, divalidasi di server) beserta alur revisi (*resubmit*).
4. **`FR-04` Buku *Impact Passport* (`Paspor Saya`) — *Hero UI 30%*:** Tampilan ala buku paspor ekspedisi dengan kartu identitas (`ACT-2026-XXXX`), progres 3 pilar, tab galeri stempel SVG unik bertekstur tinta (bedakan *Standard Stamp* vs *Verified Gold Stamp*, slot belum selesai berupa watermark), linimasa kronologis, dan modal pratinjau kartu portofolio (ramah *print/export*).
5. **`FR-05` Lokalisasi Penuh (ID ↔ EN) + *Phrase & Culture Deck* (`/language-hub`):** Tombol `ID | EN` persisten di navbar untuk UI & konten misi; 18 kartu ungkapan kolaborasi lintas budaya (4 kategori: *Ice Breaker, Team Collaboration, Polite Feedback, Everyday Greetings*), audio pelafalan *Web Speech API*, *Culture Tip*, dan tandai dikuasai.
6. **`FR-06` Papan Tim Lintas Sekolah (`Papan Tim`):** Dua tab peringkat (**Top Points** & **Fastest Growing 7 Hari**), tombol gabung/buat tim lintas sekolah/negara, dan halaman detail tim yang menampilkan sebaran sekolah/negara serta kontribusi individu agar peran tiap anggota tetap terlihat.
7. **`FR-07` Dashboard Mentor / Koordinator (`/admin`):** 4 metrik inti, *Review Queue* 1 layar dengan pratinjau bukti + catatan umpan balik + tombol *Approve*/*Request Revision* (transaksional DB), CRUD Misi ID/EN, dan *Activity Logs*.
8. **`FR-08` Ketahanan Sinyal Lemah & Aksesibilitas (WCAG 2.1 AA):** PWA manifest + Service Worker cache shell & *Phrase Deck*, banner deteksi offline, *auto-save* draf bukti & checklist di `localStorage`, navigasi keyboard penuh, *skip-to-content*, ARIA label, `prefers-reduced-motion`, dan kontras warna tervalidasi.

### `P1 — PENYEMPURNAAN (Hari ke-7)`
- **Peer Apresiasi / Co-Sign** antar anggota tim di halaman detail tim.
- **Automated Feature Tests (PHPUnit/Pest)** untuk alur kritis: Auth/RBAC, klaim instan, kirim bukti, Admin approve → stempel & skor tim bertambah, dan gabung tim.

### `P2 — ROADMAP PASCA-KOMPETISI (Masuk Proposal Bab Rencana Pengembangan)`
- Verifikasi publik paspor via QR Code untuk beasiswa/universitas, notifikasi email/WhatsApp status review, dukungan bahasa ke-3 (Jepang/Arab/Mandarin), dan integrasi kurator sekolah mitra.

---

## 6. Design System — *"Professional Expedition"* (WCAG 2.1 AA Verified)

Arah visual mempertahankan identitas **ACTERRA**: bersih, terpercaya, dan elegan layaknya dokumen & jurnal ekspedisi modern, dengan penyesuaian kontras agar lulus **Lighthouse Accessibility ≥ 95**:

| Token | Hex | Rasio Kontras & Aturan Pemakaian Ketat |
|---|---|---|
| **Deep Navy** (`--brand-navy`) | `#10264C` | Heading utama, navbar/brand, teks di permukaan terang & di atas Amber (13,83:1 di Cloud White — **AAA**). |
| **Atlas Blue** (`--brand-blue`) | `#2864DB` | Tombol aksi utama (CTA), tautan, tab aktif (5,34:1 di putih — **AA**; 4,93:1 di Cloud White). |
| **Expedition Amber** (`--accent-amber`) | `#F2A93B` | **Hanya** latar badge, aksen stempel emas (*Verified Gold*), & elemen grafis. **Wajib** pakai teks `#10264C` di atasnya (7,49:1 — **AAA**). **Dilarang** jadi teks di latar putih (2,00:1)! |
| **Cloud White** (`--surface-bg`) | `#F4F6FA` | Latar halaman utama; kartu memakai `#FFFFFF` + border `#E0E5EE`. |
| **Impact Green (Text)** (`--status-success-text`) | `#157557` | Teks & badge status selesai/terverifikasi di latar putih (5,65:1 — **AA**). |
| **Impact Green (Fill)** (`--status-success-fill`) | `#168362` | Ikon, progress bar, & tombol sukses dengan teks `#FFFFFF` (4,71:1 — **AA**). |
| **Slate Ink** (`--text-body`) | `#374151` | Teks paragraf utama (10,31:1 di putih); teks muted memakai `#596375` (6,06:1 di putih — **AA**); heading `#111827` (`--ink-primary`). |

- **Tipografi:** `Manrope` (heading, angka poin, tajuk paspor), `Instrument Sans` (body, form, tabel), dan `JetBrains Mono` (kode paspor `ACT-2026-0142` & tanggal stempel).
- **Identitas 3 Pilar Misi:**
  - `Technology` → Atlas Blue (`#2864DB`) + ikon `Cpu`
  - `Language` → Deep Teal (`#0F766E`) + ikon `Languages`
  - `Leadership` → Warm Amber Badge (`#FEF3C7` bg + `#92400E` text) + ikon `Compass`

---

## 7. Arsitektur Teknis & Pembagian Kerja FE / BE

Menggunakan **Laravel 13.17 Modular Monolith + Inertia.js v3 (`@inertiajs/react ^3.12`) + React 19 + TypeScript + PostgreSQL + Tailwind CSS v4 + Vite 8** dalam **satu repositori publik**.

> **Keunggulan Inertia.js v3 untuk alur kerja berbantu AI:**
> FE dan BE berbagi **satu kontrak TypeScript** (`resources/js/types/models.ts`) tanpa menulis boilerplate REST client/CORS ganda. Fitur *prefetching* & *partial reloads* membuat perpindahan halaman terasa instan sekaligus hemat bandwidth di koneksi lambat.

### Struktur Folder Disarankan
```text
Acterra/
├── docs/
│   ├── PRD.md                 # Dokumen baseline produk & kontrak FE-BE ini
│   └── brand.md               # Panduan brand The Terrace
├── app/
│   ├── Actions/               # Logika bisnis terisolasi (CompleteOrSubmitMissionAction, ReviewSubmissionAction, JoinOrCreateTeamAction)
│   ├── Http/
│   │   ├── Controllers/       # Tipis: FormRequest → Action → Inertia::render(), termasuk Admin/*
│   │   ├── Middleware/        # HandleInertiaRequests (auth, locale, flash), EnsureUserHasRole, NoStoreAuthenticatedResponses
│   │   └── Requests/          # Validasi input & upload file (StoreSubmissionRequest)
│   └── Models/                # User, Team, TeamAppreciation, Mission, MissionStep, Participation, Submission, PassportStamp, PhraseCard, UserPhraseProgress, ActivityLog
├── database/
│   ├── migrations/            # Skema ketat dengan foreign key & index
│   └── seeders/               # MissionSeeder (12 misi), PhraseCardSeeder (18 kartu), CommunitySeeder (3 akun demo, 15 explorer, 6 tim)
├── resources/js/
│   ├── types/                 # Kontrak TypeScript pusat (models.ts) — SINGLE SOURCE OF TRUTH
│   ├── i18n/                  # Kamus statis UI (id.ts, en.ts) + hook useT()
│   ├── layouts/               # AppLayout.tsx (Navbar + ID/EN + Offline Banner + Demo Switcher)
│   ├── components/
│   │   ├── ui/                # Badge.tsx, Button.tsx, CategoryBadge.tsx, Modal.tsx
│   │   ├── passport/          # InkStamp.tsx (SVG + animasi cap), StampModal.tsx
│   │   ├── missions/          # MissionTicketCard.tsx
│   │   └── brand/             # Logo.tsx
│   ├── hooks/                 # useOfflineDraft.ts, useOnlineStatus.ts, useSpeech.ts
│   └── pages/                 # Home, About, Missions/{Index,Show}, Passport/Show, Teams/{Index,Show}, LanguageHub/Index, Onboarding/Index, Auth/{Login,Register}, Admin/Dashboard
├── public/
│   ├── sw.js                  # Service worker (cache aset publik saja)
│   └── manifest.webmanifest   # Manifest PWA
└── tests/Feature/             # Automated PHPUnit tests untuk alur kritis
```

### Konvensi Git Branching (Nilai Plus Clean Code & Kolaborasi Tim)
Gunakan penamaan branch yang jelas dan terstruktur per modul:
- `main` → branch stabil siap deploy ke server produksi
- `docs/*` → dokumentasi & perencanaan (contoh: `docs/prd-acterra-v2`)
- `chore/*` → konfigurasi TypeScript, Tailwind/shadcn, PWA, CI
- `feat/<modul>` → pengembangan fitur vertikal (contoh: `feat/db-schema-seeder`, `feat/auth-onboarding`, `feat/missions-catalog`, `feat/impact-passport`, `feat/language-hub`, `feat/teams-leaderboard`, `feat/admin-dashboard`)
- `fix/*` → perbaikan bug & hasil uji coba pengguna (contoh: `fix/a11y-mobile-audit`)

---

## 8. Skema Database PostgreSQL Eksplisit

Seluruh operasi yang mengubah status misi, stempel, dan skor tim **wajib dijalankan di dalam `DB::transaction()`**.

| Tabel | Kolom Utama | Constraint & Catatan |
|---|---|---|
| `users` | `id`, `name`, `email` (unique), `password`, `role` (`explorer`\|`team_leader`\|`admin`), `school_name`, `city`, `country_code` (`ID`,`JP`,`MY`,`SG`,`AU`,`PH`), `explorer_code` (unique, mis. `ACT-2026-0041`), `locale` (`id`\|`en`), `interests_json` (jsonb), `team_id` (FK nullable), `total_points` (int default 0), `onboarding_completed_at` | Index pada `role`, `team_id`, `total_points`. |
| `teams` | `id`, `name`, `slug` (unique), `description_id`, `description_en`, `leader_id` (FK `users`), `total_points` (int default 0), `created_at` | Pertumbuhan 7 hari dihitung dari agregasi `passport_stamps.points_awarded` anggota tim dengan `awarded_at >= now() - 7 days`, bukan kolom counter. |
| `missions` | `id`, `slug` (unique), `category` (`technology`\|`language`\|`leadership`), `difficulty` (`beginner`\|`intermediate`\|`advanced`), `estimated_minutes` (int), `points` (int), `verification_mode` (`instant`\|`admin_review`), `stamp_code`, `title_id`, `title_en`, `summary_id`, `summary_en`, `objective_id`, `objective_en`, `evidence_prompt_id`, `evidence_prompt_en`, `is_featured` (bool), `status` (`draft`\|`published`\|`archived`) | Index pada `category`, `difficulty`, `status`. Kolom dwibahasa `_id`/`_en` menjaga query tetap cepat tanpa join berlebih. |
| `mission_steps` | `id`, `mission_id` (FK cascade), `step_order` (int), `text_id`, `text_en` | 3–4 langkah jelas per misi. |
| `participations` | `id`, `user_id` (FK), `mission_id` (FK), `completed_step_ids` (jsonb default `[]`), `status` (`in_progress`\|`under_review`\|`approved`\|`revision_requested`), `started_at`, `completed_at` | **Unique `(user_id, mission_id)`** — mencegah klaim poin ganda. |
| `submissions` | `id`, `participation_id` (FK), `reflection_text` (text), `evidence_url` (nullable), `attachment_path` (nullable), `attachment_mime` (nullable), `status` (`submitted`\|`approved`\|`revision_requested`), `reviewer_id` (FK `users` nullable), `reviewer_feedback` (text nullable), `reviewed_at` | Validasi server: MIME `image/jpeg,image/png,image/webp,application/pdf`, maks. 5 MB. |
| `passport_stamps` | `id`, `user_id` (FK), `mission_id` (FK), `stamp_code`, `verification_badge` (`standard`\|`verified_gold`), `points_awarded` (int), `awarded_at` | **Unique `(user_id, mission_id)`**. Sumber kebenaran Paspor Saya. |
| `phrase_cards` | `id`, `category` (`ice_breaker`\|`collaboration`\|`polite_feedback`\|`daily`), `phrase_id`, `phrase_en`, `pronunciation_hint`, `context_id`, `context_en`, `culture_tip_id`, `culture_tip_en` | 18 kartu terkurasi di `PhraseCardSeeder`. |
| `team_appreciations` | `id`, `team_id` (FK cascade), `sender_id` (FK), `recipient_id` (FK), `message` (string 240), `created_at` | **Unique `(team_id, sender_id, recipient_id)`** — satu co-sign per pasangan anggota per tim. |
| `user_phrase_progress` | `id`, `user_id` (FK), `phrase_card_id` (FK), `mastered_at` | Unique `(user_id, phrase_card_id)`. |
| `activity_logs` | `id`, `actor_id` (FK `users`), `action` (string), `subject_type`, `subject_id`, `meta_json` (jsonb), `created_at` | Audit trail aksi mentor & pencapaian utama. |

---

## 9. Kontrak Route & Inertia Props (TypeScript Interface)

### Shared Props (via `HandleInertiaRequests`)
```ts
export interface SharedProps {
  auth: {
    user: {
      id: number;
      name: string;
      email: string;
      role: 'explorer' | 'team_leader' | 'admin';
      school_name: string;
      country_code: string;
      explorer_code: string;
      locale: 'id' | 'en';
      team_id: number | null;
      total_points: number;
      onboarding_completed: boolean;
    } | null;
  };
  locale: 'id' | 'en';
  flash: {
    success?: string;
    error?: string;
    new_stamp?: {
      mission_title: string;
      category: 'technology' | 'language' | 'leadership';
      stamp_code: string;
      verification_badge: 'standard' | 'verified_gold';
      points_awarded: number;
    } | null;
  };
  demo_accounts: Array<{ key: 'explorer_id' | 'explorer_intl' | 'admin'; label: string; role: string }>;
}
```

### Daftar Route Utama
| Method | Path | Controller / Aksi | Fungsi |
|---|---|---|---|
| `GET` | `/` | `HomeController@index` | Beranda + 3 misi unggulan + *Daily Phrase* + statistik dampak |
| `POST` | `/locale` | `LocaleController@update` | Ganti bahasa `id` ↔ `en` (simpan di session & DB user) |
| `POST` | `/demo-login/{key}` | `DemoAuthController@switch` | Quick Switch akun demo (`explorer_id`, `explorer_intl`, `admin`); nonaktif (404) bila `config('demo.enabled')` false |
| `GET` / `POST` | `/onboarding` | `OnboardingController` | Profil singkat + *Expedition Compass* |
| `GET` | `/profile` | `ProfileController@edit` | Halaman profil penjelajah |
| `PATCH` | `/profile` | `ProfileController@update` | Perbarui identitas, locale, minat, dan/atau kata sandi |
| `GET` / `POST` | `/forgot-password` | `AuthController@showForgotPassword` / `sendResetLink` | Minta tautan reset kata sandi via email |
| `GET` | `/reset-password/{token}` | `AuthController@showResetPassword` | Formulir kata sandi baru |
| `POST` | `/reset-password` | `AuthController@resetPassword` | Simpan kata sandi baru dengan token yang valid |
| `GET` | `/missions` | `MissionController@index` | Katalog misi + query `?q=&category=&difficulty=&max_time=&mode=` |
| `GET` | `/missions/{slug}` | `MissionController@show` | Detail misi + langkah + progres + riwayat submission |
| `POST` | `/missions/{mission}/start` | `ParticipationController@start` | Mulai misi |
| `PATCH` | `/missions/{mission}/steps` | `ParticipationController@toggleStep` | Simpan checklist langkah |
| `POST` | `/missions/{mission}/submit` | `SubmissionController@store` | Klaim instan (`instant`) atau kirim bukti (`admin_review`) |
| `GET` | `/passport` | `PassportController@show` | Buku Paspor Digital: profil, stempel, progres 3 pilar, linimasa |
| `GET` | `/language-hub` | `LanguageHubController@index` | 18 *Phrase & Culture Cards* + status dikuasai |
| `POST` | `/language-hub/{card}/master` | `LanguageHubController@toggleMaster` | Tandai kartu dikuasai |
| `POST` | `/language-hub/merge-mastery` | `LanguageHubController@mergeMastery` | Gabungkan progres kartu tamu (`localStorage`) ke akun setelah login |
| `GET` | `/teams` & `/teams/{slug}` | `TeamController@index` / `show` | Papan Tim (`Top Points` & `Fastest Growing`) + detail anggota |
| `POST` | `/teams` & `POST /teams/{team}/join` | `TeamController@store` / `join` | Buat tim baru atau bergabung ke tim lintas sekolah |
| `DELETE` | `/teams/leave` | `TeamController@leave` | Keluar dari tim saat ini |
| `POST` | `/teams/{team}/appreciations` | `TeamAppreciationController@store` | Peer appreciation / co-sign antar anggota tim |
| `GET` | `/about` | `AboutController@index` | Tentang ACTERRA, filosofi *Impact Over Points*, aturan poin & aksesibilitas |
| `GET` | `/admin` | `Admin\DashboardController@index` | Dashboard Mentor/Koordinator dengan tab Ringkasan, Antrean Review, dan Kelola Misi |
| `POST` | `/admin/reviews/{submission}` | `Admin\ReviewController@review` | Aksi `approve` / `request_revision` atas bukti |
| `POST` | `/admin/missions` | `Admin\MissionController@store` | Terbitkan misi dwibahasa baru |
| `PATCH` | `/admin/missions/{mission}/toggle-status` | `Admin\MissionController@toggleStatus` | Terbitkan / arsipkan misi |

> Quick Demo Switcher aktif di `local`/`testing` dan bisa dipaksa lewat `DEMO_MODE`; di `production` endpoint mengembalikan 404 secara default.

---

## 10. Paket Data Seed Terkurasi (`CommunitySeeder`)

### A. 12 Misi Orisinal (4 per Pilar)
| # | Pilar | Judul Misi (ID / EN) | Kesulitan | Waktu | Jalur | Poin |
|---|---|---|---|---|---|---|
| 1 | **Technology** | Audit Aksesibilitas Web Sekolah / *School Web Accessibility Audit* | Beginner | 20 min | `instant` | 100 |
| 2 | **Technology** | Panduan Keamanan Digital untuk Pelajar / *Student Digital Safety Guide* | Beginner | 25 min | `instant` | 100 |
| 3 | **Technology** | Peta Masalah Lingkungan Sekitar / *Neighborhood Issue Micro-Map* | Intermediate | 45 min | `admin_review` | 200 |
| 4 | **Technology** | Prototipe Solusi Digital Komunitas / *Community Digital Prototype* | Advanced | 60 min | `admin_review` | 300 |
| 5 | **Language** | Kuasai 5 Ungkapan Kolaborasi Lintas Budaya / *Master 5 Cross-Culture Phrases* | Beginner | 15 min | `instant` | 100 |
| 6 | **Language** | Perkenalan Dwibahasa 60 Detik / *60-Second Bilingual Intro* | Beginner | 20 min | `instant` | 100 |
| 7 | **Language** | Terjemahkan Panduan Lokal untuk Pelajar Global / *Translate Local Tips for Global Peers* | Intermediate | 35 min | `admin_review` | 200 |
| 8 | **Language** | Jurnal Pertukaran Budaya Lintas Negara / *Cross-Border Culture Exchange Log* | Advanced | 50 min | `admin_review` | 250 |
| 9 | **Leadership** | Rencana Aksi Kecil di Lingkungan Sekolah / *Campus Micro-Action Plan* | Beginner | 20 min | `instant` | 100 |
| 10 | **Leadership** | Refleksi Kepemimpinan Inklusif / *Inclusive Leadership Reflection* | Beginner | 15 min | `instant` | 100 |
| 11 | **Leadership** | Pimpin Aksi Sosial Mini Lintas Kelas / *Lead a Cross-Class Mini Social Action* | Intermediate | 45 min | `admin_review` | 250 |
| 12 | **Leadership** | Proyek Dampak Tim Lintas Sekolah / *Cross-School Team Impact Project* | Advanced | 60 min | `admin_review` | 300 |

### B. Data Seed Komunitas
- **6 Tim Lintas Sekolah & Negara** (*Nusantara Bridges* [Bandung, Surabaya, Kuala Lumpur], *Pacific Young Builders* [Jakarta, Osaka, Singapore], *Archipelago Voices* [Yogyakarta, Makassar, Manila], *Meridian Civic Lab* [Bogor, Melbourne], *Lentera Digital* [Semarang, Penang], *Horizon Youth Collective* [Malang, Tokyo]) dengan stempel berstempel waktu (`passport_stamps.awarded_at`) dalam 7 hari terakhir sehingga tab **Fastest Growing** menampilkan urutan berbeda dari total poin dan adil untuk tim baru.
- **3 Akun Demo + 15 Penjelajah Dummy** + **3 pengajuan bukti berstatus `under_review`** siap di-approve juri di Dashboard Mentor.
- **18 Kartu Ungkapan & Budaya (*Phrase & Culture Deck*)** lengkap ID + EN + *Culture Tip*.

---

## 11. Rencana Eksekusi 10 Hari (20–30 Desember 2026)

| Hari | Tanggal | Target Utama FE & BE | Output Terukur |
|---|---|---|---|
| **1** | 20 Des | Konfirmasi hosting ke panitia · Setup TypeScript, shadcn/ui, Lucide, PostgreSQL · Migrasi, `models.ts`, & `CommunitySeeder` | DB termigrasi + 12 misi, 6 tim, 18 kartu bahasa ter-seed |
| **2** | 21 Des | Auth + Quick Demo Switcher + Onboarding Compass + `AppLayout` (Navbar ID/EN, Offline Banner, Demo Bar) + **Beranda** & **Tentang ACTERRA** | Layout responsif & alih bahasa ID/EN aktif global |
| **3** | 22 Des | **Daftar Misi** (pencarian + filter lengkap + banner Compass) & **Detail Misi** (checklist tersimpan + auto-save draft offline + Form Bukti & Klaim Instan) | Alur 1–3 jalan mulus di desktop & mobile 360px |
| **4** | 23 Des | **Paspor Saya** (*PassportBook* + stempel SVG unik + animasi cap tinta + kartu ringkasan portofolio) | **Hero UI (30%)** selesai dan memukau |
| **5** | 24 Des | **Language Hub** (*Phrase & Culture Deck* + audio Web Speech API) & **Papan Tim** (2 tab + Join/Create Team) | Seluruh fitur inti & 7 halaman publik/explorer 100% selesai |
| **6** | 25 Des | **Dashboard Mentor/Admin** (4 KPI + Review Queue Approve/Revision + CRUD Misi + Activity Logs) · **DEADLINE PENDAFTARAN 25 DES!** | Alur Explorer → Admin Approve → Verified Gold Stamp berjalan penuh |
| **7** | 26 Des | **Deploy pertama ke server teman (HTTPS)** · PWA Service Worker & uji sinyal lemah/offline · Audit **WCAG 2.1 AA** (Lighthouse ≥ 95, Chrome/Edge/Firefox) · Feature Tests | Live URL stabil 24/7, audit aksesibilitas & tes otomatis hijau |
| **8** | 27 Des | **Uji coba pengguna (5–10 teman)** → dokumentasikan temuan & perbaikan nyata (bahan kuat langkah *Menguji* & *Meluncurkan* di proposal) | Catatan hasil pengujian + perbandingan sebelum/sesudah |
| **9** | 28–29 Des | Tulis **Proposal Final PDF (≤ 30 halaman)** mencakup 6 langkah proses produk + dasar riset + transparansi penggunaan AI · Lengkapi README · Siapkan Surat Orisinalitas (meterai Rp10.000) | Proposal PDF, README, dan Surat Orisinalitas siap |
| **10** | 30 Des | Rekam & unggah **Video Pitching YouTube publik (≤ 5 menit)** (diawali perkenalan seluruh anggota dengan kamera menyala!) · Verifikasi ulang repo publik & live URL · **Submit sebelum 20.00 WIB** | **Final Submission terkirim aman** |

---

## 12. Checklist Kepatuhan Final Submission (30 Desember 2026)

- [ ] Seluruh halaman inti aktif & responsif di HP (360px) dan desktop pada Chrome, Edge, Firefox.
- [ ] Alur 5 langkah (*Masuk → Pilih Misi → Kerjakan → Dapat Stempel → Lihat Progres & Tim*) lancar lewat registrasi baru maupun *Quick Demo Login*.
- [ ] 12 misi dwibahasa ID/EN lengkap dengan tingkat kesulitan & estimasi waktu + 18 *Phrase & Culture Cards* aktif.
- [ ] Dashboard Mentor/Admin, audit aksesibilitas WCAG (Lighthouse dilampirkan), dan ketahanan sinyal lemah/offline teruji.
- [ ] Repositori publik bersih (tanpa `.env`/kredensial) dengan README lengkap (deskripsi, tech stack, struktur folder, cara jalankan lokal, live URL, dan akun demo).
- [ ] Proposal PDF ≤ 30 halaman memuat **6 langkah wajib** (*Memahami, Merumuskan, Merancang, Membangun, Menguji, Meluncurkan*) + **deklarasi penggunaan AI**.
- [ ] Surat Orisinalitas bertanda tangan seluruh anggota + meterai Rp10.000.
- [ ] Video YouTube publik ≤ 5 menit dibuka dengan perkenalan diri, nama tim, & asal sekolah dengan kamera menyala menampilkan seluruh anggota tim.
- [ ] Salinan offline/lokal siap dijalankan di laptop untuk persiapan Final Onsite (16–17 Januari 2027).
