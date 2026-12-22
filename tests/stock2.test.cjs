// How your salmon fare (Build 118, systems/stocked.md). Headless: `stockState` names each hand-made water rightly and says
// what the next autumn (yearStocks) then does, over many made-up valleys; the news of the year, each kind once a stock, one
// an autumn; the Worker sends it once; paler fish where the water does not suit them. Browser, by touch at 390×844: a
// pond, a bare lake and a wooded one each get their own reply and fish; news waits for other notes; it comes live.
const { serve } = require('./serve.cjs');
const n = 48, N = n * n;

async function run() {
  const out = [];
  const check = (name, ok, detail = '') => out.push({ name, ok: !!ok, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  const tryIt = (name, f) => { let r; try { r = f(); } catch (e) { r = [false, e.message]; } check(name, ...(Array.isArray(r) ? r : [r])); };
  const C = await import('../src/config.js'), St = await import('../src/sim/stock.js'), Fo = await import('../src/sim/forest.js');
  const { makeWaterHost } = await import('../src/sim/worker.js'), { rand01 } = await import('../src/sim/rng.js'), R = await import('../src/render/salmon.js');
  const { makeTreeWork } = await import('../src/ui/treework.js');
  // A valley with round lakes [x, y, radius, wooded shore]; `way` and `room` for the run.
  const valley = lakes => {
    const f = Fo.makeForest(n), w = { size: n, depth: new Float32Array(N), fx: new Float32Array(N), fy: new Float32Array(N) };
    for (const [cx, cy, r, wood] of lakes) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = Math.hypot(x - cx, y - cy), i = y * n + x;
      if (d < r) w.depth[i] = 0.05; else if (wood && d < r + 3) f.cover[i] = 0.5;
    }
    return { f, w };
  };
  const at = (x, y) => y * n + x, none = new Uint8Array(N), all = new Uint8Array(N).fill(1);
  const state = (lake, fish = 20, way = none, room = 0) => { const { f, w } = valley([lake]); return St.stockState(f, w, n, way, room, at(lake[0], lake[1]), fish); };
  tryIt('a small pond, a bare lake, a wooded one, a full one', () => { const s = [state([20, 20, 1.5, true]), state([20, 20, 6, false]), state([20, 20, 6, true]), state([20, 20, 6, true], 999)]; return [s.map(v => v.state).join() === 'small,bare,grows,full', s.map(v => v.state)]; });
  tryIt('on the run\'s way: with gravel, and with none yet', () => state([20, 20, 6, false], 20, all, 5).state === 'run' && state([20, 20, 6, false], 20, all, 0).state === 'soon');

  // The words and the rule: what stockState says of one stock is what the next autumn does to it.
  tryIt('what it says is what the next autumn does, on 400 made-up valleys', () => {
    const bad = [], seen = {};
    for (let s = 1; s <= 400; s++) {
      const q = (...k) => rand01(s, ...k), lake = [16 + Math.floor(q(1) * 16), 16 + Math.floor(q(2) * 16), 1 + q(3) * 6, false], { f, w } = valley([lake]);
      const wood = q(4) * 0.6; for (let i = 0; i < N; i++) if (!w.depth[i] && q(5, i) < wood) f.cover[i] = 0.5;
      const way = q(6) < 0.4 ? all : none, room = q(7) < 0.5 ? 0 : 40, fish = 1 + Math.floor(q(8) * 60), cell = at(lake[0], lake[1]);
      const { state: st, suits, cap } = St.stockState(f, w, n, way, room, cell, fish); f.stocks = [cell, fish];
      const join = St.yearStocks(f, w, way, room), now = f.stocks[1] || 0, half = Math.floor(fish / 2), more = Math.min(cap, Math.ceil(fish * C.STOCK_GROW));
      const want = { run: 0, small: half, bare: half, full: cap, grows: more, soon: suits ? more : half }[st];
      if (now !== want || join !== (st === 'run' ? fish : 0) || (st === 'grows' && now <= fish)) bad.push([s, st, fish, now, want]);
      seen[st] = (seen[st] || 0) + 1;
    }
    return [!bad.length && Object.keys(seen).length === 6, { seen, bad: bad.slice(0, 3) }];
  });

  // § news
  const years = (v, k, way = none, room = 0) => { const news = []; for (let y = 0; y < k; y++) { St.yearStocks(v.f, v.w, way, room); news.push(v.f.stockNews); } return news.join(); };
  tryIt('a bare lake tells of the first halving, once', () => { const v = valley([[20, 20, 6, false]]); St.addStock(v.f, at(20, 20)); const t = years(v, 5); return [t === 'stockBare,,,,', t]; });
  tryIt('a pond says it is too small, a river with no gravel says what it needs', () => { const a = valley([[20, 20, 1.5, true]]), b = valley([[20, 20, 6, false]]); St.addStock(a.f, at(20, 20)); St.addStock(b.f, at(20, 20));
    const t = [years(a, 1), years(b, 1, all, 0)]; return [t.join() === 'stockSmall,stockSoon', t]; });
  tryIt('joining the run is told', () => { const v = valley([[20, 20, 6, true]]); St.addStock(v.f, at(20, 20)); const t = years(v, 2, all, 9); return [t === 'stockJoined,', t]; });
  tryIt('a lake that fills says so once, and one filled past its cap by a tap does not', () => { const v = valley([[20, 20, 6, true]]); St.addStock(v.f, at(20, 20)); const t = years(v, 8);
    const u = valley([[20, 20, 2.2, true]]); u.f.stocks = [at(20, 20), 500]; const t2 = years(u, 3); return [t.split(',').filter(Boolean).join() === 'stockFull' && t2 === ',,', [t, t2]]; });
  tryIt('one an autumn, the dwindling first; what it did not say is said the next year if still true', () => {
    const v = valley([[10, 10, 6, false], [34, 34, 1.5, true]]); St.addStock(v.f, at(10, 10)); St.addStock(v.f, at(34, 34)); const t = years(v, 3); return [t === 'stockBare,stockSmall,', t]; });
  tryIt('two bare lakes in one autumn are one note', () => { const v = valley([[10, 10, 6, false], [34, 34, 6, false]]); St.addStock(v.f, at(10, 10)); St.addStock(v.f, at(34, 34)); const t = years(v, 3); return [t === 'stockBare,,', t]; });
  { // The Worker: a bare pond's note comes with the autumn's reply, once, and with it the paler fish.
    const h = new Float32Array(N).fill(0.5); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] += 0.0004 * Math.hypot(x - 24, y - 24) ** 2;
    const host = makeWaterHost(), depth = new Float32Array(N); for (let i = 0; i < N; i++) depth[i] = Math.max(0, 0.53 - h[i]);
    host({ type: 'init', size: n, seed: 1, height: h, depth }); host({ type: 'stock', cell: at(24, 24), seq: 1 });
    const got = []; let pale = null; for (let s = 0; s < 8; s++) { const r = host({ type: 'steps', n: C.WATER_STEPS_PER_SEASON }); got.push(r.stockNews || ''); if (s === 0) pale = [r.fishPale, r.fishSpots]; }
    check('the Worker sends the news once, in autumn', got.filter(Boolean).length === 1 && ['stockBare', 'stockSmall'].includes(got[1]), got);
    check('and says which fish are paler: all of them here', !!pale[0] && pale[0].length > 0 && pale[0].join() === pale[1].join(), pale);
  }

  // § paler fish
  tryIt('fish are paler in the bare lake only', () => { const { f, w } = valley([[10, 10, 6, false], [34, 34, 6, true]]); St.addStock(f, at(10, 10)); St.addStock(f, at(34, 34));
    const { spots, pale } = St.stockSpots(f, w, n, none, 0); f.fishSpots = spots; f.fishPale = pale;
    const inks = [], ctx = new Proxy({}, { get: (t, k) => (k === 'fill' ? () => inks.push(t.fillStyle) : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
    const m = R.stockMarks(f, { x: 0, y: 0, side: n * 20 }); R.drawStocks(ctx, f, { x: 0, y: 0, side: n * 20 }, 0, 0, 2000, 2000);
    return [m.length > 2 && m.every(q => q.pale === (q.x < 24 * 20)) && inks.join() === [C.FISH_PALE, C.FISH_INK].join() && C.FISH_PALE !== C.FISH_INK, { m: m.length, inks }]; });
  tryIt('on the run\'s way they are not, once there is gravel', () => { const { f, w } = valley([[20, 20, 6, false]]); St.addStock(f, at(20, 20)); return St.stockSpots(f, w, n, all, 5).pale.length === 0 && St.stockSpots(f, w, n, all, 0).pale.length > 0; });
  tryIt('a fish that turns paler is redrawn, one that stays as it was is not', () => { const f = Fo.makeForest(n), tw = makeTreeWork(f, n, { onScreen: () => true, relines() {} }), c = at(20, 20);
    tw.stocks([c, 20], [c], []); tw.queue.length = 0; tw.stocks([c, 10], [c], []); const same = tw.queue.length; tw.stocks([c, 10], [c], [c]); return [same === 0 && tw.queue.length > 0, [same, tw.queue.length]]; });

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [...out, { name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1&new=1'); await page.waitForFunction(() => window.__ws && window.__ws.water && window.__ws.water.steps > 0);
    // Paused, the water made by hand: a pond, a bare lake, a wooded one; nothing else is wet.
    const spots = await page.evaluate(async () => {
      const w = window.__ws; w.game.clock.paused = true; await new Promise(r => setTimeout(r, 800));
      const n = 256, d = w.water.depth, v = w.view, k = v.side / n; d.fill(0); w.water.fx.fill(0); w.water.fy.fill(0); w.forest.wet.fill(0); w.forest.cover.fill(0); w.forest.rings = []; w.forest.fishRings = [];
      return [[128, 60, 1.5, true], [128, 128, 14, false], [128, 200, 14, true]].map(([cx, cy, r, wood]) => {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = Math.hypot(x - cx, y - cy); if (q < r) d[y * n + x] = 0.05; else if (wood && q < r + 3) w.forest.cover[y * n + x] = 0.5; }
        return { x: v.x + (cx + 0.5) * k, y: v.y + (cy + 0.5) * k };
      });
    });
    const frame = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const said = () => page.evaluate(() => { const k = document.getElementById('key'); return k.hidden ? null : k.textContent; });
    await page.tap('[data-tool="invite"]'); const says = [];
    for (const s of [...spots, spots[2]]) { await page.touchscreen.tap(s.x, s.y); await frame(); says.push(await said()); }
    check('a pond is said to be too small', says[0] === 'Salmon added: 20. Too small for them: half go each year. Try a bigger lake', says[0]);
    check('a bare lake asks for trees, and says how many', says[1] === 'Salmon added: 20. Plant trees on a quarter of this shore, or half go each year' && C.STOCK_SHADE === 0.25, says[1]);
    check('a wooded lake suits them', says[2] === 'Salmon added: 20. This water suits them, they will grow', says[2]);
    check('a second tap there says how many it has now', says[3] === 'Salmon added: now 40 here. This water suits them, they will grow', says[3]);
    const pale = await page.evaluate(() => { const f = window.__ws.forest, row = c => Math.floor(c / 256); return { pale: (f.fishPale || []).map(row), dark: f.fishSpots.filter(c => !(f.fishPale || []).includes(c)).map(row) }; });
    check('their fish show at once, paler in the pond and the bare lake only', pale.pale.length >= 2 && pale.pale.every(y => y < 150) && pale.dark.length >= 1 && pale.dark.every(y => y > 180), pale);
    if (process.env.SHOT) { await page.waitForTimeout(800); await page.screenshot({ path: process.env.SHOT }); }
    // News gives way: to a reply, then to other news; then it is told.
    await page.evaluate(() => { window.__t = performance.now(); performance.now = () => window.__t; });
    const wait = async s => { await page.evaluate(s => { const w = window.__ws; window.__t += s * 1000; w.game.clock.seasons += 1.1; w.key.sync(); w.key.sync(); }, s); await frame(); return said(); };
    await wait(5.1); await page.evaluate(() => { const h = window.__ws.hint; h.shaped(); h.tick(1e4); h.tick(1e4); }); // the last reply over, then the first hints
    const order = await page.evaluate(() => { const k = window.__ws.key; if (!k.news) return null; k.tell('beavers'); k.news('stockBare'); return 1; }); await frame();
    const first = await said(), then = await wait(5.1), after = await wait(5.1);
    check('news of them waits for the beavers\', then shows, then goes', order && first === 'Beavers have dammed a stream' && then === 'The salmon you added are dwindling: plant trees along their shore' && after === null, [first, then, after]);
    check('no errors', !errors.length, errors.join(' | ')); await ctx.close();

    // § live: a treeless valley, one tap in a lake, the years run: the news comes by itself.
    const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p2 = await c2.newPage(), e2 = []; p2.on('pageerror', e => e2.push(e.message));
    await p2.goto(srv.url + '?seed=1&new=1'); await p2.waitForFunction(() => window.__ws && window.__ws.water);
    await p2.evaluate(() => window.__ws.hud.actions.speed(10)); await p2.waitForFunction(() => window.__ws.game.clock.seasons > 4, null, { timeout: 60000 });
    const lake = await p2.evaluate(show => { const w = window.__ws, n = 256, v = w.view, k = v.side / n, d = w.water.depth; w.hint.tick(1e4); w.hint.shaped(); w.hint.tick(1e4); w.hint.tick(1e4); w.forest.rings = []; w.forest.fishRings = [];
      for (let y = 40; y < 215; y++) for (let x = 60; x < 196; x++) if ([0, 1, -1, n, -n].every(q => d[y * n + x + q] > show)) return { x: v.x + (x + 0.5) * k, y: v.y + (y + 0.5) * k }; return null; }, C.WATER_SHOW);
    await p2.tap('[data-tool="invite"]'); await p2.touchscreen.tap(lake.x, lake.y);
    const live = await p2.waitForFunction(() => { const t = document.getElementById('key'); return !t.hidden && t.textContent.startsWith('The salmon you added') && t.textContent; }, null, { timeout: 25000 }).then(h => h.jsonValue(), () => null);
    check('live, the first dwindling is told', /are dwindling/.test(live || ''), live || 'nothing');
    await p2.evaluate(() => { window.__ws.game.clock.paused = true; window.__ws.save(); }); await p2.goto(srv.url); await p2.waitForFunction(() => window.__ws && window.__ws.water);
    const back = await p2.evaluate(() => { const f = window.__ws.forest; return [f.stocks.length, f.fishSpots.length, (f.fishPale || []).length]; });
    check('after a reload the fish left still show, paler', back[0] > 0 && back[1] > 0 && back[2] === back[1], back);
    check('live: no errors', !e2.length, e2.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
