const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const OUT = path.join(__dirname, 'analysis', 'capture');

async function record(page, selector, tag) {
    const dir = path.join(OUT, tag);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const client = await page.createCDPSession();
    const frames = [];
    let base = Date.now();
    client.on('Page.screencastFrame', async (frame) => {
        const idx = String(frames.length).padStart(3, '0');
        const file = path.join(dir, `f${idx}.jpg`);
        fs.writeFileSync(file, Buffer.from(frame.data, 'base64'));
        frames.push({ idx, t: Date.now() - base, file });
        try { await client.send('Page.screencastFrameAck', { sessionId: frame.sessionId }); } catch {}
    });
    await client.send('Page.startScreencast', { format: 'jpeg', quality: 82, everyNthFrame: 1, maxWidth: 1280, maxHeight: 720 });
    await new Promise(r => setTimeout(r, 400));
    await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error('selector not found: ' + sel);
        el.click();
    }, selector);
    const clickOffset = Date.now() - base;
    await new Promise(r => setTimeout(r, 2300));
    await client.send('Page.stopScreencast');
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ clickOffset, frames }, null, 2));
    return { frames: frames.length, url: page.url() };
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

    await page.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 500));
    console.log('login has VT:', await page.evaluate(() => typeof document.startViewTransition));
    console.log('fwd', await record(page, 'a.font-semibold[href$="/register"]', 'fwd'));

    await page.goto(BASE + '/register', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 500));
    console.log('rev', await record(page, 'a.font-semibold[href$="/login"]', 'rev'));

    console.log('errors', errors.slice(0, 10));
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
