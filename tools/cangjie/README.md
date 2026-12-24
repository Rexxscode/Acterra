# cangjie-skill — bench proyek ACTERRA

Skill `cangjie-skill` v2.5.0 dipakai untuk mengubah dokumen proyek (PRD, brand guide,
transkrip, artikel) menjadi skill yang bisa dipanggil agent. Instalasi global sudah
dibersihkan dari salinan repo mentah menjadi paket rilis resmi.

## Instalasi

| Item | Nilai |
| --- | --- |
| Skill global | `~/.config/opencode/skills/cangjie-skill` (junction, 64 file) |
| Sumber kanonik | `~/.config/opencode/skill-sources/cangjie-skill` |
| Paket | `cangjie-skill-2.5.0.zip` rilis 2026-09-13 (`BUILD_INFO.json`, flavor `generic-skill`) |
| Python | 3.14.6 · PyYAML 6.0.3 · jsonschema 4.26.0 · tiktoken 0.14.0 |
| `doctor` | PASS, semua cek `[ok]` |

`cangjie.ps1` di folder ini adalah wrapper CLI proyek (set UTF-8 + panggil `scripts/cangjie.py`).

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\cangjie\cangjie.ps1 doctor
powershell -NoProfile -ExecutionPolicy Bypass -File tools\cangjie\cangjie.ps1 --help
```

## Hasil yang sudah ada (tidak diubah pada tahap persiapan)

Sumber: `docs/PRD.md` (PRD v2.1) + `docs/brand.md` → slug `acterra-playbook`.

| Artefak | Path |
| --- | --- |
| State pipeline | `books/acterra-playbook/PIPELINE_STATE.md` |
| Ringkasan Adler | `books/acterra-playbook/BOOK_OVERVIEW.md` |
| Capability Bundle (sumber kebenaran) | `books/acterra-playbook/.cangjie/capabilities/` |
| 5 kartu RIA++ | `.../cards/{dual-track-verification,expedition-compass,phrase-culture-deck,offline-resilient-capture,fair-team-growth}.md` |
| Hasil kompilasi | `dist/acterra-playbook/` |
| Skill terpasang (project-local) | `.opencode/skills/acterra-playbook/` |
| Validasi | `validate_skill_pack.py` → 0 errors, 0 warnings |

Status tahap 4 masih parsial-plus dan ada 6 item di `books/acterra-playbook/needs-review.md`
(mis. route admin, metrik 7 hari, demo login). Itu urusan keputusan produk, bukan bagian
persiapan skill.

## Alur kerja untuk sumber baru

1. **Siapkan sumber** — taruh teks UTF-8 di `docs/` atau `books/<slug>/sources/`.
   Untuk video/podcast, siapkan transkrip teks dulu; cangjie bekerja dari teks.
2. **Jalankan pipeline RIA-TV++** (stage 0–5) sesuai `SKILL.md` skill ke
   `books/<slug>/`. Wajib baca `methodology/` + `extractors/` + `templates/` dari
   `~/.config/opencode/skill-sources/cangjie-skill/`.
3. **Kompilasi bundle**:
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File tools\cangjie\cangjie.ps1 compile `
     --bundle books\<slug>\.cangjie\capabilities `
     --out dist\<slug> `
     --output auto `
     --purpose workflow
   ```
4. **Validasi + pasang**:
   ```powershell
   $v = "$env:USERPROFILE\.config\opencode\skill-sources\cangjie-skill\scripts\validate_skill_pack.py"
   python -X utf8 $v "dist\<slug>"
   # salin isi dist\<slug>\ ke .opencode\skills\<slug>\ setelah validasi lolos
   ```
5. **Update sumber yang sudah ada** (tanpa menimpa manual edit skill):
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File tools\cangjie\cangjie.ps1 update `
     --pack books\acterra-playbook `
     --add docs\<file-baru>.md
   ```
   Perintah ini hanya menghasilkan change-set + task untuk agent; perubahan Skill
   tetap dilakukan setelah ditinjau.

## Aturan proyek

- Bundle `.cangjie/capabilities/` adalah sumber kebenaran; `.opencode/skills/<slug>/`
  dan `dist/<slug>/` hanya hasil kompilasi, jangan diedit tangan.
- Skill global tetap di `~/.config/opencode/skills/`; artefak proyek tetap di
  `books/`, `dist/`, dan `.opencode/skills/` repo.
- Jangan menyebut skill ini "lulus penuh" sebelum bukti tahap 4 lengkap (lihat
  `books/acterra-playbook/test-results.md`).
- Skill ini tidak menambah dependensi ke `package.json` root atau kode aplikasi.
