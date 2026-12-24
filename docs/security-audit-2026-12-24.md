# Audit Keamanan ACTERRA — Claude-BugHunter

- **Tanggal:** 24 Desember 2026
- **Target:** Aplikasi ACTERRA (`D:\Projects\MY GITHUB\Acterra\acterra-apps`)
- **Stack:** Laravel 13, Inertia + React 19, Tailwind CSS v4, MySQL lokal
- **Metode:** Code review + pengujian dinamis lokal pada `http://127.0.0.1:8000`
- **Skill yang digunakan:** `bb-methodology`, `hunt-laravel`, `hunt-auth-bypass`, `hunt-idor`, `hunt-business-logic`, `hunt-file-upload`, `hunt-session`, `hunt-csrf`, `hunt-xss`, `hunt-sqli`, `hunt-spa-api`, `hunt-race-condition`, `triage-validation`
- **Baseline:** `php artisan test` — **65 passed, 491 assertions**
- **Status perubahan kode:** Perbaikan bug dikerjakan bertahap dan dicentang di checklist di bawah. File audit ini **tidak di-commit**.

## Checklist Perbaikan

- [x] **#1** Kredensial admin default dipublikasikan + demo admin switcher aktif di luar production — **Diperbaiki** (`config/demo.php`, `.env.example`, `CommunitySeeder`, `DatabaseSeeder`, `AdminUserSeeder`, `config/admin.php`, README, tests; verifikasi akhir seluruh suite: **90 passed, 635 assertions**; `pint --test`: passed)
- [x] **#2** Host Header Injection pada link reset password — **Diperbaiki** (`AppServiceProvider` reset URL dari `config('app.url')`, `URL::forceRootUrl`, `TrustHosts` middleware, regression test)
- [x] #3 Bukti upload tersimpan di disk publik dan bisa diakses tanpa login — **Diperbaiki** (disk privat `local`, route download terproteksi pemilik/admin, hapus lampiran lama saat resubmit, test `SubmissionEvidenceTest`: 12 passed)
- [x] #4 Ganti/reset password tidak mengakhiri sesi login lama — **Diperbaiki** (`AuthenticateSession`, rotasi `remember_token`, hapus session DB lain via `InvalidateUserSessionsAction`, throttle update profil, password minimal 8)
- [x] #5 Admin bisa submit misi lalu menyetujui pengajuannya sendiri — **Diperbaiki** (admin diblokir dari misi/tim, self-review ditolak di `ReviewSubmissionAction`, submission admin disembunyikan dari antrean review, test ditambah)
- [x] #6 Rate limit auth dipakai bersama semua route/user per IP — **Diperbaiki** (named limiter terpisah per aksi di `AppServiceProvider`, key IP + email untuk login/register/reset, bucket demo terpisah, test ditambah)
- [x] #7 Security headers standar tidak dikirim + `X-Powered-By` terekspos — **Diperbaiki** (middleware global `SecurityHeaders` dengan CSP nonce, HSTS, Permissions-Policy, hapus `X-Powered-By`, test `SecurityHeadersTest`: 4 passed)
- [x] #8 Race condition pada poin/team, submission, dan pembuatan slug/code — **Diperbaiki** (lock baris user/team/participation/submission, retry unique constraint, update points fresh, test unit retry + feature membership)

## Ringkasan Temuan

| # | Temuan | Severity | Status |
|---|---|---|---|
| 1 | Kredensial admin default dipublikasikan + demo admin switcher aktif di luar production | Tinggi | Diperbaiki |
| 2 | Host Header Injection pada link reset password | Tinggi | Diperbaiki |
| 3 | Bukti upload tersimpan di disk publik dan bisa diakses tanpa login | Sedang | Diperbaiki |
| 4 | Ganti/reset password tidak mengakhiri sesi login lama | Sedang | Diperbaiki |
| 5 | Admin bisa submit misi lalu menyetujui pengajuannya sendiri | Sedang | Diperbaiki |
| 6 | Rate limit auth dipakai bersama semua route/user per IP | Sedang–Rendah | Diperbaiki |
| 7 | Security headers standar tidak dikirim + `X-Powered-By` terekspos | Rendah | Diperbaiki |
| 8 | Race condition pada poin/team, submission, dan pembuatan slug/code | Rendah-Sedang | Diperbaiki |

---

