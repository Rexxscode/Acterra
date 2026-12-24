// scene.js — ACTERRA "The Terrace" hero still life.
// Built with the 3dviz-pro-max workflow: custom geometry/materials/rigs adapted from
// knowledge.conductor-surface, knowledge.shared-pbr-studio-environment,
// knowledge.hero-and-context and knowledge.surface-tier-defaults.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const PALETTE = {
    navy: '#10264C',
    navySoft: '#1D3A6B',
    blue: '#2864DB',
    blueDeep: '#1B49AE',
    amber: '#F2A93B',
    amberDeep: '#C98524',
    surface: '#F4F6FA',
    page: '#F2E9D5',
    paper: '#F8F2E3',
    brass: '#C89A52',
    brassDark: '#A97B36',
};

function rng(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function makeCanvasTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

function grain(ctx, w, h, alpha, count, seed) {
    const r = rng(seed);
    for (let i = 0; i < count; i++) {
        const x = r() * w;
        const y = r() * h;
        const s = 0.8 + r() * 1.8;
        const white = r() < 0.5;
        ctx.fillStyle = white
            ? `rgba(255,255,255,${alpha * r()})`
            : `rgba(16,38,76,${alpha * 0.55 * r()})`;
        ctx.fillRect(x, y, s, s);
    }
}

function roundedRectShape(width, height, radius) {
    const x = -width / 2;
    const y = -height / 2;
    const s = new THREE.Shape();
    s.moveTo(x + radius, y);
    s.lineTo(x + width - radius, y);
    s.quadraticCurveTo(x + width, y, x + width, y + radius);
    s.lineTo(x + width, y + height - radius);
    s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    s.lineTo(x + radius, y + height);
    s.quadraticCurveTo(x, y + height, x, y + height - radius);
    s.lineTo(x, y + radius);
    s.quadraticCurveTo(x, y, x + radius, y);
    return s;
}

function blobShadowTexture() {
    const texture = new THREE.CanvasTexture(
        (() => {
            const c = document.createElement('canvas');
            c.width = c.height = 256;
            const ctx = c.getContext('2d');
            const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
            g.addColorStop(0, 'rgba(16,38,76,0.40)');
            g.addColorStop(0.45, 'rgba(16,38,76,0.20)');
            g.addColorStop(1, 'rgba(16,38,76,0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 256, 256);
            return c;
        })(),
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

/* ------------------------------------------------------------------ */
/* Page spread: cream passport pages with topographic contour linework */
/* ------------------------------------------------------------------ */
function createPageTexture() {
    return makeCanvasTexture(2048, 1360, (ctx, w, h) => {
        const base = ctx.createLinearGradient(0, 0, w, h);
        base.addColorStop(0, '#F6EEDA');
        base.addColorStop(0.5, '#F1E7D1');
        base.addColorStop(1, '#EBDFC6');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);
        grain(ctx, w, h, 0.06, 17000, 11);

        // Warm edge shading so the spread reads as physical paper, not a flat fill.
        const edge = ctx.createLinearGradient(0, 0, w, 0);
        edge.addColorStop(0, 'rgba(160,120,60,0.16)');
        edge.addColorStop(0.04, 'rgba(160,120,60,0)');
        edge.addColorStop(0.96, 'rgba(160,120,60,0)');
        edge.addColorStop(1, 'rgba(160,120,60,0.16)');
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, w, h);

        const pages = [
            { x: 26, y: 26, w: 982, h: 1308, cx: 300, cy: 420, flip: 1 },
            { x: 1040, y: 26, w: 982, h: 1308, cx: 1690, cy: 620, flip: -1 },
        ];

        const contour = (cx, cy, rings, startR, step, phase) => {
            for (let k = 0; k < rings; k++) {
                const r = startR + k * step;
                ctx.beginPath();
                for (let i = 0; i <= 120; i++) {
                    const a = (i / 120) * Math.PI * 2;
                    const wobble =
                        Math.sin(a * 3 + phase + k * 0.35) * (10 + k * 1.2) +
                        Math.sin(a * 5 - phase * 1.7 + k * 0.2) * (5 + k * 0.45) +
                        Math.cos(a * 2 + phase * 0.6) * 9;
                    const rr = r + wobble;
                    const x = cx + Math.cos(a) * rr;
                    const y = cy + Math.sin(a) * rr * 0.82;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.strokeStyle = `rgba(16,38,76,${0.58 - k * 0.018})`;
                ctx.lineWidth = 5.6;
                ctx.stroke();
            }
        };

        const symbolTriangle = (x, y, size) => {
            ctx.beginPath();
            ctx.moveTo(x, y - size);
            ctx.lineTo(x + size * 0.92, y + size * 0.74);
            ctx.lineTo(x - size * 0.92, y + size * 0.74);
            ctx.closePath();
            ctx.strokeStyle = 'rgba(16,38,76,0.72)';
            ctx.lineWidth = 6.5;
            ctx.stroke();
        };
        const symbolCircle = (x, y, r) => {
            ctx.strokeStyle = 'rgba(16,38,76,0.68)';
            ctx.lineWidth = 6.5;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(x, y, r * 0.56, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(16,38,76,0.5)';
            ctx.beginPath();
            ctx.arc(x, y, r * 0.14, 0, Math.PI * 2);
            ctx.fill();
        };
        const symbolPlate = (x, y, ww, hh, rr) => {
            ctx.beginPath();
            ctx.roundRect(x - ww / 2, y - hh / 2, ww, hh, rr);
            ctx.strokeStyle = 'rgba(16,38,76,0.62)';
            ctx.lineWidth = 6;
            ctx.stroke();
        };

        // Left page: field-note spread
        ctx.save();
        ctx.beginPath();
        ctx.rect(pages[0].x, pages[0].y, pages[0].w, pages[0].h);
        ctx.clip();
        contour(300, 560, 9, 44, 37, 0.4);
        contour(820, 1040, 6, 36, 31, 2.1);
        symbolTriangle(720, 360, 54);
        symbolCircle(300, 900, 56);
        symbolPlate(560, 980, 168, 70, 18);
        symbolTriangle(160, 1080, 32);
        symbolCircle(790, 760, 30);
        symbolPlate(880, 500, 96, 48, 12);
        // tiny sparse marks
        for (const [mx, my] of [[160, 260], [520, 260], [900, 880], [620, 1180], [230, 720]]) {
            ctx.strokeStyle = 'rgba(16,38,76,0.35)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(mx - 8, my);
            ctx.lineTo(mx + 8, my);
            ctx.moveTo(mx, my - 8);
            ctx.lineTo(mx, my + 8);
            ctx.stroke();
        }
        ctx.fillStyle = 'rgba(16,38,76,0.86)';
        ctx.font = '600 44px Georgia, "Times New Roman", serif';
        ctx.fillText('IMPACT PASSPORT', 112, 182);
        ctx.strokeStyle = 'rgba(16,38,76,0.58)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(112, 204);
        ctx.lineTo(760, 204);
        ctx.stroke();
        ctx.fillStyle = 'rgba(16,38,76,0.74)';
        ctx.font = '600 27px "Courier New", monospace';
        ctx.fillText('EXPEDITION LOG  ·  TERRACE EDITION', 112, 242);
        ctx.fillText('PAGE 01  /  FIELD NOTES', 112, 1258);
        ctx.restore();

        // Right page: chart + route
        ctx.save();
        ctx.beginPath();
        ctx.rect(pages[1].x, pages[1].y, pages[1].w, pages[1].h);
        ctx.clip();
        contour(1660, 620, 10, 40, 35, 1.3);
        contour(1210, 330, 6, 30, 30, 3.1);
        symbolCircle(1600, 340, 66);
        symbolTriangle(1880, 900, 50);
        symbolPlate(1330, 930, 210, 104, 22);
        symbolTriangle(1195, 1070, 30);
        symbolCircle(1860, 1180, 26);

        // Dashed expedition route from left page to right page waypoints.
        ctx.setLineDash([19, 17]);
        ctx.strokeStyle = 'rgba(40,100,219,0.82)';
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(180, 1190);
        ctx.bezierCurveTo(520, 1310, 780, 800, 1120, 760);
        ctx.bezierCurveTo(1440, 720, 1560, 380, 1810, 300);
        ctx.stroke();
        ctx.setLineDash([]);
        for (const [px, py] of [[380, 1198], [1120, 760], [1810, 300]]) {
            ctx.fillStyle = '#F2A93B';
            ctx.beginPath();
            ctx.arc(px, py, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(16,38,76,0.55)';
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        ctx.fillStyle = 'rgba(16,38,76,0.74)';
        ctx.font = '600 27px "Courier New", monospace';
        ctx.fillText('PAGE 04  /  ROUTE CHART', 1110, 1258);
        ctx.textAlign = 'right';
        ctx.fillText('NO. 0247', 1940, 1258);
        ctx.textAlign = 'left';
        ctx.restore();

        // Centre gutter shading + outer paper edge darkening
        const crease = ctx.createLinearGradient(w / 2 - 88, 0, w / 2 + 88, 0);
        crease.addColorStop(0, 'rgba(16,38,76,0)');
        crease.addColorStop(0.42, 'rgba(16,38,76,0.10)');
        crease.addColorStop(0.5, 'rgba(16,38,76,0.24)');
        crease.addColorStop(0.58, 'rgba(16,38,76,0.10)');
        crease.addColorStop(1, 'rgba(16,38,76,0)');
        ctx.fillStyle = crease;
        ctx.fillRect(w / 2 - 88, 0, 176, h);

        ctx.strokeStyle = 'rgba(120,86,40,0.22)';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, w - 16, h - 16);
    });
}

/* ------------------------------------------------------------------ */
/* Compass dial                                                       */
/* ------------------------------------------------------------------ */
function createDialTexture() {
    return makeCanvasTexture(1024, 1024, (ctx, w, h) => {
        const cx = w / 2;
        const cy = h / 2;
        const base = ctx.createRadialGradient(cx - 60, cy - 70, 40, cx, cy, 512);
        base.addColorStop(0, '#F5ECD7');
        base.addColorStop(0.72, '#EDE2C6');
        base.addColorStop(1, '#DCCBAA');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);
        grain(ctx, w, h, 0.05, 9000, 21);

        ctx.strokeStyle = 'rgba(16,38,76,0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 486, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 452, 0, Math.PI * 2);
        ctx.stroke();

        for (let deg = 0; deg < 360; deg += 5) {
            const a = ((deg - 90) * Math.PI) / 180;
            const major = deg % 45 === 0;
            const mid = deg % 15 === 0;
            const r1 = 486;
            const r2 = major ? 426 : mid ? 442 : 460;
            ctx.strokeStyle = `rgba(16,38,76,${major ? 0.88 : mid ? 0.62 : 0.42})`;
            ctx.lineWidth = major ? 8 : mid ? 5 : 3;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
            ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
            ctx.stroke();
        }

        const point = (angleDeg, length, halfWidth, colorA, colorB) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate((angleDeg * Math.PI) / 180);
            ctx.beginPath();
            ctx.moveTo(0, -length);
            ctx.lineTo(-halfWidth, 0);
            ctx.lineTo(0, 20);
            ctx.closePath();
            ctx.fillStyle = colorA;
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(0, -length);
            ctx.lineTo(halfWidth, 0);
            ctx.lineTo(0, 20);
            ctx.closePath();
            ctx.fillStyle = colorB;
            ctx.fill();
            ctx.restore();
        };

        for (let k = 0; k < 8; k++) point(22.5 + 45 * k, 132, 18, '#C7A05C', '#A47B3D');
        for (let k = 0; k < 4; k++) point(45 + 90 * k, 224, 35, '#2864DB', '#1B49AE');
        point(180, 312, 47, '#10264C', '#1D3A6B');
        point(90, 312, 47, '#10264C', '#1D3A6B');
        point(270, 312, 47, '#10264C', '#1D3A6B');
        point(0, 330, 49, '#F2A93B', '#C98524');

        const hub = ctx.createRadialGradient(cx - 14, cy - 14, 4, cx, cy, 58);
        hub.addColorStop(0, '#E8C27A');
        hub.addColorStop(0.65, '#B8843B');
        hub.addColorStop(1, '#8E6328');
        ctx.fillStyle = hub;
        ctx.beginPath();
        ctx.arc(cx, cy, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(16,38,76,0.35)';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#10264C';
        ctx.font = '700 78px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const letterR = 399;
        ctx.fillText('N', cx, cy - letterR);
        ctx.fillText('E', cx + letterR, cy);
        ctx.fillText('S', cx, cy + letterR);
        ctx.fillText('W', cx - letterR, cy);
        ctx.font = '600 26px "Courier New", monospace';
        ctx.fillStyle = 'rgba(16,38,76,0.7)';
        ctx.fillText('EXPEDITION', cx, cy + 250);
    });
}

/* ------------------------------------------------------------------ */
/* Verified gold stamp decal                                          */
/* ------------------------------------------------------------------ */
function createStampTexture() {
    return makeCanvasTexture(512, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const gold = ctx.createLinearGradient(70, 70, 440, 440);
        gold.addColorStop(0, '#F6D893');
        gold.addColorStop(0.42, '#D8A54B');
        gold.addColorStop(0.72, '#BC8A3D');
        gold.addColorStop(1, '#E9C176');
        ctx.strokeStyle = gold;
        ctx.fillStyle = gold;

        ctx.fillStyle = 'rgba(216,165,75,0.24)';
        ctx.beginPath();
        ctx.arc(cx, cy, 224, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = gold;

        ctx.lineWidth = 20;
        ctx.beginPath();
        ctx.arc(cx, cy, 228, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, 198, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, 146, 0, Math.PI * 2);
        ctx.stroke();

        // Arc text around the top.
        ctx.font = '700 44px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const text = 'VERIFIED IMPACT';
        const arcSpan = 1.72;
        const start = -Math.PI / 2 - arcSpan / 2;
        [...text].forEach((ch, i) => {
            const a = start + (arcSpan / (text.length - 1)) * i;
            ctx.save();
            ctx.translate(cx + Math.cos(a) * 247, cy + Math.sin(a) * 247);
            ctx.rotate(a + Math.PI / 2);
            ctx.fillText(ch, 0, 0);
            ctx.restore();
        });

        // Bottom rule text
        ctx.font = '600 29px "Courier New", monospace';
        ctx.fillText('STUDENT PASSPORT', cx, cy + 176);
        ctx.font = '600 24px "Courier New", monospace';
        ctx.fillText('NO. 0247', cx, cy + 212);

        // Central star + terrace steps
        const star = (spikes, outer, inner) => {
            ctx.beginPath();
            for (let i = 0; i < spikes * 2; i++) {
                const r = i % 2 === 0 ? outer : inner;
                const a = -Math.PI / 2 + (i * Math.PI) / spikes;
                const x = cx + Math.cos(a) * r;
                const y = cy + Math.sin(a) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
        };
        star(5, 76, 32);

        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 162, cy + 12);
        ctx.lineTo(cx - 186, cy + 12);
        ctx.moveTo(cx + 162, cy + 12);
        ctx.lineTo(cx + 186, cy + 12);
        ctx.stroke();
    });
}

/* ------------------------------------------------------------------ */
/* Ticket texture and notched shape                                   */
/* ------------------------------------------------------------------ */
function createTicketTexture() {
    return makeCanvasTexture(1400, 520, (ctx, w, h) => {
        ctx.fillStyle = PALETTE.paper;
        ctx.fillRect(0, 0, w, h);
        grain(ctx, w, h, 0.055, 9000, 33);

        // Soft edge tone
        const edge = ctx.createLinearGradient(0, 0, 0, h);
        edge.addColorStop(0, 'rgba(201,166,96,0.14)');
        edge.addColorStop(0.08, 'rgba(201,166,96,0)');
        edge.addColorStop(0.92, 'rgba(201,166,96,0)');
        edge.addColorStop(1, 'rgba(201,166,96,0.16)');
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, w, h);

        // Left blue panel
        ctx.fillStyle = PALETTE.blue;
        ctx.beginPath();
        ctx.roundRect(38, 38, 168, 444, 20);
        ctx.fill();
        ctx.fillStyle = PALETTE.amber;
        ctx.fillRect(176, 66, 16, 388);

        // White linework inside blue panel
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(122, 150, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(122, 102);
        ctx.lineTo(122, 198);
        ctx.moveTo(74, 150);
        ctx.lineTo(170, 150);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.font = '700 46px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('01', 122, 392);
        ctx.font = '600 19px "Courier New", monospace';
        ctx.fillText('TERRACE', 122, 438);

        // Header block
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.navy;
        ctx.font = '700 50px Georgia, "Times New Roman", serif';
        ctx.fillText('EXPEDITION PASS', 252, 118);
        ctx.fillStyle = 'rgba(16,38,76,0.64)';
        ctx.font = '500 23px "Courier New", monospace';
        ctx.fillText('GLOBAL STUDENT IMPACT PASSPORT', 252, 156);
        ctx.strokeStyle = 'rgba(16,38,76,0.35)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(252, 178);
        ctx.lineTo(952, 178);
        ctx.stroke();

        // Data rows
        const rows = [
            ['EXPLORER', 'STUDENT / ACTERRA'],
            ['ROUTE', 'CLASSROOM  →  IMPACT'],
            ['PILLAR', 'TECH · LANG · LEAD'],
        ];
        let y = 238;
        for (const [label, value] of rows) {
            ctx.fillStyle = 'rgba(16,38,76,0.52)';
            ctx.font = '500 19px "Courier New", monospace';
            ctx.fillText(label, 252, y);
            ctx.fillStyle = PALETTE.navy;
            ctx.font = '600 27px "Courier New", monospace';
            ctx.fillText(value, 392, y);
            y += 52;
        }

        // Amber banner
        ctx.fillStyle = PALETTE.amber;
        ctx.beginPath();
        ctx.roundRect(252, 414, 688, 48, 10);
        ctx.fill();
        ctx.fillStyle = PALETTE.navy;
        ctx.font = '700 24px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.fillText('MAKE ACTIONS MATTER', 596, 446);
        ctx.textAlign = 'left';

        // Perforation
        ctx.setLineDash([16, 15]);
        ctx.strokeStyle = 'rgba(16,38,76,0.52)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(1008, 28);
        ctx.lineTo(1008, 492);
        ctx.stroke();
        ctx.setLineDash([]);

        // Stub
        ctx.fillStyle = PALETTE.blue;
        ctx.beginPath();
        ctx.roundRect(1042, 52, 322, 112, 16);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 36px "Courier New", monospace';
        ctx.fillText('ACT-0247', 1068, 120);

        ctx.fillStyle = 'rgba(16,38,76,0.62)';
        ctx.font = '500 20px "Courier New", monospace';
        ctx.fillText('BOARDING', 1068, 226);
        ctx.fillStyle = PALETTE.navy;
        ctx.font = '700 34px "Courier New", monospace';
        ctx.fillText('GATE 07', 1068, 268);

        // Barcode stripes
        const r = rng(47);
        let bx = 1068;
        for (let i = 0; i < 42; i++) {
            const bw = 2 + Math.floor(r() * 5);
            if (i % 2 === 0) {
                ctx.fillStyle = 'rgba(16,38,76,0.82)';
                ctx.fillRect(bx, 320, bw, 86);
            }
            bx += bw + 2;
            if (bx > 1346) break;
        }

        ctx.fillStyle = PALETTE.amber;
        ctx.beginPath();
        ctx.roundRect(1042, 426, 322, 42, 10);
        ctx.fill();
        ctx.fillStyle = PALETTE.navy;
        ctx.font = '700 22px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ADMIT ONE', 1203, 454);
    });
}

function ticketShape(width, height, notchX, notchR) {
    const r = 0.024;
    const s = new THREE.Shape();
    s.moveTo(r, 0);
    s.lineTo(notchX - notchR, 0);
    s.absarc(notchX, 0, notchR, Math.PI, 0, true);
    s.lineTo(width - r, 0);
    s.quadraticCurveTo(width, 0, width, r);
    s.lineTo(width, height - r);
    s.quadraticCurveTo(width, height, width - r, height);
    s.lineTo(notchX + notchR, height);
    s.absarc(notchX, height, notchR, 0, Math.PI, true);
    s.lineTo(r, height);
    s.quadraticCurveTo(0, height, 0, height - r);
    s.lineTo(0, r);
    s.quadraticCurveTo(0, 0, r, 0);
    return s;
}

/* ------------------------------------------------------------------ */
/* Assemblies                                                         */
/* ------------------------------------------------------------------ */
function createPassport() {
    const group = new THREE.Group();
    group.name = 'passport';

    const coverMat = new THREE.MeshStandardMaterial({
        color: PALETTE.navy,
        roughness: 0.58,
        metalness: 0.04,
    });
    const coverGeo = new THREE.ExtrudeGeometry(roundedRectShape(2.24, 1.56, 0.085), {
        depth: 0.034,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
        curveSegments: 16,
    });
    coverGeo.rotateX(-Math.PI / 2);
    const cover = new THREE.Mesh(coverGeo, coverMat);
    cover.position.y = 0.004;
    cover.castShadow = true;
    cover.receiveShadow = true;
    group.add(cover);

    // Cream page block beneath the printed spread
    const block = new THREE.Mesh(
        new THREE.BoxGeometry(2.085, 0.014, 1.385),
        new THREE.MeshStandardMaterial({ color: '#E7DCC4', roughness: 0.92 }),
    );
    block.position.y = 0.050;
    block.castShadow = true;
    block.receiveShadow = true;
    group.add(block);

    // Slightly bowed printed spread
    const pageTex = createPageTexture();
    const pageGeo = new THREE.PlaneGeometry(2.08, 1.38, 48, 32);
    pageGeo.rotateX(-Math.PI / 2);
    const pos = pageGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const edgeLift = 0.013 * Math.pow(Math.abs(x) / 1.04, 1.55);
        const gutterDip = -0.0075 * Math.exp(-Math.pow(x / 0.055, 2));
        const ripple = 0.0017 * Math.sin(x * 4.2 + z * 3.1) * Math.cos(z * 1.7);
        pos.setY(i, edgeLift + gutterDip + ripple);
    }
    pageGeo.computeVertexNormals();
    const pages = new THREE.Mesh(
        pageGeo,
        new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.86, metalness: 0.0 }),
    );
    pages.position.y = 0.062;
    pages.receiveShadow = true;
    pages.castShadow = true;
    group.add(pages);

    // Gold "verified impact" stamp decal on the right page
    const stampTex = createStampTexture();
    const stampMat = new THREE.MeshStandardMaterial({
        map: stampTex,
        transparent: false,
        alphaTest: 0.42,
        metalness: 0.82,
        roughness: 0.3,
        envMapIntensity: 1.15,
    });
    const stampGeo = new THREE.CircleGeometry(0.16, 64);
    stampGeo.rotateX(-Math.PI / 2);
    const stamp = new THREE.Mesh(stampGeo, stampMat);
    stamp.position.set(0.66, 0.0765, 0.3);
    stamp.rotation.y = -0.18;
    stamp.receiveShadow = true;
    group.add(stamp);

    return group;
}

