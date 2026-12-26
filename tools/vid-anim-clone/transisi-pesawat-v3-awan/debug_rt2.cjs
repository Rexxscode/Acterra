const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(__dirname, 'analysis', 'rt');

async function run(delay, neutralize) {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: false,
        args: ['--no-sandbox', '--window-size=1300,900', '--window-position=0,0', '--hide-scrollbars'],
        defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8000/login', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 400));
    if (neutralize) {
        await page.addStyleTag({ content: 'html.auth-flight-live-hidden .auth-flight-root { visibility: visible !important; }' });
    }
    await page.evaluate(() => {
        const orig = document.startViewTransition.bind(document);
        window.__readyAt = null;
        document.startViewTransition = (cb) => {
            const t = orig(cb);
            t.ready.then(() => { window.__readyAt = performance.now(); }).catch(() => {});
            return t;
        };
    });
    await page.evaluate(() => document.querySelector('a.font-semibold[href$="/register"]').click());
    await page.waitForFunction(() => window.__readyAt !== null, { timeout: 15000 });
    await new Promise(r => setTimeout(r, delay));
    const info = await page.evaluate(() => {
        const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight'));
        return {
            at: Math.round(performance.now() - window.__readyAt),
            u: Math.max(...anims.map(a => Number(a.currentTime) || 0)) / 1600,
            htmlClass: document.documentElement.className,
        };
    });
    const file = path.join(OUT, `n_${delay}_${neutralize ? 'neutral' : 'normal'}.png`);
    await page.screenshot({ path: file });
    console.log('shot', file, JSON.stringify(info));
    await browser.close();
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    await run(650, true);
    await run(650, false);
})().catch(e => { console.error(e); process.exit(1); });
