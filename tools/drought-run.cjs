// Links 3 balance runs (Build 81, docs/systems/links.md § Links 3): whole valleys run headless with the two bots of
// fire-run.cjs (novice: random planting for 30 years; idle: one big wood in Year 1). Bots are evidence, not players.
// Per valley: each long drought (a second dry year in a row): young wooded cells, the share of them that died, the
// woods before and after; how many of the dead cells burned that summer; the woods at each century's end; the woods
// and the drought deaths over the whole run.
// Run: `node tools/drought-run.cjs` (6 seeds × 300 years at 256²); `--seeds 3 --years 100 --size 128` for a quick look.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');

async function runValley({ seed, years, size, bot }) {
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const S = await import('../src/sim/soil.js');
  const Fo = await import('../src/sim/forest.js');
  const { rand01 } = await import('../src/sim/rng.js');
  const SS = C.WATER_STEPS_PER_SEASON, n = size * size, R = 16 * size / 256;
  const t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const landAt = k => { for (let a = 0; a < 50; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n); if (Fo.canTake(soil.depth, w.depth, i)) return i; } return -1; };
  const wooded = () => { let k = 0; for (let i = 0; i < n; i++) if (fo.cover[i] >= C.FOREST_MARK_MIN) k++; return k; };
  const spells = [], cent = [];
  let killedAll = 0;
  for (let y = 0; y < years; y++) {
    if (bot === 'novice' && y < 30) for (let s = 0; s < 5; s++) { const i = landAt(y * 5 + s); if (i >= 0) Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), R, C.PLANT_RATE); }
    if (bot === 'idle' && y === 0) for (let x = R; x < size - R; x += R) Fo.plantDab(fo, soil.depth, w.depth, x, size / 2, R * 1.5, C.PLANT_RATE);
    W.advanceWater(w, t.height, SS - 1, true, soil, fo);
    const long = W.longDrought ? W.longDrought(seed, y) : false;
    let before = null;
    if (long) { before = { cover: Float32Array.from(fo.cover), age: Float32Array.from(fo.age), wooded: wooded() }; }
    W.advanceWater(w, t.height, 1, true, soil, fo);
    let rec = null;
    if (long) {
      let young = 0, died = []; for (let i = 0; i < n; i++) {
        if (before.cover[i] >= C.FOREST_MARK_MIN && before.age[i] < C.DROUGHT_YOUNG) young++;
        if (before.cover[i] > 0 && fo.cover[i] === 0) died.push(i);
      }
      killedAll += died.length;
      rec = { y, young, died, woodsBefore: before.wooded, woodsAfter: wooded(), allWood: before.cover.reduce((a, c) => a + (c > 0 ? 1 : 0), 0) };
    }
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo); // to the first step of winter: this year's fires are out
    if (rec) { rec.burned = rec.died.filter(i => fo.burn[i] === 2).length; let b = 0; for (let i = 0; i < n; i++) if (fo.burn[i] === 2) b++; rec.burnedAll = b; rec.died = rec.died.length; spells.push(rec); }
    W.advanceWater(w, t.height, 4 * SS - (w.steps % (4 * SS)), true, soil, fo);
    if ((y + 1) % 100 === 0) cent.push(wooded() / n);
  }
  return { spells, cent, killedAll };
}

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? +process.argv[i + 1] : d; };
const seeds = arg('seeds', 6), years = arg('years', 300), size = arg('size', 256), threads = Math.max(1, os.cpus().length);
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
  jobs.forEach((j, k) => {
    const r = results[k]; if (!r) return;
    const sp = r.spells.map(s => `Y${s.y + 1}: ${s.died} of ${s.allWood} wooded cells died (${(100 * s.died / Math.max(1, s.allWood)).toFixed(0)}%; young ${s.young}), marked woods ${s.woodsBefore}→${s.woodsAfter}, burned ${s.burned} of them (${s.burnedAll} in all)`);
    console.log(`${j.bot} seed ${j.seed}: woods at each century ${r.cent.map(c => (100 * c).toFixed(1) + '%').join(', ')}; ${r.spells.length} long droughts, ${r.killedAll} cells died`);
    for (const s of sp) console.log('  ' + s);
  });
})();
