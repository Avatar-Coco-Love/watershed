// Rivers erode and deposit (Build 11, spec docs/systems/water.md § erosion, D-211): soil kept, the same at any speed,
// steep fast water cuts and slow water drops, rock wears more slowly than soil (Build 19), the mouth holds, the Worker sends the worn land back, a stroke wins.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const W = await import('../src/sim/water.js');
  const E = await import('../src/sim/erosion.js');
  const { makeTerrain, applyBrush } = await import('../src/sim/terrain.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const C = await import('../src/config.js');
  const S = C.WATER_STEPS_PER_SEASON, sum = a => { let s = 0; for (const v of a) s += v; return s; };

  // § soil is kept, and batching never changes the land
  const t = makeTerrain(5, 64), h0 = t.height.slice(), w = W.makeWater(64);
  W.advanceWater(w, t.height, 8 * S, true);
  const lost = sum(h0) - sum(t.height) - w.soilOut;
  check('soil is kept: the land loses only what the river carries out of the mouth', w.soilMoved > 0 && Math.abs(lost) < 1e-3 * w.soilMoved,
    `off by ${lost.toExponential(2)}, moved ${w.soilMoved.toExponential(2)}`);
  check('the land stays in 0..1 and never NaN', t.height.every(h => h >= 0 && h <= 1 && Number.isFinite(h)));
  const t2 = makeTerrain(5, 64), w2 = W.makeWater(64);
  for (let k = 0; w2.steps < 8 * S; k++) W.advanceWater(w2, t2.height, Math.min(8 * S - w2.steps, 1 + (k * 7) % 13), true);
  check('the same steps in any batches wear exactly the same land (1× and 10× alike)', t.height.every((h, i) => h === t2.height[i]));
  const tn = makeTerrain(5, 64), wn = W.makeWater(64); W.advanceWater(wn, tn.height, 8 * S);
  check('without erosion the land never moves (the water tests\' valleys stay put)', tn.height.every((h, i) => h === h0[i]));

  // § a steep slope running onto a flat: the steep cells are cut, the soil settles where the slope eases
  const n = 32, ramp = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) ramp[y * n + x] = (y < 16 ? 0.6 - y * 0.02 : 0.28 - (y - 16) * 0.001) + Math.abs(x - 16) * 0.004;
  const r0 = ramp.slice(), wr = W.makeWater(n);
  for (let i = 0; i < 1500; i++) { W.stepWater(wr, ramp, 0.0004, 0); E.stepErosion(wr, ramp); }
  const col = (a, y0, y1) => { let s = 0; for (let y = y0; y <= y1; y++) for (let x = 13; x <= 19; x++) s += a[y * n + x]; return s; };
  const cut = col(r0, 4, 13) - col(ramp, 4, 13), laid = col(ramp, 16, 22) - col(r0, 16, 22);
  check('fast water on the steep slope cuts it down', cut > 0.01, `cut ${cut.toFixed(4)}`);
  check('the soil settles where the slope eases onto the flat', laid > 0.3 * cut, `laid ${laid.toFixed(4)} of ${cut.toFixed(4)}`);
  check('the mouth neither silts up nor digs itself down', ramp.subarray((n - 1) * n).every((h, x) => h <= r0[(n - 1) * n + x] + 1e-7)
    && Math.min(...ramp.subarray((n - 1) * n)) > Math.min(...r0.subarray((n - 1) * n)) - 0.02);

  // § a trickle moves nothing: dry land and thin films stay put
  const dry = r0.slice(), wd = W.makeWater(n); for (let i = 0; i < 300; i++) { W.stepWater(wd, dry, C.RAIN_SCALE, 0); E.stepErosion(wd, dry); }
  check('a thin film of rain on the upper slopes moves no soil (EROSION_MIN_FLOW)', dry.subarray(0, 6 * n).every((h, i) => h === r0[i]));
  const still = r0.slice(), ws = W.makeWater(n); E.stepErosion(ws, still);
  check('dry land never moves', still.every((h, i) => h === r0[i]));

  // § rock wears more slowly than soil (Build 19, erosion.md § rock, Q-021 placeholder ROCK_WEAR)
  const rk = 16, closed = {}, east = () => { const w = W.makeWater(rk); w.out[0].fill(0.01); return w; };
  const tilt = () => { const a = new Float32Array(rk * rk); for (let i = 0; i < a.length; i++) a[i] = 0.5 - (i % rk) * 0.01; return a; };
  const cutBy = (depth, rock) => { const h = tilt(), so = { size: rk, depth: new Float32Array(rk * rk).fill(depth) }; const m = E.stepErosion(east(), h, 3, closed, 0, so, rock); return { m, h, so }; };
  const plain = (() => { const h = tilt(); return E.stepErosion(east(), h, 3, closed, 0); })();
  const deep = cutBy(1, C.ROCK_WEAR), bare = cutBy(0, C.ROCK_WEAR), same = cutBy(0, 1);
  check('rock wears more slowly than soil: a river over bare rock cuts ROCK_WEAR as much as over deep soil',
    C.ROCK_WEAR > 0 && C.ROCK_WEAR < 1 && Math.abs(deep.m - plain) < 1e-12 && Math.abs(bare.m - C.ROCK_WEAR * deep.m) < 1e-9 * deep.m, `deep ${deep.m}, bare ${bare.m}`);
  check('with rock as soft as soil (ROCK_WEAR 1), or no soil layer at all, the land wears as before', Math.abs(same.m - plain) < 1e-12);
  const thin = cutBy(0.0001, C.ROCK_WEAR), s1 = Math.min(3 * (0.01 - C.EROSION_MIN_FLOW) * 0.01, C.EROSION_MAX_SHARE * 0.01); // one cell's cut
  check('a cut through thin soil takes the soil at the full rate and only the rest from rock, slowly',
    s1 > 0.0001 && Math.abs(thin.m / (rk * (rk - 1)) - (0.0001 + (s1 - 0.0001) * C.ROCK_WEAR)) < 1e-9, `per cell ${(thin.m / (rk * (rk - 1))).toExponential(3)} of ${s1.toExponential(3)}`);
  const ramp2 = tilt(), land2 = sum(ramp2), so2 = { size: rk, depth: new Float32Array(rk * rk).fill(0.0003) };
  E.stepErosion(east(), ramp2, 3, closed, 0.4, so2);
  check('slowed rock is still kept exactly (closed edges), soil never below 0', Math.abs(sum(ramp2) - land2) < 1e-5 && so2.depth.every(d => d >= 0));

  // § the changed blocks to redraw
  const a = new Float32Array(64 * 64), b = a.slice(); b[5 * 64 + 40] = 0.01; b[60 * 64 + 3] = 0.001;
  const boxes = E.changedBoxes(a, b, 64, 16, 0.002);
  check('only blocks that moved more than the redraw step are redrawn', boxes.length === 1 && boxes[0].x0 === 32 && boxes[0].y0 === 0 && boxes[0].x1 === 47, JSON.stringify(boxes));

  // § the Worker's host: the land comes back once a season, with the latest stroke's number
  const host = makeWaterHost(), tv = makeTerrain(2, 64);
  host({ type: 'init', size: 64, height: tv.height, steps: 0 });
  const r1 = host({ type: 'steps', n: 10 });
  host({ type: 'land', height: tv.height, seq: 4 });
  const r2 = host({ type: 'steps', n: 25 });
  check('the Worker sends the worn land once a season, marked with the last stroke it has', !r1.height && r2.height && r2.height.length === 64 * 64 && r2.seq === 4);

  // § a novice bot: random strokes for 10 years while the rivers wear the land
  const tb = makeTerrain(9, 64), wb = W.makeWater(64); let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let yr = 0; yr < 10; yr++) {
    for (let k = 0; k < 6; k++) applyBrush(tb, rnd() * 64, rnd() * 64, 3 + rnd() * 8, (rnd() - 0.5) * 0.3);
    W.advanceWater(wb, tb.height, 4 * S, true);
  }
  const sh = W.waterShare(wb);
  check('novice bot: 10 years of random strokes and erosion, the land stays sound and water still runs',
    tb.height.every(h => h >= 0 && h <= 1 && Number.isFinite(h)) && sh.open + sh.river > 0 && sh.open < 0.5, JSON.stringify(sh));

  // § browser: the worn land comes back to the map; a stroke in hand is never undone by it
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=4');
    await page.waitForFunction(() => window.__ws && window.__ws.game, null, { timeout: 10000 });
    await page.evaluate(() => { window.__ws.game.clock.seasons = 8; });
    await page.waitForFunction(() => window.__ws.water && window.__ws.water.steps >= 240 && window.__ws.worn > 0, null, { timeout: 30000 });
    const moved = await page.evaluate(async () => {
      const { makeTerrain } = await import('./src/sim/terrain.js'), g = makeTerrain(4).height, h = window.__ws.terrain.height;
      let k = 0; for (let i = 0; i < g.length; i++) if (h[i] !== g[i]) k++;
      return k;
    });
    check('browser: after two years the map\'s land is the land the rivers wore', moved > 100, `${moved} cells moved`);
    // Hold Enter (the keyboard brush) while a season passes: the worn land that arrives is set aside, not laid over the stroke.
    const held = await page.evaluate(async () => {
      const ws = window.__ws, wait = ms => new Promise(r => setTimeout(r, ms)), size = ws.terrain.size;
      const i = Math.round(ws.brush.y) * size + Math.round(ws.brush.x), before = ws.terrain.height[i], worn0 = ws.worn;
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); await wait(100);
      ws.game.clock.seasons += 2; await wait(1500);
      const wornHeld = ws.worn, raised = ws.terrain.height[i];
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' })); await wait(50);
      const w0 = ws.worn; ws.game.clock.seasons += 2;
      for (let k = 0; k < 60 && ws.worn === w0; k++) await wait(100);
      return { worn0, wornHeld, wornAfter: ws.worn, before, raised, kept: ws.terrain.height[i] };
    });
    check('browser: while a stroke is in hand the worn land waits, and after it the stroke is kept',
      held.wornHeld === held.worn0 && held.wornAfter > held.worn0 && held.raised > held.before + 0.01 && held.kept > held.raised - 0.005, JSON.stringify(held));
    check('browser: no errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
