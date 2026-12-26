const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1280, height: 720 } });
  const page = await browser.newPage();
  page.on('console', m => console.log('[page]', m.text()));
  await page.goto('http://127.0.0.1:8000/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    const orig = document.startViewTransition.bind(document);
    document.startViewTransition = (cb) => {
      const t = orig(cb);
      t.ready.then(() => {
        const now = performance.now();
        const anims = document.getAnimations().map(a => {
          const tm = a.effect.getTiming();
          const tgt = a.effect.target;
          const pseudo = a.effect.pseudoElement;
          return { name: a.animationName || null, pseudo, dur: tm.duration, delay: tm.delay, state: a.playState, current: Math.round(a.currentTime || 0) };
        });
        console.log('READY anims=' + JSON.stringify(anims));
        const names = new Set(['auth-flight-plane-right','auth-flight-tear-right','auth-flight-clip-right','auth-flight-old-right','auth-flight-tether-top-right','auth-flight-dashes-drift','auth-flight-trail-fade']);
        const vtAnims = document.getAnimations().filter(a => a.effect && (a.animationName === 'auth-flight-plane-right' || String(a.animationName || '').startsWith('auth-flight')));
        vtAnims.forEach(a => {
          a.finished.then(() => console.log('FINISHED ' + (a.animationName || a.transitionProperty) + ' at ' + Math.round(performance.now() - now) + 'ms ' + (a.effect.pseudoElement||''))).catch(() => {});
        });
      });
      return t;
    };
  });
  await page.evaluate(() => document.querySelector('a.font-semibold[href$="/register"]').click());
  await new Promise(r => setTimeout(r, 2500));
  await browser.close();
})();
