const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const OUT = path.join(__dirname, 'analysis', 'real');

async function capture(page, url, selector, tag) {
    const dir = path.join(OUT, tag);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await page.goto(BASE + url, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate(() => {
        if (window.__origStartVT) return;
        window.__origStartVT = document.startViewTransition.bind(document);
        window.__readyAt = null;
        document.startViewTransition = (cb) => {
            const t = window.__origStartVT(cb);
            t.ready.then(() => { window.__readyAt = performance.now(); }).catch(() => {});
            return t;
        };
    });
    const client = await page.createCDPSession();
    await page.evaluate((sel) => document.querySelector(sel).click(), selector);
    await page.waitForFunction(() => window.__readyAt !== null, { timeout: 15000 });
    const frames = [];
    let idx = 0;
    while (true) {
        const info = await page.evaluate(() => {
            const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight'));
            const cur = anims.length ? Math.max(...anims.map(a => Number(a.currentTime) || 0)) : -1;
            return { cur, wall: performance.now() - window.__readyAt, n: anims.length };
        });
        if (info.wall > 2300) break;
        const file = path.join(dir, `f${String(idx).padStart(3, '0')}.png`);
        await page.screenshot({ path: file });
        frames.push({ idx: String(idx).padStart(3, '0'), t: Math.round(info.wall), cur: Math.round(info.cur), u: +(info.cur / 1600).toFixed(3), n: info.n });
        idx++;
    }
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ frames }, null, 2));
    console.log(tag, 'frames', frames.length);
    console.log(frames.map(f => `${f.idx}:${f.t}/${f.u}`).join(' '));
}

(async () => {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: false,
        args: ['--no-sandbox', '--window-size=1300,900', '--window-position=0,0', '--hide-scrollbars'],
        defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    await capture(page, '/login', 'a.font-semibold[href$="/register"]', 'fwd');
    await capture(page, '/register', 'a.font-semibold[href$="/login"]', 'rev');
    console.log('errors', errors.slice(0, 10));
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
