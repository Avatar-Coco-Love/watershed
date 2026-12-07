// Flood silt (Build 21, spec docs/systems/floods.md § silt, D-217): a wet year's floods lay silt as new soil where they
// stand slow beside a river; not in the river, not far from it, not in an ordinary year, not in the mouth's row.
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { staySilt } = await import('../src/sim/silt.js');
  const W = await import('../src/sim/water.js');
  const F = await import('../src/sim/weather.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const { makeSoil } = await import('../src/sim/soil.js');
  const S = C.WATER_STEPS_PER_SEASON, Y = 4 * S;

  // § a flat plain with a river down column 8: flood water everywhere, half as deep on column 10's lower half
  const n = 24, N = n * n, at = (x, y) => y * n + x;
  const plain = () => {
    const water = W.makeWater(n), height = new Float32Array(N).fill(0.3), soil = { size: n, depth: new Float32Array(N).fill(0.004) };
    water.depth.fill(C.SILT_DEPTH);
    for (let y = 0; y < n; y++) { water.fy[at(8, y)] = C.RIVER_FLOW * 2; water.fy[at(9, y)] = C.RIVER_FLOW / 2; }
    for (let y = 12; y < n; y++) water.depth[at(10, y)] = C.SILT_DEPTH / 2;
    return { water, height, soil };
  };
  const p = plain();
  staySilt(p.soil, p.height, p.water, 2, S); staySilt(p.soil, p.height, p.water, 1, S); // a wet spring and autumn
  const got = (x, y) => p.soil.depth[at(x, y)] - Math.fround(0.004), R = C.SILT_RATE;
  check('a wet year lays SILT_RATE on slow, deep flood water beside a river (Q-022 placeholder)', Math.abs(got(11, 5) - R) < 1e-7, got(11, 5).toExponential(3));
  check('the land rises with the soil (silt is new soil on top)', Math.abs(p.height[at(11, 5)] - Math.fround(0.3) - got(11, 5)) < 1e-7);
  check('none settles in the river itself; half on water running half as fast as a river', got(8, 5) === 0 && Math.abs(got(9, 5) - R / 2) < 1e-7);
  check('half on water half as deep', Math.abs(got(10, 15) - R / 2) < 1e-7);
  check(`none beyond SILT_REACH (${C.SILT_REACH}) cells of a river`, got(8 + C.SILT_REACH, 5) > 0 && got(8 + C.SILT_REACH + 1, 5) === 0 && got(8 - C.SILT_REACH - 1, 5) === 0);
  check("none in the mouth's row (it leaves with the river)", got(11, n - 1) === 0 && got(11, n - 2) > 0);
  const q = plain(); q.water.depth.fill(C.SILT_MIN_DEPTH / 2);
  check('none on a rain film, none in an ordinary year', staySilt(q.soil, q.height, q.water, 3, Y) === 0 && staySilt(p.soil, p.height, p.water, 0, Y) === 0);
  const t = plain(); t.height.fill(1 - R / 10);
  staySilt(t.soil, t.height, t.water, 3, Y * 4);
  check('the land never rises above the top (1)', t.height.every(h => h <= 1));

  // § a real valley (64², seed 2) through its first wet year: silt only in that year, and batching changes nothing
  const seed = 2; let yw = C.FLOOD_FIRST_YEAR; while (!F.isWetYear(seed, yw)) yw++;
  const ta = makeTerrain(seed, 64), wa = W.makeWater(64, seed), sa = makeSoil(ta.height, 64, null, wa.depth);
  W.advanceWater(wa, ta.height, yw * Y, true, sa);
  const before = sa.silted || 0;
  W.advanceWater(wa, ta.height, Y, true, sa);
  check(`no silt before the first wet year, some in it (Year ${yw + 1}, seed ${seed})`, before === 0 && sa.silted > 0, `${before} → ${sa.silted}`);
  const tb = makeTerrain(seed, 64), wb = W.makeWater(64, seed), sb = makeSoil(tb.height, 64, null, wb.depth);
  for (let i = 0; wb.steps < wa.steps; i++) W.advanceWater(wb, tb.height, Math.min(wa.steps - wb.steps, 1 + (i * 13) % 41), true, sb);
  check('the same steps in any batches give the same land and soil through a wet year', tb.height.every((h, i) => h === ta.height[i]) && sb.depth.every((d, i) => d === sa.depth[i]));
  return out;
}
module.exports = { run };
