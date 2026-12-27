# Bench skill proyek Acterra

Tiga skill agent dipakai untuk kebutuhan proyek ini. Skill-nya tetap terpasang
global di `~/.config/opencode/skills/`; folder di `tools/` hanya berisi harness,
wrapper, dan persiapan proyek. **Tidak ada kode, konten, atau dokumen aplikasi yang
diubah pada tahap persiapan ini**, dan tidak ada dependensi tool baru yang masuk ke
`package.json` root.

| Skill | Status | Artefak proyek | Catatan |
| --- | --- | --- | --- |
| `3dviz-pro-max` | terpasang + sudah dipakai | `tools/hero-3d/` | Bench 3D offline (Vite + three). Menghasilkan `public/images/hero-expedition-3d.{webp,jpg}` dan sudah di-wire di `Home.tsx` pada tugas sebelumnya. Tidak ada runtime 3D di bundel aplikasi. |
| `cangjie-skill` v2.5.0 | terpasang bersih (paket rilis resmi) + siap | `tools/cangjie/`, `books/acterra-playbook/`, `dist/acterra-playbook/`, `.opencode/skills/acterra-playbook/` | Pipeline RIA-TV++ untuk `docs/PRD.md` + `docs/brand.md` sudah selesai; `doctor` PASS; validator 0 error. Tahap 4 masih parsial. |
| `humanizer` v5.0.2 | terpasang + backlog diterapkan | `tools/humanizer/` | Panduan voice ID/EN + backlog (`review-backlog.md`). Edit copy P2/P3 sudah diterapkan di `en.ts`, `id.ts`, dan `README.md`. |

## Aturan bench

- Skill global: `~/.config/opencode/skills/<nama>`; sumber kanonik stabil di
  `~/.config/opencode/skill-sources/<nama>` (dipakai untuk `3dviz-pro-max` dan
  `cangjie-skill`).
- Artefak proyek tinggal di repo: `tools/` (harness), `books/` (proses cangjie),
  `dist/` (hasil kompilasi cangjie), `.opencode/skills/` (skill lokal proyek).
- Jangan menambah `three`, `vite`, atau library skill ke `package.json` root.
- Jangan mengedit hasil kompilasi cangjie dengan tangan; edit bundle lalu compile ulang.
- Jangan menyebut sebuah skill "lulus penuh" tanpa bukti verifikasi yang tercatat.

## Mulai dari sini

- 3D/hero/aset visual: baca `tools/hero-3d/README.md`.
- Distilasi dokumen/ buku jadi skill: baca `tools/cangjie/README.md`.
- Review/penulisan ulang copy: baca `tools/humanizer/README.md`, lalu
  `tools/humanizer/review-backlog.md`.
