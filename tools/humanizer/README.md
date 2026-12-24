# humanizer — persiapan untuk copy ACTERRA

Status: **siap dipakai; backlog P2/P3 sudah diterapkan 24 Des 2026** di branch
`feat/audit-hardening` setelah lampu hijau operator. Folder ini menyimpan panduan
adaptasi dan catatan keputusan supaya edit copy berikutnya tidak mengulang survei.

## Skill

| Item | Nilai |
| --- | --- |
| Lokasi global | `~/.config/opencode/skills/humanizer/SKILL.md` |
| Versi | 5.0.2 (MIT), satu file skill |
| Cakupan asli | prosa Inggris (26 pola AI-tell, mode review-only vs edit) |
| Adaptasi proyek | `acterra-voice-patterns.md` (padanan Indonesia + aturan brand) |
| Backlog review-only | `review-backlog.md` (temuan, belum diterapkan) |

Skill ini diuji di `books/acterra-playbook/test-prompts.json` sebagai decoy: prompt
copywriting murni harus memicu `humanizer`, bukan `acterra-playbook`.

## Permukaan copy yang jadi target

| Berkas | Isi | Prioritas |
| --- | --- | --- |
| `resources/js/i18n/en.ts` | seluruh UI copy Inggris (351 baris) | utama |
| `resources/js/i18n/id.ts` | padanan Indonesia; `TranslationSchema` mengikat key dari file ini | utama |
| `database/seeders/MissionSeeder.php` | judul/summary/langkah misi ID+EN | setelah operator setuju (konten terkurasi) |
| `database/seeders/PhraseCardSeeder.php` | phrase card + Culture Tip ID+EN | hati-hati: gaya percakapan sengaja |
| `README.md` | dokumen publik repo | sekunder |
| `docs/PRD.md`, `docs/brand.md` | dokumen internal/kompetisi | hanya jika diminta; angka, route, token warna, kontrak teknis dilindungi |

## Yang dilindungi (tidak boleh diubah humanizer)

- Tagline **"Make Actions Matter"**, nama **ACTERRA**, **The Terrace**, **Global Student Impact Passport**.
- Nama fitur/istilah produk: Expedition Compass, Impact Passport, Language Hub,
  Phrase & Culture Card, Culture Tip, Verified Gold Stamp, Standard/Practice Stamp,
  Instant Stamp, Dual-Track Verification, Explorer, Mentor, `admin_review`, `instant`.
- Angka dan klaim: 12 misi, 18 phrase card, 3 rekomendasi awal, 7 hari, 100 /
  200–250 / 250–300 poin, 5 MB, 20 karakter, WCAG 2.1 AA, Kohort 2026.
- Kode, key i18n, import, path, route, class Tailwind, blok kode, link target, metadata YAML.
- Aturan brand: amber `#F2A93B` tidak boleh jadi teks di atas putih; copy tidak boleh
  menawarkan hal yang melanggar aturan itu.
- Kutipan langsung dan nama diri (pakai persis).
- Klaim produk yang kontroversial (mis. metrik 7 hari, route admin) — humanizer tidak
  mengubah makna; selaraskan ke kode/PRD hanya setelah keputusan produk.

## Mode kerja

- **Sekarang (persiapan): review-only.** Temuan ada di `review-backlog.md`; file
  aplikasi tidak disentuh.
- **Saat eksekusi:** ikuti `SKILL.md` humanizer - baca file penuh dari disk, edit hanya
  prosa, pertahankan kode/format/angka, lalu bandingkan `en.ts` ↔ `id.ts` per key
  (kedua bahasa harus sepadan makna), dan jalankan `npm run typecheck`. Backlog P2/P3
  sudah diterapkan 24 Des 2026; lihat `review-backlog.md` bagian Status penerapan.

## Batas yang jujur

- `en.ts` (351 baris), `id.ts` (351 baris), dan `README.md` dibaca penuh pada review awal.
- `MissionSeeder.php` dan `PhraseCardSeeder.php` hanya dipindai kata stok/tanda pola,
  belum dibaca baris per baris.
- `docs/PRD.md` dan `docs/brand.md` belum direview untuk prosa; hanya dipindai kata kunci.
- Tidak ada perubahan tersisa dari backlog review awal; klaim "sudah dihumanize"
  dibatasi pada 17 item di `review-backlog.md`.
