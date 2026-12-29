<p align="center">
  <img src="public/images/brand/acterra-lockup-horizontal.svg" alt="Acterra" width="320">
</p>

<h1 align="center">Acterra: Make Actions Matter</h1>

<p align="center">
  Paspor digital terverifikasi untuk aksi nyata pelajar lintas sekolah.
</p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="Beranda Acterra" width="100%">
</p>

<p align="center"><em>Beranda</em></p>

<p align="center">
  <a href="https://github.com/Rexxscode/Acterra"><img alt="Repositori GitHub" src="https://img.shields.io/badge/GitHub-Rexxscode%2FActerra-10264C?logo=github"></a>
  <img alt="Laravel 13" src="https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="Tes 179 lulus" src="https://img.shields.io/badge/tes-179%20lulus-2E7D32">
</p>

## Tim Pengembang

| Tim | Anggota | Peran |
|---|---|---|
| **Bismillah Juara** | Muhamad Adzka Lainufar | Fullstack Developer |
| **Bismillah Juara** | Ahsan Abdurrahman | Fullstack Developer |
| **Bismillah Juara** | Fauzan Aji Wibisono | Fullstack Developer |

---

## Tautan Cepat

| Sumber | Tautan |
|---|---|
| Repositori publik | [github.com/Rexxscode/Acterra](https://github.com/Rexxscode/Acterra) |
| Website live | [acterra.rexxscode.com](https://acterra.rexxscode.com) |
| Kebutuhan produk | [docs/PRD.md](docs/PRD.md) |
| Panduan brand dan logo | [docs/brand.md](docs/brand.md) |
| Catatan audit keamanan | [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md) |
| Aset brand | `public/images/brand/` |
| Tangkapan layar aplikasi | `docs/screenshots/` dan galeri di bagian akhir README ini |

## Ringkasan Proyek

| Item | Keterangan |
|---|---|
| Produk | **Acterra**, paspor dampak digital terverifikasi untuk aksi nyata pelajar lintas sekolah |
| Tim | **Bismillah Juara**: Muhamad Adzka Lainufar, Ahsan Abdurrahman, Fauzan Aji Wibisono (Fullstack Developer) |
| Lomba | Web Design and Development Competition, IDN International Festival 2026 |
| Tema dan sub-tema | *Young Innovators, Global Explorers*: Technology, Language, Leadership |
| Studi kasus | Explorer Passport |
| Pengguna | Tamu, penjelajah (`explorer`), ketua tim (`team_leader`), dan mentor/admin (`admin`) |
| Bahasa | Indonesia dan Inggris, termasuk seluruh konten misi dan Language Hub yang di-seed |
| Pemandu AI | **Aerion**, asisten dwibahasa baca-saja berbasis `laravel/ai` dan Google Gemini |
| Basis data | PostgreSQL di production, SQLite untuk pengembangan lokal dan pengujian; tanpa tabel chat AI |

## Apa yang Dilakukan Acterra

Aksi pelajar sering terkubur di grup chat sehingga sekolah atau penilai beasiswa tidak dapat memeriksanya. Sebaliknya, aplikasi poin biasa memberi hadiah untuk klik dan membuat tim baru menyerah melawan skor tim lama. Acterra menjawab kedua masalah itu dengan paspor digital terverifikasi:

1. **Menemukan proyek yang relevan.** Kompas onboarding merekomendasikan tiga misi awal, dan katalog memuat 12 misi dwibahasa di pilar Technology, Language, dan Leadership dengan pencarian serta filter pilar, kesulitan, durasi, dan jalur verifikasi. Setiap misi di-seed dengan langkah nyata, panduan refleksi, dan syarat bukti.
2. **Bekerja lintas bahasa dan sekolah.** Seluruh antarmuka dan konten misi dapat berganti antara Bahasa Indonesia dan Inggris. Language Hub menyediakan 18 Kartu Ungkapan dan Budaya kurasi dengan pelafalan suara, konteks pemakaian, catatan budaya, dan pelacakan penguasaan yang digabungkan dari penyimpanan tamu setelah login, ditambah kartu komunitas.
3. **Mengumpulkan stempel yang kredibel.** Misi latihan langsung memberi Stempel Latihan setelah checklist dan refleksi selesai. Misi dampak menunggu tinjauan mentor dan mendapat Verified Gold Stamp. Keduanya tampil sebagai stempel tinta di buku paspor bersama linimasa dan Kartu Ringkasan siap cetak.
4. **Berkolaborasi dan menunjukkan progres.** Tim dapat melintasi sekolah dan negara, dengan peringkat total poin dan pertumbuhan 7 hari (dihitung dari tanggal pemberian stempel), apresiasi antarteman, dan profil kolaborasi yang menampilkan sebaran sekolah dan negara, keseimbangan pilar, serta sorotan apresiasi.
5. **Bertanya ke Aerion saat bingung.** Pemandu AI dwibahasa bernama **Aerion** (setengah pesawat, setengah awan) tersedia untuk tamu, penjelajah, ketua tim, dan admin di setiap halaman. Aerion menjawab pertanyaan tentang misi, stempel, Language Hub, dan tim dalam Bahasa Indonesia atau Inggris, serta progres pribadi untuk pengguna yang masuk. Aerion bersifat baca-saja: isi percakapan tidak pernah disimpan di basis data, kuota dan cache jawaban singkat berada di cache Laravel, dan admin dapat mematikan asisten dengan `AI_CHAT_ENABLED=false`.

## Sorotan Fitur

| Area | Yang diimplementasikan |
|---|---|
| Onboarding dan eksplorasi | Kompas berisi tiga misi awal, 12 misi terbit, pencarian dan filter pilar, kesulitan, durasi, serta jalur verifikasi |
| Partisipasi | Checklist misi, draf refleksi tersimpan lokal, unggah bukti untuk misi dampak, stempel latihan instan, antrean tinjauan mentor dengan keputusan setujui atau minta revisi |
| Paspor | Buku stempel, poin dan progres tier, Peta Keseimbangan Pilar, rekomendasi misi berikutnya, Kartu Ringkasan siap cetak dengan kode QR |
| Paspor publik | Halaman baca-saja opt-in di `/p/{explorerCode}` yang hanya menampilkan identitas sekolah, tier, poin, stempel, progres kategori, dan nama tim |
| Language Hub | 18 Kartu Ungkapan dan Budaya kurasi, pemutaran suara, konteks pemakaian dan budaya, penggabungan penguasaan setelah login, kartu komunitas dan suka |
| Tim | Keanggotaan lintas sekolah lewat kode atau permintaan yang disetujui, peringkat total poin dan pertumbuhan 7 hari, profil kolaborasi, apresiasi antarteman |
| Admin | Dasbor KPI, tinjauan pengajuan dengan pratinjau bukti privat, pengelolaan misi dwibahasa, log aktivitas |
| Aksesibilitas dan ketahanan | Tata letak responsif 320 sampai 1440 px, kontrol dan modal ramah keyboard, fokus terlihat, dukungan reduced-motion, draf offline, dan cache service worker untuk halaman publik |
| Pemandu AI | Tombol Aerion dan modal beranimasi di setiap halaman, kuota per aktor, batas global, jeda, cache jawaban terbatas, kill switch, tanpa penyimpanan basis data |

## Pembeda Acterra

- **Paspor Publik Terverifikasi lewat QR**: penjelajah dapat mengaktifkannya dari Profil untuk menerbitkan paspor baca-saja di `/p/{explorerCode}`. Kode QR di Kartu Ringkasan mengarah ke URL ini; kode privat atau tidak dikenal mengembalikan 404. Halaman publik hanya menampilkan identitas sekolah, tier, poin, stempel, progres kategori, dan nama tim; tidak pernah email, peran, locale, minat, linimasa, atau pengajuan.
- **Peta Keseimbangan Pilar dan Misi Berikutnya**: `/passport` memvisualisasikan sebaran stempel di tiga pilar dan merekomendasikan misi terbit termudah yang belum dikerjakan dari pilar paling belum seimbang, dengan cadangan ke pilar berikutnya saat satu pilar selesai.
- **Profil Kolaborasi Tim**: `/teams/{slug}` menggabungkan sebaran sekolah dan negara, komposisi pilar, dan sorotan apresiasi (total apresiasi, anggota paling diapresiasi, pesan terbaru) di atas daftar kontribusi seluruh anggota.
- **Tentang Acterra**: bagian `#tentang` di Beranda menjelaskan lima prinsip produk Acterra serta aturan poin dan stempel secara transparan dalam Bahasa Indonesia dan Inggris; `/about` mengarah ke sana.
- **Verifikasi Dua Jalur**: misi latihan memberi Stempel Latihan setelah langkah dan refleksi selesai, sedangkan misi dampak menunggu mentor menyetujui atau meminta revisi dengan umpan balik sebelum Verified Gold Stamp diterbitkan.
- **Aerion, Pemandu AI Acterra**: maskot SVG khusus dan modal chat aksesibel (`POST /ai/chat`) berbasis `laravel/ai` dan Google Gemini. Aerion menerapkan limiter bernama 20 permintaan/menit, kuota harian per aktor (30), batas harian global (500), jeda 10 detik, cache jawaban 60 menit dengan cakupan terbatas, dan kill switch. Pengguna masuk mendapat tool baca-saja untuk misi terbit dan snapshot aman miliknya sendiri; tamu tidak mendapat tool. Tidak ada tabel `ai_chats` dan tidak ada konten chat yang disimpan di basis data. Modal dibuka dan ditutup dengan animasi fade, scale, dan slide singkat serta backdrop lembut, dan dinonaktifkan saat `prefers-reduced-motion` aktif.

## Teknologi yang Digunakan

| Lapisan | Teknologi |
|---|---|
| Backend | Laravel 13 (PHP 8.3+), controller Inertia tipis, Action transaksional |
| Jembatan | Inertia.js v3 (`inertia-laravel ^3.8`, `@inertiajs/react ^3.12`) |
| Frontend | React 19, TypeScript (strict), Tailwind CSS v4, Radix UI primitives, Lucide icons, GSAP (`@gsap/react`), `react-qr-code` |
| Pemandu AI | `laravel/ai` v1.7.0 (constraint `^1.0.1`) dengan Google Gemini; tool agent baca-saja; kuota dan cache jawaban hanya di cache (tanpa tabel AI) |
| Font | `Manrope`, `Instrument Sans`, `JetBrains Mono` via font Bunny `laravel-vite-plugin` |
| Basis data | PostgreSQL di production; SQLite untuk pengembangan lokal dan pengujian |
| Offline dan aksesibilitas | Service Worker (`public/sw.js`), Web Manifest, draf langkah di `localStorage`, kontras WCAG 2.1 AA, navigasi keyboard, `prefers-reduced-motion` |
| Perangkat pengembangan | Vite 8, PHPUnit 12, Laravel Pint |

## Tata Letak Responsif dan Dukungan Browser

- Tata letak dirancang mobile-first dan diverifikasi dari **320 px sampai 1440 px** (320, 390, 768, dan 1440 px), termasuk modal Aerion pada keempat lebar tersebut.
- Pemeriksaan viewport otomatis mencakup **52 dari 52** kombinasi 13 halaman inti pada 4 lebar layar tanpa overflow horizontal.
- Browser target adalah **Chrome, Edge, dan Firefox** versi terkini di desktop dan mobile. Pemeriksaan tata letak otomatis dijalankan di Chromium headless; antarmuka menggunakan CSS dan fitur React standar yang didukung browser evergreen terkini.
- Transisi interaktif menghormati `prefers-reduced-motion`; modal Aerion, transisi GSAP, dan page reveal menonaktifkan atau memperpendek gerakan saat diminta.

## Akun Demo

Gunakan pintasan demo di `/login` atau pemilih di header untuk masuk ke suatu peran tanpa mendaftar. Akun hasil seed memiliki kata sandi acak; tidak ada kata sandi bersama yang dipublikasikan. Mode demo **nonaktif secara default** (`DEMO_MODE=false`); aktifkan hanya untuk pengembangan lokal atau demo juri yang disengaja. `CommunitySeeder` dilewati di production kecuali mode demo sengaja diaktifkan. Untuk administrator production sungguhan, isi `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` (minimal 12 karakter) sebelum seeding.

| Akun | Email | Peran | Sorotan |
|---|---|---|---|
| **Raka Pratama** (SMAN 3 Bandung, ID) | `raka@acterra.demo` | `team_leader` | 400 poin, 3 stempel (2 standar + 1 Gold), paspor publik di `/p/ACT-2026-0101`, memimpin *Nusantara Bridges* |
| **Aiko Tanaka** (Osaka Senior High, JP) | `aiko@acterra.demo` | `explorer` | UI Inggris, 450 poin, 3 stempel di Language dan Leadership, paspor publik di `/p/ACT-2026-0102`, memimpin *Pacific Young Builders* |
| **Bu Sari Wijaya** (Koordinator, ID) | `mentor@acterra.demo` | `admin` | Akses ke `/admin` dengan kartu KPI, antrean tinjauan berisi 3 pengajuan menunggu, pengelolaan misi, dan log aktivitas |

## Menjalankan Proyek Secara Lokal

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
#   GEMINI_API_KEY=kunci-gemini-lokal-anda
#   GEMINI_MODEL=gemini-3.8-flash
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

### Variabel Lingkungan

| Variabel | Fungsi |
|---|---|
| `APP_ENV`, `APP_DEBUG`, `APP_URL` | Mode runtime, flag debug, dan URL publik |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE` | Locale antarmuka default (`id` atau `en`) dan cadangannya |
| `DEMO_MODE` | Mengaktifkan pemilih akun demo sekali klik; biarkan `false` di production |
| `DB_CONNECTION` dan `DB_*` | `sqlite` untuk lokal dan tes atau `pgsql` dengan kredensial PostgreSQL |
| `SESSION_SECURE_COOKIE` | Atur `true` jika dilayani lewat HTTPS di production |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Bootstrap administrator production sungguhan untuk `AdminUserSeeder` (kata sandi minimal 12 karakter) |
| `GEMINI_API_KEY` | Kunci Google AI Studio atau Gemini sisi server; jangan pernah di-commit atau diekspos ke browser. Kosong berarti balasan ramah "belum dikonfigurasi" |
| `GEMINI_MODEL` | Nama model Gemini, default `gemini-3.8-flash` |
| `AI_CHAT_ENABLED` | Kill switch darurat Aerion; atur `false` untuk menonaktifkan jawaban live sambil tetap menampilkan widget |
| `AI_USER_HARIAN`, `AI_GLOBAL_HARIAN` | Kuota harian per aktor (30) dan batas harian global (500) |
| `AI_COOLDOWN_DETIK`, `AI_CACHE_MENIT` | Jeda dalam detik (10) dan masa hidup cache jawaban dalam menit (60) |

## Deployment

Aplikasi live tersedia di [https://acterra.rexxscode.com](https://acterra.rexxscode.com). Repositori tidak menyertakan konfigurasi hosting khusus (`vercel.json`, `netlify.toml`, `Dockerfile`, atau workflow CI/CD), sehingga deployment mengikuti rilis Laravel dan Vite standar.

Aset frontend (`public/build`) tidak di-commit karena masuk `.gitignore`. Pastikan pipeline webhook atau skrip deployment selalu membangun ulang aset setelah `git pull`:

```bash
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan migrate --force
php artisan storage:link
php artisan optimize
```

Aktifkan kompresi gzip di Nginx atau web server lain untuk aset JS, CSS, JSON, dan SVG agar halaman lebih cepat dimuat. Setelah deploy, lakukan hard refresh browser jika service worker masih menyimpan aset lama.

Daftar periksa production:

1. Siapkan PHP 8.3+, Composer, Node.js 20+, dan basis data PostgreSQL.
2. Atur nilai `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://acterra.rexxscode.com`, `DB_CONNECTION=pgsql` beserta kredensial, `SESSION_SECURE_COOKIE=true`, dan `DEMO_MODE=false`. Untuk admin sungguhan, isi `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` sebelum seeding.
3. Instal dan build: `composer install --no-dev --optimize-autoloader`, `npm ci`, `npm run build`.
4. Siapkan storage dan basis data: `php artisan storage:link`, `php artisan migrate --force --seed`.
5. Cache konfigurasi, rute, dan view (misalnya `php artisan config:cache`, `php artisan route:cache`, `php artisan view:cache`) dan layani `public/` di balik HTTPS dengan web server seperti Nginx atau Apache.
6. Konfigurasi Aerion hanya di sisi server: atur `AI_CHAT_ENABLED=true` dan `GEMINI_API_KEY` di environment server, atau atur `AI_CHAT_ENABLED=false` untuk mematikan pemandu. Jangan commit `.env` atau kuncinya.
7. Verifikasi situs live: halaman publik, login dan demo, pengumpulan misi, paspor, tinjauan admin, serta satu pertanyaan ke Aerion.

## Perintah Verifikasi

```bash
npx tsc --noEmit              # pemeriksaan TypeScript strict
npx vite build                # bundel produksi Vite dan Tailwind
php -d memory_limit=256M artisan test
php vendor/bin/pint --test
```

Test suite berjalan pada basis data tes terisolasi yang dikonfigurasi di `phpunit.xml` dan mencakup autentikasi dan RBAC, header privasi, kontrol akses paspor publik, algoritma rekomendasi paspor, agregasi kolaborasi tim, alur misi, bukti pengajuan, penggabungan penguasaan bahasa, onboarding dan locale, pembaruan profil, serta Aerion (endpoint chat, kuota, jeda, rollback cache, pemetaan error, katalog khusus misi terbit, snapshot explorer aman, penolakan tool untuk tamu). Hasil lengkap terbaru: **179 tes, 179 lulus, 1.721 assertion** di 28 file feature (+2 file unit), sekitar 65 sampai 85 detik. Tes AI menggunakan `AerionAgent::fake(...)`; konektivitas Gemini live perlu diuji di server yang memiliki akses keluar dengan `AI_CHAT_ENABLED=true` dan `GEMINI_API_KEY` aktif.

## Struktur Proyek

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
│   ├── migrations/                # Skema termasuk avatar_path dan passport_is_public (tanpa tabel chat AI)
│   └── seeders/                   # MissionSeeder (12), PhraseCardSeeder (18), CommunitySeeder (6 tim, pengguna demo dan komunitas), AdminUserSeeder
├── resources/js/
│   ├── components/                # ai/ (AerionChatWidget, AerionMascot), auth/, brand/, home/, missions/, passport/, ui/
│   ├── hooks/                     # useOnlineStatus, useOfflineDraft, useSpeech, useTheme, usePageReveal
│   ├── i18n/                      # Kamus ID dan EN lengkap + useT()
│   ├── layouts/                   # AppLayout: header, dock mobile, pemilih tema, penanda offline, flight overlay
│   ├── lib/                       # helper gsap, transisi auth dan misi, utils
│   ├── pages/                     # Home, Auth/*, Onboarding, Missions/*, Passport/{Show,Public}, Profile, Teams/*, LanguageHub, Admin/Dashboard, Error
│   └── types/models.ts            # Interface TypeScript bersama
├── public/
│   ├── images/brand/              # SVG logo dan ikon asli Acterra
│   ├── sw.js                      # Service worker caching halaman shell publik saja
│   └── manifest.webmanifest
└── tests/
    ├── Feature/                   # 28 file feature test PHPUnit
    └── Unit/                      # 2 file unit test PHPUnit
```

## Pengungkapan Penggunaan AI

Acterra menggunakan AI dalam dua hal terpisah, yang diungkapkan di sini dan di proposal lomba:

- **Di dalam produk (Aerion).** Saat pengunjung mengirim pesan, Aerion meneruskan pesan, jendela percakapan sebelumnya yang singkat, locale terpilih, dan konteks misi terbit opsional ke Google Gemini melalui `laravel/ai`. Pengguna yang masuk juga memiliki akses ke dua tool baca-saja yang diizinkan: pencarian katalog misi terbit dan snapshot explorer aman miliknya sendiri. Tamu tidak mendapat tool. Aerion tidak pernah menulis konten chat ke basis data, kuota, jeda, dan cache memakai cache Laravel, dan widget tidak menyimpan riwayat chat di penyimpanan browser. `GEMINI_API_KEY` hanya berada di environment server dan tidak pernah di-commit.
- **Dalam pengembangan.** Tool AI membantu sintesis riset, penyusunan dokumen, scaffolding boilerplate, saran pengujian, dan review kode. Tim meninjau arsitektur, copy produk, tes, dan submission akhir. Tes AI otomatis memakai gateway palsu; uji asap Gemini live dilakukan terpisah di server dengan kunci yang aktif.

## Catatan Privasi dan Keamanan

- Berbagi paspor publik bersifat opt-in dan default-nya privat. Hanya field publik yang masuk allow-list yang dirender untuk halaman aktif; kode privat atau tidak dikenal mengembalikan 404.
- Bukti misi dampak disimpan di disk privat dan hanya dapat diakses pemilik serta mentor yang meninjau; respons privat memakai header `Cache-Control: no-store`.
- Sesi autentikasi diinvalidasi saat peran atau kredensial berubah; rute admin dilindungi middleware peran dan operasi tulis dibatasi laju.
- Lampiran bukti hanya dapat diunduh pemilik pengajuan atau admin, dengan validasi tipe JPG, PNG, WebP, atau PDF dan ukuran maksimal 5 MB.
- Batas laju Aerion: `throttle:ai-chat` 20 permintaan/menit per aktor ditambah kuota harian berbasis cache, batas global, jeda, dan kill switch yang dijelaskan di atas.
- Header keamanan, proteksi CSRF untuk perubahan state, dan keamanan seed dicakup tes feature serta didokumentasikan di [docs/security-audit-2026-12-24.md](docs/security-audit-2026-12-24.md).

## Catatan Tambahan

- Halaman autentikasi mempertahankan transisi terbang pesawat, dan kartu misi mempertahankan transisi sobekan tiket. Animasi memakai `useGSAP()` terbatas dengan cleanup dan penanganan reduced-motion; ScrollSmoother tidak digunakan.
- Latar animasi dioptimalkan untuk menjaga performa: jumlah partikel lebih sedikit, parallax hanya aktif di desktop dengan pointer halus, awan statis di layar kecil, dan transisi tema dibuat singkat.
- Tema (terang, gelap, sistem) disimpan lokal; preferensi bahasa mengikuti sesi Laravel dan rute locale.
- Data demo adalah data sampel hasil seed yang jelas, bukan data pelajar nyata. Jangan aktifkan `DEMO_MODE` di production publik.

---

## Tangkapan Layar

Tangkapan layar berikut diambil dari aplikasi Acterra yang berjalan lokal dengan data demo pada 28 Desember 2026 menggunakan Chromium headless. Tangkapan percakapan Aerion memakai respons `/ai/chat` simulasi untuk verifikasi visual, bukan jawaban Gemini live.

### Desktop

#### Beranda (`/`)

<img src="docs/screenshots/home.png" alt="Beranda Acterra" width="100%">

Hero, telemetri ekspedisi, pilar, misi pilihan, kartu bahasa, dan bagian `#tentang`.

#### Daftar Misi (`/missions`)

<img src="docs/screenshots/missions.png" alt="Halaman daftar misi Acterra" width="100%">

12 misi dwibahasa dengan pencarian dan filter pilar, kesulitan, durasi, serta jalur verifikasi.

#### Detail Misi (`/missions/campus-micro-action-plan`)

<img src="docs/screenshots/mission-detail.png" alt="Halaman detail misi Acterra" width="100%">

Langkah misi, kolom refleksi, unggah bukti, dan kontrol pengumpulan.

#### Paspor Saya (`/passport`)

<img src="docs/screenshots/passport.png" alt="Halaman paspor Acterra" width="100%">

Buku stempel, progres tier, progres pilar, dan akses Kartu Ringkasan siap cetak.

#### Peta Keseimbangan Pilar dan Misi Berikutnya

<img src="docs/screenshots/passport-balance.png" alt="Peta keseimbangan pilar dan misi berikutnya" width="100%">

Visualisasi keseimbangan pilar dan rekomendasi misi termudah yang belum dikerjakan dari pilar paling belum seimbang.

#### Paspor Publik (`/p/ACT-2026-0101`)

<img src="docs/screenshots/public-passport.png" alt="Halaman paspor publik Acterra" width="100%">

Paspor baca-saja opt-in dengan hanya field publik yang diizinkan.

#### Language Hub (`/language-hub`)

<img src="docs/screenshots/language-hub.png" alt="Halaman Language Hub Acterra" width="100%">

Kartu ungkapan dan budaya kurasi dengan pelafalan, konteks pemakaian, catatan budaya, dan kontrol penguasaan.

#### Kartu Komunitas Language Hub

<img src="docs/screenshots/language-hub-community.png" alt="Kartu komunitas Language Hub Acterra" width="100%">

Kartu buatan komunitas dengan identitas penulis, suka, serta aksi sunting dan hapus milik sendiri.

#### Papan Tim (`/teams`)

<img src="docs/screenshots/teams.png" alt="Halaman papan tim Acterra" width="100%">

Peringkat tim untuk total poin dan pertumbuhan 7 hari, filter negara, serta aksi gabung dan buat tim.

#### Detail Tim (`/teams/nusantara-bridges`)

<img src="docs/screenshots/team-detail.png" alt="Halaman detail tim Acterra" width="100%">

Identitas tim, ketua, anggota, kode undangan, dan aksi pengelolaan tim sesuai peran.

#### Profil Kolaborasi Tim

<img src="docs/screenshots/team-collaboration.png" alt="Profil kolaborasi tim Acterra" width="100%">

Sebaran sekolah dan negara, komposisi pilar, sorotan apresiasi, dan daftar kontribusi anggota.

#### Dasbor Mentor (`/admin`)

<img src="docs/screenshots/admin.png" alt="Dasbor mentor Acterra" width="100%">

Kartu KPI, antrean tinjauan pengajuan dengan pratinjau bukti privat, pengelolaan misi, dan log aktivitas.

#### Halaman Masuk (`/login`)

<img src="docs/screenshots/login.png" alt="Halaman masuk Acterra" width="100%">

Pintu masuk dan daftar dengan transisi terbang pesawat dan pintasan demo lokal opsional.

#### Widget Aerion

<img src="docs/screenshots/aerion-widget.png" alt="Widget Aerion Acterra" width="100%">

Modal chat aksesibel dengan maskot, pertanyaan cepat, penghitung karakter, dan permintaan no-store.

#### Contoh Percakapan Aerion

<img src="docs/screenshots/aerion-conversation.png" alt="Contoh percakapan Aerion Acterra" width="100%">

Respons `/ai/chat` simulasi untuk verifikasi visual gelembung chat dan saran cepat, bukan jawaban Gemini live.

### Seluler (390 x 844 px)

#### Beranda

<img src="docs/screenshots/home-mobile.png" alt="Beranda Acterra seluler" width="320">

#### Daftar Misi

<img src="docs/screenshots/missions-mobile.png" alt="Daftar misi Acterra seluler" width="320">

#### Paspor Saya

<img src="docs/screenshots/passport-mobile.png" alt="Paspor Acterra seluler" width="320">

#### Language Hub

<img src="docs/screenshots/language-hub-mobile.png" alt="Language Hub Acterra seluler" width="320">

#### Detail Tim

<img src="docs/screenshots/team-detail-mobile.png" alt="Detail tim Acterra seluler" width="320">

#### Widget Aerion

<img src="docs/screenshots/aerion-widget-mobile.png" alt="Widget Aerion Acterra seluler" width="320">

---

Acterra: *Make Actions Matter*. Dibuat oleh **Bismillah Juara** untuk IDN International Festival 2026.
