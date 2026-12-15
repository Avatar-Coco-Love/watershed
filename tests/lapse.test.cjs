// Time-lapse 1 (Build 87, systems/timelapse.md, D-264): a 64² frame every 10 years as Autumn begins, kept in its own
// storage keys; the plate plays them from the Menu and opens by itself once at Year 500; Share draws a 1080 × 1350
// picture. Pure checks run in Node; the plate, the store and the picture in the browser at phone, small-phone and
// landscape sizes, with an older save and a throwing localStorage. Fails on 0.3.86 (no time-lapse).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const L = await import('../src/sim/lapse.js');

  // § a hand-made valley: 256², one block of each kind
  const size = 256, N = size * size, height = new Float32Array(N).fill(0.5), depth = new Float32Array(N), flow = new Float32Array(N);
  const cover = new Float32Array(N), wet = new Int8Array(N), soil = new Float32Array(N).fill(0.05);
  const block = (bx, by, fn) => { for (let y = by * 4; y < by * 4 + 4; y++) for (let x = bx * 4; x < bx * 4 + 4; x++) fn(y * size + x); };
  block(1, 0, i => { cover[i] = 0.5; });                // woods step 2
  block(2, 0, i => { cover[i] = 0.9; });                // woods step 3
  block(3, 0, i => { depth[i] = 0.05; });               // open water
  flow[0 * size + 4 * 4 + 1] = C.RIVER_LINE.min * 2;    // one river cell in block (4, 0)
  block(5, 0, i => { wet[i] = C.WETLAND_YEARS; });      // wetland
  block(6, 0, i => { soil[i] = 0; });                   // bare rock
  block(7, 0, i => { height[i] = 1; });
  const land = { size, height }, water = { depth, flow }, forest = { cover, wet };
  const a = L.takeFrame(land, water, forest, soil), b = L.takeFrame(land, water, forest, soil);
  check('takeFrame: 8192 bytes, the same twice', a.length === 8192 && a.every((v, i) => v === b[i]), String(a.length));
  const f = L.readFrame(a), at = bx => bx; // row 0
  check('takeFrame: the bits match a hand-made valley', f.n === 64 && f.woods[at(0)] === 0 && f.woods[at(1)] === 2 && f.woods[at(2)] === 3
    && f.water[at(3)] === 1 && f.water[at(0)] === 0 && f.river[at(4)] === 1 && f.river[at(3)] === 0 && f.wet[at(5)] === 1 && f.rock[at(6)] === 1
    && f.rock[at(5)] === 0 && Math.abs(f.height[at(0)] - 0.5) < 0.005 && f.height[at(7)] === 1, JSON.stringify([...a.slice(0, 16)]));
  check('takeFrame: a valley with no water, woods or soil yet (Year 1 from the seed) still reads', L.takeFrame(land, null, null, null).length === 8192);
  check('frames are due as Autumn begins in Year 1 and every 10th year', L.frameDue(2) === 1 && L.frameDue(1) === 0 && L.frameDue(9 * 4 + 2) === 10
    && L.frameDue(9 * 4 + 2.7) === 10 && L.frameDue(10 * 4 + 2) === 0 && L.frameDue(19 * 4 + 1) === 0);
  const ys = [1]; for (let y = 10; y <= 600; y += 10) ys.push(y);
  const kept = L.thinYears(ys);
  check('past LAPSE_KEEP frames every other one is dropped, the first and last kept', ys.length > C.LAPSE_KEEP && kept[0] === 1 && kept[kept.length - 1] === 600
    && kept.length <= C.LAPSE_KEEP && kept.length >= C.LAPSE_KEEP / 2 && L.thinYears(kept.slice(0, 10)).length === 10, `${kept.length}`);
  check('the share strip: Year 1, then four spread evenly to now', JSON.stringify(L.stripYears(ys)) === JSON.stringify([1, 150, 300, 450, 600])
    && L.stripYears([1, 10]).length === 2, JSON.stringify(L.stripYears(ys)));

  // § browser
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false }); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.lapse && window.__ws.water, null, { timeout: 15000 });
  const decades = async (page, to, from = 10) => { // the clock stepped into each Autumn (the real loop notes the frames)
    for (let y = from; y <= to; y += 10) { await page.evaluate(y => { window.__ws.game.clock.seasons = (y - 1) * 4 + 2; }, y); await page.waitForTimeout(90); }
  };
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=11&new=1'); await ready(page);
    await page.evaluate(() => { window.__ws.game.clock.seasons = 2; }); await page.waitForTimeout(200);
    await decades(page, 60);
    await page.waitForTimeout(300); // the writes go one a free frame
    const s1 = await page.evaluate(() => ({ years: window.__ws.lapse.years, keys: Object.keys(localStorage).filter(k => k.startsWith('watershed.lapse')).length,
      meta: JSON.parse(localStorage.getItem('watershed.lapse')), row: !document.getElementById('menu-lapse').hidden }));
    check('frames are noted at Year 1 and each 10th year, one storage key each', JSON.stringify(s1.years) === '[1,10,20,30,40,50,60]' && s1.keys === 8 && s1.meta.seed === 11, JSON.stringify(s1));
    await page.tap('#menu-btn');
    check('the Menu shows a Time-lapse row once frames after Year 1 exist', await page.isVisible('#menu-lapse'));
    await page.tap('#menu-lapse');
    const s2 = await page.evaluate(() => ({ open: window.__ws.lapse.isOpen, menu: window.__ws.menu.open, paused: window.__ws.game.clock.paused, year: document.getElementById('lapse-year').textContent }));
    check('the row opens the plate on now, paused, the menu closed', s2.open && !s2.menu && s2.paused && s2.year === 'Year 60', JSON.stringify(s2));
    await page.tap('#lapse-close');
    check('closing restores the clock as it was (running)', await page.evaluate(() => !window.__ws.lapse.isOpen && !window.__ws.game.clock.paused));
    await page.evaluate(() => { window.__ws.game.clock.paused = true; window.__ws.lapse.open(); });
    await page.keyboard.press('Escape');
    check('opened while paused, Esc closes and it stays paused; the menu does not open', await page.evaluate(() => !window.__ws.lapse.isOpen && window.__ws.game.clock.paused && !window.__ws.menu.open));
    await page.evaluate(() => { window.__ws.game.clock.paused = false; window.__ws.lapse.open(); });
    await page.keyboard.press('Space'); await page.waitForTimeout(500);
    const p1 = await page.evaluate(() => ({ playing: window.__ws.lapse.playing, at: window.__ws.lapse.at, speed: window.__ws.game.clock.speed, paused: window.__ws.game.clock.paused }));
    await page.waitForTimeout(1500);
    const p2 = await page.evaluate(() => ({ playing: window.__ws.lapse.playing, at: window.__ws.lapse.at }));
    check('Space plays from Year 1 at ~5 frames a second and stops on the last; the clock stays paused at its speed',
      p1.playing && p1.at > 1 && p1.at < 4 && !p2.playing && p2.at === 6 && p1.paused && p1.speed === 1, JSON.stringify([p1, p2]));
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
    check('← steps back a frame', (await page.evaluate(() => document.getElementById('lapse-year').textContent)) === 'Year 40');
    // hidden, then shown, with the plate open
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    check('the page hidden and shown keeps the plate open and the clock paused', await page.evaluate(() => window.__ws.lapse.isOpen && window.__ws.game.clock.paused));
    const card = await page.evaluate(() => { const c = window.__ws.lapse.card(), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let ink = 0; for (let i = 0; i < d.length; i += 4 * 97) if (Math.abs(d[i] - 233) + Math.abs(d[i + 1] - 226) + Math.abs(d[i + 2] - 207) > 30) ink++;
      return { w: c.width, h: c.height, ink, of: Math.floor(d.length / (4 * 97)) }; });
    check('card() is 1080 × 1350 and not blank', card.w === 1080 && card.h === 1350 && card.ink > card.of * 0.5, JSON.stringify(card));
    await page.keyboard.press('Escape');

    // § the store round-trips; Year 500 opens it once, and not after a reload
    await page.evaluate(() => window.__ws.save());
    await page.goto(srv.url); await ready(page);
    check('a reload brings the frames back', (await page.evaluate(() => JSON.stringify(window.__ws.lapse.years))) === '[1,10,20,30,40,50,60]');
    await page.evaluate(() => { window.__ws.game.clock.seasons = 498 * 4 + 3; }); await page.waitForTimeout(150);
    await page.evaluate(() => { window.__ws.game.clock.seasons = 499 * 4 + 0.1; }); await page.waitForTimeout(300);
    const y5 = await page.evaluate(() => ({ open: window.__ws.lapse.isOpen, playing: window.__ws.lapse.playing, shown: window.__ws.lapse.meta.shown500 }));
    check('at Year 500 the time-lapse opens by itself and plays', y5.open && y5.playing && y5.shown, JSON.stringify(y5));
    await page.tap('#lapse-close'); await page.waitForTimeout(200);
    await page.evaluate(() => window.__ws.save());
    await page.goto(srv.url); await ready(page);
    await page.evaluate(() => { window.__ws.game.clock.seasons = 498 * 4 + 3; }); await page.waitForTimeout(150);
    await page.evaluate(() => { window.__ws.game.clock.seasons = 499 * 4 + 0.1; }); await page.waitForTimeout(300);
    check('... once: not again after a reload', await page.evaluate(() => !window.__ws.lapse.isOpen));

    // § an older save (no frames): Year 1 is made again from the seed
    await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('watershed.lapse')) localStorage.removeItem(k); window.__ws.save(); });
    await page.goto(srv.url); await ready(page);
    await page.evaluate(() => window.__ws.lapse.open());
    await page.waitForFunction(() => window.__ws.lapse.frames.has(1), null, { timeout: 10000 }).catch(() => {});
    check('an older save opens with Year 1 made again from the seed', await page.evaluate(() => window.__ws.lapse.years[0] === 1 && window.__ws.lapse.frames.get(1).length === 8192));
    await page.keyboard.press('Escape');
    // § another seed's store is ignored and cleared
    await page.goto(srv.url + '?seed=12&new=1'); await ready(page);
    check('a New valley clears the frames', await page.evaluate(() => window.__ws.lapse.years.length === 0 && !Object.keys(localStorage).some(k => k.startsWith('watershed.lapse.'))));
    await ctx.close();

    // § the plate's buttons at three sizes
    for (const [w, h] of [[390, 844], [320, 568], [844, 390]]) {
      const c2 = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
      const p = await c2.newPage(); p.on('pageerror', e => errors.push(`${w}×${h}: ${e.message}`));
      await p.goto(srv.url + '?seed=3&new=1'); await ready(p);
      await p.evaluate(() => { window.__ws.game.clock.seasons = 2; }); await p.waitForTimeout(150);
      await decades(p, 30);
      await p.evaluate(() => window.__ws.lapse.open());
      const r = await p.evaluate(() => ['lapse-play', 'lapse-share', 'lapse-close', 'lapse-scrub', 'lapse-view'].map(id => {
        const b = document.getElementById(id).getBoundingClientRect(); return [id, Math.round(b.width), Math.round(b.height), b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight]; }));
      check(`${w}×${h}: the plate's controls are ≥ 44 px and inside the screen`, r.every(([id, bw, bh, inside]) => bw >= 44 && bh >= 44 && inside), JSON.stringify(r));
      await c2.close();
    }

    // § a throwing localStorage: the game runs and the frames stay in memory
    const c3 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await c3.addInitScript(() => { for (const m of ['getItem', 'setItem', 'removeItem', 'key']) Storage.prototype[m] = () => { throw new Error('blocked'); }; });
    const p3 = await c3.newPage(); p3.on('pageerror', e => errors.push('blocked storage: ' + e.message));
    await p3.goto(srv.url + '?seed=4'); await ready(p3);
    await p3.evaluate(() => { window.__ws.game.clock.seasons = 2; }); await p3.waitForTimeout(150);
    await decades(p3, 20);
    check('with storage blocked the frames stay in memory for this visit', (await p3.evaluate(() => JSON.stringify(window.__ws.lapse.years))) === '[1,10,20]');
    await c3.close();
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
