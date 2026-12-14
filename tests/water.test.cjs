// Water 1 (Build 7, spec docs/systems/water.md): rain by season, flow downhill, pools, the mouth; the same valley at
// any speed; saved; run in the Worker (or on the main thread where none can start) and drawn on the map.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const W = await import('../src/sim/water.js');
  const { makeTerrain, applyBrush } = await import('../src/sim/terrain.js');
  const { makeSave, readSave } = await import('../src/sim/save.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const C = await import('../src/config.js');
  const S = C.WATER_STEPS_PER_SEASON;

  // § seasons and mass (headless)
  check('steps fall in their season: spring, summer, autumn, winter, then spring again',
    [0, S, 2 * S, 3 * S, 4 * S].map(W.seasonOfStep).join() === '0,1,2,3,0');
  check('spring rains more than summer, and summer dries more (Q-008 a, Q-009 a placeholders)',
    W.weatherOfStep(0).rain > W.weatherOfStep(S).rain && W.weatherOfStep(S).evaporation > W.weatherOfStep(0).evaporation);
  const t = makeTerrain(5, 64), w = W.makeWater(64);
  W.advanceWater(w, t.height, 4 * S);
  const bal = W.waterTotal(w) - (w.rainIn - w.evaporated - w.outflow);
  check('mass balance over a year: held = rain − evaporation − outflow', Math.abs(bal) < 1e-6 * w.rainIn + 1e-9, `off by ${bal.toExponential(2)} of ${w.rainIn.toFixed(4)}`);
  check('nothing goes negative or NaN', w.depth.every(d => d >= 0 && Number.isFinite(d)));
  // 1× sends a step or two a frame, 10× a batch: the valley must not care.
  const w2 = W.makeWater(64);
  for (let k = 0; w2.steps < 4 * S; k++) W.advanceWater(w2, t.height, Math.min(4 * S - w2.steps, 1 + (k * 7) % 13));
  check('the same steps in any batches give exactly the same water (1× and 10× alike)', w.depth.every((d, i) => d === w2.depth[i]) && w.fx.every((f, i) => f === w2.fx[i]));

  // § a dish holds, a tilt drains by the mouth, closed edges hold
  const n = 32, dish = new Float32Array(n * n), tilt = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    dish[y * n + x] = 0.2 + Math.hypot(x - n / 2, y - n / 2) / n;
    tilt[y * n + x] = 0.5 - y * 0.01;
  }
  const wd = W.makeWater(n); for (let i = 0; i < 400; i++) W.stepWater(wd, dish, i < 100 ? 0.001 : 0, 0);
  const mid = wd.depth[(n / 2) * n + n / 2], edge = wd.depth[n + 1];
  check('rain on a dish gathers at the middle', mid > 0.05 && mid > edge * 10, `mid ${mid.toFixed(3)} edge ${edge.toFixed(4)}`);
  const wt = W.makeWater(n); for (let i = 0; i < 400; i++) W.stepWater(wt, tilt, i < 100 ? 0.001 : 0, 0);
  check('rain on a slope runs out of the mouth', wt.outflow > 0.9 * wt.rainIn, `${(wt.outflow / wt.rainIn * 100).toFixed(0)}% left`);
  const wc = W.makeWater(n); for (let i = 0; i < 400; i++) W.stepWater(wc, tilt, i < 100 ? 0.001 : 0, 0, 0, {});
  check('with every edge closed (Q-007 b/c switch) nothing leaves', wc.outflow === 0 && Math.abs(W.waterTotal(wc) - wc.rainIn) < 1e-6 * wc.rainIn);

  // § a dug channel carries water: flow along it rises against the same valley undug
  const base = makeTerrain(3, 96), dug = makeTerrain(3, 96);
  const path = []; for (let y = 10; y < 90; y += 2) path.push([20, y]);
  for (const [x, y] of path) applyBrush(dug, x, y, 3, -0.08);
  const wb = W.makeWater(96), wdg = W.makeWater(96);
  W.advanceWater(wb, base.height, 4 * S); W.advanceWater(wdg, dug.height, 4 * S);
  const along = ww => path.reduce((a, [x, y]) => a + W.flowAt(ww, y * 96 + x), 0) / path.length;
  check('a dug channel carries more water than the land it replaced', along(wdg) > 2 * along(wb), `${along(wb).toExponential(2)} → ${along(wdg).toExponential(2)}`);

  // § the valley's water over 5 years on full-size seeds (Q-009 a: a few lakes, rivers, water at the mouth)
  for (const seed of [1, 4]) {
    const tv = makeTerrain(seed), wv = W.makeWater(tv.size);
    W.advanceWater(wv, tv.height, 20 * S);
    const sh = W.waterShare(wv), o0 = wv.outflow; W.advanceWater(wv, tv.height, S);
    check(`seed ${seed}: after 5 years a few lakes (2 to 9% open water), some rivers (1 to 8%), water leaving by the mouth`,
      sh.open > 0.02 && sh.open < 0.09 && sh.river > 0.01 && sh.river < 0.08 && wv.outflow > o0,
      `open ${(sh.open * 100).toFixed(1)}%, river ${(sh.river * 100).toFixed(1)}%`);
  }

  // § a novice bot: random strokes every season for 10 years; the valley never dries out or drowns
  {
    const tb = makeTerrain(11, 128), wb2 = W.makeWater(128);
    let r = 12345; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
    let worst = '';
    for (let season = 0; season < 40; season++) {
      for (let k = 0; k < 3; k++) applyBrush(tb, rnd() * 128, rnd() * 128, 10, (rnd() - 0.5) * 0.3);
      W.advanceWater(wb2, tb.height, S);
      const sh = W.waterShare(wb2), total = W.waterTotal(wb2);
      if (season >= 4 && (!(total > 0) || sh.open > 0.5)) worst = `season ${season}: total ${total}, open ${sh.open}`;
    }
    check('novice bot: 10 years of random strokes, the valley never loses all its water nor floods', worst === '', worst);
  }

  // § save (format 2) and the format-1 upgrade
  {
    const tv = makeTerrain(2, 64), wv = W.makeWater(64); W.advanceWater(wv, tv.height, 2 * S);
    const clock = makeClock(); clock.seasons = 2;
    const back = readSave(makeSave(tv, clock, wv));
    let worst = 0; for (let i = 0; i < wv.depth.length; i++) worst = Math.max(worst, Math.abs(back.water.depth[i] - wv.depth[i]) / (1e-6 + wv.depth[i]));
    check('a save keeps the water: its step count and every depth (within 1%, or a millionth for a thin film)', !back.error && back.water.steps === 2 * S && worst < 1e-2, back.error || `worst ${worst}`);
    const s = JSON.parse(makeSave(tv, clock, wv)), v1 = { ...s, format: 1 }; delete v1.water;
    const up = readSave(JSON.stringify(v1));
    check('a format-1 save (before water) loads its land and starts dry', !up.error && up.water === null && up.seed === 2, up.error);
    const big = makeSave(makeTerrain(1), clock, W.makeWater(C.MAP_SIZE));
    // Audit 70 (D-246): the season-long flow is kept too, two more Uint16 layers (~350 KB).
    check('a full-size valley save with its water and flow stays under 750 KB', big.length < 750000, `${big.length} chars`);
    const broken = readSave(JSON.stringify({ ...s, water: { steps: 3, depth: '!!' } }));
    check('broken water is dropped, the land still loads', !broken.error && broken.water === null);
  }

  // § browser: the Worker drives the water from the clock, pause stops it, a reload keeps it, it shows on the map
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.game, null, { timeout: 10000 });
  const blue = page => page.evaluate(() => {
    const c = document.getElementById('map'), g = c.getContext('2d'), v = window.__ws.view, d = c.width / innerWidth;
    const px = g.getImageData(v.x * d, v.y * d, v.side * d, v.side * d).data; let k = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 2] > px[i] + 30) k++;
    return k / (px.length / 4);
  });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1'); await ready(page);
    const before = await blue(page);
    // Jump the clock two years on: the Worker catches up on the steps owed, a year per message.
    await page.evaluate(() => { window.__ws.game.clock.seasons = 8; });
    await page.waitForFunction(() => window.__ws.water && window.__ws.water.steps >= 240, null, { timeout: 30000 });
    await page.tap('#pause'); await page.waitForTimeout(600);
    const st = await page.evaluate(() => ({ mode: window.__ws.link.mode, steps: window.__ws.water.steps }));
    check('browser: the water runs in the Worker, driven by the clock', st.mode === 'worker' && st.steps >= 240, JSON.stringify(st));
    const after = await blue(page);
    // 1.5%, not 2%, since Build 38: rivers are thin lines over a softer bed (0.2.37 3.2%, 0.2.38 2.0–2.3% blue)
    check('browser: after two years, lakes and rivers show on the map', before < 0.001 && after > 0.015, `${(before * 100).toFixed(2)}% → ${(after * 100).toFixed(1)}% blue`);
    await page.waitForTimeout(800);
    check('browser: pause stops the water', await page.evaluate(s => window.__ws.water.steps === s && window.__ws.link.sent === s, st.steps));
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-water-390.png') });
    await page.reload(); await ready(page); await page.waitForTimeout(300);
    const back = await page.evaluate(() => ({ steps: window.__ws.water && window.__ws.water.steps, resumed: window.__ws.game.resumed }));
    const blueBack = await blue(page);
    check('browser: a reload brings the water back', back.resumed && back.steps === st.steps && blueBack > 0.01, JSON.stringify({ ...back, blue: blueBack })); // lakes are edged by a line since Build 37, not by dark pixels: less counts as blue
    check('browser: no errors', errors.length === 0, errors.join(' | '));
    await ctx.close();

    // Where no Worker can start, the main thread runs the same steps.
    const nx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await nx.addInitScript(() => { delete window.Worker; });
    const np = await nx.newPage(), nerr = []; np.on('pageerror', e => nerr.push(e.message));
    await np.goto(srv.url + '?seed=2'); await ready(np);
    await np.evaluate(() => window.__ws.hud.actions.speed(10)); await np.waitForTimeout(1500);
    const m = await np.evaluate(() => ({ mode: window.__ws.link.mode, steps: window.__ws.water && window.__ws.water.steps }));
    check('browser: with no Worker the water still runs, on the main thread', m.mode === 'main' && m.steps > 20 && nerr.length === 0, JSON.stringify(m) + nerr.join(' | '));
    await nx.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
