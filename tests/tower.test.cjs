// Builds 122, 124 and 131 (B-032, D-316): no more towers by the lakes, on since 0.3.132. What the floods scour is laid out over the slack water it comes
// to (sim/lay.js: half as a delta, half over the lowest beds), what finds no room runs on down the river, and a lone pillar slides down
// (MEANDER_HEAP). The rule up to 0.3.131 (SCOUR_LAY and MEANDER_HEAP 0) still raises towers: checked here, so these fail on it.
const fs = require('fs'), os = require('os'), path = require('path');
const { towers } = require('../tools/tower-run.cjs');
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), W = await import('../src/sim/water.js'), { scourBeds } = await import('../src/sim/scour.js');
  const SS = C.WATER_STEPS_PER_SEASON, F = C.SCOUR_FLOW * C.RIVER_FLOW, n = 24, N = n * n, sum = a => a.reduce((s, v) => s + v, 0);
  // § a fast river (column 11) runs into a still lake (rows 12 to 19, columns 5 to 18) between dry banks; with `on`, out again below
  const lake = (bed = 0.45, bank = 0.5, on = false) => {
    const w = W.makeWater(n), height = new Float32Array(N).fill(bank), depth = new Float32Array(N).fill(0.02);
    for (let i = 0; i < N; i++) {
      const x = i % n, y = (i - x) / n;
      if ((y < 12 || on && y >= 20) && x === 11) { w.fy[i] = 2 * F; w.depth[i] = 0.01; if (y >= 20) height[i] = bed; }
      if (y >= 12 && y < 20 && x >= 5 && x < 19) { height[i] = bed; w.depth[i] = 0.04; }
    }
    return { w, height, soil: { depth } };
  };
  const flood = (v, lay, times = 1) => { let m = 0; for (let k = 0; k < times; k++) m += scourBeds(v.soil, v.height, v.w, 2, SS * 0.5 / C.SCOUR_RATE, C.OPEN_EDGES, lay); return m; };
  // (each stands for the floods it takes to move a third of the beds' soil at any SCOUR_RATE: one at 0.5, five at 0.1, D-325)
  const inLake = (h, f) => { const r = []; for (let y = 12; y < 20; y++) for (let x = 5; x < 19; x++) r.push(f(h[y * n + x], x, y)); return r; };
  {
    const a = lake(), b = lake(), s0 = sum(a.soil.depth), h0 = sum(a.height);
    flood(a, 0); flood(b, 1);
    check('one flood: the old rule piles it on a cell, the new one leaves none far over its neighbours', towers(a.height, n).tall > 0.02 && towers(b.height, n).tall <= C.SCOUR_FAN + 1e-6, `${towers(a.height, n).tall.toFixed(3)}, ${towers(b.height, n).tall.toFixed(3)}`);
    const in0 = b.height[12 * n + 11], far = b.height[19 * n + 5];
    check('... laid as a delta: highest where the river comes in, lower outward, and all the bed has risen', in0 === Math.max(...inLake(b.height, h => h)) && in0 > far + 1e-4 && far > 0.45, `${in0}, ${far}`);
    check('... every grain kept, in the soil and in the land', Math.abs(sum(b.soil.depth) - s0) < 1e-5 && Math.abs(sum(b.height) - h0) < 1e-5, `${sum(b.soil.depth) - s0}`);
  }
  {
    const v = lake(0.499, 0.6); v.height[20 * n + 10] = 0.5; v.soil.depth.fill(0.3); // one low spot in the bank; no way out
    for (let i = 0; i < N; i++) if (v.w.depth[i] === Math.fround(0.04)) v.w.depth[i] = 0.001001; // a skin of water: no room for a delta either
    const t0 = sum(v.soil.depth), moved = flood(v, 1, 3), top = Math.max(...inLake(v.height, h => h));
    check('a full lake rises to its lowest dry bank, or a little over the water, and no higher', top > 0.4999 && top <= 0.499 + 3 * (0.0011 + C.SCOUR_FAN_OVER), `${top}`);
    check('... with nowhere on, the rest stays on the river\'s bed, kept', moved > 0 && moved < 2.4 && Math.abs(sum(v.soil.depth) - t0) < 1e-4, `${moved}`);
    const o = lake(0.499, 0.6, true); o.soil.depth.fill(0.3); for (let i = 0; i < N; i++) if (o.w.depth[i] === Math.fround(0.04)) o.w.depth[i] = 0.001001;
    const u0 = sum(o.soil.depth); flood(o, 1);
    check('... with a river running on, it goes down it and out at the mouth, counted', o.w.scourOut > 0.9 && Math.abs(sum(o.soil.depth) + o.w.scourOut - u0) < 1e-4, `${o.w.scourOut}`);
  }
  // § in the valley: the game as it is, against a copy of src with both switches off (the rule up to 0.3.131), 96² to Year 25
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tower-'));
  try {
    fs.cpSync(path.join(__dirname, '..', 'src'), tmp, { recursive: true });
    const cf = path.join(tmp, 'config.js'), text = fs.readFileSync(cf, 'utf8');
    fs.writeFileSync(cf, text.replace(/SCOUR_LAY = [^;]+;/, 'SCOUR_LAY = 0;').replace(/MEANDER_HEAP = [^;]+;/, 'MEANDER_HEAP = 0;'));
    const load = async dir => { const f = p => import(require('url').pathToFileURL(path.join(dir, p)).href); return { W: await f('sim/water.js'), S: await f('sim/soil.js'), T: await f('sim/terrain.js'), Fo: await f('sim/forest.js'), V: await f('sim/save.js') }; };
    const on = await load(path.join(__dirname, '..', 'src')), before = await load(tmp), sz = 96, seed = 2;
    const grow = (m, years, from = null, steps = Infinity) => {
      const h = from ? Float32Array.from(from.h) : m.T.makeTerrain(seed, sz, 2).height, w = m.W.makeWater(sz, seed), soil = m.S.makeSoil(h, sz, from && from.soil), fo = m.Fo.makeForest(sz);
      if (from) { w.depth.set(from.depth); w.fx.set(from.fx); w.fy.set(from.fy); w.flowN = SS; w.steps = from.steps; }
      const h0 = sum(h); let tall = 0, count = 0;
      for (let y = 0; y < years; y++) { for (let left = 4 * SS; left > 0; left -= steps) m.W.advanceWater(w, h, Math.min(left, steps), true, soil, fo); const t = towers(h, sz); tall = Math.max(tall, t.tall); count = Math.max(count, t.count); }
      return { h, soil: soil.depth, depth: w.depth, fx: w.fx, fy: w.fy, steps: w.steps, tall, count, end: towers(h, sz), slip: sum(h) + (w.scourOut || 0) + (w.soilOut || 0) + (soil.out || 0) - (soil.silted || 0) - h0 };
    };
    const a = grow(before, 25), b = grow(on, 25), c = grow(on, 25, null, 37);
    check('an untouched valley: towers by the old rule, none in the game at any autumn\'s end', a.count > 0 && b.count === 0, `before ${a.count} (${a.tall.toFixed(3)}), now ${b.count} (${b.tall.toFixed(3)})`);
    check('... soil neither made nor lost', Math.abs(b.slip) < 1e-2, `${b.slip.toExponential(1)}`);
    check('... and the same land in any batches', b.h.every((v, i) => v === c.h[i]));
    const old = grow(before, 6), later = grow(on, 20, old);
    check('a saved valley\'s towers wear down within 20 years', old.end.count > 0 && later.end.count === 0, `${old.end.count} (${old.end.tall.toFixed(3)}) to ${later.end.count} (${later.end.tall.toFixed(3)})`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  check('both switches are on in config (D-316)', C.SCOUR_LAY === 1 && C.MEANDER_HEAP === 0.015);
  // § the gates (tools/tower-gates.cjs): two runs over the same valleys, met or missed
  {
    const { read, gates } = require('../tools/tower-gates.cjs');
    const line = (s, tower, sea, first, moved) => `idle ${s}: towers from Y${tower}, most 1, tallest 0.1 at 1,1,1, at the end 0 (0.0); sea Y10 ${sea} Y30 ${sea} Y60 ${sea}; first run Y${first}, run 5; moved ${moved} cells, bends 1.0; scoured 1.0, out 1.0`;
    const a = read([1, 2].map(s => line(s, 3, 1, 7, 100)).join('\n')), met = b => gates(a, read(b.join('\n'))).filter(g => !g.met).map(g => g.name).join();
    check('the gates: met within a tenth, missed past it either way, and a single tower misses', met([line(1, -1, 1, 7, 100), line(2, -1, 1, 7, 81)]) === '' &&
      met([line(1, -1, 1, 7, 100), line(2, -1, 1, 7, 79)]) === 'cells rivers moved onto' && met([line(1, -1, 1, 7, 100), line(2, -1, 1, 7, 121)]) === 'cells rivers moved onto' && met([line(1, 5, 1, 7, 100), line(2, -1, 1, 7, 100)]) === 'valleys with a tower');
  }
  return out;
}
module.exports = { run };
