// Snowmelt 1 measuring run (docs/systems/snowmelt.md § measured): the valley's water over seeds 1 to 4 with the seed's
// wet and dry years, water only (no erosion, soil or trees), so the one difference against another checkout is the snow.
// Per seed over Years 4 on: snow cover at winter's end (share of the valley), the spring peak at the mouth (the most
// that leaves in one step of spring) in ordinary and wet years, the most river (share of cells) and open water in a
// spring, and the mean flow out at the mouth over summer. `--root <dir>` runs another checkout's src (a worktree of
// origin/main for "before"). Run: `node tools/snow-run.cjs` (seeds 1 to 4, 30 years at 128², ~1 min).
// `--wood c` (Snowmelt 2) stands a wood of cover c on all ground above SNOW_LINE[0] (it soaks rain too, so compare
// against another checkout with the same --wood to see the shade alone); it adds snow lying halfway through spring.
// `--wet 1` (Snowmelt 3) counts wet springs only: the headwater's top step, river and open water at their most.
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? +process.argv[i + 1] : d; };
const ri = process.argv.indexOf('--root'), root = require('path').resolve(ri > 0 ? process.argv[ri + 1] : require('path').join(__dirname, '..'));
const src = f => require('url').pathToFileURL(require('path').join(root, 'src', f)).href;
(async () => {
  const C = await import(src('config.js'));
  const W = await import(src('sim/water.js'));
  const F = await import(src('sim/weather.js'));
  const { makeTerrain } = await import(src('sim/terrain.js'));
  const seeds = arg('seeds', 4), size = arg('size', 128), years = arg('years', 30), SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS, n = size * size;
  const e = v => v.toExponential(2), p = v => (100 * v).toFixed(1) + '%';
  console.log(`${C.VERSION} size ${size}, ${years} years, SNOW_LINE ${C.SNOW_LINE || '-'}`);
  for (let seed = 1; seed <= seeds; seed++) {
    const t = makeTerrain(seed, size), w = W.makeWater(size, seed), forest = { cover: new Float32Array(n) }, wood = arg('wood', 0);
    if (wood) for (let i = 0; i < n; i++) if (t.height[i] > C.SNOW_LINE[0]) forest.cover[i] = wood;
    let mid = 0;
    const acc = { ord: [0, 0], wet: [0, 0] }; let snowMax = 0, riv = 0, open = 0, summer = 0, ns = 0;
    // The headwater stream: after 3 years, the strongest running stream on ground above 0.6 (as snow-free as before).
    let cell = -1; const hw = { winter: 0, spring: 0, peak: 0, summer: 0 };
    for (let y = 0; y < years; y++) {
      let peak = 0, sum = 0; const skip = arg('wet', 0) && !F.isWetYear(seed, y);
      for (let k = 0; k < Y; k++) {
        if (k === 0 && w.snow) { let c = 0; for (const s of w.snow) if (s > 0.00002) c++; snowMax = Math.max(snowMax, c / n); }
        if (k === SS >> 1 && w.snow) { let c = 0; for (const s of w.snow) if (s > 0.00002) c++; mid = Math.max(mid, c / n); }
        const o = w.outflow; W.advanceWater(w, t.height, 1, false, null, forest); const out = w.outflow - o;
        if (y === 3 && k === 0) { let best = 0; for (let i = 0; i < n; i++) { const q = W.flowAt(w, i); if (t.height[i] > 0.6 && q > C.RIVER_FLOW && w.depth[i] < C.WATER_SHOW && q > best) { best = q; cell = i; } } }
        if (y < 3 || skip) continue;
        if (cell >= 0) { const d = w.out[0][cell] + w.out[1][cell] + w.out[2][cell] + w.out[3][cell], s = Math.floor(k / SS);
          hw[['spring', 'summer', null, 'winter'][s] || 'x'] = (hw[['spring', 'summer', null, 'winter'][s] || 'x'] || 0) + d / SS; if (s === 0) hw.peak = Math.max(hw.peak, d); }
        if (k < SS) { peak = Math.max(peak, out); if (k % 5 === 4) { const sh = W.waterShare(w); riv = Math.max(riv, sh.river); open = Math.max(open, sh.open); } }
        else if (k < 2 * SS) sum += out / SS;
      }
      if (y < 3 || skip) continue;
      const a = F.isWetYear(seed, y) ? acc.wet : acc.ord; a[0] += peak; a[1]++; summer += sum; ns++;
    }
    console.log(`seed ${seed}: snow at winter's end ${p(snowMax)}, mid-spring ${p(mid)} · spring peak out ord ${acc.ord[1] ? e(acc.ord[0] / acc.ord[1]) : '-'} (${acc.ord[1]}) wet ${acc.wet[1] ? e(acc.wet[0] / acc.wet[1]) : '-'} (${acc.wet[1]}) · most river ${p(riv)} open ${p(open)} · summer out ${e(summer / ns)}`);
    const yy = years - 3; console.log(`  headwater (cell ${cell}): mean a step winter ${e(hw.winter / yy)} spring ${e(hw.spring / yy)} summer ${e(hw.summer / yy)}, top spring step ${e(hw.peak)}`);
  }
})();
