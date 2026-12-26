const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
(async () => {
    const browser = await puppeteer.launch({
        executablePath: CHROME, headless: false,
        args: ['--no-sandbox', '--window-size=1300,900', '--window-position=0,0'],
        defaultViewport: { width: 1280, height: 720 },
    });
    const page = await browser.newPage();
    await page.goto(BASE + '/login', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate(() => {
        window.__t0 = performance.now();
        window.__log = [];
        const orig = document.startViewTransition.bind(document);
        document.startViewTransition = (cb) => {
            const t = orig(cb);
            t.finished.then(() => window.__log.push(['finished', Math.round(performance.now() - window.__t0)])).catch((e) => window.__log.push(['finishedReject', String(e)]));
            t.ready.then(() => window.__log.push(['ready', Math.round(performance.now() - window.__t0)])).catch((e) => window.__log.push(['readyReject', String(e)]));
            return t;
        };
    });
    await page.evaluate(() => document.querySelector('a.font-semibold[href$="/register"]').click());
    for (let i = 0; i < 14; i++) {
        await new Promise(r => setTimeout(r, 300));
        const s = await page.evaluate(() => {
            const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight'));
            return {
                at: Math.round(performance.now() - window.__t0),
                path: location.pathname,
                ds: document.documentElement.dataset.authFlight || null,
                cls: document.documentElement.className,
                n: anims.length,
                states: [...new Set(anims.map(a => a.playState))],
                cur: anims.length ? Math.round(Math.max(...anims.map(a => Number(a.currentTime) || 0))) : -1,
                log: window.__log.map(x => x.join(':')).join(','),
            };
        });
        console.log(JSON.stringify(s));
    }
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
