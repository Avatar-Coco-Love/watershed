// Salmon put in by hand, and Clear (Build 114, D-295). Headless: a stock grows in a shaded lake up to its cap, halves in
// a bare one and goes with the water; on the run's way it joins the run; it is saved, and 14 → 15 upgrades; the Worker
// keeps it; Clear takes trees and leaves no deadwood. Browser, by touch: a tap on water adds fish that show at once and
// are there after a reload; a tap on dry land adds none; Clear takes back one tree.
const { serve } = require('./serve.cjs');
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), St = await import('../src/sim/stock.js'), Fo = await import('../src/sim/forest.js');
  const Sv = await import('../src/sim/save.js'), Sa = await import('../src/sim/salmon.js'), { makeWaterHost } = await import('../src/sim/worker.js');
  const n = 32, N = n * n, mid = 16 * n + 16, none = new Uint8Array(N);
  const lake = (wood, r = 6) => {
    const f = Fo.makeForest(n), w = { size: n, depth: new Float32Array(N), fx: new Float32Array(N), fy: new Float32Array(N) };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - 16, y - 16); if (d < r) w.depth[y * n + x] = 0.05; else if (wood) f.cover[y * n + x] = 0.5; }
    return { f, w };
  };
  { const { f, w } = lake(true); St.addStock(f, mid);
    check('a tap puts in STOCK_FISH, and twice the same spot adds up', f.stocks.join() === [mid, C.STOCK_FISH].join() && (St.addStock(f, mid), f.stocks[1] === 2 * C.STOCK_FISH) && f.stocks.length === 2);
    St.yearStocks(f, w, none, 0); const y1 = f.stocks[1]; for (let i = 0; i < 20; i++) St.yearStocks(f, w, none, 0);
    const area = w.depth.filter(d => d > 0).length;
    check('in a lake with trees round it they grow, up to its cap', y1 > 40 && f.stocks[1] === Math.floor(area * C.STOCK_PER_CELL), `${y1} ${f.stocks[1]} of ${area}`);
    St.addStock(f, mid - 3); St.yearStocks(f, w, none, 0); check('two stocks in one lake become one', f.stocks.length === 2, f.stocks.join());
    const { spots } = St.stockSpots(f, w, n); check('fish show in the water, at their own spot first', spots[0] === mid && spots.length > 1 && spots.every(c => w.depth[c] > 0), spots.join());
    w.depth.fill(0); St.yearStocks(f, w, none, 0); check('with the water gone, so are they', f.stocks.length === 0); }
  { const { f, w } = lake(false); St.addStock(f, mid); const seen = []; for (let i = 0; i < 6; i++) { St.yearStocks(f, w, none, 0); seen.push(f.stocks[1] || 0); }
    check('with a bare shore half go each year', seen.join() === '10,5,2,1,0,0', seen.join()); }
  { const { f, w } = lake(true, 1.5); St.addStock(f, mid); St.yearStocks(f, w, none, 0); check('a pool too small does not suit them', f.stocks[1] === 10); }
  { const { f, w } = lake(true), way = new Uint8Array(N).fill(1); St.addStock(f, mid);
    check('on the run\'s way, with gravel, they join the run', St.yearStocks(f, w, way, 100) === C.STOCK_FISH && f.stocks.length === 0);
    St.addStock(f, mid); check('on the way with no gravel yet, they stay in the water', St.yearStocks(f, w, way, 0) === 0 && f.stocks.length === 2); }
  { const f = Fo.makeForest(n), terrain = { seed: 5, size: n, height: new Float32Array(N).fill(0.3) }, clock = { seasons: 9, speed: 1, paused: false }; f.stocks = [mid, 33];
    const text = Sv.makeSave(terrain, clock, null, null, f), old = JSON.parse(text); old.format = 14; delete old.forest.stocks;
    check('stocks come back from a save', Sv.readSave(text).forest.stocks.join() === `${mid},33`);
    const up = Sv.readSave(JSON.stringify(old)); check('a format-14 save loads with none', !up.error && up.forest.stocks.length === 0, up.error);
    check('broken stocks are dropped', St.readStocks([5, 3, -1, 4, 6, 'x', 7, 0, 9999, 2], N).join() === '5,3' && St.readStocks('x', N).length === 0);
    const host = makeWaterHost(); host({ type: 'init', size: n, seed: 1, height: terrain.height, forest: f }); host({ type: 'stock', cell: 40, seq: 3 });
    const r = host({ type: 'steps', n: C.LAND_SYNC_STEPS }); check('the Worker keeps the saved stock and the new one', r.seq === 3 && r.stocks.join() === `${mid},33,40,${C.STOCK_FISH}`, r.stocks && r.stocks.join()); }
  { const f = Fo.makeForest(n); f.cover.fill(0.8); f.age.fill(50); const box = Fo.plantDab(f, new Float32Array(N), null, 16, 16, 3, -1);
    check('Clear takes every tree in the ring and no other, leaving no deadwood', !!box && f.cover[mid] === 0 && f.age[mid] === 0 && f.cover[mid + 2] === 0 && f.cover[mid + 3] > 0 && f.dead.every(d => d === 0)); }

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [...out, { name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1&new=1'); await page.waitForFunction(() => window.__ws && window.__ws.water);
    await page.evaluate(() => window.__ws.hud.actions.speed(10)); await page.waitForFunction(() => window.__ws.water.steps > 100, null, { timeout: 60000 });
    const at = await page.evaluate(async C => {
      const w = window.__ws; w.game.clock.paused = true; await new Promise(r => setTimeout(r, 800));
      const n = 256, v = w.view, k = v.side / n, d = w.water.depth, wet = i => d[i] > C.WATER_SHOW; let lake = null, land = null, tree = null;
      for (let y = 40; y < 215; y++) for (let x = 60; x < 196; x++) {
        const all = (R, f) => { for (let Y = y - R; Y <= y + R; Y++) for (let X = x - R; X <= x + R; X++) if (!f(Y * n + X)) return false; return true; };
        const p = { x: v.x + (x + 0.5) * k, y: v.y + (y + 0.5) * k, i: y * n + x };
        if (!lake && all(1, wet)) lake = p;
        if (!land && all(6, i => !wet(i) && w.water.flow[i] < C.RIVER_FLOW / 2 && w.soil.depth[i] > 0.004)) land = p;
      }
      return { lake, land };
    }, { WATER_SHOW: C.WATER_SHOW, RIVER_FLOW: C.RIVER_FLOW });
    check('the valley has a lake and dry land to tap', !!at.lake && !!at.land, JSON.stringify(at));
    const st = () => page.evaluate(() => ({ s: window.__ws.forest.stocks.slice(), f: window.__ws.forest.fishSpots.slice(), key: document.getElementById('key').textContent }));
    await page.tap('[data-tool="invite"]'); await page.evaluate(() => { window.__ws.forest.rings = []; window.__ws.forest.fishRings = []; });
    await page.touchscreen.tap(at.land.x, at.land.y); await page.waitForTimeout(80);
    check('Invite on dry land adds none', (await st()).s.length === 0);
    await page.touchscreen.tap(at.lake.x, at.lake.y); await page.waitForTimeout(80);
    const a = await st(); check('Invite on a lake adds salmon there, shown at once', a.s.join() === `${at.lake.i},${C.STOCK_FISH}` && a.f[0] === at.lake.i, JSON.stringify(a));
    await page.tap('[data-tool="plant"]'); await page.tap('#brush-less'); await page.tap('#brush-less');
    const trees = () => page.evaluate(() => window.__ws.forest.cover.filter(c => c > 0).length);
    await page.touchscreen.tap(at.land.x, at.land.y); const t1 = await trees();
    await page.tap('#brush-speed'); check('with Plant, the second button turns to Clearing', (await page.textContent('#brush-speed')) === 'Clearing');
    await page.touchscreen.tap(at.land.x, at.land.y); check('Clear takes back the one tree', t1 === 1 && await trees() === 0, `${t1}`);
    await page.evaluate(() => window.__ws.save()); await page.goto(srv.url); await page.waitForFunction(() => window.__ws && window.__ws.water);
    const b = await st(); check('after a reload the salmon are still there, and show', b.s.join() === a.s.join() && b.f[0] === at.lake.i, JSON.stringify(b));
    check('no errors', !errors.length, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
