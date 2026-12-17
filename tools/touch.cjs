// An Audit's touch and layout sweep (Audit 40, D-016): at each phone, tablet and PC size, for a new player (hints on)
// and a returning one, with the clock plate at its widest ("Winter", "Year 500", "Wet year", "Dry year · Fire", "Snowy winter": Audit 100): every button
// at least 44 px and on screen, no overlap between the plates, the map, the hint and the bar, the bar's rows, and any
// console error; then the menu's buttons, opened, and the time-lapse plate's (Audit 90). One line per size. Run: `npm run touch`.
const { serve } = require('../tests/serve.cjs');
const SIZES = [[390, 844, 1], [375, 667, 1], [360, 740, 1], [320, 568, 1], [568, 320, 1], [844, 390, 1], [1280, 800, 0]];
(async () => {
  const { chromium } = require('playwright');
  const srv = await serve(), browser = await chromium.launch();
  for (const [w, h, touch] of SIZES) {
    for (const fresh of [true, false]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 2 });
      const page = await ctx.newPage(); const errs = [];
      page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
      if (!fresh) await page.addInitScript(() => localStorage.setItem('watershed.hints', 'all'));
      await page.goto(srv.url + '?seed=3'); await page.waitForFunction(() => window.__ws && window.__ws.game);
      await page.evaluate(() => { for (const id of ['wet', 'dry', 'fire', 'winter']) document.getElementById(id).hidden = false; document.getElementById('winter').textContent = 'Snowy winter'; document.getElementById('season').textContent = 'Winter'; document.getElementById('year').textContent = '500'; window.dispatchEvent(new Event('resize')); });
      await page.waitForTimeout(400);
      const r = await page.evaluate(() => {
        const vis = el => el && !el.hidden && !el.closest('[hidden]') && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
        const out = { small: [], off: [], overlap: [] };
        const btns = [...document.querySelectorAll('button')].filter(vis);
        for (const b of btns) { const r = b.getBoundingClientRect(); if (r.width < 44 || r.height < 44) out.small.push(b.id || b.textContent + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.off.push(b.id || b.textContent); }
        const boxes = { title: 'title', clock: 'clock', bar: 'bar', hint: 'hint', menu: 'menu-btn' };
        const rs = Object.fromEntries(Object.entries(boxes).map(([k, id]) => [k, vis(document.getElementById(id)) ? document.getElementById(id).getBoundingClientRect() : null]));
        const v = window.__ws.view; rs.map = { left: v.x, top: v.y, right: v.x + v.side, bottom: v.y + v.side };
        const hit = (a, b) => a && b && a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
        const ks = Object.keys(rs);
        for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
          if ((ks[i] === 'menu' && ks[j] === 'bar') || (ks[i] === 'bar' && ks[j] === 'menu')) continue;
          if (hit(rs[ks[i]], rs[ks[j]])) out.overlap.push(ks[i] + '/' + ks[j]);
        }
        out.compact = document.getElementById('bar').classList.contains('compact');
        out.rows = new Set([...document.getElementById('bar').children].filter(vis).map(c => Math.round(c.getBoundingClientRect().top))).size;
        out.hint = window.__ws.hint.step; out.zoom = window.__ws.cam.zoom.toFixed(2);
        return out;
      });
      // The menu open (Audit 80): its buttons, Sound's − and + among them, are 44 px or more too (the plate scrolls, so
      // a button below its fold is not off screen).
      await page.click('#menu-btn'); await page.waitForTimeout(200);
      r.menuSmall = await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter(b => !b.closest('[hidden]') && b.getBoundingClientRect().width > 0)
        .filter(b => { const q = b.getBoundingClientRect(); return q.width < 44 || q.height < 44; }).map(b => b.id || b.textContent));
      // The time-lapse plate (Audit 90): its buttons, the sheet switch and the scrub bar are 44 px or more and on screen.
      await page.evaluate(() => { window.__ws.menu.close(); window.__ws.lapse.open(); }); await page.waitForTimeout(200);
      r.lapseBad = await page.evaluate(() => [...document.querySelectorAll('#lapse button, #lapse-scrub, #lapse-view')].filter(b => !b.closest('[hidden]'))
        .filter(b => { const q = b.getBoundingClientRect(); return q.width < 44 || q.height < 44 || q.left < 0 || q.top < 0 || q.right > innerWidth + 0.5 || q.bottom > innerHeight + 0.5; }).map(b => b.id));
      console.log(`${w}x${h} ${fresh ? 'new' : 'returning'}`, JSON.stringify(r), errs.length ? 'ERRORS ' + errs.join('|') : '');
      await ctx.close();
    }
  }
  await browser.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
