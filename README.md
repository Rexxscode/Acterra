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
  <img alt="198 tes lulus" src="https://img.shields.io/badge/tes-198%20lulus-2E7D32">
</p>

## Tim

| Anggota | Username GitHub | Peran |
|---|---|---|
| Muhamad Adzka Lainufar | [Rexxscode](https://github.com/Rexxscode) | Fullstack Developer |
| Ahsan Abdurrahman | [ahsanabraa](https://github.com/ahsanabraa) | Fullstack Developer |
| Fauzan Aji Wibisono | [morganaji17-gif](https://github.com/morganaji17-gif) | Fullstack Developer |

---

## Tentang Acterra

Acterra dibuat untuk **Web Design and Development Competition di IDN International Festival 2026**, dengan tema *Young Innovators, Global Explorers* (Technology, Language, Leadership) dan studi kasus **Explorer Passport**.

### Tautan Cepat

| Sumber | Tautan |
|---|---|
| Repositori publik | [github.com/Rexxscode/Acterra](https://github.com/Rexxscode/Acterra) |
| Website live | [acterra.rexxscode.com](https://acterra.rexxscode.com) |
| Video YouTube | [youtu.be/N95BrUPfK-E](https://youtu.be/N95BrUPfK-E?si=CqdzQ0RsUvVDQ7Bf) |

### Ringkasan Proyek

| Item | Keterangan |
|---|---|
| Produk | **Acterra**, paspor dampak digital terverifikasi untuk aksi nyata pelajar lintas sekolah |
| Tim | **Bismillah Juara**: Muhamad Adzka Lainufar, Ahsan Abdurrahman, Fauzan Aji Wibisono (Fullstack Developer) |
| Lomba | Web Design and Development Competition, IDN International Festival 2026 |
| Tema dan sub-tema | *Young Innovators, Global Explorers*: Technology, Language, Leadership |
| Pengguna | Tamu, explorer (`explorer`), ketua tim (`team_leader`), dan mentor/admin (`admin`) |
| Bahasa | Indonesia dan Inggris, termasuk seluruh konten misi dan Language Hub yang di-seed |
| Pemandu AI | **Aerion**, asisten dwibahasa baca-saja berbasis `laravel/ai` + Google Gemini |
| Basis data | PostgreSQL di production, MySQL untuk pengembangan lokal, SQLite untuk pengujian; tanpa tabel chat AI |

### Apa yang Dilakukan Acterra

Aksi pelajar sering terkubur di grup chat sehingga sekolah atau penilai beasiswa tidak dapat memeriksanya. Sebaliknya, aplikasi poin biasa memberi hadiah untuk klik dan membuat tim baru menyerah melawan skor tim lama. Acterra menjawab kedua masalah itu dengan paspor digital terverifikasi:

1. **Menemukan proyek yang relevan.** Kompas onboarding merekomendasikan tiga misi awal, dan katalog memuat 12 misi dwibahasa di pilar Technology, Language, dan Leadership dengan pencarian serta filter pilar, kesulitan, durasi, dan jalur verifikasi. Hero beranda menampilkan satu misi terbit per pilar yang diambil dari basis data, dan setiap misi di-seed dengan langkah nyata, panduan refleksi, dan syarat bukti.
2. **Bekerja lintas bahasa dan sekolah.** Seluruh antarmuka dan konten misi dapat berganti antara Bahasa Indonesia dan Inggris. Language Hub menyediakan 18 Phrase and Culture Card dengan pelafalan suara, konteks pemakaian, catatan budaya, dan pelacakan penguasaan yang digabungkan dari penyimpanan tamu setelah login, ditambah kartu komunitas.
3. **Mengumpulkan stempel yang kredibel.** Misi latihan langsung memberi stempel standar setelah checklist dan refleksi bermakna selesai. Misi dampak wajib berisi refleksi plus tautan bukti atau foto/PDF yang diunggah, lalu menunggu tinjauan mentor dan mendapat Verified Gold Stamp. Keduanya tampil sebagai stempel tinta di buku paspor bersama linimasa dan Kartu Ringkasan siap cetak.
4. **Berkolaborasi dan menunjukkan progres.** Tim dapat melintasi sekolah dan negara, dengan peringkat total poin dan pertumbuhan 7 hari (dihitung dari tanggal pemberian stempel), apresiasi antarteman, dan profil kolaborasi yang menampilkan sebaran sekolah/negara, keseimbangan pilar, serta sorotan apresiasi.
5. **Bertanya ke Aerion saat bingung.** Pemandu AI dwibahasa bernama **Aerion** (awan ramah) tersedia untuk tamu, explorer, ketua tim, dan admin di setiap halaman. Aerion menjawab pertanyaan tentang misi, stempel, Language Hub, dan tim dalam Bahasa Indonesia atau Inggris, serta progres pribadi untuk pengguna yang masuk. Aerion bersifat baca-saja: isi percakapan tidak pernah disimpan di basis data, kuota dan cache jawaban singkat berada di cache Laravel, dan admin dapat mematikan asisten dengan `AI_CHAT_ENABLED=false`.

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
| Basis data | PostgreSQL di production; MySQL untuk pengembangan lokal; SQLite untuk pengujian |
| Offline dan aksesibilitas | Service Worker (`public/sw.js`), Web Manifest, draf draf langkah di `localStorage`, kontras WCAG 2.1 AA, navigasi keyboard, `prefers-reduced-motion` |
| Deployment | Tencent Cloud |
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

Prasyarat: PHP 8.3+ dengan ekstensi Laravel umum (`pdo`, `pdo_mysql` untuk lokal, `pdo_pgsql` untuk production, `sqlite3` untuk pengujian, `mbstring`, `openssl`, `fileinfo`), Composer, Node.js 20+, dan npm.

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
#   DB_CONNECTION=mysql
#   DB_HOST=127.0.0.1
#   DB_PORT=3306
#   DB_DATABASE=acterra
#   DB_USERNAME=root
#   DB_PASSWORD=
# Opsional untuk pemandu AI Aerion (hanya di server; jangan pernah commit kuncinya):
#   AI_CHAT_ENABLED=true
#   AI_GUIDE_PROVIDER=gemini
#   GEMINI_API_KEY=your-local-gemini-key
#   GEMINI_MODEL=gemini-3.8-flash
#   AI_USER_HARIAN=30
#   AI_GUEST_HARIAN=10
php artisan key:generate
php artisan storage:link

# Siapkan basis data MySQL lokal (misalnya CREATE DATABASE acterra;)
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
| `DB_CONNECTION` dan `DB_*` | `mysql` untuk lokal, `sqlite` untuk pengujian, atau `pgsql` dengan kredensial PostgreSQL production |
| `SESSION_SECURE_COOKIE` | Atur `true` jika dilayani lewat HTTPS di production |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Bootstrap administrator production sungguhan untuk `AdminUserSeeder` (kata sandi minimal 12 karakter) |
| `GEMINI_API_KEY` | Kunci API sisi server untuk provider default Google AI Studio / Gemini; jangan pernah di-commit atau diekspos ke browser. Kosong berarti balasan ramah "belum dikonfigurasi". Provider lain membaca kuncinya masing-masing dari `config/ai.php` |
| `GEMINI_MODEL` | Nama model Gemini, default `gemini-3.8-flash` |
| `AI_CHAT_ENABLED` | Kill switch darurat Aerion; atur `false` untuk menonaktifkan jawaban live sambil tetap menampilkan widget |
| `AI_GUIDE_PROVIDER` | Kunci provider yang dipakai Aerion, dicocokkan dengan provider di `config/ai.php`; default `gemini` |
| `AI_USER_HARIAN`, `AI_GUEST_HARIAN`, `AI_GLOBAL_HARIAN` | Kuota harian: 30 per pengguna masuk, 10 per aktor tamu (hash sesi, IP, dan user agent), serta batas harian global (500) |
| `AI_COOLDOWN_DETIK`, `AI_CACHE_MENIT` | Jeda dalam detik (10) dan masa hidup cache jawaban dalam menit (60) |

### Deployment

Deployment production dijalankan di **Tencent Cloud** dengan rilis Laravel + Vite standar dan tersedia di [acterra.rexxscode.com](https://acterra.rexxscode.com). Repositori tidak menyertakan konfigurasi hosting khusus (`vercel.json`, `netlify.toml`, `Dockerfile`, atau workflow CI/CD).

Daftar periksa production:

1. Siapkan environment Tencent Cloud dengan PHP 8.3+, Composer, Node.js 20+, dan basis data PostgreSQL.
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

## Tangkapan Layar

Tangkapan layar berikut diambil dari aplikasi Acterra yang berjalan lokal dengan data demo pada 28 Desember 2026 menggunakan Chromium headless. Tangkapan percakapan Aerion memakai respons `/ai/chat` simulasi untuk verifikasi visual, bukan jawaban Gemini live.

### Desktop

#### Beranda (`/`)

<img src="docs/screenshots/home.png" alt="Beranda Acterra" width="100%">

Hero, telemetri ekspedisi, pilar, misi pilihan, kartu bahasa, dan bagian `#tentang`.

#### Katalog Misi (`/missions`)

<img src="docs/screenshots/missions.png" alt="Halaman katalog misi Acterra" width="100%">

12 misi dwibahasa dengan pencarian dan filter pilar, kesulitan, durasi, serta jalur verifikasi.

#### Detail Misi (`/missions/campus-micro-action-plan`)

<img src="docs/screenshots/mission-detail.png" alt="Halaman detail misi Acterra" width="100%">

Langkah misi, kolom refleksi, unggah bukti, dan kontrol pengumpulan.

#### Paspor Saya (`/passport`)

<img src="docs/screenshots/passport.png" alt="Halaman paspor Acterra" width="100%">

Buku stempel, progres tier, progres pilar, dan akses Kartu Ringkasan siap cetak.

#### Peta Keseimbangan Pilar dan Misi Berikutnya

<img src="docs/screenshots/passport-balance.png" alt="Peta keseimbangan pilar dan misi berikutnya Acterra" width="100%">

Visualisasi keseimbangan pilar dan rekomendasi misi termudah yang belum dikerjakan dari pilar paling belum seimbang.

#### Paspor Publik (`/p/ACT-2026-0101`)

<img src="docs/screenshots/public-passport.png" alt="Halaman paspor publik Acterra" width="100%">

Paspor baca-saja opt-in dengan hanya field publik yang diizinkan.

#### Language Hub (`/language-hub`)

<img src="docs/screenshots/language-hub.png" alt="Halaman Language Hub Acterra" width="100%">

Kartu ungkapan dan budaya kurasi dengan pelafalan, konteks pemakaian, catatan budaya, dan kontrol penguasaan.

#### Kartu Komunitas Language Hub

<img src="docs/screenshots/language-hub-community.png" alt="Kartu komunitas Language Hub Acterra" width="100%">

Kartu buatan komunitas dengan identitas penulis, suka, serta aksi sunting/hapus milik sendiri.

#### Papan Tim (`/teams`)

<img src="docs/screenshots/teams.png" alt="Halaman papan tim Acterra" width="100%">

Peringkat tim untuk total poin dan pertumbuhan 7 hari, filter negara, serta aksi gabung/buat tim.

#### Detail Tim (`/teams/nusantara-bridges`)

<img src="docs/screenshots/team-detail.png" alt="Halaman detail tim Acterra" width="100%">

Identitas tim, ketua, anggota, kode undangan, dan aksi pengelolaan tim sesuai peran.

#### Profil Kolaborasi Tim

<img src="docs/screenshots/team-collaboration.png" alt="Profil kolaborasi tim Acterra" width="100%">

Sebaran sekolah/negara, komposisi pilar, sorotan apresiasi, dan daftar kontribusi anggota.

#### Dasbor Mentor (`/admin`)

<img src="docs/screenshots/admin.png" alt="Dasbor mentor Acterra" width="100%">

Kartu KPI, antrean tinjauan submission dengan pratinjau bukti privat, pengelolaan misi, tab moderasi konten, dan log aktivitas.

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

#### Katalog Misi

<img src="docs/screenshots/missions-mobile.png" alt="Halaman katalog misi Acterra seluler" width="320">

#### Paspor Saya

<img src="docs/screenshots/passport-mobile.png" alt="Halaman paspor Acterra seluler" width="320">

#### Language Hub

<img src="docs/screenshots/language-hub-mobile.png" alt="Language Hub Acterra seluler" width="320">

#### Detail Tim

<img src="docs/screenshots/team-detail-mobile.png" alt="Halaman detail tim Acterra seluler" width="320">

#### Widget Aerion

<img src="docs/screenshots/aerion-widget-mobile.png" alt="Widget Aerion Acterra seluler" width="320">

---

Acterra: *Make Actions Matter*. Dibuat oleh **Bismillah Juara** untuk IDN International Festival 2026.
