// Floods (Build 12, spec docs/systems/floods.md, D-212): wet years come from the seed alone, rain harder, raise the
// rivers and lakes, keep the water's books and batching exact, reach the Worker, and show on the clock plate.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const W = await import('../src/sim/water.js');
  const F = await import('../src/sim/weather.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const C = await import('../src/config.js');
  const S = C.WATER_STEPS_PER_SEASON, Y = 4 * S;

  // § which years are wet: from (seed, year) alone, about WET_YEAR_CHANCE of them, none in the first years or without a seed
  let wet = 0, early = 0, none = 0;
  for (const seed of [1, 2, 3, 4, 5]) for (let y = 0; y < 400; y++) {
    if (F.isWetYear(seed, y)) { wet++; if (y < C.FLOOD_FIRST_YEAR) early++; }
    if (F.isWetYear(0, y)) none++;
  }
  const share = wet / (5 * (400 - C.FLOOD_FIRST_YEAR));
  check('about WET_YEAR_CHANCE of the years are wet (Q-014 placeholder)', Math.abs(share - C.WET_YEAR_CHANCE) < 0.03, `${(share * 100).toFixed(1)}%`);
  check('no wet year before FLOOD_FIRST_YEAR, and none without a seed', early === 0 && none === 0);
  const wy = y0 => { let y = y0; while (!F.isWetYear(1, y)) y++; return y; };
  const y1 = wy(C.FLOOD_FIRST_YEAR);
  const dryY = F.isWetYear(1, y1 - 1) ? 0 : y1 - 1;
  check('a wet year rains WET_YEAR_RAIN by season, an ordinary year the usual', [0, 1, 2, 3].every(s => F.rainShare(1, y1, s) === C.WET_YEAR_RAIN[s] && F.rainShare(1, dryY, s) === 1));
  const k = y1 * Y, w0 = W.weatherOfStep(k, 0), w1 = W.weatherOfStep(k, 1);
  check('a wet spring rains WET_YEAR_RAIN times the usual; evaporation is unchanged', Math.abs(w1.rain - w0.rain * C.WET_YEAR_RAIN[0]) < 1e-12 && w1.evaporation === w0.evaporation);

  // § a wet year on a small valley: the books balance, batching changes nothing, and the water rises
  const sum = a => { let s = 0; for (const v of a) s += v; return s; };
  {
    const seed = 2, yw = (() => { let y = C.FLOOD_FIRST_YEAR; while (!F.isWetYear(seed, y)) y++; return y; })();
    const ta = makeTerrain(seed, 64), wa = W.makeWater(64, seed); W.advanceWater(wa, ta.height, yw * Y + S, true);
    const off = sum(wa.depth) - (wa.rainIn - wa.evaporated - wa.outflow);
    check('water is kept through a wet year: in the valley = rain in − evaporation − outflow', Math.abs(off) < 1e-6 * wa.rainIn, `off ${off.toExponential(2)}`);
    const tb = makeTerrain(seed, 64), wb = W.makeWater(64, seed);
    for (let i = 0; wb.steps < wa.steps; i++) W.advanceWater(wb, tb.height, Math.min(wa.steps - wb.steps, 1 + (i * 11) % 37), true);
    check('the same steps in any batches give the same water and land through a wet year (every speed alike)',
      wb.depth.every((d, i) => d === wa.depth[i]) && tb.height.every((h, i) => h === ta.height[i]));
    // The same valley up to the wet year, then its wet spring against an ordinary one.
    const tc = makeTerrain(seed, 128), wc = W.makeWater(128, seed); W.advanceWater(wc, tc.height, yw * Y, true);
    const td = { height: tc.height.slice() }, wd = structuredClone(wc); wd.seed = 0;
    W.advanceWater(wc, tc.height, S, true); W.advanceWater(wd, td.height, S, true);
    const a = W.waterShare(wc), b = W.waterShare(wd);
    check('a wet spring raises the rivers and lakes: more river and more open water than the same spring in an ordinary year',
      a.river > 1.3 * b.river && a.open > b.open, `river ${(b.river * 100).toFixed(1)} → ${(a.river * 100).toFixed(1)}%, open ${(b.open * 100).toFixed(1)} → ${(a.open * 100).toFixed(1)}%`);
  }

  // § the Worker gets the seed: the same steps over a wet year bring in more rain with it than without
  {
    const seed = 2, t = makeTerrain(seed, 32), steps = 12 * Y;
    const rainOf = sd => { const h = makeWaterHost(); h({ type: 'init', size: 32, seed: sd, height: t.height, steps: 0 }); return h({ type: 'steps', n: steps }).rainIn; };
    check('the Worker picks the wet years from the seed it is given', rainOf(seed) > rainOf(0) * 1.02);
  }

  // § browser: the clock plate says "Wet year" in a wet year, and only then; the plate grows down, never wider
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    for (const width of [390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 700 } });
      await page.addInitScript(() => { try { localStorage.clear(); } catch (_) { /* none */ } });
      await page.goto(srv.url + '?seed=1');
      await page.waitForFunction(() => window.__ws && window.__ws.hud, null, { timeout: 10000 });
      const at = year => page.evaluate(y => {
        const ws = window.__ws; ws.game.clock.paused = true; ws.game.clock.seasons = y * 4 + 0.5; ws.hud.updateClock();
        const el = document.getElementById('wet'), p = document.getElementById('clock').getBoundingClientRect();
        const t = document.getElementById('title').getBoundingClientRect();
        return { shown: !el.hidden && el.getBoundingClientRect().height > 0, w: p.width, apart: p.left >= t.right || p.top >= t.bottom };
      }, year);
      const dry = await at(dryY), wetYr = await at(y1);
      check(`${width} px: the clock plate says "Wet year" in a wet year (Year ${y1 + 1} on seed 1) and not in a dry one`, wetYr.shown && !dry.shown);
      check(`${width} px: the wet-year line grows the plate down, not wider, and it stays clear of the title`,
        wetYr.w <= dry.w + 1 && wetYr.apart, JSON.stringify({ dry, wetYr }));
      await page.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
