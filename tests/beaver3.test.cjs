// A leaking dam (Build 74, systems/beavers.md § a leaking dam; Q-038 a, Confirmed: D-125): every water step a kept dam
// lets BEAVER_LEAK of the water just upstream of each of its cells seep to the cell just below; water only moves (the
// total holds); in a dry spell the stream below a dam keeps more water than below the same dam without a colony, and
// the pond stays a pond; advanceWater does it after each step. Each fails on Build 73 (no leakDams).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), B = await import('../src/sim/beaver.js'), W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js');
  // § the synthetic valley of tests/beaver.test.cjs: a gentle stream down column 20, its sides rising.
  const N = 40, site = 20 * N + 20;
  const valley = () => {
    const height = new Float32Array(N * N), water = W.makeWater(N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - 0.002 * y + 0.004 * Math.abs(x - 20);
    for (let y = 0; y < N; y++) { water.fy[y * N + 20] = C.RIVER_FLOW * 2; water.depth[y * N + 20] = 0.005; }
    const forest = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01) };
    forest.cover.fill(1);
    const flags = B.layDam(water, height, site);
    forest.beavers = [site, 0, flags];
    B.yearBeavers(forest, soil, height, water, 1, 0); // the dam stands
    forest.beavers = [site, 0, flags];
    return { height, water, forest, flags };
  };
  check('BEAVER_LEAK is a small share (over 0, at most 0.1 a step)', C.BEAVER_LEAK > 0 && C.BEAVER_LEAK <= 0.1, String(C.BEAVER_LEAK));

  // § one leak: the share moves from above each dam cell to below it, and nothing is made or lost
  {
    const v = valley(), d = v.water.depth;
    const cells = B.damCells(N, site, v.flags), below = B.belowDam(N, site, v.flags), up = 2 * site - below;
    for (const c of cells) { d[c - N] = 0.03; d[c + N] = 0; } // the stream runs south: up is c − N
    const total = W.waterTotal(v.water), moved = B.leakDams(v.water, v.forest.beavers);
    check('the dam runs across the stream (south-flowing) with cells each side', (v.flags & 3) === 1 && cells.length >= 3, `${v.flags & 3} ${cells.length}`);
    check('each dam cell passes BEAVER_LEAK of the water above it to the cell below', Math.abs(d[below] - 0.03 * C.BEAVER_LEAK) < 1e-7 && Math.abs(d[up] - 0.03 * (1 - C.BEAVER_LEAK)) < 1e-7, `${d[below]} ${d[up]}`);
    check('a leak only moves water: the valley total is unchanged', Math.abs(W.waterTotal(v.water) - total) < 1e-6 && Math.abs(moved - cells.length * 0.03 * C.BEAVER_LEAK) < 1e-6, `${moved}`);
    check('no colonies, no leak', B.leakDams(v.water, []) === 0 && B.leakDams(v.water, null) === 0);
  }
  // § a dry spell: a pond behind the dam, then no rain and summer's evaporation for a season, the stream fed only by a
  // small spring at its head; with the colony (a leak)
  // and without (the same dam, kept no more), side by side.
  {
    const dry = v => {
      for (let y = 0; y < 20; y++) for (let x = 14; x <= 26; x++) { const i = y * N + x, s = v.height[site] - 0.002 - v.height[i]; if (s > 0) v.water.depth[i] = s; } // the pond, full to the crest
      for (let i = (site - 20) + 2 * N; i < N * N; i++) v.water.depth[i] = 0; // the stream below has run dry
      const evap = C.EVAPORATION[1] * C.RAIN_SCALE; // summer's, with no rain at all
      for (let k = 0; k < C.WATER_STEPS_PER_SEASON; k++) { v.water.depth[20] += 0.001; W.stepWater(v.water, v.height, 0, evap, C.FILM_EVAPORATION); B.leakDams(v.water, v.forest.beavers); }
      let below = 0; for (let y = 22; y < N; y++) for (let x = 14; x <= 26; x++) below += v.water.depth[y * N + x];
      let pond = 0; for (let y = 10; y < 20; y++) for (let x = 14; x <= 26; x++) pond += v.water.depth[y * N + x];
      return { below: below + v.water.outflow, pond };
    };
    const a = valley(), b = valley(); b.forest.beavers = [];
    const ra = dry(a), rb = dry(b);
    check('through a dry season the stream below a kept dam carries more water (standing, and gone out of the mouth) than below a dam with no colony', ra.below > rb.below * 1.5 && ra.below > 0, `${ra.below.toExponential(2)} vs ${rb.below.toExponential(2)}`);
    check('and the pond stays: behind a leaking dam over half the water of a tight one', ra.pond > 0.5 * rb.pond && ra.pond < rb.pond, `${ra.pond.toExponential(2)} vs ${rb.pond.toExponential(2)}`);
    // advanceWater leaks after each step: one step from the same state, with the colony and without
    const c = valley(), e = valley(); e.forest.beavers = [];
    for (const v of [c, e]) { v.water.depth.fill(0); for (const k of B.damCells(N, site, v.flags)) v.water.depth[k - N] = 0.02; }
    W.advanceWater(c.water, c.height, 1, false, null, c.forest); W.advanceWater(e.water, e.height, 1, false, null, e.forest);
    const bl = B.belowDam(N, site, c.flags), gain = c.water.depth[bl] - e.water.depth[bl];
    check('advanceWater leaks every step (the cell below a kept dam gains about BEAVER_LEAK of the pond)', gain > 0.5 * 0.02 * C.BEAVER_LEAK && gain < 2 * 0.02 * C.BEAVER_LEAK, gain.toExponential(2));
  }
  return out;
}
module.exports = { run };
