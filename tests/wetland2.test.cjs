// Wetlands 2 (Build 63, systems/wetlands.md; owner's pick Q-030 a, D-121): what a wetland does. A sponge (its water
// dries WETLAND_HOLD slower, mass kept), a silt trap (WETLAND_SILT times the flood silt), a firebreak (it
// never lights, trees on it or not) and no place for trees (planting and seeding skip it). Each fails on Build 62.
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js');
  const Fi = await import('../src/sim/fire.js');
  const { staySilt } = await import('../src/sim/silt.js');
  const Y = C.WETLAND_YEARS, S = C.WATER_STEPS_PER_SEASON;

  // § the sponge: a gentle tilt rained on for 200 steps then dry; a wide band of wetland up its middle dries slower
  {
    const n = 32, N = n * n, tilt = new Float32Array(N);
    for (let i = 0; i < N; i++) tilt[i] = 0.5 - 0.0005 * Math.floor(i / n);
    const band = v => { const m = new Int8Array(N); for (let i = 4 * n; i < 24 * n; i++) m[i] = v; return m; };
    const runOf = mask => {
      const w = W.makeWater(n); let held = 0, below = 0;
      for (let k = 0; k < 600; k++) {
        W.stepWater(w, tilt, k < 200 ? 0.0004 : 0, 0.00004, 0, C.OPEN_EDGES, mask);
        if (k === 450) held = W.waterTotal(w); if (k === 550) below = W.flowAt(w, 28 * n + 16);
      }
      return { w, held, below };
    };
    const dry = runOf(null), soaked = runOf(band(Y));
    check('a wetland holds water into the dry spell (a sponge)', soaked.held > dry.held * 1.5, `${soaked.held.toExponential(3)} against ${dry.held.toExponential(3)}`);
    check('below it the water still runs later into the dry spell', soaked.below > dry.below * 2, `${soaked.below.toExponential(2)} against ${dry.below.toExponential(2)}`);
    const w = soaked.w, sum = W.waterTotal(w) + w.evaporated + w.outflow;
    check('the sponge keeps every drop (rain in = held + dried + out)', Math.abs(sum - w.rainIn) < w.rainIn * 1e-4, `${sum.toFixed(5)} vs ${w.rainIn.toFixed(5)}`);
    check('a drying wetland (−1, not yet dry land) holds as much', runOf(band(-1)).held === soaked.held);
  }
  // § the silt trap: a plain with a river down column 8 in a wet year; column 11 is wetland in its top half
  {
    const n = 24, N = n * n, at = (x, y) => y * n + x;
    const water = W.makeWater(n), height = new Float32Array(N).fill(0.3), soil = { size: n, depth: new Float32Array(N).fill(0.004) };
    water.depth.fill(C.SILT_DEPTH);
    for (let y = 0; y < n; y++) water.fy[at(8, y)] = C.RIVER_FLOW * 2;
    const wet = new Int8Array(N); for (let y = 0; y < 12; y++) wet[at(11, y)] = Y;
    staySilt(soil, height, water, 2, S, C.OPEN_EDGES, wet);
    const got = (x, y) => soil.depth[at(x, y)] - Math.fround(0.004);
    check(`a wetland catches ${C.WETLAND_SILT}× the flood silt of the same plain beside it`, Math.abs(got(11, 5) / got(11, 15) - C.WETLAND_SILT) < 1e-3 && got(11, 15) > 0, `${got(11, 5).toExponential(3)} / ${got(11, 15).toExponential(3)}`);
    check('a wetland far from a river gets none (only floods carry silt)', (() => { const s2 = { size: n, depth: new Float32Array(N).fill(0.004) }, w2 = new Int8Array(N).fill(Y); staySilt(s2, new Float32Array(N).fill(0.3), water, 2, S, C.OPEN_EDGES, w2); return s2.depth[at(8 + C.SILT_REACH + 2, 5)] === Math.fround(0.004); })());
  }
  // § the firebreak: a dry wood with a wetland band at x = 20 (under the same trees); lit at x = 4
  {
    const N = 48, fo = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01), moist: new Float32Array(N * N) };
    const h = new Float32Array(N * N).fill(0.3), wd = new Float32Array(N * N);
    fo.cover.fill(1); fo.age.fill(50);
    for (let y = 0; y < N; y++) for (let x = 20; x < 22; x++) fo.wet[y * N + x] = Y;
    fo.burn[N * 24 + 4] = 1;
    for (let k = 0; k < 400 && Fi.burning(fo).length; k++) Fi.stepFire(fo, soil, h, wd, 1, k);
    let left = 0, band = 0, right = 0;
    for (let i = 0; i < N * N; i++) if (fo.burn[i]) { const x = i % N; if (x < 20) left++; else if (x < 22) band++; else right++; }
    check('a fire runs through the wood up to a wetland and stops at its edge, trees on it or not', left > 200 && band === 0 && right === 0, `${left} / ${band} / ${right}`);
    const f2 = Fo.makeForest(N); f2.cover.fill(1); f2.wet[100] = Y;
    check('lightning never lights a wetland', (() => { for (let s = 1; s < 400; s++) { f2.burn.fill(0); f2.fire = null; Fi.strike(f2, soil, wd, s, 0); if (f2.burn[100]) return false; } return true; })());
  }
  // § no trees take: planting skips a wetland, a wood's seed does not take on it, the Plant ring knows
  {
    const N = 32, fo = Fo.makeForest(N), depth = new Float32Array(N * N).fill(C.SOIL_DEEP), wd = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 16; x < N; x++) fo.wet[y * N + x] = Y;
    Fo.plantDab(fo, depth, wd, 16, 16, 8, 1);
    check('planting across a wetland edge puts saplings on dry land only', fo.cover[16 * N + 12] > 0 && fo.cover[16 * N + 18] === 0);
    check('the Plant ring is dashed over a wetland (canTake says no)', !Fo.canTake(depth, wd, 16 * N + 18, fo.wet) && Fo.canTake(depth, wd, 16 * N + 12, fo.wet));
    const g = Fo.makeForest(N); for (let y = 0; y < N; y++) for (let x = 16; x < N; x++) g.wet[y * N + x] = Y;
    for (let i = 0; i < N * N; i++) if (i % N < 16) { g.cover[i] = 1; g.age[i] = 30; }
    for (let yr = 0; yr < 30; yr++) Fo.yearForest(g, { depth }, null, wd, 1, yr);
    let over = 0; for (let i = 0; i < N * N; i++) if (i % N >= 16 && g.cover[i] > 0) over++;
    let edge = 0; const h = Fo.makeForest(N); for (let i = 0; i < N * N; i++) if (i % N < 16) { h.cover[i] = 1; h.age[i] = 30; }
    for (let yr = 0; yr < 30; yr++) Fo.yearForest(h, { depth }, null, wd, 1, yr);
    for (let i = 0; i < N * N; i++) if (i % N >= 16 && h.cover[i] > 0) edge++;
    check('30 years of a wood beside a wetland: no seed takes on it (on dry land its edge fills)', over === 0 && edge >= N / 2, `${over} on wetland, ${edge} on dry land`);
  }
  return out;
}
module.exports = { run };