## 1. [TINGGI] Kredensial admin default dipublikasikan + demo admin switcher aktif di luar production

**Lokasi:**
- `database/seeders/CommunitySeeder.php:21,112-115`
- `database/seeders/DatabaseSeeder.php`
- `README.md:35-37`
- `config/demo.php:16`
- `.env.example` (`APP_ENV=local`, `APP_DEBUG=true`)
- `app/Http/Controllers/DemoAuthController.php:18-38`

**Bukti dinamis:**
- `POST /login` dengan `mentor@acterra.demo` / `acterra2026` → `302 /admin`.
- `GET /admin` → `200`, component `Admin/Dashboard`, role `admin`.
- `POST /demo-login/admin` → `302 /admin`.
- `Hash::check('acterra2026', ...)` cocok untuk akun admin dan 17 user seeded lainnya.

**Dampak:**
Jika deployment memakai `.env.example` atau menjalankan `migrate --seed` di server publik, siapa pun dapat masuk sebagai admin/demo admin, menyetujui bukti, dan mengubah misi. Pada production murni endpoint demo mengembalikan 404, tetapi password admin seeded tetap berlaku bila `CommunitySeeder` dijalankan.

**Rekomendasi:**
- Jangan seed akun demo di production.
- Buat password admin unik lewat env/random saat seeding.
- Set `APP_ENV=production`, `APP_DEBUG=false`, `DEMO_MODE=false`, `SESSION_SECURE_COOKIE=true`.
- Hapus kredensial admin dari README publik atau tandai jelas hanya untuk demo lokal.

