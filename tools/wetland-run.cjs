// Wetlands 1 measuring run (docs/systems/wetlands.md § measured): whole valleys run headless, and the share of each
// valley that is wetland, decade by decade, where it lies, and how a wet year and a dry year move it. Two bots (CLAUDE.md:
// bots are evidence, not players): `novice` plants at random in the first 30 years as in tools/fire-run.cjs; `idle`
// plants nothing. Where: a wetland cell within 3 cells of open water standing still (a lake or pond) is "lake",
// else within 3 cells of a river "stream", else "other"; and the share
// under open water at the year's end (a shallow pond's floor). Runs each valley in its own thread.
// Wetlands 2 (D-121) adds what a wetland does, after Year 10: the valley's water and its river cells at the end of each
// dry summer (the sponge), the silt laid on a wetland cell a year against a cell beside it that is not (the trap), the
// wetland cells that burned (the firebreak), and the share of wetland under trees (none take there).
// `--root <dir>` runs another checkout's src (say, main before this change) for a before-and-after.
// Run: `node tools/wetland-run.cjs` (4 seeds × 100 years at 256², novice and idle, ~4 min on 4 cores);
// `node tools/wetland-run.cjs --seeds 2 --years 40 --size 128` for a quick look.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');

async function runValley({ seed, years, size, bot, root }) {
  const src = f => require('url').pathToFileURL(require('path').join(root, 'src', f)).href;
  const C = await import(src('config.js'));
  const W = await import(src('sim/water.js'));
  const { makeTerrain } = await import(src('sim/terrain.js'));
  const S = await import(src('sim/soil.js'));
  const Fo = await import(src('sim/forest.js'));
  const { rand01 } = await import(src('sim/rng.js'));
  const { isWet } = await import(src('sim/wetland.js'));
  const Wx = await import(src('sim/weather.js'));
  const SS = C.WATER_STEPS_PER_SEASON, n = size * size, R = 16 * size / 256;
  const t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  soil.siltMap = new Float32Array(n);
  const fx = { dry: 0, water: 0, rivers: 0, siltWet: 0, nWet: 0, siltBy: 0, nBy: 0, burned: 0, burnedWet: 0 };
  const landAt = k => { for (let a = 0; a < 50; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n); if (Fo.canTake(soil.depth, w.depth, i, fo.wet)) return i; } return -1; };
  const near = (i, test) => {
    const x = i % size, y = (i - x) / size;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < size && Y < size && test(Y * size + X)) return true;
    }
    return false;
  };
  const rows = [];
  for (let y = 0; y < years; y++) {
    if (bot === 'novice' && y < 30) for (let s = 0; s < 5; s++) { const i = landAt(y * 5 + s); if (i >= 0) Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), R, C.PLANT_RATE); }
    const was = fo.wet.slice(), silt0 = soil.siltMap.slice();
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo); // to the end of summer
    if (y >= 10 && Wx.isDryYear(seed, y)) {
      fx.dry++; let r = 0, d = 0; for (let i = 0; i < n; i++) { d += w.depth[i]; if (W.flowAt(w, i) > C.RIVER_FLOW) r++; }
      fx.water += d / n; fx.rivers += r / n;
    }
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo);
    if (y >= 10) for (let i = 0; i < n; i++) {
      if (fo.burn[i] === 3) { fx.burned++; if (isWet(was[i])) fx.burnedWet++; } // burned this year (aged once at its end)
      const s = soil.siltMap[i] - silt0[i];
      if (isWet(was[i])) { fx.siltWet += s; fx.nWet++; }
      else { const x = i % size; for (const j of [x > 0 ? i - 1 : -1, x < size - 1 ? i + 1 : -1, i - size, i + size]) if (j >= 0 && j < n && isWet(was[j])) { fx.siltBy += s; fx.nBy++; break; } }
    }
    let k = 0; for (let i = 0; i < n; i++) if (isWet(fo.wet[i])) k++;
    const row = { year: y + 1, share: k / n, wet: Wx.isWetYear(seed, y), dry: Wx.isDryYear(seed, y) };
    if ((y + 1) % 10 === 0 || y === years - 1) {
      let lake = 0, stream = 0, other = 0, trees = 0, awash = 0;
      const still = j => w.depth[j] > C.WATER_SHOW && W.flowAt(w, j) <= C.RIVER_FLOW, river = j => W.flowAt(w, j) > C.RIVER_FLOW;
      for (let i = 0; i < n; i++) {
        if (!isWet(fo.wet[i])) continue;
        if (near(i, still)) lake++; else if (near(i, river)) stream++; else other++;
        if (fo.cover[i] >= C.FOREST_MARK_MIN) trees++;
        if (w.depth[i] > C.WATER_SHOW) awash++;
      }
      Object.assign(row, { lake: lake / (k || 1), stream: stream / (k || 1), other: other / (k || 1), trees: trees / (k || 1), awash: awash / (k || 1) });
    }
    rows.push(row);
  }
  return { rows, fx };
}

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? +process.argv[i + 1] : d; };
const seeds = arg('seeds', 4), years = arg('years', 100), size = arg('size', 256), threads = Math.max(1, os.cpus().length);
const ri = process.argv.indexOf('--root'), root = require('path').resolve(ri > 0 ? process.argv[ri + 1] : require('path').join(__dirname, '..'));
(async () => {
  const jobs = [];
  for (const bot of ['novice', 'idle']) for (let seed = 1; seed <= seeds; seed++) jobs.push({ seed, years, size, bot, root });
  const results = new Array(jobs.length);
  let next = 0;
  const one = () => new Promise(res => {
    if (next >= jobs.length) return res();
    const j = next++, wk = new Worker(__filename, { workerData: jobs[j] });
    wk.on('message', r => { results[j] = r; wk.terminate(); one().then(res); });
    wk.on('error', e => { console.error(e); one().then(res); });
  });
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, one));
  const pct = v => (100 * v).toFixed(2) + '%';
  jobs.forEach((j, q) => {
    if (!results[q]) return;
    const { rows: r, fx } = results[q];
    const ends = r.filter(x => x.lake !== undefined);
    console.log(`${j.bot} seed ${j.seed}: wetland by decade ${ends.map(x => pct(x.share)).join(' ')}`);
    const last = ends[ends.length - 1];
    console.log(`  at Year ${last.year}: by lakes ${pct(last.lake)}, by streams ${pct(last.stream)}, other ${pct(last.other)}, under trees ${pct(last.trees)}, open water at year's end ${pct(last.awash)}`);
    // A wet or dry year's move: the change in share across that year, against the mean change of ordinary years (after Year 10).
    const move = f => { const d = r.filter((x, i) => i > 9 && f(x)).map(x => x.share - r[r.indexOf(x) - 1].share); return d.length ? d.reduce((a, b) => a + b, 0) / d.length : NaN; };
    console.log(`  a year's change (after Year 10): wet ${pct(move(x => x.wet))}, dry ${pct(move(x => x.dry))}, ordinary ${pct(move(x => !x.wet && !x.dry))}`);
    const e = v => v.toExponential(2);
    console.log(`  end of ${fx.dry} dry summers: water ${e(fx.water / (fx.dry || 1))} a cell, rivers ${pct(fx.rivers / (fx.dry || 1))}; silt a year on wetland ${e(fx.siltWet / (fx.nWet || 1))}, beside it ${e(fx.siltBy / (fx.nBy || 1))}; burned ${fx.burned} cells, ${fx.burnedWet} on wetland`);
  });
})();
