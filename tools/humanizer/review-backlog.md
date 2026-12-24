# Backlog review-only — humanizer

Status: **diterapkan 24 Des 2026 di branch `feat/audit-hardening`.** Semua usulan P2 dan
P3 sudah masuk ke `resources/js/i18n/en.ts`, `resources/js/i18n/id.ts`, dan `README.md`
dengan lampu hijau operator. Nomor baris mengacu pada file saat review awal (24 Des 2026).
Skill `humanizer` 5.0.2; pola merujuk bab di `SKILL.md` (`1` = not X but Y, dst.).

## Status penerapan

| # | Status | Catatan |
| --- | --- | --- |
| 1 | diterapkan | `about.p4Desc` versi baru |
| 2 | diterapkan | `about.p2Desc` EN tanpa `&`, "for momentum" dihapus |
| 3 | diterapkan | `about.p5Desc` EN dirapikan ke standar kontras |
| 4 | diterapkan | paritas EN/ID: klaim teknologi & bahasa disamakan |
| 5 | diterapkan | `about.p1Desc` ID |
| 6 | diterapkan | `about.p2Desc` ID kini menyebut syarat bukti |
| 7 | diterapkan | `about.p5Desc` ID |
| 8 | diterapkan | `teams.subtitle` EN + ID disamakan ke klaim terverifikasi mentor |
| 9 | diterapkan | istilah dipilih: "Mentor & Coordinator Dashboard" |
| 10 | diterapkan | `passport.tierLadderTitle` ID & EN |
| 11 | dipertahankan | kontras produk `about.headline` sengaja tidak diubah |
| 12 | diterapkan | `common.demoSwitchHint` → "full flow" |
| 13 | diterapkan | `home.pillarsDesc` EN + ID tanpa "always/selalu" dan "newcomers" |
| 14 | diterapkan | `onboarding.subtitle` EN |
| 15 | diterapkan | `home.subheadline` ID: "menaklukkan" → "menjalankan" |
| 16 | diterapkan | `admin.title` ID → "Dasbor Mentor & Koordinator" |
| 17 | diterapkan | kalimat disclosure README dirapikan |

Cakupan review awal: `resources/js/i18n/en.ts` (351 baris), `resources/js/i18n/id.ts`
(351 baris), `README.md` (99 baris) dibaca penuh. `database/seeders/*.php` hanya
dipindai kata kunci. `docs/PRD.md` dan `docs/brand.md` tidak direview untuk prosa.

## Prioritas P2 — kandidat edit saat disetujui

| # | File:baris | Key / teks | Pola | Kenapa | Arah usulan |
| --- | --- | --- | --- | --- | --- |
| 1 | `resources/js/i18n/en.ts:125` | `about.p4Desc` — "Culture Tips directly tackle cross-border communication anxiety, not just vocabulary." | 1 (not X but Y) | Kontras "not just vocabulary" sudah tersirat dari kalimat sebelumnya; "directly tackle" agak sales. | "Culture Tips cover the context behind each phrase, including the fear of getting the tone wrong." |
| 2 | `resources/js/i18n/en.ts:121` | `about.p2Desc` — "award instant stamps for momentum" + `&` | 13/16 ringan + konsistensi tanda | "for momentum" kata jualan; `&` campur dengan "and" di file yang sama. | "Warm-up missions award instant stamps, while impact missions require evidence and mentor review for Gold Stamps." |
| 3 | `resources/js/i18n/en.ts:127` | `about.p5Desc` — "Built to WCAG 2.1 AA contrast, full keyboard navigation, and automatic local draft backup…" | kejelasan (bukan AI-tell) | Frasa "Built to WCAG 2.1 AA contrast" tidak gramatikal (kontras bukan standar); kalimat 23 kata. | "Built to WCAG 2.1 AA contrast standards, with full keyboard navigation and automatic local draft backup for weak mobile networks." |
| 4 | `resources/js/i18n/en.ts:89-90` | `home.pillarTechDesc` / `pillarLangDesc` | paritas makna | EN "community web prototypes" vs ID "prototipe solusi lokal"; EN "Full ID/EN localization" vs ID "Antarmuka dwibahasa ID/EN". "with confidence" klausa manfaat ringan. | Samakan klaim kedua bahasa; putuskan apakah "full localization" atau "bilingual interface" yang benar. |
| 5 | `resources/js/i18n/id.ts:117` | `about.p1Desc` — "Poin hanyalah penanda langkah; bukti nyata dan refleksi adalah inti pengakuan." | 3 (sayings that sound deep) | "adalah inti pengakuan" abstrak dan terdengar aforisme. | "Poin hanya menandai langkah. Yang diakui adalah bukti nyata dan refleksinya." |
| 6 | `resources/js/i18n/id.ts:119` | `about.p2Desc` — "Misi pemanasan memberi stempel instan agar lancar memulai, sedangkan misi dampak nyata memerlukan ulasan mentor untuk Stempel Emas." | 11/paritas | "agar lancar memulai" janggal; kalimat ini **menghilangkan syarat bukti** yang ada di EN ("require evidence & mentor review"). | "Misi pemanasan memberi stempel instan, sedangkan misi dampak memerlukan bukti dan ulasan mentor untuk Stempel Emas." |
| 7 | `resources/js/i18n/id.ts:125` | `about.p5Desc` — "Dirancang memenuhi kontras WCAG 2.1 AA, navigasi keyboard, dan penyimpanan draf lokal saat koneksi melambat." | 11 + kejelasan | "memenuhi kontras" salah kolokasi; subjek hilang wajar untuk UI, tapi objeknya kacau. | "Dirancang memenuhi standar kontras WCAG 2.1 AA, navigasi keyboard penuh, dan penyimpanan draf lokal saat sinyal lemah." |
| 8 | `resources/js/i18n/en.ts:268` | `teams.subtitle` — "Join students across schools and countries to accelerate verified impact together" | 13/16 | "accelerate verified impact together" klaim kabur; "together" pengisi. | "Join students from other schools and countries to work on missions that get mentor-verified." |
| 9 | `resources/js/i18n/en.ts:296` + `id.ts:294` | `admin.title` — "Mentor & Coordinator Tower" / "Dashboard Mentor & Koordinator" | metafora / terminologi | "Tower" tidak dijelaskan di UI lain; ID mencampur "Dashboard" Inggris. Cek apakah istilah resmi PRD. | Putuskan satu istilah: mis. "Mentor & Coordinator Dashboard" / "Dasbor Mentor & Koordinator". |
| 10 | `resources/js/i18n/id.ts:214` | `passport.tierLadderTitle` — "Jalur Tingkat Visa" | kejelasan | "Visa" tidak muncul di label lain (tier = Penjelajah Muda / Navigator Dampak / Kapten Ekspedisi). | "Tingkatan Penjelajah" atau "Jalur Tingkat Penjelajah". |

