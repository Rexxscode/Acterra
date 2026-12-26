const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const OUT = path.join(__dirname, 'analysis', 'verify');

async function newPage(browser, opts = {}) {
    const page = await browser.newPage();
    if (opts.reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    const errors = [];
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page._errors = errors;
    return page;
}

async function testReverse(browser) {
    const page = await newPage(browser);
    await page.goto(BASE + '/register', { waitUntil: 'networkidle2' });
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
    await page.evaluate(() => document.querySelector('a.font-semibold[href$="/login"]').click());
    await page.waitForFunction(() => window.__readyAt !== null, { timeout: 15000 });
    await new Promise(r => setTimeout(r, 650));
    const info = await page.evaluate(() => {
        const anims = document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight'));
        const r = document.documentElement;
        const g = (p) => { const s = getComputedStyle(r, p); return { tr: s.transform, anim: s.animationName, d: s.display }; };
        return {
            u: Math.max(...anims.map(a => Number(a.currentTime) || 0)) / 1600,
            dataset: r.dataset.authFlight || null,
            htmlClass: r.className,
            plane: g('::view-transition-new(auth-flight-plane)'),
            planeInner: getComputedStyle(document.querySelector('.auth-flight-plane-inner')).transform,
            trailInner: getComputedStyle(document.querySelector('.auth-flight-trail-inner')).transform,
            tearInner: getComputedStyle(document.querySelector('.auth-flight-tear-inner')).transform,
            dirAttr: r.getAttribute('data-auth-flight'),
        };
    });
    const file = path.join(OUT, 'rev_650.png');
    await page.screenshot({ path: file });
    console.log('REVERSE', JSON.stringify(info), 'errors', page._errors.length);
    await page.close();
}

async function testReduced(browser) {
    const page = await newPage(browser, { reduced: true });
    await page.goto(BASE + '/login', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate(() => {
        window.__vtCalls = 0;
        const orig = document.startViewTransition ? document.startViewTransition.bind(document) : null;
        if (orig) document.startViewTransition = (...a) => { window.__vtCalls++; return orig(...a); };
    });
    const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    await page.evaluate(() => document.querySelector('a.font-semibold[href$="/register"]').click());
    await page.waitForFunction(() => location.pathname === '/register', { timeout: 15000 });
    await new Promise(r => setTimeout(r, 500));
    const info = await page.evaluate(() => ({
        url: location.pathname,
        vtCalls: window.__vtCalls,
        dataset: document.documentElement.dataset.authFlight || null,
        flightAnims: document.getAnimations().filter(a => String(a.animationName || '').startsWith('auth-flight')).length,
        overlayDisplay: getComputedStyle(document.querySelector('.auth-flight-root')).display,
        overlayCount: document.querySelectorAll('.auth-flight-root').length,
        contentPresent: !!document.querySelector('form') || document.body.innerText.length > 100,
    }));
    console.log('REDUCED', 'matchMedia=' + reduced, JSON.stringify(info), 'errors', page._errors.length);
    await page.close();
}

async function testBackdrop(browser) {
    for (const route of ['/login', '/register']) {
        const page = await newPage(browser);
        await page.goto(BASE + route, { waitUntil: 'networkidle2' });
        await new Promise(r => setTimeout(r, 500));
        const info = await page.evaluate(() => {
            const bd = document.querySelector('.auth-sky-backdrop');
            const clouds = document.querySelector('.auth-sky-clouds');
            const main = document.querySelector('main');
            const cs = bd ? getComputedStyle(bd) : null;
            const r = bd ? bd.getBoundingClientRect() : null;
            const mr = main ? main.getBoundingClientRect() : null;
            const top = document.elementFromPoint(640, 360);
            return {
                backdrop: !!bd,
                clouds: !!clouds,
                position: cs && cs.position,
                zIndex: cs && cs.zIndex,
                pointerEvents: cs && cs.pointerEvents,
                rect: r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
                mainRect: mr && [Math.round(mr.x), Math.round(mr.y), Math.round(mr.width), Math.round(mr.height)],
                topAtCenter: top ? (top.tagName + '.' + (top.className || '').toString().slice(0, 40)) : null,
                cloudAnim: clouds ? getComputedStyle(clouds).animationName : null,
                overlayDisplay: document.querySelector('.auth-flight-root') ? getComputedStyle(document.querySelector('.auth-flight-root')).display : null,
            };
        });
        await page.screenshot({ path: path.join(OUT, `rest_${route.slice(1)}.png`) });
        console.log('BACKDROP', route, JSON.stringify(info), 'errors', page._errors.length);
        await page.close();
    }
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: false,
        args: ['--no-sandbox', '--window-size=1300,900', '--window-position=0,0', '--hide-scrollbars'],
        defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    });
    await testBackdrop(browser);
    await testReduced(browser);
    await testReverse(browser);
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
