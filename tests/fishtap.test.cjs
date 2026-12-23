// Audit 120. Headless: placing the stocked fish gives the very cells the plain way does, at a fraction of its time; a
// fish that shows or hides because another came or went near it is relined whole (B-031). Browser: with Invite, a pinch
// puts no salmon in and a tap still does, on the lift (B-029); a held letter key acts once (B-030).
const { serve } = require('./serve.cjs');
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), St = await import('../src/sim/stock.js'), Fo = await import('../src/sim/forest.js');
  const { hash32 } = await import('../src/sim/rng.js'), { stockMarks } = await import('../src/render/salmon.js'), { makeTreeWork } = await import('../src/ui/treework.js');
  let s = 7; const rnd = m => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0; return (s >>> 0) % m; };

  // § the plain way, as up to 0.3.120: each stock's water found again, all its cells sorted by their draw (salt 1003)
  const plain = (f, w, n, way, room) => {
    const spots = [], pale = [], q = f.stocks;
    for (let k = 0; k < q.length; k += 2) {
      const at = St.waterNear(w, f.wet, n, q[k] % n, Math.floor(q[k] / n), C.STOCK_SEEK); if (at < 0) continue;
      const want = Math.min(C.STOCK_MARKS, Math.ceil(Math.sqrt(q[k + 1]) / 1.5)), mine = [at], { thins, body } = St.stockState(f, w, n, way, room, at, q[k + 1]);
      for (const [, c] of body.cells.map(c => [hash32(1003, c), c]).sort((a, b) => a[0] - b[0])) {
        if (mine.length >= want) break;
        if (mine.every(m => (m % n - c % n) ** 2 + (Math.floor(m / n) - Math.floor(c / n)) ** 2 >= C.STOCK_APART ** 2)) mine.push(c);
      }
      spots.push(...mine); if (thins) pale.push(...mine);
    }
    return { spots, pale };
  };
  const valley = (n, lakes, rMax) => {
    const N = n * n, f = Fo.makeForest(n), w = { size: n, depth: new Float32Array(N), fx: new Float32Array(N), fy: new Float32Array(N) };
    for (let l = 0; l < lakes; l++) { const x0 = rnd(n), y0 = rnd(n), r = 1 + rnd(rMax); for (let i = 0; i < N; i++) if ((i % n - x0) ** 2 + (Math.floor(i / n) - y0) ** 2 < r * r) w.depth[i] = 0.05; }
    for (let i = 0; i < N; i++) if (!w.depth[i] && rnd(3) === 0) f.cover[i] = 0.5;
    const wet = []; for (let i = 0; i < N; i++) if (w.depth[i]) wet.push(i);
    for (let k = 0; k < C.STOCK_MAX; k++) f.stocks.push(wet[rnd(wet.length)], 1 + rnd(400));
    return { f, w };
  };
  { let bad = 0, pales = 0;
    for (let t = 0; t < 150; t++) {
      const { f, w } = valley(48, 1 + rnd(8), 9), way = Uint8Array.from({ length: 48 * 48 }, () => (t % 3 ? 0 : 1)), room = t % 2;
      const a = St.stockSpots(f, w, 48, way, room), b = plain(f, w, 48, way, room); pales += a.pale.length;
      if (a.spots.join() !== b.spots.join() || a.pale.join() !== b.pale.join()) bad++;
    }
    check('150 made-up valleys: the fish show, and pale, in the very cells of the plain way', bad === 0 && pales > 0, `${bad} differ`); }
  { const { f, w } = valley(256, 3, 40), none = new Uint8Array(65536), time = g => { let best = Infinity; for (let k = 0; k < 7; k++) { const t = performance.now(); g(f, w, 256, none, 0); best = Math.min(best, performance.now() - t); } return best; };
    const a = time(St.stockSpots), b = time(plain);
    check('24 stocks in wide lakes are placed in under a third of the plain way\'s time', a < b / 3, `${a.toFixed(2)} ms against ${b.toFixed(2)} ms`); }

  // § relined whole: random fish come and go; each mark that showed or hid lies in the blocks queued, edge and all
  { let cut = 0, seen = 0; const n = 256, view = { x: 0, y: 0, side: 300 }, k = 300 / n, reach = 7.7;
    for (let t = 0; t < 300; t++) {
      const f = Fo.makeForest(n), tw = makeTreeWork(f, n, { onScreen: () => true, relines: () => {} });
      const pool = Array.from({ length: 40 }, () => (100 + rnd(40)) * n + 100 + rnd(40)); tw.stocks([], pool.slice(0, 30), []); tw.queue.length = 0;
      const was = new Map(stockMarks(f, view).map(m => [m.x + ',' + m.y, m])); tw.stocks([], pool.slice(1 + rnd(3), 30 + rnd(3)), []);
      const now = new Map(stockMarks(f, view).map(m => [m.x + ',' + m.y, m]));
      for (const [a, b] of [[was, now], [now, was]]) for (const [key, m] of a) if (!b.has(key)) {
        seen++;
        const has = (x, y) => tw.queue.some(q => q.x0 <= Math.floor(x / k) && q.x1 >= Math.floor(x / k) && q.y0 <= Math.floor(y / k) && q.y1 >= Math.floor(y / k));
        if (![[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].every(([dx, dy]) => has(m.x + dx * reach, m.y + dy * reach))) cut++;
      }
    }
    check('a fish that shows or hides with another near it is relined whole (B-031)', seen > 300 && cut === 0, `${cut} of ${seen} cut`); }

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [...out, { name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1&new=1'); await page.waitForFunction(() => window.__ws && window.__ws.water);
    // A pool made by hand under the middle of the map, the clock stopped, no rings.
    const at = await page.evaluate(() => { const w = window.__ws, v = w.view, n = w.terrain.size, k = v.side / n, i = 128 * n + 128; w.game.clock.paused = true; w.forest.rings = []; w.forest.fishRings = [];
      for (let y = 124; y < 133; y++) for (let x = 124; x < 133; x++) w.water.depth[y * n + x] = 0.05; return { i, x: v.x + 128.5 * k, y: v.y + 128.5 * k }; });
    const cdp = await ctx.newCDPSession(page), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    const stocks = () => page.evaluate(() => window.__ws.forest.stocks.slice());
    await page.tap('[data-tool="invite"]');
    for (const wait of [40, C.PINCH_GRACE_MS + 150]) {
      const z = await page.evaluate(() => window.__ws.cam.zoom);
      await touch('touchStart', [[at.x, at.y]]); await page.waitForTimeout(wait);
      await touch('touchStart', [[at.x, at.y], [at.x + 80, at.y]]); await touch('touchMove', [[at.x, at.y], [at.x + 120, at.y]]); await touch('touchEnd', []); await page.waitForTimeout(60);
      check(`with Invite, a pinch (second finger after ${wait} ms) zooms and puts no salmon in (B-029)`, (await stocks()).length === 0 && await page.evaluate(() => window.__ws.cam.zoom) > z, (await stocks()).join());
      await page.keyboard.press('0'); await page.waitForTimeout(200);
      await page.evaluate(() => { window.__ws.forest.stocks = []; });
    }
    const p = await page.evaluate(() => { const v = window.__ws.view, k = v.side / 256; return { x: v.x + 128.5 * k, y: v.y + 128.5 * k }; });
    await touch('touchStart', [[p.x, p.y]]); await page.waitForTimeout(80); const held = await stocks();
    await touch('touchEnd', []); await page.waitForTimeout(60); const done = await stocks();
    check('one finger puts them in as it lifts, once', held.length === 0 && done.length === 2 && done[1] === C.STOCK_FISH, `${held.join()} then ${done.join()}`);
    await touch('touchStart', [[p.x, p.y]]); await touch('touchMove', [[p.x, 4]]); await touch('touchEnd', []); await page.waitForTimeout(60);
    check('a finger that slides off the map before it lifts puts none in', (await stocks()).join() === done.join(), (await stocks()).join());

    const hold = async (key, read) => { const seen = []; for (let k = 0; k < 4; k++) { await page.keyboard.down(key); seen.push(await page.evaluate(read)); } await page.keyboard.up(key); return seen; };
    for (const [key, name, read] of [['w', 'the Water sheet', () => window.__ws.game.sheet], ['m', 'the menu', () => String(document.getElementById('menu').hidden)]]) {
      const seen = await hold(key, read); check(`${key} held down shows ${name} once, no flicker (B-030)`, new Set(seen).size === 1, seen.join());
    }
    await page.keyboard.press('Escape'); await page.keyboard.press('r');
    const g = await hold('g', () => window.__ws.brushes.speed.name); check('G held down steps the speed once (B-030)', new Set(g).size === 1, g.join());
    check('no errors', !errors.length, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