function createCompass() {
    const group = new THREE.Group();
    group.name = 'compass';

    const brass = new THREE.MeshStandardMaterial({
        color: PALETTE.brass,
        metalness: 1.0,
        roughness: 0.27,
        envMapIntensity: 1.2,
    });
    const brassDark = new THREE.MeshStandardMaterial({
        color: PALETTE.brassDark,
        metalness: 1.0,
        roughness: 0.38,
        envMapIntensity: 1.0,
    });

    const caseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.06, 80), brass);
    caseMesh.position.y = 0.03;
    caseMesh.castShadow = true;
    caseMesh.receiveShadow = true;
    group.add(caseMesh);

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.356, 0.031, 20, 96), brass);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.062;
    bezel.castShadow = true;
    group.add(bezel);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.318, 0.011, 14, 90), brassDark);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.y = 0.069;
    group.add(innerRim);

    const dialMesh = new THREE.Mesh(
        new THREE.CircleGeometry(0.325, 96),
        new THREE.MeshStandardMaterial({
            map: createDialTexture(),
            roughness: 0.78,
            metalness: 0.0,
        }),
    );
    dialMesh.rotation.x = -Math.PI / 2;
    dialMesh.position.y = 0.0618;
    dialMesh.receiveShadow = true;
    group.add(dialMesh);

    // Needle: north amber, south navy, brass hub
    const needleGroup = new THREE.Group();
    needleGroup.position.y = 0.071;
    needleGroup.rotation.y = 0.52;

    const northShape = new THREE.Shape();
    northShape.moveTo(0, 0.2);
    northShape.lineTo(0.027, -0.012);
    northShape.lineTo(-0.027, -0.012);
    northShape.closePath();
    const southShape = new THREE.Shape();
    southShape.moveTo(0, -0.165);
    southShape.lineTo(0.027, -0.012);
    southShape.lineTo(-0.027, -0.012);
    southShape.closePath();

    const needleGeoOpts = { depth: 0.009, bevelEnabled: false };
    const north = new THREE.Mesh(
        new THREE.ExtrudeGeometry(northShape, needleGeoOpts).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: PALETTE.amber, metalness: 0.55, roughness: 0.36 }),
    );
    north.castShadow = true;
    const south = new THREE.Mesh(
        new THREE.ExtrudeGeometry(southShape, needleGeoOpts).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: PALETTE.navy, metalness: 0.5, roughness: 0.42 }),
    );
    south.castShadow = true;
    needleGroup.add(north, south);
    group.add(needleGroup);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.03, 0.024, 32), brass);
    hub.position.y = 0.076;
    hub.castShadow = true;
    group.add(hub);

    // Glass crystal
    const glass = new THREE.Mesh(
        new THREE.CircleGeometry(0.32, 96),
        new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.13,
            roughness: 0.04,
            metalness: 0,
            clearcoat: 1,
            clearcoatRoughness: 0.03,
            envMapIntensity: 1.3,
            depthWrite: false,
        }),
    );
    glass.rotation.x = -Math.PI / 2;
    glass.position.y = 0.086;
    group.add(glass);

    // Specular sweep on the crystal
    const sweepTex = new THREE.CanvasTexture(
        (() => {
            const c = document.createElement('canvas');
            c.width = c.height = 256;
            const ctx = c.getContext('2d');
            const g = ctx.createLinearGradient(20, 40, 200, 210);
            g.addColorStop(0, 'rgba(255,255,255,0)');
            g.addColorStop(0.45, 'rgba(255,255,255,0.58)');
            g.addColorStop(0.55, 'rgba(255,255,255,0.16)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.ellipse(128, 128, 108, 62, -0.7, 0, Math.PI * 2);
            ctx.fill();
            return c;
        })(),
    );
    sweepTex.colorSpace = THREE.SRGBColorSpace;
    const sweep = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.58),
        new THREE.MeshBasicMaterial({
            map: sweepTex,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
            toneMapped: false,
        }),
    );
    sweep.rotation.x = -Math.PI / 2;
    sweep.position.y = 0.0875;
    group.add(sweep);

    // Crown + hanging ring at the top edge
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.075, 24), brass);
    neck.rotation.x = Math.PI / 2;
    neck.position.set(0, 0.035, -0.43);
    neck.castShadow = true;
    group.add(neck);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.028, 24), brassDark);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.035, -0.405);
    collar.castShadow = true;
    group.add(collar);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.017, 16, 56), brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.035, -0.522);
    ring.castShadow = true;
    group.add(ring);

    return group;
}

