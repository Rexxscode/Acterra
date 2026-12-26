const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const OUT = path.join(__dirname, 'analysis', 'frames');

async function capture(page, url, selector, tag, duration) {
    const dir = path.join(OUT, tag);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await page.goto(BASE + url, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate(() => {
        if (window.__origStartVT) return;
        window.__origStartVT = document.startViewTransition.bind(document);
        window.__vtAnims = null;
        document.startViewTransition = (cb) => {
            const t = window.__origStartVT(cb);
            t.ready.then(() => {
                const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight') || a.animationName === 'panel-enter');
                anims.forEach(a => a.pause());
                window.__vtAnims = anims;
            }).catch(() => {});
            return t;
        };
    });
    await page.evaluate((sel) => document.querySelector(sel).click(), selector);
    await page.waitForFunction(() => window.__vtAnims !== null && window.__vtAnims.length > 0, { timeout: 15000 });
    const names = await page.evaluate(() => window.__vtAnims.map(a => ({ n: a.animationName, p: a.effect.pseudoElement, d: a.effect.getTiming().duration })));
    console.log(tag, names.length, 'anims', names.map(x => `${x.n}@${x.p}`).join(','));
    const us = [0, 0.08, 0.16, 0.24, 0.32, 0.40, 0.48, 0.56, 0.64, 0.72, 0.80, 0.88, 0.96, 1.0];
    for (const u of us) {
        await page.evaluate((u, dur) => {
            for (const a of window.__vtAnims) a.currentTime = u * dur;
            for (const a of document.getAnimations()) {
                if (a.animationName === 'panel-enter' || a.animationName === 'auth-sky-drift') { a.pause(); a.currentTime = 0; }
            }
        }, u, duration);
        await new Promise(r => setTimeout(r, 80));
        await page.screenshot({ path: path.join(dir, `u${String(Math.round(u * 100)).padStart(3, '0')}.png`) });
    }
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
    await capture(page, '/login', 'a.font-semibold[href$="/register"]', 'fwd', 1600);
    await capture(page, '/register', 'a.font-semibold[href$="/login"]', 'rev', 1600);
    console.log('errors', errors.slice(0, 10));
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
