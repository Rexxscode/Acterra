const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(__dirname, 'analysis', 'rt');

const variants = {
    neutral: 'html.auth-flight-live-hidden .auth-flight-root { visibility: visible !important; }',
    hide_others_keep_plane: `
        html.auth-flight-live-hidden .auth-flight-root { visibility: visible !important; }
        html.auth-flight-live-hidden .auth-flight-tether,
        html.auth-flight-live-hidden .auth-flight-dashes,
        html.auth-flight-live-hidden .auth-flight-tear,
        html.auth-flight-live-hidden .auth-flight-trail { visibility: hidden !important; }
    `,
    hide_plane_keep_others: `
        html.auth-flight-live-hidden .auth-flight-root { visibility: visible !important; }
        html.auth-flight-live-hidden .auth-flight-plane { visibility: hidden !important; }
        html.auth-flight-live-hidden .auth-flight-tear,
        html.auth-flight-live-hidden .auth-flight-dashes,
        html.auth-flight-live-hidden .auth-flight-trail { visibility: hidden !important; }
    `,
    opacity_zero_others: `
        html.auth-flight-live-hidden .auth-flight-root { visibility: visible !important; opacity: 0 !important; }
        html.auth-flight-live-hidden .auth-flight-plane { opacity: 1 !important; }
    `,
};

async function run(name, css, delay) {
    const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: false,
        args: ['--no-sandbox', '--window-size=1300,900', '--window-position=0,0', '--hide-scrollbars'],
        defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    });
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8000/login', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 400));
    if (css) await page.addStyleTag({ content: css });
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
    const file = path.join(OUT, `v_${name}.png`);
    await page.screenshot({ path: file });
    console.log('shot', file);
    await browser.close();
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    await run('keep_plane', variants.hide_others_keep_plane, 650);
    await run('hide_plane', variants.hide_plane_keep_others, 650);
    await run('opacity_plane', variants.opacity_zero_others, 650);
})().catch(e => { console.error(e); process.exit(1); });
