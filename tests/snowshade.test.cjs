// Snowmelt 2 (Build 84, systems/snowmelt.md, D-262): woods shade the snow. Snow under a closed wood melts later in
// spring than on open ground at the same height, yet all is gone by summer; every drop is kept; with no woods nothing
// changes. Each fails on 0.3.83 (goneBy and meltSnow take no cover).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const S = await import('../src/sim/snow.js');
  const SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS;

  // § the rule: a closed wood moves the gone-by step SNOW_SHADE of the way on to spring's end, never past it
  const h = (C.SNOW_LINE[0] + C.SNOW_LINE[1]) / 2;
  check('snow under a closed wood is gone later than on open ground', S.goneBy(h, 1) > S.goneBy(h, 0) + 0.2 * SS, `${S.goneBy(h, 0)} → ${S.goneBy(h, 1)}`);
  check('... more cover, later still; a thin wood a little', S.goneBy(h, 0.3) > S.goneBy(h, 0) && S.goneBy(h, 0.3) < S.goneBy(h, 1));
  check('... never past spring\'s end, even on the peaks or with cover over 1', S.goneBy(1, 1) <= SS && S.goneBy(1, 2) <= SS && S.goneBy(1, 2) === S.goneBy(1, 1));
  check('no cover is Snowmelt 1\'s thaw', S.goneBy(h) === S.goneBy(h, 0) && S.goneBy(h, -1) === S.goneBy(h, 0));

  // § a slope from a peak to the mouth, the left half wooded on the heights: through a year with a seed
  const n = 32, N = n * n, slope = new Float32Array(N);
  for (let i = 0; i < N; i++) slope[i] = 0.9 - 0.6 * Math.floor(i / n) / (n - 1);
  const forest = { cover: new Float32Array(N) };
  for (let i = 0; i < N; i++) if (i % n < n / 2) forest.cover[i] = 1;
  const row = Math.ceil((C.SNOW_LINE[0] + 0.03 - 0.9) / -0.6 * (n - 1)), wood = row * n + 8, open = row * n + 24;
  const w = W.makeWater(n, 1);
  W.advanceWater(w, slope, Y, false, null, forest); // to the end of the first winter
  check('snow lies on both, wood and open ground', !!w.snow && w.snow[wood] > 0 && w.snow[open] > 0);
  W.advanceWater(w, slope, Math.ceil(S.goneBy(slope[open])) + 1, false, null, forest);
  check('when the open ground is bare, the snow under the wood still lies', !!w.snow && w.snow[open] === 0 && w.snow[wood] > 0, w.snow && `${w.snow[open]} ${w.snow[wood]}`);
  W.advanceWater(w, slope, SS - Math.ceil(S.goneBy(slope[open])) - 1, false, null, forest);
  check('by summer all the snow has melted, wood or not', !w.snow || w.snow.every(v => v === 0));
  check('the shade keeps every drop', Math.abs(W.waterTotal(w) - (w.rainIn - w.evaporated - w.outflow)) < 1e-6 * w.rainIn);

  // § the melt moves later in spring: the same valley, all wooded or all open, lays the same snow, but at mid-spring
  // the wood still holds more of it, so its streams take the melt later
  {
    const left = cover => {
      const a = W.makeWater(n, 1), f = { cover };
      W.advanceWater(a, slope, Y, false, null, f); const s0 = a.snow.reduce((s, v) => s + v, 0);
      W.advanceWater(a, slope, SS >> 1, false, null, f); return [s0, a.snow ? a.snow.reduce((s, v) => s + v, 0) : 0];
    };
    const [w0, wm] = left(new Float32Array(N).fill(1)), [o0, om] = left(new Float32Array(N));
    check('wood or open, the same snow lies at winter\'s end', Math.abs(w0 - o0) < 1e-9 * o0);
    check('at mid-spring the woods hold far more of it', wm > 1.5 * om, `${(wm / w0).toFixed(2)} of it under wood, ${(om / o0).toFixed(2)} in the open`);
  }
  check('the shade number is in range', C.SNOW_SHADE > 0 && C.SNOW_SHADE <= 1);
  return out;
}
module.exports = { run };
