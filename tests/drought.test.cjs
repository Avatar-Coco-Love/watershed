// Drought (Build 27, spec docs/systems/drought.md, D-108, Q-023 a placeholder): dry years come in spells from the seed
// alone, about 1 in 11, never early or wet; a dry year rains less and dries faster, the same for any batching and in the
// Worker; a spell leaves less water than ordinary years; woods keep their ground damp; the clock plate says "Dry year".
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const W = await import('../src/sim/water.js');
  const F = await import('../src/sim/weather.js');
  const { rand01 } = await import('../src/sim/rng.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const S = await import('../src/sim/soil.js');
  const Fo = await import('../src/sim/forest.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const C = await import('../src/config.js');
  const SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS;

  // § which years: the look-back gives the same years as walking the spells forward from Year 1, over many seeds
  let dry = 0, all = 0, wrong = 0, early = 0, inWet = 0, none = 0, long = 0;
  for (let seed = 1; seed <= 100; seed++) {
    let ref = false, run = 0;
    for (let y = 0; y < 500; y++) {
      const wet = F.isWetYear(seed, y), d = F.isDryYear(seed, y);
      ref = y >= C.FLOOD_FIRST_YEAR && !wet && (rand01(seed, 304, y) < C.DRY_START || (ref && rand01(seed, 305, y) < C.DRY_ON));
      if (d !== ref) wrong++;
      if (d && y < C.FLOOD_FIRST_YEAR) early++;
      if (d && wet) inWet++;
      if (F.isDryYear(0, y)) none++;
      if (d) { dry++; run++; } else { if (run > 1) long++; run = 0; }
      if (y >= C.FLOOD_FIRST_YEAR) all++;
    }
  }
  const q = 1 - C.WET_YEAR_CHANCE, expect = q * C.DRY_START / (1 - q * (1 - C.DRY_START) * C.DRY_ON), share = dry / all;
  check('dry years are the spells walked forward from the seed (look-back exact)', wrong === 0, `${wrong} differ`);
  check('about 1 year in 11 is dry (Q-023 a placeholder)', Math.abs(share - expect) < 0.015, `${(share * 100).toFixed(1)}% vs ${(expect * 100).toFixed(1)}%`);
  check('dry spells of two years or more happen', long > 100, `${long} spells`);
  check('no dry year before FLOOD_FIRST_YEAR, none in a wet year, none without a seed', early === 0 && inWet === 0 && none === 0);

  // § how much: a dry year's rain and evaporation by season; an ordinary year is unchanged
  const firstDry = (seed, from) => { let y = from; while (!F.isDryYear(seed, y)) y++; return y; };
  const yd = firstDry(3, C.FLOOD_FIRST_YEAR);
  let yo = yd - 1; while (F.isWetYear(3, yo) || F.isDryYear(3, yo)) yo--;
  check('a dry year rains DRY_YEAR_RAIN and evaporates DRY_YEAR_EVAP; an ordinary year the usual',
    [0, 1, 2, 3].every(s => F.rainShare(3, yd, s) === C.DRY_YEAR_RAIN[s] && F.rainShare(3, yo, s) === 1) && F.evapShare(3, yd) === C.DRY_YEAR_EVAP && F.evapShare(3, yo) === 1);
  const w0 = W.weatherOfStep(yd * Y, 0), w1 = W.weatherOfStep(yd * Y, 3);
  check('a dry spring rains less and evaporates more than the same spring in an ordinary year',
    Math.abs(w1.rain - w0.rain * C.DRY_YEAR_RAIN[0]) < 1e-12 && Math.abs(w1.evaporation - w0.evaporation * C.DRY_YEAR_EVAP) < 1e-12);

  // § a spell on a small valley (seed 3, its first spell): the books balance, batching changes nothing, the water falls,
  // and woods keep their ground damper than open ground
  const sum = a => { let s = 0; for (const v of a) s += v; return s; };
  {
    const seed = 3, n = 64, y1 = (() => { let y = yd; while (F.isDryYear(seed, y + 1)) y++; return y; })();
    const ta = makeTerrain(seed, n), wa = W.makeWater(n, seed); W.advanceWater(wa, ta.height, yd * Y + 2 * SS, true);
    const off = sum(wa.depth) - (wa.rainIn - wa.evaporated - wa.outflow);
    check('water is kept through a dry year: in the valley = rain in − evaporation − outflow', Math.abs(off) < 1e-6 * wa.rainIn, `off ${off.toExponential(2)}`);
    const tb = makeTerrain(seed, n), wb = W.makeWater(n, seed);
    for (let i = 0; wb.steps < wa.steps; i++) W.advanceWater(wb, tb.height, Math.min(wa.steps - wb.steps, 1 + (i * 13) % 41), true);
    check('the same steps in any batches give the same water and land through a dry year (every speed alike)',
      wb.depth.every((d, i) => d === wa.depth[i]) && tb.height.every((h, i) => h === ta.height[i]));

    // The valley with soil and a wood up to the spell, then the spell against the same years with ordinary weather.
    const N = 128, t = makeTerrain(seed, N), w = W.makeWater(N, seed), soil = S.makeSoil(t.height, N), fo = Fo.makeForest(N);
    W.advanceWater(w, t.height, yd * Y, true, soil, fo);
    for (let i = 0; i < N * N; i++) {
      const x = i % N, y = (i / N) | 0;
      if (x > N * 0.3 && x < N * 0.45 && y > N * 0.3 && y < N * 0.6 && Fo.canTake(soil.depth, w.depth, i)) { fo.cover[i] = 1; fo.age[i] = 40; }
    }
    const copy = () => ({ h: t.height.slice(), w: structuredClone(w), soil: structuredClone(soil), fo: structuredClone(fo) });
    const a = copy(), b = copy(); b.w.seed = 0;
    const steps = (y1 - yd + 1) * Y - 2 * SS; // to the end of the spell's last summer
    W.advanceWater(a.w, a.h, steps, true, a.soil, a.fo); W.advanceWater(b.w, b.h, steps, true, b.soil, b.fo);
    const sa = W.waterShare(a.w), sb = W.waterShare(b.w);
    check('a dry spell leaves less open water and fewer river cells by its last summer than ordinary years',
      sa.open < 0.8 * sb.open && sa.river < 0.8 * sb.river, `open ${(sb.open * 100).toFixed(1)} → ${(sa.open * 100).toFixed(1)}%, river ${(sb.river * 100).toFixed(1)} → ${(sa.river * 100).toFixed(1)}%`);
    const moist = woods => { let s = 0, c = 0; for (let i = 0; i < N * N; i++) { if (a.w.depth[i] > C.WATER_SHOW || (a.fo.cover[i] > 0.5) !== woods) continue; s += a.soil.moist[i]; c++; } return s / c; };
    const mw = moist(true), mb = moist(false);
    check('in a dry spell the woods keep their ground damp: wooded land at least twice as moist as open land', mw > 2 * mb && mw >= 0.3, `woods ${mw.toFixed(2)}, open ${mb.toFixed(2)}`);
  }

  // § the Worker gets the seed: the same steps over a dry year bring in less rain with it than without
  {
    const seed = 3, t = makeTerrain(seed, 32);
    const rainOf = sd => { const h = makeWaterHost(); h({ type: 'init', size: 32, seed: sd, height: t.height, steps: yd * Y }); return h({ type: 'steps', n: Y }).rainIn; };
    check('the Worker picks the dry years from the seed it is given', rainOf(seed) < rainOf(0) * 0.9);
  }

  // § browser: the plate says "Dry year" in a dry year and not otherwise, never with "Wet year"; it grows down, not wider
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const d1 = firstDry(1, C.FLOOD_FIRST_YEAR);
  let o1 = d1 - 1; while (F.isWetYear(1, o1) || F.isDryYear(1, o1)) o1--;
  let w1y = C.FLOOD_FIRST_YEAR; while (!F.isWetYear(1, w1y)) w1y++;
  const srv = await serve(), browser = await chromium.launch();
  try {
    for (const width of [390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 700 } });
      await page.addInitScript(() => { try { localStorage.clear(); } catch (_) { /* none */ } });
      await page.goto(srv.url + '?seed=1');
      await page.waitForFunction(() => window.__ws && window.__ws.hud, null, { timeout: 10000 });
      const at = year => page.evaluate(y => {
        const ws = window.__ws; ws.game.clock.paused = true; ws.game.clock.seasons = y * 4 + 0.5; ws.hud.updateClock();
        const shown = id => { const el = document.getElementById(id); return !el.hidden && el.getBoundingClientRect().height > 0; };
        const p = document.getElementById('clock').getBoundingClientRect(), t = document.getElementById('title').getBoundingClientRect();
        return { dry: shown('dry'), wet: shown('wet'), w: p.width, apart: p.left >= t.right || p.top >= t.bottom };
      }, year);
      const ord = await at(o1), dr = await at(d1), wt = await at(w1y);
      check(`${width} px: the clock plate says "Dry year" in a dry year (Year ${d1 + 1} on seed 1), not in an ordinary or wet one`,
        dr.dry && !dr.wet && !ord.dry && !wt.dry && wt.wet, JSON.stringify({ ord, dr, wt }));
      check(`${width} px: the dry-year line grows the plate down, not wider, and it stays clear of the title`, dr.w <= ord.w + 1 && dr.apart);
      await page.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
