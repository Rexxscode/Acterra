const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(__dirname, 'analysis', 'rt');

async function run(hideDelay, shotDelay) {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: false,
        args: ['--no-sandbox', '--window-size=1300,900', '--window-position=0,0', '--hide-scrollbars'],
        defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    await page.evaluateOnNewDocument((hd) => {
        const origAdd = DOMTokenList.prototype.add;
        DOMTokenList.prototype.add = function (...args) {
            if (args.includes('auth-flight-live-hidden')) {
                const rest = args.filter(a => a !== 'auth-flight-live-hidden');
                if (rest.length) origAdd.apply(this, rest);
                setTimeout(() => origAdd.call(this, 'auth-flight-live-hidden'), hd);
                return;
            }
            return origAdd.apply(this, args);
        };
    }, hideDelay);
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
    await page.evaluate(() => document.querySelector('a.font-semibold[href$="/register"]').click());
    await page.waitForFunction(() => window.__readyAt !== null, { timeout: 15000 });
    await new Promise(r => setTimeout(r, shotDelay));
    const info = await page.evaluate(() => {
        const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight'));
        return {
            at: Math.round(performance.now() - window.__readyAt),
            u: Math.max(...anims.map(a => Number(a.currentTime) || 0)) / 1600,
            hidden: document.documentElement.classList.contains('auth-flight-live-hidden'),
        };
    });
    const file = path.join(OUT, `hd_${hideDelay}_${shotDelay}.png`);
    await page.screenshot({ path: file });
    console.log('shot', file, JSON.stringify(info));
    await browser.close();
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    await run(50, 200);
    await run(150, 300);
    await run(400, 550);
    await run(800, 950);
})().catch(e => { console.error(e); process.exit(1); });