function createTicket() {
    const group = new THREE.Group();
    group.name = 'ticket';

    const w = 1.22;
    const h = 0.455;
    const notchX = w * 0.72;
    const notchR = 0.019;

    const texture = createTicketTexture();
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1 / w, 1 / h);
    texture.offset.set(0, 0);

    const capMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.84,
        metalness: 0.0,
    });
    const sideMat = new THREE.MeshStandardMaterial({
        color: '#EFE3CE',
        roughness: 0.9,
    });

    const geometry = new THREE.ExtrudeGeometry(ticketShape(w, h, notchX, notchR), {
        depth: 0.007,
        bevelEnabled: false,
        curveSegments: 18,
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(-w / 2, 0, h / 2);

    const ticket = new THREE.Mesh(geometry, [capMat, sideMat]);
    ticket.castShadow = true;
    ticket.receiveShadow = true;
    group.add(ticket);

    return group;
}

function addContactBlob(scene, blobTex, width, depth, x, z, rotationY = 0, opacity = 0.6) {
    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, depth),
        new THREE.MeshBasicMaterial({
            map: blobTex,
            transparent: true,
            opacity,
            depthWrite: false,
            toneMapped: false,
        }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = rotationY;
    mesh.position.set(x, 0.0015, z);
    mesh.renderOrder = 1;
    scene.add(mesh);
    return mesh;
}

export function buildStillLife(renderer) {
    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.52;
    pmrem.dispose();

    // Key light from upper-left; shadows fall down-right.
    const key = new THREE.DirectionalLight('#FFF6E8', 1.85);
    key.position.set(-2.4, 7.4, -2.8);
    key.target.position.set(1.65, 0, 0.1);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -4.2;
    key.shadow.camera.right = 4.2;
    key.shadow.camera.top = 4.2;
    key.shadow.camera.bottom = -4.2;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 22;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.015;
    scene.add(key, key.target);

    const fill = new THREE.DirectionalLight('#DCE8FF', 0.35);
    fill.position.set(4.2, 5.0, 4.4);
    scene.add(fill);

    const hemi = new THREE.HemisphereLight('#FFFFFF', '#D4DCEA', 0.32);
    scene.add(hemi);

    // Shadow catcher over the transparent canvas (page background supplies #F4F6FA).
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.ShadowMaterial({ opacity: 0.85, color: 0x0d1c36 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    const blobTex = blobShadowTexture();
    addContactBlob(scene, blobTex, 3.3, 2.55, 1.42, -0.14, 0.16, 0.28);
    addContactBlob(scene, blobTex, 1.35, 1.5, 2.74, -0.58, 0.0, 0.28);
    addContactBlob(scene, blobTex, 1.62, 0.82, 2.6, 0.86, 0.26, 0.26);

    const passport = createPassport();
    passport.position.set(1.42, 0, -0.16);
    passport.rotation.y = 0.16;
    scene.add(passport);

    const compass = createCompass();
    compass.position.set(2.74, 0, -0.6);
    compass.rotation.y = -0.32;
    scene.add(compass);

    const ticket = createTicket();
    ticket.position.set(2.62, 0.004, 0.86);
    ticket.rotation.y = 0.26;
    scene.add(ticket);

    return {
        scene,
        dispose() {
            scene.traverse((obj) => {
                if (obj.isMesh) {
                    obj.geometry?.dispose();
                    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                    for (const m of mats) {
                        for (const value of Object.values(m)) {
                            if (value && value.isTexture) value.dispose();
                        }
                        m.dispose();
                    }
                }
            });
            env.dispose();
        },
    };
}
