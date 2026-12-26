// Browser: the map's signs in How to play (Build 134, systems/happenings.md § Build 134, D-314): every sign is drawn, in the
// map's own colours, none before the page first opens and once only after; the plate still scrolls to Back on the
// smallest phone; the clock stays paused. Fails on 0.3.134 (no render/signs.js).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), { SIGNS, SIGN_W, SIGN_H } = await import('../src/render/signs.js');
  const ids = SIGNS.map(s => s[0]);
  check('every sign has its own name and words under 40 letters', new Set(ids).size === ids.length && SIGNS.every(s => s[1].length > 3 && s[1].length < 40), SIGNS.map(s => s[1]).filter(w => w.length >= 40).join());
  // The colour each sign must show: the map's own, from config.js where it is there.
  const ink = { contour: C.CONTOUR_INDEX.color, river: C.RIVER_LINE.color, lake: C.SHORE_LINE.color, marsh: C.MARSH_INK, snow: `rgb(${C.SNOW_WHITE})`, trees: C.FOREST_INK, fire: C.FIRE_EMBER,
    stumps: C.FIRE_STUMP, dam: C.BEAVER_INK, beaver: '#6b4423', salmon: C.FISH_INK, brown: C.BEAVER_RING_INK, red: C.SALMON_INK };
  check('the test knows a colour for every sign', ids.every(id => ink[id]), ids.filter(id => !ink[id]).join());

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { check('playwright is available', false, 'npm i --no-save playwright'); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    for (const [w, h] of [[390, 844], [320, 568], [568, 320]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(srv.url + '?seed=3'); await page.waitForFunction(() => window.__ws && window.__ws.menu, null, { timeout: 10000 });
      await page.tap('#menu-btn');
      const early = await page.evaluate(() => document.querySelectorAll('canvas[data-sign]').length);
      const t0 = await page.evaluate(() => window.__ws.game.clock.seasons);
      await page.tap('#menu-help-btn');
      const s = await page.evaluate(() => {
        const plate = document.querySelector('.menu-plate').getBoundingClientRect(), list = [...document.querySelectorAll('canvas[data-sign]')];
        return { ids: list.map(c => c.dataset.sign), sizes: list.every(c => c.clientWidth && c.width === 2 * c.clientWidth && c.height === 2 * c.clientHeight), w: list[0].clientWidth, h: list[0].clientHeight,
          wide: list.filter(c => c.parentNode.scrollWidth > c.parentNode.clientWidth + 1 || c.nextSibling.getBoundingClientRect().right > plate.right).length,
          rows: Math.max(...list.map(c => c.nextSibling.getClientRects().length && Math.round(c.nextSibling.offsetHeight / 20))),
          parts: [...document.querySelectorAll('#help-list .help-part')].map(p => p.dataset.part) };
      });
      const at = `${w}×${h}: `;
      check(at + 'no sign before the page opens, all of them after, sharp and to size', early === 0 && s.ids.join() === ids.join() && s.sizes && s.w === SIGN_W && s.h === SIGN_H, JSON.stringify(s));
      check(at + 'right after the touch rows', s.parts.join() === 'touch,signs,mouse,keys', s.parts.join());
      check(at + 'words inside the plate, two rows at most', !s.wide && s.rows <= 2, JSON.stringify(s));
      if (w === 390) {
        // Every sign has its ink: pixels near its colour laid over the paper-pale to dark land; and no two are alike.
        const seen = await page.evaluate(ink => {
          const one = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = c => { one.clearRect(0, 0, 1, 1); one.fillStyle = c; one.fillRect(0, 0, 1, 1); return one.getImageData(0, 0, 1, 1).data; };
          return [...document.querySelectorAll('canvas[data-sign]')].map(c => {
            const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, [r, g, b] = rgb(ink[c.dataset.sign]);
            let n = 0; for (let i = 0; i < px.length; i += 4) if (Math.abs(px[i] - r) + Math.abs(px[i + 1] - g) + Math.abs(px[i + 2] - b) < 90) n++;
            return { id: c.dataset.sign, n, of: px.length / 4, url: c.toDataURL() };
          });
        }, ink);
        const bare = seen.filter(x => x.n < 20 || x.n === x.of);
        check('every sign shows its ink', seen.length === ids.length && bare.length === 0, seen.map(x => x.id + ' ' + x.n).join(', '));
        check('no two signs are alike', new Set(seen.map(x => x.url)).size === ids.length);
        // Twice opened, drawn once: a dot put on a sign is still there.
        await page.evaluate(() => { const c = document.querySelector('canvas[data-sign]'), g = c.getContext('2d'); g.fillStyle = '#f0f'; g.fillRect(0, 0, 9, 9); });
        await page.tap('#help-back'); await page.tap('#menu-help-btn');
        const again = await page.evaluate(() => { const l = document.querySelectorAll('canvas[data-sign]'), d = l[0].getContext('2d').getImageData(1, 1, 1, 1).data; return { n: l.length, dot: [...d].join() }; });
        check('opened twice, the signs are drawn once', again.n === ids.length && again.dot === '255,0,255,255', JSON.stringify(again));
        // A canvas a phone took away and gives back is drawn again (B-013).
        await page.evaluate(() => document.querySelector('canvas[data-sign]').dispatchEvent(new Event('contextrestored')));
        check('a sign handed back blank is drawn again', await page.evaluate(() => document.querySelector('canvas[data-sign]').toDataURL()) === seen[0].url);
      }
      const back = await page.evaluate(() => { const p = document.querySelector('.menu-plate'); p.scrollTop = p.scrollHeight; const b = document.getElementById('help-back').getBoundingClientRect(), r = p.getBoundingClientRect(); return b.top >= r.top && b.bottom <= r.bottom + 1 && r.bottom <= innerHeight; });
      check(at + 'the plate scrolls to its Back button', back);
      const t1 = await page.evaluate(() => ({ t: window.__ws.game.clock.seasons, paused: window.__ws.game.clock.paused }));
      check(at + 'the clock stays paused', t1.paused && t1.t === t0, JSON.stringify([t0, t1]));
      await page.close();
    }
    const pc = await browser.newPage({ viewport: { width: 1280, height: 800 } }); pc.on('pageerror', e => errors.push(e.message));
    await pc.goto(srv.url + '?seed=3'); await pc.waitForFunction(() => window.__ws && window.__ws.menu, null, { timeout: 10000 }); await pc.keyboard.press('h');
    const parts = await pc.evaluate(() => [...document.querySelectorAll('#help-list .help-part')].map(p => p.dataset.part).join());
    check('on a PC the signs follow the mouse and the keys', parts === 'mouse,keys,signs,touch', parts);
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
