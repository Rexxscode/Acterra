const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: 'new',
        args: ['--no-sandbox', '--window-size=1280,720', '--hide-scrollbars'],
        defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8000/login', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 400));

    const info = await page.evaluate(() => {
        document.documentElement.dataset.authFlight = 'to-register';
        const root = document.querySelector('.auth-flight-root');
        const plane = document.querySelector('.auth-flight-plane');
        const inner = document.querySelector('.auth-flight-plane-inner');
        const svg = document.querySelector('.auth-flight-plane-svg');
        const cs = (el) => {
            const s = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return {
                display: s.display, visibility: s.visibility, opacity: s.opacity,
                rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
                vt: s.viewTransitionName,
            };
        };
        const vto = (pseudo) => {
            const s = getComputedStyle(document.documentElement, pseudo);
            return { content: s.content, w: s.width, h: s.height, transform: s.transform, animationName: s.animationName };
        };
        return {
            root: root ? cs(root) : null,
            plane: plane ? cs(plane) : null,
            inner: inner ? cs(inner) : null,
            svg: svg ? cs(svg) : null,
            rects: [...document.querySelectorAll('.auth-flight-dot')].map(el => {
                const r = el.getBoundingClientRect();
                return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
            }),
            layerCount: document.querySelectorAll('.auth-flight-layer').length,
        };
    });
    console.log(JSON.stringify(info, null, 1));

    // hide everything except the plane so we can see the static render
    await page.addStyleTag({
        content: `
            html[data-auth-flight] .auth-flight-root { display: block !important; }
            .auth-flight-tether, .auth-flight-dashes, .auth-flight-tear, .auth-flight-trail { display: none !important; }
            .auth-flight-plane { display: block !important; }
        `,
    });
    await new Promise(r => setTimeout(r, 150));
    const out = path.join(__dirname, 'analysis', 'static_plane.png');
    await page.screenshot({ path: out });
    console.log('wrote', out);
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
