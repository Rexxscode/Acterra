const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1280, height: 720 } });
  const page = await browser.newPage();
  page.on('console', m => console.log('[page]', m.text()));
  await page.goto('http://127.0.0.1:8000/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    const orig = document.startViewTransition.bind(document);
    window.__vt = [];
    document.startViewTransition = (cb) => {
      const t = orig(cb);
      window.__vt.push('called');
      t.ready.then(() => {
        window.__vt.push('ready attr=' + document.documentElement.dataset.authFlight);
        setTimeout(() => {
          const anims = document.getAnimations().map(a => ({ name: a.animationName || a.transitionProperty, state: a.playState, target: a.effect && a.effect.target && (a.effect.target.className || a.effect.target.nodeName || String(a.effect.target)), pseudo: a.effect && a.effect.pseudoElement }));
          window.__vtAnims = anims;
          const root = document.querySelector('.auth-flight-root');
          window.__vtRoot = root ? { disp: getComputedStyle(root).display, html: root.children.length } : null;
          const styles = document.getAnimations().map(a => {
            const t = a.effect && a.effect.target;
            return { name: a.animationName, pseudo: a.effect && a.effect.pseudoElement, dur: a.effect && a.effect.getTiming && a.effect.getTiming().duration };
          });
          window.__vtStyles = styles;
        }, 120);
      });
      return t;
    };
  });
  await page.evaluate(() => document.querySelector('a[href$="/register"]').click());
  await new Promise(r => setTimeout(r, 900));
  const res = await page.evaluate(() => ({ vt: window.__vt, url: location.href, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, fn: typeof document.startViewTransition, root: window.__vtRoot }));
  console.log(JSON.stringify(res, null, 1));
  await browser.close();
})();

