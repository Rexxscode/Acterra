# ACTERRA hero — 3D still life

Offline asset-authoring bench for the ACTERRA / **The Terrace** home hero. It renders one
editorial frame — an open Deep Navy impact passport with cream contour-map pages and a gold
"verified impact" stamp, a brass expedition compass, and a perforated paper boarding pass on a
calm `#F4F6FA` desk — and exports it as a static image for `public/images/`.

The scene is authored with the `3dviz-pro-max` skill workflow (host-probe → catalog search →
design-context → knowledge records → custom geometry/materials) and is **not** shipped into the
Laravel + Inertia app bundle. The production page only loads the exported `.webp` / `.jpg`.

## Output

| File | Notes |
| --- | --- |
| `../../public/images/hero-expedition-3d.webp` | Primary source for desktop + mobile `<picture>` |
| `../../public/images/hero-expedition-3d.jpg` | Fallback `<img src>` |
| `captures/final/default.png` | Raw 2816×1536 SwiftShader capture (ignored by git) |
| `captures/final/capture-log.json` | 3dviz capture log: viewport, `view_quality`, SHA-256 |

The previous flat illustration `public/images/hero-expedition.jpg` is kept on disk as a reference
only; `Home.tsx` now points at `hero-expedition-3d.*`.

## Stack

- `three@0.180.0` + `vite@7.1.5` — authoring only, inside this folder's own `node_modules`.
- No 3D runtime dependency is added to the root `package.json`.
- Rendering uses the 3dviz-pro-max `scripts/capture.py` (Python + Playwright Chromium headless
  shell, SwiftShader WebGL). The host probe recorded quality ceiling **T2** (no runnable Blender
  on this machine), so this is a T2 real-time still, not a ray-traced bake.

## Palette & brand rules

| Role | Value |
| --- | --- |
| Passport cover / primary ink | `#10264C` Deep Navy |
| Compass needle, ticket banner, route waypoints, stamp | `#F2A93B` / `#F2A93B` Expedition Amber |
| Ticket panel, route dashed line | `#2864DB` Atlas Blue |
| Desk / canvas background | `#F4F6FA` Cloud White |
| Page paper, brass | warm cream (`#F2E9D5` range), brass `#C89A52` / `#A97B36` |

`docs/brand.md` forbids 3D effects, shadows, gradients or perspective rotation on the ACTERRA
logo / wordmark. No ACTERRA mark is placed in the 3D scene; the passport and ticket use plain
small text only ("IMPACT PASSPORT", "EXPEDITION PASS", "THE TERRACE", "MAKE ACTIONS MATTER").
Amber appears only on navy contexts (the ticket's navy ink on amber, compass needle), never as
amber text on white.

## Composition

- Long-lens top-down camera: `PerspectiveCamera(18, aspect, 0.1, 80)` at `(-0.72, 15.3, 3.65)`
  looking at `(-0.72, 0.05, 0.8)`.
- Objects sit right-of-centre; the left ~40% of the frame is calm desk for the headline copy
  overlay and its `from-surface-bg` gradient.
- Lighting: PMREM `RoomEnvironment` (intensity 0.52), warm key `#FFF6E8` 1.85 from upper-left
  with 2048² PCFSoft shadow map, cool fill `#DCE8FF` 0.35, hemisphere 0.32, `NeutralToneMapping`
  exposure 1.0.
- Geometry is fully procedural (extruded passport cover, displaced page spread with a centre
  gutter, torus bezel + extruded compass needle + crystal plane, extruded notched ticket with a
  separate printed stub). All textures are drawn at runtime on `<canvas>` — no external assets.

## Commands

Run from `tools/hero-3d` (PowerShell):

```powershell
npm install                                   # once; three + vite into this folder
npm run dev                                   # optional interactive preview at http://127.0.0.1:4173
npm run build                                 # writes dist/

# Capture via the installed 3dviz-pro-max skill (skill installed at
# ~/.config/opencode/skills/3dviz-pro-max -> ~/.config/opencode/skill-sources/3dviz-pro-max):
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/render.ps1 -Width 1408 -Height 768 -Out captures/preview
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/render.ps1 -Width 2816 -Height 1536 -Out captures/final

# Export JPEG + WebP into public/images/ (Pillow):
python -X utf8 scripts/export.py captures/final/default.png ../../public/images

# Crop helper for inspection:
python -X utf8 scripts/crop.py captures/final/default.png out.png 1600 120 2720 1000 1.5
```

`render.ps1` wraps `npm run build` + the skill's `capture.py` and prints the recorded
`view_quality` mean/std plus SHA-256. `capture.py` exits non-zero when Playwright's local HTTP
server writes access logs to stderr; check `captures/*/capture-log.json` for `console_errors`,
`page_errors`, and the view quality numbers.

## Rebuild checklist

1. Edit `scene.js` (materials/geometry) or `main.js` (camera/renderer).
2. `render.ps1` at 1408×768 and inspect `captures/preview/default.png`.
3. `render.ps1` at 2816×1536 → `export.py` to `public/images/`.
4. Run root checks: `npm run typecheck`, `npm run build`, `php artisan test --compact`,
   `php vendor/bin/pint --test`.

## Provenance and limits

- Skill workflow/knowledge records and capture tooling: `viettranx/3dviz-pro-max`, MIT License
  (Copyright (c) 2026 Viettranx). Records used: `knowledge.conductor-surface`,
  `knowledge.shared-pbr-studio-environment`, `knowledge.hero-and-context`,
  `knowledge.surface-tier-defaults`.
- Renders on SwiftShader (software WebGL) on this machine. The capture is a single static frame;
  there is no animation, scrolling or runtime 3D on the page, so reduced-motion users and
  low-end devices download only the static image.
- Text inside the 3D scene is decorative illustration; the accessible `alt` on the hero `<img>`
  describes the scene (English/Indonesian), and the desktop background image is `aria-hidden`.
- Image weight: WebP ~69 KB, JPEG ~140 KB at 2816×1536 (2× for the 1408×768 hero slot).
