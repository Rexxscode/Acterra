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
    await page.evaluate(() => document.querySelector('a.font-semibold[href$="/register"]').click());
    await page.waitForFunction(() => location.pathname === '/register', { timeout: 15000 });
    await new Promise(r => setTimeout(r, 2200));
    const after = await page.evaluate(() => ({
        url: location.pathname,
        dataset: document.documentElement.dataset.authFlight || null,
        htmlClass: document.documentElement.className,
        overlayDisplay: getComputedStyle(document.querySelector('.auth-flight-root')).display,
        flightAnims: document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight')).length,
        skyPresent: !!document.querySelector('.auth-sky-backdrop'),
    }));
    console.log('AFTER_FWD', JSON.stringify(after));

    const p2 = await browser.newPage();
    await p2.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p2.goto(BASE + '/login', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 300));
    console.log('REDUCED_SKY', await p2.evaluate(() => {
        const c = document.querySelector('.auth-sky-clouds');
        const bd = document.querySelector('.auth-sky-backdrop');
        return { clouds: c ? getComputedStyle(c).animationName : null, backdrop: bd ? getComputedStyle(bd).position : null };
    }));
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
