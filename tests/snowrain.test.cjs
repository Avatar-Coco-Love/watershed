// Snowmelt 3 (Build 86, systems/snowmelt.md, D-263): rain on snow. In a wet year's spring every cell's snow goes by
// SNOW_RAIN_EARLY of its usual step, so the heights are bare in the first days of spring; an ordinary spring melts as
// 0.3.84 did, step for step; every drop is kept; a closed wood still holds its snow later than open ground; no seed,
// no snow. Fails on 0.3.85 (a wet spring melts as slowly as any other).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const S = await import('../src/sim/snow.js');
  const F = await import('../src/sim/weather.js');
  const SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS, E = C.SNOW_RAIN_EARLY || 0.3;

  // § seed 1: Year index 7 is ordinary, 8 is wet (sim/weather.js); its spring starts at step 8 × Y
  const ORD = 7, WET = 8;
  check('seed 1: the test\'s years are ordinary then wet', !F.isWetYear(1, ORD) && !F.isDryYear(1, ORD) && F.isWetYear(1, WET));
  check('the rain-on-snow number is in its range (0.2 to 0.5)', C.SNOW_RAIN_EARLY >= 0.2 && C.SNOW_RAIN_EARLY <= 0.5);

  const n = 32, N = n * n, slope = new Float32Array(N);
  for (let i = 0; i < N; i++) slope[i] = 0.9 - 0.6 * Math.floor(i / n) / (n - 1); // top row 0.9, bottom row 0.3

  // § an ordinary spring: the snow goes exactly as Snowmelt 1's rule (0.3.84) says, step for step
  const w = W.makeWater(n, 1);
  W.advanceWater(w, slope, ORD * Y);
  {
    const ref = Float32Array.from(w.snow), g = h => SS * (C.SNOW_GONE[0] + (C.SNOW_GONE[1] - C.SNOW_GONE[0]) * S.snowShare(h));
    let same = true, at = -1;
    for (let k = 0; k < SS && same; k++) {
      for (let i = 0; i < N; i++) { const s = ref[i]; if (s <= 0) continue; const st = g(slope[i]) - k; ref[i] = s - (st <= 1 ? s : s / st); }
      W.advanceWater(w, slope, 1);
      for (let i = 0; i < N; i++) if ((w.snow ? w.snow[i] : 0) !== (ref.some(v => v > 0) ? ref[i] : 0)) { same = false; at = k; break; }
    }
    check('an ordinary spring melts as before, step for step', same, at >= 0 ? `differs at spring step ${at}` : '');
  }
  // § the wet spring: the pack goes in the first fifth of spring
  W.advanceWater(w, slope, WET * Y - w.steps); // summer, autumn, the winter that snows
  const top = 1 * n + 16, held = w.snow ? w.snow[top] : 0, quick = Math.ceil(S.goneBy(0.9) * E) + 1;
  check('snow lies on the heights at the wet spring\'s start', held > 0);
  W.advanceWater(w, slope, quick - 2);
  check('... still a little two steps before', !!w.snow && w.snow[top] > 0);
  W.advanceWater(w, slope, 2);
  check(`a wet spring's snow is all gone by step ${quick}, not ${Math.ceil(S.goneBy(0.9)) + 1}`, !w.snow || w.snow.every(v => v === 0), w.snow && w.snow[top].toExponential(2));
  check('rain on snow keeps every drop', Math.abs(W.waterTotal(w) - (w.rainIn - w.evaporated - w.outflow)) < 1e-6 * w.rainIn);

  // § the link holds: in a wet spring a closed wood still keeps its snow later than the open ground beside it
  {
    const forest = { cover: new Float32Array(N) };
    for (let i = 0; i < N; i++) if (i % n < n / 2) forest.cover[i] = 1;
    const row = Math.ceil((C.SNOW_LINE[0] + 0.03 - 0.9) / -0.6 * (n - 1)), wood = row * n + 8, open = row * n + 24;
    const a = W.makeWater(n, 1);
    W.advanceWater(a, slope, WET * Y, false, null, forest);
    W.advanceWater(a, slope, Math.ceil(S.goneBy(slope[open]) * E) + 1, false, null, forest);
    check('in a wet spring, when the open ground is bare the wood still holds snow', !!a.snow && a.snow[open] === 0 && a.snow[wood] > 0, a.snow && `${a.snow[open]} ${a.snow[wood]}`);
    check('... and the wood lets it go sooner than in an ordinary spring', Math.ceil(S.goneBy(slope[wood], 1, E)) + 1 < S.goneBy(slope[wood], 1));
  }
  // § no seed, no snow and no change; no `early` is the usual thaw
  check('no seed (bare tests) means no snow, wet years or not', (() => { const z = W.makeWater(n, 0); W.advanceWater(z, slope, (WET + 1) * Y); return !z.snow; })());
  check('goneBy with no early step is the usual one', [0.6, 0.7, 0.9].every(h => S.goneBy(h, 0.5) === S.goneBy(h, 0.5, 1)));
  return out;
}
module.exports = { run };