**Perbaikan (24 Desember 2026):**
- `config/demo.php`: switcher sekarang opt-in eksplisit via `DEMO_MODE=true` (default `false`).
- `.env.example`: default `APP_ENV=production`, `APP_DEBUG=false`, `DEMO_MODE=false`, plus variabel opsional `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- `CommunitySeeder`: tidak ada lagi password bersama `acterra2026`; password di-generate acak per seed run (`Str::password(32)`).
- `DatabaseSeeder`: `CommunitySeeder` dilewati di production kecuali `DEMO_MODE=true`; `AdminUserSeeder` membuat admin dari env dengan validasi email dan password minimal 12 karakter.
- `README.md`: kredensial default dihapus dari tabel demo; instruksi setup lokal menjelaskan `DEMO_MODE=true` dan admin bootstrap.
- Test: `SeedSecurityTest` baru (8 test) + update `AuthPasswordTest`, `ProfileTest`, `ActerraFlowTest`, `phpunit.xml` (`DEMO_MODE=false`).
- `.env` lokal (ignored) ditambahkan `DEMO_MODE=true` agar switcher demo lokal tetap berfungsi.
- **Catatan operasional:** database lokal/dev yang sudah ter-seed masih menyimpan hash password lama `acterra2026`; rotasi/re-seed database tersebut diperlukan. Jangan jalankan `migrate:fresh` pada data yang berharga.

---

## 2. [TINGGI] Host Header Injection pada link reset password

**Lokasi:**
- `app/Http/Controllers/AuthController.php:100-109`
- `bootstrap/app.php:19-28` (tidak ada `TrustHosts` yang dikonfigurasi)
- `vendor/laravel/framework/src/Illuminate/Auth/Notifications/ResetPassword.php` (`url(route(..., false))`)

**Bukti dinamis:**
- Kirim `POST /forgot-password` dengan header `Host: evil.example` untuk email `raka@acterra.demo`.
- Log mail mencatat URL reset:

```text
http://evil.example/reset-password/<token>?email=raka%40acterra.demo
```

- Token aktif dari probe sudah dihapus dari `password_reset_tokens`.

**Dampak:**
Penyerang dapat membuat email reset korban berisi link ke domain penyerang. Jika korban membuka link tersebut, token reset bocor ke penyerang dan akun dapat diambil alih.

**Rekomendasi:**
- Set `ResetPassword::createUrlUsing()` menggunakan `config('app.url')`.
- Panggil `URL::forceRootUrl(config('app.url'))` atau konfigurasi `TrustHosts`/allowlist domain.
- Pastikan reverse proxy memvalidasi header Host.
- Wajibkan HTTPS untuk link reset.

**Perbaikan (24 Desember 2026):**
- `AppServiceProvider`: `ResetPassword::createUrlUsing()` membangun link reset dari `config('app.url')` + path relatif route, jadi header `Host` tidak lagi memengaruhi link di email.
- `URL::forceRootUrl(config('app.url'))` + `forceScheme('https')` saat `APP_URL` HTTPS agar URL absolut yang di-generate konsisten.
- `bootstrap/app.php`: middleware `TrustHosts` diaktifkan untuk deployment non-local.
- Regression test ditambahkan di `AuthPasswordTest`: request dengan `Host: evil.example` tetap menghasilkan link reset ke `APP_URL` yang dikonfigurasi.
- **Verifikasi:** `php artisan test` — **74 passed, 512 assertions**; `pint --test`: passed.

---

## 3. [SEDANG] Bukti upload tersimpan di disk publik dan bisa diakses tanpa login

**Lokasi:**
- `app/Actions/CompleteOrSubmitMissionAction.php:101` (`store('evidence', 'public')`)
- `app/Http/Controllers/MissionController.php:143`
- `app/Http/Controllers/Admin/DashboardController.php:29`
- `public/storage` (junction ke `storage/app/public`)

**Bukti dinamis:**
- Akun admin temp mengirim submission pada misi `admin_review` `ACT-TECH-03`.
- File tersimpan di `storage/app/public/evidence/<hash>.pdf`.
- `GET /storage/evidence/<hash>.pdf` tanpa autentikasi → **HTTP 200**.
- File probe sudah dihapus dan transaksi DB sudah di-rollback.

**Dampak:**
Bukti tugas siswa (foto/PDF sekolah) dapat diakses siapa pun yang memiliki URL. Tidak ada pengecekan kepemilikan atau role. File lama juga tidak dihapus saat revisi/resubmit sehingga menumpuk dan tetap publik.

**Rekomendasi:**
- Simpan di disk privat (`local`).
- Tambahkan route download yang memeriksa `auth` + pemilik/admin.
- Sajikan via `response()->file()` atau stream.
- Hapus attachment lama saat revisi/resubmit.
- Tambahkan test bahwa akses tanpa login harus 403/404.

**Perbaikan (24 Desember 2026):**
- `CompleteOrSubmitMissionAction`: lampiran baru disimpan di disk privat `local` (`storage/app/private/evidence`), bukan `public`.
- `SubmissionController@attachment` + route `GET /submissions/{submission}/attachment`: guest dan user lain mendapat **403**, hanya pemilik submission atau admin yang bisa mengunduh file.
- Serialisasi `attachment_path` di `MissionController` dan `Admin/DashboardController` sekarang memakai route download terproteksi, bukan `/storage/...`.
- Lampiran lama dihapus dari disk dan referensinya dibersihkan saat submission revisi/resubmit.
- Test: `SubmissionEvidenceTest` mencakup penyimpanan privat, akses pemilik/admin/guest/user lain, dan pembersihan file lama.
- **Catatan operasional:** file lama yang sudah telanjur ada di `storage/app/public/evidence` tetap perlu dibersihkan/dimigrasikan manual saat deployment.

---

## 4. [SEDANG] Ganti/reset password tidak mengakhiri sesi login lama

**Lokasi:**
- `app/Http/Controllers/ProfileController.php:17-53`
- `app/Http/Controllers/AuthController.php:126-166`
- `routes/web.php:56`
- `bootstrap/app.php` (tanpa `AuthenticateSession`)

**Bukti dinamis:**
- Dua sesi login sebagai temp user.
- Password diubah melalui `PATCH /profile` di sesi A.
- Sesi B masih dapat mengakses `GET /passport` → **200**.
- Password lama sudah tidak cocok, password baru sudah aktif.
- `PATCH /profile` tidak memiliki throttle; batas password masih `min:6`.

**Dampak:**
Session atau remember-cookie yang dicuri tetap hidup walaupun korban mengganti atau me-reset password.

**Rekomendasi:**
- Rotasi `remember_token`.
- Hapus session milik user selain session saat ini, atau aktifkan `AuthenticateSession`.
- Invalidasi semua session saat reset password.
- Tambahkan throttle pada update profil.
- Naikkan kebijakan password minimal (misal 8–12 karakter).

**Perbaikan (24 Desember 2026):**
- Middleware `AuthenticateSession` diaktifkan di grup `web`, sehingga session lama otomatis logout saat hash password berubah.
- `InvalidateUserSessionsAction`: merotasi `remember_token` dan menghapus baris `sessions` milik user lain (kecuali session saat ini saat ganti password) pada driver database.
- `ProfileController` dan `AuthController@resetPassword`: memanggil invalidasi session; ganti password juga me-regenerate session saat ini.
- Route `PATCH /profile` diberi named throttle `profile-update`; password minimal dinaikkan dari 6 menjadi 8 karakter di validasi dan input frontend.
- Test: `ProfileTest` + `AuthPasswordTest` mencakup session basi, rotasi remember token, hapus session DB, dan penolakan password pendek.

---

## 5. [SEDANG] Admin bisa submit misi lalu menyetujui pengajuannya sendiri

**Lokasi:**
- `routes/web.php:60-62` (route misi hanya dilindungi `auth`)
- `app/Actions/ReviewSubmissionAction.php:35-63`
- `app/Http/Controllers/Admin/ReviewController.php:14-48`
- `app/Http/Controllers/Admin/MissionController.php:24` (`points` maksimal 1000)

**Bukti dinamis:**
- Akun admin temp mengirim submission pada misi `admin_review` `ACT-TECH-03`.
- Admin yang sama menyetujui submission tersebut.
- Hasil: `reviewer_id == explorer_id`, status `approved`, stamp `verified_gold` dibuat, admin mendapat **200 poin**.
- Seluruh perubahan DB sudah di-rollback.

**Dampak:**
Separation of duties hilang. Admin/demo admin bisa memanipulasi leaderboard, poin, dan stamp tanpa review independen. Admin juga bisa membuat misi instant 1000 poin, mengerjakannya, dan bergabung ke tim.

**Rekomendasi:**
- Tolak approval jika reviewer adalah pemilik submission.
- Larang akun admin/mentor ikut misi atau bergabung ke tim.
- Catat dan audit perubahan poin oleh admin.
- Pertimbangkan review berpasangan untuk aksi admin.

**Perbaikan (24 Desember 2026):**
- `ReviewSubmissionAction`: reviewer yang sama dengan pemilik submission ditolak untuk semua keputusan review dengan `ValidationException` (ditampilkan sebagai error di dashboard).
- Admin diblokir dari start/toggle step/submit misi (`ParticipationController`, `SubmissionController`, `CompleteOrSubmitMissionAction`) dan dari create/join/leave tim (`JoinOrCreateTeamAction`).
- `Admin/DashboardController` menyembunyikan submission milik admin sendiri dari antrean review.
- Test: `SubmissionEvidenceTest` mencakup admin ditolak ikut misi dan self-approval legacy; `TeamMembershipTest` mencakup admin ditolak ikut tim.

---

## 6. [SEDANG–RENDAH] Rate limit auth dipakai bersama semua route dan semua user per IP

**Lokasi:**
- `routes/web.php:25-26,39-49`
- `vendor/laravel/framework/src/Illuminate/Routing/Middleware/ThrottleRequests.php:223-228`

**Bukti dinamis:**
- 5 kali `POST /demo-login/explorer_id` dari guest (fresh session).
- Kemudian `POST /login` dengan kredensial admin valid → **429**.
- Request sukses tetap dihitung sebagai hit.

**Penyebab:**
Route memakai inline `throttle:5,1` / `throttle:10,1`. Key limiter dibentuk dari `route->getDomain().'|'.$ip` tanpa nama route atau aksi, sehingga semua route berbagi counter yang sama.

**Dampak:**
Satu orang dapat mengunci semua endpoint auth untuk IP/NAT sekolah dengan 5 request. Di belakang proxy tanpa konfigurasi trusted proxy yang benar, semua user dapat berbagi IP proxy dan saling mengunci.

**Rekomendasi:**
- Definisikan named limiter terpisah per aksi di `AppServiceProvider` (login, register, forgot, reset, demo).
- Gunakan kombinasi IP + email/action pada key.
- Konfigurasi trusted proxy dengan benar.
- Jangan berbagi bucket demo-login dengan login.

**Perbaikan (24 Desember 2026):**
- Named limiter di `AppServiceProvider`: `login`, `register`, `password-email`, `password-reset`, `demo-login`, dan `profile-update`.
- Bucket login/register/reset memakai kombinasi email (lowercase) + IP; bucket `demo-login` terpisah per IP.
- Route di `routes/web.php` memakai named limiter tersebut, bukan inline `throttle:5,1` bersama.
- Test: `AuthPasswordTest` memastikan bucket demo tidak memblokir login dan bucket login ter-scope per email.
- **Catatan operasional:** konfigurasi trusted proxy tetap perlu disesuaikan saat deploy di balik reverse proxy.

---

## 7. [RENDAH] Security headers standar tidak dikirim + `X-Powered-By` terekspos

**Lokasi:**
- `bootstrap/app.php:19-28` (tidak ada middleware security headers)
- `public/.htaccess` (tidak menambahkan header keamanan)

**Bukti dinamis (`GET /`):**
- `X-Frame-Options`: tidak ada
- `X-Content-Type-Options`: tidak ada
- `Referrer-Policy`: tidak ada
- `Content-Security-Policy`: tidak ada
- `Permissions-Policy`: tidak ada
- `Strict-Transport-Security`: tidak ada
- `X-Powered-By: PHP/8.3.28` terekspos

**Dampak:**
Halaman admin dapat di-frame untuk clickjacking (misal approve/ubah misi), MIME sniffing, referrer leak, dan versi PHP terekspos.

**Rekomendasi:**
Tambahkan middleware global untuk:
- `X-Frame-Options: DENY` atau CSP `frame-ancestors 'none'`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`
- `Strict-Transport-Security` saat HTTPS