## Prioritas P3 — judgment / ringan

| # | File:baris | Teks | Pola | Catatan |
| --- | --- | --- | --- | --- |
| 11 | `en.ts:115` + `id.ts:113` | `about.headline` — "…instead of a shallow points app" / "…bukan sekadar papan poin" | 1 (not X but Y) | Bisa jadi posisi produk yang disengaja (poin vs dampak). Pertahankan kalau operator memang mau kontras itu; kalau tidak, ganti ke rumusan positif. |
| 12 | `en.ts:43` | `common.demoSwitchHint` — "test the full journey" | 12 (stock) | Domain sudah memakai "expedition"; "journey" muncul beberapa kali (`howItWorksTitle` "Journey"). Konsisten atau ganti "full flow". |
| 13 | `en.ts:88` | `home.pillarsDesc` — "so newcomers always know where to begin" | 13 ringan | "always" absolut; "newcomers" tidak ada di ID. |
| 14 | `en.ts:154` | `onboarding.subtitle` — "to map your first 3 recommended missions" | kejelasan | "map" sebagai kata kerja janggal; "get your first 3 recommended missions" lebih lugas. |
| 15 | `id.ts:75` | `home.subheadline` — "untuk menaklukkan misi teknologi…" | 16 ringan | "menaklukkan misi" dramatis; mungkin bagian voice ekspedisi. |
| 16 | `id.ts:294` | `admin.title` — "Dashboard Mentor & Koordinator" | terminologi | Lihat #9. |

## Prioritas P2 — README

| # | File:baris | Teks | Pola | Catatan |
| --- | --- | --- | --- | --- |
| 17 | `README.md:99` | "The team reviewed and owns every architectural decision, copy check, test result, and final curation." | 6 (triad) + 13 ("every") | Kalimat disclosure kompetisi; jangan diubah tanpa persetujuan operator. Kalau boleh: "The team reviewed the architecture, copy, tests, and final submission." |

Yang sengaja **tidak** diusulkan:

- Em dash di `PhraseCardSeeder.php` (baris 33, 63, 104–105, 137, 146–147, 173, 183):
  gaya ucapan asli; pola 8 *weak alone*.
- `README.md:12-16` — daftar tiga gap dengan label bold: tiga itemnya nyata dan
  membedakan fitur, bukan hiasan (pola 19 tidak berlaku).
- `MissionSeeder.php:234` — "so everyone contributes meaningfully": "meaningfully"
  kosong ringan, tapi konten misi terkurasi; tidak diusulkan untuk edit cepat.
- Semua angka, nama fitur, tagline, dan key i18n: dilindungi.

## Ringkasan

- 10 kandidat P2 (termasuk 2 paritas EN/ID dan 1 judul admin lintas bahasa).
- 6 kandidat P3 ringan.
- 1 kandidat README (kalimat disclosure, butuh izin).
- 0 perubahan file. Total file yang dibaca penuh: 3 (`en.ts`, `id.ts`, `README.md`).
