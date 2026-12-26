const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(__dirname, 'analysis', 'rt');

function pseudoInfo() {
    const root = document.documentElement;
    const pseudo = (p) => {
        const s = getComputedStyle(root, p);
        return {
            display: s.display, visibility: s.visibility, opacity: s.opacity,
            transform: s.transform, w: s.width, h: s.height,
            anim: s.animationName, z: s.zIndex,
        };
    };
    return {
        readyState: document.readyState,
        htmlClass: root.className,
        dataset: root.dataset.authFlight || null,
        plane: pseudo('::view-transition-new(auth-flight-plane)'),
        planeGroup: pseudo('::view-transition-group(auth-flight-plane)'),
        tear: pseudo('::view-transition-new(auth-flight-tear)'),
        oldRoot: pseudo('::view-transition-old(root)'),
        newRoot: pseudo('::view-transition-new(root)'),
    };
}

async function run(delay) {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: false,
        args: ['--no-sandbox', '--window-size=1300,900', '--window-position=0,0', '--hide-scrollbars'],
        defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8000/login', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate(() => {
        const orig = document.startViewTransition.bind(document);
        window.__readyAt = null;
        document.startViewTransition = (cb) => {
            const t = orig(cb);
            t.ready.then(() => { window.__readyAt = performance.now(); }).catch(() => {});
            return t;
        };
    });
    const client = await page.createCDPSession();
    await page.evaluate(() => document.querySelector('a.font-semibold[href$="/register"]').click());
    await page.waitForFunction(() => window.__readyAt !== null, { timeout: 15000 });
    await new Promise(r => setTimeout(r, delay));
    const before = await page.evaluate(() => {
        const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight'));
        return {
            at: Math.round(performance.now() - window.__readyAt),
            anims: anims.map(a => [a.animationName, a.effect.pseudoElement, Math.round(a.currentTime || 0), a.playState]),
            pseudo: (() => {
                const r = document.documentElement;
                const g = (p) => { const s = getComputedStyle(r, p); return { d: s.display, v: s.visibility, tr: s.transform, w: s.width, h: s.height, z: s.zIndex, anim: s.animationName }; };
                return {
                    plane: g('::view-transition-new(auth-flight-plane)'),
                    planeGrp: g('::view-transition-group(auth-flight-plane)'),
                    rootNew: g('::view-transition-new(root)'),
                    teard: g('::view-transition-new(auth-flight-tear)'),
                    teth: g('::view-transition-new(auth-flight-tether-top)'),
                };
            })(),
        };
    });
    const file = path.join(OUT, `rt_${delay}.png`);
    await page.screenshot({ path: file });
    const after = await page.evaluate(() => {
        const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight'));
        return {
            at: Math.round(performance.now() - window.__readyAt),
            anims: anims.map(a => [a.animationName, Math.round(a.currentTime || 0), a.playState]),
            dataset: document.documentElement.dataset.authFlight || null,
            htmlClass: document.documentElement.className,
        };
    });
    console.log('DELAY', delay, JSON.stringify(before), 'AFTER', JSON.stringify(after));
    await browser.close();
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    await run(350);
    await run(650);
    await run(950);
})().catch(e => { console.error(e); process.exit(1); });
