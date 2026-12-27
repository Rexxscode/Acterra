# Acterra · Brand & Logo Guidelines

> **The Terrace** · *Global Student Impact Passport · Make Actions Matter*

Logo Acterra adalah huruf **A** geometris yang kaki kirinya menanjak dalam **tiga teras** (*act + terra*): aksi nyata yang naik setahap demi setahap, tiga pilar misi (Technology, Language, Leadership), dan bukti dampak yang tercatat di paspor.

---

## 1. Anatomi

| Elemen | Konstruksi |
|---|---|
| **Simbol (The Terrace-A)** | Canvas `256 × 256`, satu path `fill-rule="evenodd"`. Sudut luar: `M128 40 L212 216 H44 V156 H70 V98 H96 V40 Z`. Counter (lubang): `M128 82 L152 172 H104 Z` (sisi miring 15°). |
| **Wordmark** | `Manrope 600` (SIL Open Font License), di-*outline* ke path vektor, tanpa `<text>`, tanpa dependensi font. |
| **Horizontal lockup** | Simbol The Terrace-A di samping wordmark `Acterra` · viewBox `818 × 256`. |
| **Stacked lockup** | Simbol di atas wordmark `Acterra` · viewBox `512 × 380`. |
| **App icon / favicon** | Teras-A putih di atas tile Deep Navy membulat (`rx 56/256`), terbaca di 16 px. |

Semua file SVG final bebas raster, filter, mask, dan teks hidup.

---

## 2. Palet Warna

| Peran | Nama | Hex | Pemakaian logo |
|---|---|---|---|
| Utama | **Deep Navy** | `#10264C` | Warna dasar logo di latar terang (≈ 13,9:1 di Cloud White, AAA). |
| Aksen | **Expedition Amber** | `#F2A93B` | Versi mono/aksen **hanya di atas Navy** (≈ 7,5:1, AAA). Jangan dipakai di atas putih. |
| Netral | **Cloud White** | `#F4F6FA` | Latar halaman; versi reversed memakai `#FFFFFF` di atas Navy. |
| Pendukung UI | **Atlas Blue** | `#2864DB` | Link, tombol utama, fokus. Bukan warna logo. |

Varian tersedia: **navy**, **hitam** (`#000000`), **putih** (`#FFFFFF`, untuk latar gelap), dan **mono amber** (`#F2A93B`).

---

## 3. Ruang Kosong & Ukuran Minimum

- **Clear space:** minimal **¼ tinggi simbol** di semua sisi (horizontal lockup: setara padding simbol 28/256).
- **Ukuran minimum (digital):**
  - Simbol mandiri: **20 px** tinggi.
  - Horizontal lockup: **120 px** lebar (simbol ± 30 px).
  - Stacked lockup: **96 px** lebar.
  - Di bawah 20 px, gunakan **app icon / favicon** (tile Navy + A putih).
- **Cetak:** simbol minimal 8 mm; lockup minimal 24 mm lebar.

---

## 4. Do & Don't

**Do**
- Gunakan **horizontal lockup** di header/navigasi dan ruang sempit; **stacked lockup** untuk cover/merch/sosial.
- Gunakan **simbol** saja saat logo sudah dikenal (footer, avatar, watermark, kartu dampak).
- Letakkan simbol amber di atas Deep Navy untuk aksen "verified / stamped".
- Jaga rasio aspek asli; skala seragam.

**Don't**
- Jangan pakai lockup amber di atas putih atau abu terang.
- Jangan pakai simbol navy di atas Navy tanpa versi putih/amber.
- Jangan mengubah jarak simbol dan wordmark, memutar, memberi bayangan, outline, gradien, atau efek 3D.
- Jangan menulis ulang wordmark dengan font sistem; selalu pakai SVG/komponen yang sudah di-outline.
- Jangan memakai ikon `Compass`/`Globe` sebagai pengganti logo brand.

---

## 5. Aset & Implementasi

### Di aplikasi (React, inline SVG, mengikuti `currentColor`)
`resources/js/components/brand/Logo.tsx`
- `<BrandLockup className="h-8 w-auto text-brand-navy" />`: header (`AppLayout`).
- `<BrandIcon className="h-8 w-8" />`: footer (`AppLayout`).
- `<BrandSymbol className="h-5 w-5 text-accent-amber" />`: header paspor, kartu starter, kartu dampak (`Passport/Show.tsx`).

### File SVG publik
`public/images/brand/`

| File | Keterangan |
|---|---|
| `acterra-symbol.svg` | Master simbol (navy) |
| `acterra-symbol-white.svg` / `-black.svg` / `-mono-f2a93b.svg` | Varian 1 warna |
| `acterra-symbol-square.svg` / `-favicon.svg` | Simbol di canvas 256 persegi |
| `acterra-symbol-app-icon.svg`, `acterra-icon.svg` | Tile app icon (navy membulat, A putih) |
| `acterra-lockup-horizontal.svg` (+ `-white`, `-black`, `-mono-f2a93b`) | Lockup utama |
| `acterra-lockup-stacked.svg` (+ `-white`, `-black`, `-mono-f2a93b`) | Lockup vertikal |
| `acterra-wordmark.svg` (+ `-white`, `-black`, `-mono-f2a93b`) | Wordmark saja |

### Web / PWA icons (`public/`)
- `favicon.ico` (16/32/48), `favicon.svg` (tile membulat), `favicon-16.png`, `favicon-32.png`, `favicon-48.png`
- `apple-touch-icon.png` (180, full-bleed Navy)
- `icon-192.png`, `icon-512.png`, `maskable-512.png` (safe zone 80 %), terdaftar di `public/manifest.webmanifest`
- Head links ada di `resources/views/app.blade.php`.

### Tipografi UI
- Heading & wordmark: **Manrope** (600 untuk wordmark).
- Body: **Instrument Sans** · Kode paspor/MRZ: **JetBrains Mono**.
