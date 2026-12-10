// Fire 2 balance runs (Build 31, docs/systems/fire.md § what a burn leaves): whole valleys run headless for centuries
// with two bots, and what the fires did, per century. Bots are evidence, not players (CLAUDE.md).
// - novice: plants at random: each spring of the first 30 years, 5 one-second holds of the Plant brush (radius 16
//   cells, about the opening zoom on a phone) at land cells drawn at random; then it only watches.
// - idle: plants one big wood across the middle in Year 1 (a valley with no trees has no fires), then only watches.
// Per century: the share of the woods burned (cells burned / mean wooded cells), the largest single fire (the
// biggest connected patch burned in one year), and the soil lost on burned cells in the 2 years after a fire beside
// wooded cells that did not burn. Runs each valley in its own thread.
// Run: `node tools/fire-run.cjs` (10 seeds × 300 years at 256², ~10 min on 4 cores);
// `node tools/fire-run.cjs --seeds 3 --years 100 --size 128` for a quick look.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');

// § one valley: returns per-century tallies.
async function runValley({ seed, years, size, bot }) {
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const S = await import('../src/sim/soil.js');
  const Fo = await import('../src/sim/forest.js');
  const { rand01 } = await import('../src/sim/rng.js');
  const { fireCounts } = await import('../src/sim/fire.js');
  const SS = C.WATER_STEPS_PER_SEASON, n = size * size, R = 16 * size / 256;
  const t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const cent = [], watch = []; // watch: { cells, burned: soil after the fire, control cells, their soil, year }
  const landAt = k => { for (let a = 0; a < 50; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n); if (Fo.canTake(soil.depth, w.depth, i)) return i; } return -1; };
  const largestPatch = cells => {
    const set = new Uint8Array(n), seen = new Uint8Array(n); for (const i of cells) set[i] = 1;
    let best = 0;
    for (const s of cells) {
      if (seen[s]) continue;
      let k = 0; const st = [s]; seen[s] = 1;
      while (st.length) {
        const i = st.pop(), x = i % size; k++;
        for (const j of [x < size - 1 ? i + 1 : -1, x > 0 ? i - 1 : -1, i + size < n ? i + size : -1, i >= size ? i - size : -1])
          if (j >= 0 && set[j] && !seen[j]) { seen[j] = 1; st.push(j); }
      }
      best = Math.max(best, k);
    }
    return best;
  };
  for (let y = 0; y < years; y++) {
    const c = Math.floor(y / 100);
    if (!cent[c]) cent[c] = { wooded: 0, burned: 0, largest: 0, fires: 0, lostBurned: 0, lostWooded: 0, nb: 0, nw: 0 };
    const tally = cent[c];
    if (bot === 'novice' && y < 30) for (let s = 0; s < 5; s++) { const i = landAt(y * 5 + s); if (i >= 0) Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), R, C.PLANT_RATE); }
    if (bot === 'idle' && y === 0) for (let x = R; x < size - R; x += R) Fo.plantDab(fo, soil.depth, w.depth, x, size / 2, R * 1.5, C.PLANT_RATE);
    if (y === 0) W.advanceWater(w, t.height, 1, true, soil, fo);
    const toWinter = 3 * SS + 1 - (w.steps % (4 * SS));
    W.advanceWater(w, t.height, toWinter, true, soil, fo);
    // After the first step of winter every fire is out: cells at burn 2 burned this year.
    const burned = []; for (let i = 0; i < n; i++) if (fo.burn[i] === 2) burned.push(i);
    if (burned.length) {
      tally.burned += burned.length; tally.fires++; tally.largest = Math.max(tally.largest, largestPatch(burned));
      const control = []; for (let i = 0; i < n; i++) if (fo.cover[i] > 0.5 && fo.burn[i] === 0) control.push(i);
      watch.push({ y, c, cells: burned, at: burned.map(i => soil.depth[i]), control, ctl: control.map(i => soil.depth[i]) });
    }
    W.advanceWater(w, t.height, 4 * SS - (w.steps % (4 * SS)), true, soil, fo);
    let wooded = 0; for (let i = 0; i < n; i++) if (fo.cover[i] >= C.FOREST_MARK_MIN) wooded++;
    tally.wooded += wooded; tally.scars = fireCounts(fo.burn).scars; // fresh scars (stumps) at the century's last year
    for (const k of watch.filter(k => k.y === y - 2)) {
      const t2 = cent[k.c];
      k.cells.forEach((i, q) => { t2.lostBurned += k.at[q] - soil.depth[i]; t2.nb++; });
      k.control.forEach((i, q) => { t2.lostWooded += k.ctl[q] - soil.depth[i]; t2.nw++; });
    }
  }
  return cent.map((t, c) => {
    const yrs = Math.min(100, years - c * 100);
    return { woodsBurned: t.wooded ? t.burned / (t.wooded / yrs) : 0, largest: t.largest, fireYears: t.fires,
      lostBurned: t.nb ? t.lostBurned / t.nb : 0, lostWooded: t.nw ? t.lostWooded / t.nw : 0, wooded: t.wooded / yrs / n, scars: t.scars };
  });
}

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? +process.argv[i + 1] : d; };
const seeds = arg('seeds', 10), years = arg('years', 300), size = arg('size', 256), threads = Math.max(1, os.cpus().length);
(async () => {
  const jobs = [];
  for (const bot of ['novice', 'idle']) for (let seed = 1; seed <= seeds; seed++) jobs.push({ seed, years, size, bot });
  const results = new Array(jobs.length), start = Date.now();
  let next = 0;
  const one = () => new Promise(res => {
    const go = () => {
      if (next >= jobs.length) return res();
      const k = next++, wk = new Worker(__filename, { workerData: jobs[k] });
      wk.once('message', r => { results[k] = r; wk.terminate(); process.stdout.write('.'); go(); });
      wk.once('error', e => { console.error(e); process.exitCode = 1; res(); });
    };
    go();
  });
  await Promise.all(Array.from({ length: threads }, one));
  console.log(`\n${seeds} seeds × ${years} years at ${size}², ${((Date.now() - start) / 1000).toFixed(0)} s`);
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  for (const bot of ['novice', 'idle']) {
    const rs = jobs.map((j, k) => [j, results[k]]).filter(([j]) => j.bot === bot).map(([, r]) => r);
    for (let c = 0; c < Math.ceil(years / 100); c++) {
      const r = rs.map(x => x[c]).filter(Boolean), lb = r.filter(x => x.lostBurned || x.lostWooded);
      console.log(`${bot} century ${c + 1}: woods ${(100 * med(r.map(x => x.wooded))).toFixed(1)}% of the valley; ` +
        `burned per century ×${med(r.map(x => x.woodsBurned)).toFixed(2)} of the woods (range ${Math.min(...r.map(x => x.woodsBurned)).toFixed(2)} to ${Math.max(...r.map(x => x.woodsBurned)).toFixed(2)}); ` +
        `fire years ${med(r.map(x => x.fireYears))}; fresh scars at its end ${med(r.map(x => x.scars))}; largest fire median ${med(r.map(x => x.largest))}, max ${Math.max(...r.map(x => x.largest))} cells; ` +
        (lb.length ? `soil lost in 2 years: burned ${med(lb.map(x => x.lostBurned)).toExponential(1)}, wooded ${med(lb.map(x => x.lostWooded)).toExponential(1)}` : 'no fires'));
    }
  }
})();
