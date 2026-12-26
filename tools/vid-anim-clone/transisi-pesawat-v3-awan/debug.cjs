const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1280, height: 720 } });
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:8000/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => { document.documentElement.dataset.authFlight = 'to-register'; });
  const info = await page.evaluate(() => {
    const out = { root: null, els: [] };
    const r = document.querySelector('.auth-flight-root');
    if (r) { const cs = getComputedStyle(r); out.root = { display: cs.display, rect: r.getBoundingClientRect().toJSON(), parent: r.parentElement && r.parentElement.className }; }
    document.querySelectorAll('.auth-flight-root *').forEach(el => {
      const cs = getComputedStyle(el);
      if (cs.viewTransitionName && cs.viewTransitionName !== 'none') {
        out.els.push({ cls: el.className, vtn: cs.viewTransitionName, rect: el.getBoundingClientRect().toJSON(), disp: cs.display });
      }
    });
    return out;
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
