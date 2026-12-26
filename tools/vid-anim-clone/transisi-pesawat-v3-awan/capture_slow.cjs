const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const OUT = path.join(__dirname, 'analysis', 'slow');
const RATE = 0.25;
const DURATION = 1600;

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
    await client.send('Animation.enable');
    await client.send('Animation.setPlaybackRate', { playbackRate: RATE });
    await page.evaluate((sel) => document.querySelector(sel).click(), selector);
    await page.waitForFunction(() => window.__readyAt !== null, { timeout: 15000 });
    const frames = [];
    const wallEnd = DURATION / RATE + 800;
    let idx = 0;
    while (true) {
        const t = await page.evaluate(() => (window.__readyAt === null ? -1 : performance.now() - window.__readyAt));
        if (t > wallEnd) break;
        const file = path.join(dir, `f${String(idx).padStart(3, '0')}.png`);
        await page.screenshot({ path: file });
        frames.push({ idx: String(idx).padStart(3, '0'), t: Math.round(t), file });
        idx++;
    }
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ rate: RATE, duration: DURATION, frames }, null, 2));
    console.log(tag, 'frames', frames.length, 'last t', frames[frames.length - 1].t);
}

(async () => {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: 'new',
        args: ['--no-sandbox', '--disable-gpu', '--window-size=1280,720', '--hide-scrollbars'],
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
