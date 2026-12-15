// Links 1 measuring run (docs/systems/links.md § Links 1 measured): one headwater stream per seed, in the valley wooded
// end to end against the same valley bare. Water only (no erosion, soil or fire), the seed's wet and dry years, so the
// one difference is the woods. Per seed over Years 4 on: the stream's spring peak in wet years (the most that runs
// through it in one step of spring) and its late-summer flow in dry years (the mean a step over summer's last 10 steps).
// The stream: in the bare valley after 3 years, the strongest running stream (flow RIVER_FLOW to BEAVER_FLOW × it, not
// standing water) in the valley's top half, before lakes below even it out.
// `--root <dir>` runs another checkout's src. Run: `node tools/soak-run.cjs` (seeds 1 to 4, 60 years at 128², ~2 min);
// `--years 20 --seeds 2` for a quick look.
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? +process.argv[i + 1] : d; };
const ri = process.argv.indexOf('--root'), root = require('path').resolve(ri > 0 ? process.argv[ri + 1] : require('path').join(__dirname, '..'));
const src = f => require('url').pathToFileURL(require('path').join(root, 'src', f)).href;
(async () => {
  const C = await import(src('config.js'));
  const W = await import(src('sim/water.js'));
  const F = await import(src('sim/weather.js'));
  const { makeTerrain } = await import(src('sim/terrain.js'));
  const seeds = arg('seeds', 4), size = arg('size', 128), years = arg('years', 60), SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS, n = size * size;
  const f = v => v.toExponential(3), sum = { bare: [0, 0], wooded: [0, 0] };
  console.log(`size ${size}, ${years} years, FOREST_SOAK ${C.FOREST_SOAK}, SOAK_SEASONS ${C.SOAK_SEASONS}`);
  for (let seed = 1; seed <= seeds; seed++) {
    let cell = -1;
    { const t = makeTerrain(seed, size), w = W.makeWater(size, seed); W.advanceWater(w, t.height, 3 * Y, false, null, { cover: new Float32Array(n) });
      let best = 0; for (let i = 0; i < n / 2; i++) { const q = W.flowAt(w, i); if (q > C.RIVER_FLOW && q < C.BEAVER_FLOW * C.RIVER_FLOW && w.depth[i] < C.WATER_SHOW && q > best) { best = q; cell = i; } } }
    const line = [];
    for (const kind of ['bare', 'wooded']) {
      const t = makeTerrain(seed, size), w = W.makeWater(size, seed), forest = { cover: new Float32Array(n).fill(kind === 'wooded' ? 1 : 0) };
      let wp = 0, nw = 0, dl = 0, nd = 0;
      for (let y = 0; y < years; y++) {
        let p = 0, l = 0;
        for (let k = 0; k < Y; k++) {
          W.advanceWater(w, t.height, 1, false, null, forest);
          const d = w.out[0][cell] + w.out[1][cell] + w.out[2][cell] + w.out[3][cell];
          if (k < SS) p = Math.max(p, d);
          if (k >= 2 * SS - 10 && k < 2 * SS) l += d / 10;
        }
        if (y >= 3 && F.isWetYear(seed, y)) { wp += p; nw++; }
        if (y >= 3 && F.isDryYear(seed, y)) { dl += l; nd++; }
      }
      if (nw) sum[kind][0] += wp / nw; if (nd) sum[kind][1] += dl / nd;
      line.push(`${kind} wet peak ${nw ? f(wp / nw) : '-'} (${nw}) dry late ${nd ? f(dl / nd) : '-'} (${nd})`);
    }
    console.log(`seed ${seed}: ${line.join(' | ')}`);
  }
  console.log(`wooded against bare, summed over seeds: wet-spring peak ×${(sum.wooded[0] / sum.bare[0]).toFixed(3)}, dry late summer ×${(sum.wooded[1] / sum.bare[1]).toFixed(3)}`);
})();
