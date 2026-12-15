// Links 1 (Build 78, systems/links.md A, D-254): woods soak the rain. Under cover a share of each step's rain waits in
// the ground and seeps out over about a season, so a wooded slope's stream peaks lower and runs on longer; every drop
// is kept, bare ground is unchanged, and any batching gives the same valley. Each fails on 0.3.77 (no soakRain).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const S = C.WATER_STEPS_PER_SEASON;

  // § a gentle tilt: a burst of rain for half a season, then dry; the mouth's flow, wooded against bare
  {
    const n = 32, N = n * n, tilt = new Float32Array(N);
    for (let i = 0; i < N; i++) tilt[i] = 0.5 - 0.0005 * Math.floor(i / n);
    const runOf = c => {
      const w = W.makeWater(n), cover = new Float32Array(N).fill(c); let peak = 0, late = 0;
      for (let k = 0; k < 3 * S; k++) {
        const o = w.outflow;
        W.stepWater(w, tilt, k < S / 2 ? 0.0004 : 0, 0.0002, 0); W.soakRain(w, k < S / 2 ? 0.0004 : 0, cover);
        const d = w.outflow - o; if (d > peak) peak = d; if (k >= 2 * S) late += d;
      }
      return { w, peak, late };
    };
    const bare = runOf(0), wood = runOf(1);
    check('a wooded slope\'s flood peaks lower than a bare one\'s', wood.peak < bare.peak * 0.8, `${wood.peak.toExponential(3)} against ${bare.peak.toExponential(3)}`);
    check('... and its stream still runs a season after the rain stops', wood.late > bare.late * 2, `${wood.late.toExponential(3)} against ${bare.late.toExponential(3)}`);
    const w = wood.w, sum = W.waterTotal(w) + w.evaporated + w.outflow;
    check('the woods keep every drop (rain in = held, in the ground too + dried + out)', Math.abs(sum - w.rainIn) < w.rainIn * 1e-4, `${sum.toFixed(5)} vs ${w.rainIn.toFixed(5)}`);
    check('bare ground holds nothing back', bare.w.soak.every(v => v === 0));
    check('no water goes below zero', w.depth.every(d => d >= 0) && w.soak.every(d => d >= 0));
  }

  // § in the valley: advanceWater soaks under the trees, batching changes nothing, and no trees is the valley as before
  {
    const seed = 2, n = 48, N = n * n, Y = 4 * S;
    const cover = () => { const c = new Float32Array(N); for (let i = 0; i < N; i++) c[i] = (i % n) < n / 2 ? 0.8 : 0; return c; };
    const ta = makeTerrain(seed, n), wa = W.makeWater(n, seed); W.advanceWater(wa, ta.height, Y + 7, false, null, { cover: cover() });
    const tb = makeTerrain(seed, n), wb = W.makeWater(n, seed), fb = { cover: cover() };
    for (let i = 0; wb.steps < wa.steps; i++) W.advanceWater(wb, tb.height, Math.min(wa.steps - wb.steps, 1 + (i * 11) % 37), false, null, fb);
    check('the same steps in any batches give the same water and ground (every speed alike)', wb.depth.every((d, i) => d === wa.depth[i]) && wb.soak.every((d, i) => d === wa.soak[i]));
    check('the ground under the woods holds water; bare ground none', wa.soak.some(v => v > 0) && wa.soak.every((v, i) => (i % n) < n / 2 || v === 0));
    const tc = makeTerrain(seed, n), wc = W.makeWater(n, seed), td = makeTerrain(seed, n), wd = W.makeWater(n, seed);
    W.advanceWater(wc, tc.height, Y, false, null, { cover: new Float32Array(N) }); W.advanceWater(wd, td.height, Y, false);
    check('a valley with no trees runs exactly as before', wc.depth.every((d, i) => d === wd.depth[i]));
    check('FOREST_SOAK and SOAK_SEASONS are in config (a share, about a season)', C.FOREST_SOAK > 0 && C.FOREST_SOAK <= 1 && C.SOAK_SEASONS > 0);
  }
  return out;
}
module.exports = { run };