Matikan `expose_php` atau hapus header `X-Powered-By`.

**Perbaikan (24 Desember 2026):**
- Middleware global `App\Http\Middleware\SecurityHeaders` (di-prepend di `bootstrap/app.php`) menambahkan:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` (kamera, mikrofon, geolokasi, payment, usb, dll. dimatikan)
  - `Content-Security-Policy` dengan nonce per-request untuk script; `style-src 'self' 'unsafe-inline'` untuk font/animasi inline; `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`; origin Vite dev/HMR hanya diizinkan saat environment `local` dan file `public/hot` ada.
  - `Strict-Transport-Security` hanya saat request HTTPS.
- `X-Powered-By` dihapus dari response headers dan via `header_remove()`; `public/.htaccess` juga menambahkan `Header always unset X-Powered-By`.
- Nonce dibagikan ke Vite (`Vite::useCspNonce`) dan script payload Inertia di `resources/views/app.blade.php` sehingga tidak perlu `'unsafe-inline'` untuk script.
- Test: `SecurityHeadersTest` mencakup header keamanan, nonce CSP pada payload Inertia + tag Vite, HSTS hanya HTTPS, dan header pada response error.

---

## 8. [RENDAH–SEDANG — CODE REVIEW] Race condition

Belum direproduksi dinamis karena dev server single-thread, tetapi terlihat jelas dari kode:

### 8.1 Poin tim / membership
- **Lokasi:** `app/Actions/JoinOrCreateTeamAction.php:15-103,126-131`
- `join/leave/create` tidak mengunci row `User`/`Team`.
- Dua request join bersamaan dapat menambah poin user ke dua tim atau double-increment poin tim.
- `detach()` mengurangi poin berdasarkan model yang mungkin sudah basi.

### 8.2 Duplicate submission
- **Lokasi:** `app/Actions/CompleteOrSubmitMissionAction.php:29`
- Memakai `Participation::firstOrCreate` tanpa `lockForUpdate`.
- Submit bersamaan dapat membuat dua submission duplikat. Stamp tetap dibatasi unique constraint, tetapi data review bisa dobel.

### 8.3 Pembuatan slug/code misi dan tim
- **Lokasi:** `app/Http/Controllers/Admin/MissionController.php`, `app/Actions/JoinOrCreateTeamAction.php`
- Pola cek-lalu-insert untuk slug/code dapat menabrak unique constraint saat dua request bersamaan dan menghasilkan 500.

**Rekomendasi:**
- Gunakan `lockForUpdate()` pada row user/team/participation di dalam transaksi.
- Gunakan update atomik dengan kondisi.
- Tangani `UniqueConstraintViolationException` dengan retry.
- Tambahkan test konkurensi pada deployment multi-worker.

**Perbaikan (24 Desember 2026):**
- Trait `App\Support\RetriesOnUniqueViolation` menangani retry transaksi saat terjadi `UniqueConstraintViolationException` (maksimal 5 percobaan).
- `JoinOrCreateTeamAction`: lock baris `User` dan baris `Team` (diurutkan berdasarkan ID untuk menghindari deadlock) sebelum `join`/`leave`/`create`; poin dihitung dari model yang sudah di-lock; `detach` memakai nilai team/user terbaru; pembuatan slug tim di-retry saat unique violation.
- `CompleteOrSubmitMissionAction`: lock baris `User` lalu `Participation` (`lockForUpdate`), buat participation dengan retry saat race insert, sehingga submit bersamaan tidak membuat submission duplikat; increment poin user/team dan stamp memakai state terbaru yang di-lock.
- `ReviewSubmissionAction`: lock `Submission`, lalu `User` dan `Team` saat approval; retry untuk unique constraint stamp; mencegah double increment poin.
- `ParticipationController`: `start` dan `toggleStep` memakai retry unique constraint; toggle step mengunci baris participation dalam transaksi.
- `Admin\MissionController@store`: pembuatan kode, slug, dan stamp code dibungkus retry unique constraint di sekitar transaksi.
- Test: `RetriesOnUniqueViolationTest` (unit retry), `TeamMembershipTest` (join/leave memakai poin fresh meski model pemanggil basi); test alur yang ada tetap lulus.
- **Catatan operasional:** test konkurensi multi-worker nyata tetap disarankan saat deployment (misalnya dengan MySQL/PostgreSQL dan beberapa worker).

---

## Hardening dan Catatan Lain

### Dependency audit
- `composer audit`: 1 advisory medium — `league/commonmark` 2.10.15, **GHSA-3jp3-hwvj-8g9p / PKSA-pfdn-kcbw-n4m7** (Markdown DoS).
- Tidak ditemukan pemakaian markdown di app saat ini, tetapi tetap update ke versi patched (>= 2.11.1) saat kompatibel.
- `npm audit --omit=dev`: 0 vulnerabilities.

### Privasi data tim publik
`/teams` dan `/teams/{slug}` menampilkan nama, sekolah, negara, role, poin, dan pesan apresiasi anggota tanpa login (`TeamController.php:15-35,135-156`). Ini kemungkinan desain leaderboard, tetapi perlu ditinjau untuk data anak/sekolah.

### Password dan verifikasi
- Password minimal sudah dinaikkan menjadi 8 karakter (server & frontend) pada #4.
- Belum ada email verification.
- Pertimbangkan breached-password check dan verifikasi email.

### Deployment
`.env.example` sudah diubah ke default production-safe (`APP_ENV=production`, `APP_DEBUG=false`, `DEMO_MODE=false`) pada #1; tetap pastikan nilai `.env` server di-override dan `SESSION_SECURE_COOKIE=true` saat HTTPS.

### Inertia DevTools
Header `X-Inertia-Devtools-Id` yang terlihat saat probe lokal berasal dari `inertiajs/inertia-laravel` v3.8.0. Fitur ini dibatasi untuk environment lokal, jadi bukan temuan production.

---

## Pengecekan yang Tidak Menemukan Celah

- **XSS:** React melakukan escaping; tidak ditemukan `dangerouslySetInnerHTML`; Inertia JSON memakai `JSON_HEX_TAG`.
- **SQL Injection:** Search memakai parameter binding.
- **IDOR:** Submission/participation/team appreciation sudah dicek kepemilikan; admin route dilindungi role middleware.
- **CSRF:** Middleware web aktif.
- **Mass assignment:** Controller memakai data tervalidasi; `User::create` register memaksa role `explorer`.
- **Open redirect:** `//evil.example`, `https://evil.example`, `%2F%2Fevil.example` ditolak; `/\evil.example` hanya menghasilkan Location same-host.
- **`.env` via HTTP:** 404.
- **URL validation:** `javascript:`, `data:`, dan `//evil.com` ditolak; React juga memblokir `javascript:` pada href.

---

## Kebersihan Probe

- Semua perubahan DB dari probe dinamis sudah di-rollback.
- File bukti upload probe sudah dihapus.
- Token reset password probe sudah dihapus dari `password_reset_tokens`.
- Cache throttle sudah dibersihkan.
- Server probe `127.0.0.1:8000` sudah dihentikan.
- Working tree aplikasi tetap bersih; file audit ini tidak di-commit.
