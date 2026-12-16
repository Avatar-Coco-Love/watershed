// Snowmelt 4 (Build 91, systems/snowmelt.md, D-271): snowy and thin winters from the seed. A winter is snowy, thin or
// usual from (seed, year) alone, about 1 in 8 each way; a snowy winter's snow line sits SNOW_WINTER_SHIFT lower, a thin
// one's as much higher; a usual winter snows as 0.3.90 did; every drop is kept; the plate says so, in winter only.
// Fails on 0.3.90 (no winterKind, one snow line every winter).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const S = await import('../src/sim/snow.js');
  const F = await import('../src/sim/weather.js');
  if (!F.winterKind) { check('sim/weather.js has winterKind', false); return out; }
  const SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS;

  // § from the seed: about 1 in 8 each way, none early, none without a seed, the same every time
  let snowy = 0, thin = 0;
  for (let y = C.FLOOD_FIRST_YEAR; y < C.FLOOD_FIRST_YEAR + 4000; y++) { const k = F.winterKind(7, y); if (k > 0) snowy++; if (k < 0) thin++; }
  check('about 1 winter in 8 is snowy and 1 in 8 thin', Math.abs(snowy / 4000 - C.SNOWY_WINTER_CHANCE) < 0.02 && Math.abs(thin / 4000 - C.THIN_WINTER_CHANCE) < 0.02, `${snowy} ${thin}`);
  check('no snowy or thin winter before the rivers form, or without a seed', [0, 1, 2].every(y => F.winterKind(1, y) === 0) && F.winterKind(0, 4) === 0);
  check('a winter is settled by the seed alone', [4, 8, 10].every(y => F.winterKind(1, y) === F.winterKind(1, y)));
  check('the shift is in its range (0.03 to 0.08)', C.SNOW_WINTER_SHIFT >= 0.03 && C.SNOW_WINTER_SHIFT <= 0.08);
  // seed 1: year index 4's winter is snowy, 6's usual, 10's thin (sim/weather.js)
  const SNOWY = 4, USUAL = 6, THIN = 10;
  check('seed 1: the test\'s winters are snowy, usual, thin', F.winterKind(1, SNOWY) === 1 && F.winterKind(1, USUAL) === 0 && F.winterKind(1, THIN) === -1);

  // § on a slope (top row 0.9, bottom row 0.3): the snow at the end of each winter
  const n = 32, N = n * n, slope = new Float32Array(N);
  for (let i = 0; i < N; i++) slope[i] = 0.9 - 0.6 * Math.floor(i / n) / (n - 1);
  const rowAt = h => Math.round((h - 0.9) / -0.6 * (n - 1)), cellAt = h => rowAt(h) * n + 16;
  const atWinterEnd = year => {
    const w = W.makeWater(n, 1);
    W.advanceWater(w, slope, year * Y + 3 * SS);
    const before = w.snow ? Float32Array.from(w.snow) : new Float32Array(N), d0 = W.waterTotal(w);
    W.advanceWater(w, slope, SS);
    return { w, fell: before.map((s, i) => w.snow[i] - s), d0 };
  };
  const s = atWinterEnd(SNOWY), u = atWinterEnd(USUAL), t = atWinterEnd(THIN);
  const low = cellAt(C.SNOW_LINE[0] - C.SNOW_WINTER_SHIFT / 2), mid = cellAt(C.SNOW_LINE[0] + C.SNOW_WINTER_SHIFT / 2);
  check('a snowy winter lays snow below the usual line', s.fell[low] > 0 && u.fell[low] === 0, `${s.fell[low]} ${u.fell[low]}`);
  check('a thin winter lays none just above the usual line\'s foot', t.fell[mid] === 0 && u.fell[mid] > 0, `${t.fell[mid]} ${u.fell[mid]}`);
  check('the peaks are white in every winter', [s, u, t].every(r => r.fell[n + 16] > 0));
  const sum = a => a.reduce((x, v) => x + v, 0);
  check('more snow in a snowy winter, less in a thin one', sum(s.fell) > sum(u.fell) * 1.1 && sum(t.fell) < sum(u.fell) * 0.9, [s, u, t].map(r => sum(r.fell).toExponential(2)).join(' '));
  {
    const rain = C.RAIN[3] * C.RAIN_SCALE * SS;
    check('a usual winter snows as before (share by the usual line)', [0.62, 0.68, 0.8].every(h => Math.abs(u.fell[cellAt(h)] - rain * S.snowShare(slope[cellAt(h)])) < 1e-6 * rain));
  }
  check('snowy and thin winters keep every drop', [s, t].every(r => Math.abs(W.waterTotal(r.w) - (r.w.rainIn - r.w.evaporated - r.w.outflow)) < 1e-6 * r.w.rainIn));
  {
    const a = W.makeWater(n, 1), b = W.makeWater(n, 1);
    W.advanceWater(a, slope, (THIN + 1) * Y + SS);
    for (let k = 0; k < (THIN + 1) * Y + SS; k += 37) W.advanceWater(b, slope, Math.min(37, (THIN + 1) * Y + SS - k));
    check('batching changes nothing through snowy and thin winters', a.depth.every((v, i) => v === b.depth[i]));
  }
  check('no seed, no snow in any winter', (() => { const z = W.makeWater(n, 0); W.advanceWater(z, slope, (THIN + 1) * Y); return !z.snow; })());

  // § browser: the plate says "Snowy winter" or "Thin winter" in that winter only; it grows down, not wider
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    for (const width of [390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 700 } });
      await page.addInitScript(() => { try { localStorage.clear(); } catch (_) { /* none */ } });
      await page.goto(srv.url + '?seed=1');
      await page.waitForFunction(() => window.__ws && window.__ws.hud, null, { timeout: 10000 });
      const at = seasons => page.evaluate(q => {
        const ws = window.__ws; ws.game.clock.paused = true; ws.game.clock.seasons = q; ws.hud.updateClock();
        const el = document.getElementById('winter'), p = document.getElementById('clock').getBoundingClientRect();
        const t = document.getElementById('title').getBoundingClientRect();
        const text = el.hidden || !el.getBoundingClientRect().height ? '' : el.textContent, was = el.hidden;
        el.hidden = true; const w0 = document.getElementById('clock').getBoundingClientRect().width; el.hidden = was;
        return { text, grew: p.width - w0, apart: p.left >= t.right || p.top >= t.bottom };
      }, seasons);
      const sw = await at(SNOWY * 4 + 3.5), sp = await at(SNOWY * 4 + 0.5), uw = await at(USUAL * 4 + 3.5), tw = await at(THIN * 4 + 3.5);
      check(`${width} px: the plate says "Snowy winter" and "Thin winter" in those winters, nothing in a usual one or in spring`,
        sw.text === 'Snowy winter' && tw.text === 'Thin winter' && uw.text === '' && sp.text === '', JSON.stringify([sw.text, tw.text, uw.text, sp.text]));
      check(`${width} px: the winter line grows the plate down, not wider, clear of the title`, sw.grew <= 1 && tw.grew <= 1 && sw.apart && tw.apart, JSON.stringify({ sw, tw, uw }));
      await page.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
