// Meanders 1 measuring run (docs/systems/meanders.md § before building, D-122): each valley is run twice headless, side by
// side under the same weather: once as built and once with MEANDER_RATE 0 (rivers that only cut and fill, the before).
// Wet and dry years move rivers about by themselves, so the bends' own work is what differs between the two:
// - shift: how far the river cells (season-long flow over RIVER_FLOW, at the year's end) on gentle ground lie from the
//   before-valley's rivers (cells, by 8-way steps, capped at 30): the mean, and the share a cell or more away, by look;
//   how far the moved ones lie, over the years since Year 20, is the bend speed (cells a century);
// - banks cut through: undercut banks whose land fell by at least their first step above the river;
// - oxbows: still open water of 3 to 400 cells (4-way) that is at least half old river (river at some look) and none
//   now; in both valleys;
// - wetland cells (forest.wet 3+) in old channels (river at some look, not now), in both; the wood the bends took;
// - soil the bends moved, and the land they made or lost (0 but for rounding: soil is kept exactly);
// - rivers and open water at the end, against the before (rivers never fill the plain).
// Two bots (CLAUDE.md: bots are evidence, not players): `novice` plants at random in the first 30 years as in
// tools/fire-run.cjs; `idle` plants nothing. `--rate r` runs the built valley with MEANDER_RATE = r (a copy of src);
// `--set NAME=v,NAME2=v2` sets any config numbers in that copy (Meanders 2 tried its picks this way).
// - travel (Meanders 2): how far the river cells on gentle ground lie from the same valley's own rivers at Year 20, the
//   the share 2 cells or more away, the built valley (and the before): the bends' own travel is the difference;
// - bend speed (cells in 25 years): gentle cells the rivers moved onto since Year 20 (the fewer of the cells gained and
//   the cells left: a river that only widens or shrinks has not moved), beyond the before's, over the banks the
//   bends cut in Year 21 (each bank one cell of bend), over the years since; D-122 aims at about 1.
// - Build 76 (D-250): bend speed after Year 100 (river cells moved onto since Year 100, as above), the mean soil under
//   the rivers (the beds) and the cells that would be salmon gravel, at the end; in both valleys.
// - Links 2 (D-255): the bed soil the wet years' floods scoured, and the share of it that left at the mouth.
// Run: `node tools/meander-run.cjs` (4 seeds × 300 years at 256², novice and idle, ~12 min on 4 cores);
// `node tools/meander-run.cjs --seeds 2 --years 60 --bots idle` for a quick look.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os'), fs = require('fs'), path = require('path'), { movedCells } = require('./bend-speed.cjs');

async function makeValley(root, seed, size) {
  const src = f => require('url').pathToFileURL(path.join(root, 'src', f)).href;
  const C = await import(src('config.js')), W = await import(src('sim/water.js')), S = await import(src('sim/soil.js'));
  const Fo = await import(src('sim/forest.js')), { rand01 } = await import(src('sim/rng.js')), { makeTerrain } = await import(src('sim/terrain.js'));
  const n = size * size, t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  w.meanderCut = new Float64Array(n); w.meanderStep = new Float64Array(n);
  const v = { C, W, t, w, soil, fo, ever: new Uint8Array(n) };
  v.river = j => W.flowAt(w, j) > C.RIVER_FLOW;
  v.plant = k => { for (let a = 0; a < 50; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n);
    if (Fo.canTake(soil.depth, w.depth, i, fo.wet)) { Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16 * size / 256, C.PLANT_RATE); return; } } };
  v.year = () => W.advanceWater(w, t.height, 4 * C.WATER_STEPS_PER_SEASON, true, soil, fo);
  return v;
}

async function runValley({ seed, years, size, bot, root, before, every, win }) {
  const n = size * size, last = size - 1;
  const a = await makeValley(root, seed, size), b = await makeValley(before, seed, size), C = a.C;
  const slope = C.MEANDER_SLOPE;
  const gentle = (v, j) => { const x = j % size, y = (j - x) / size, h = v.t.height; if (!x || !y || x === last || y === last) return false;
    return Math.max(h[j] - h[j - 1], h[j] - h[j + 1], h[j] - h[j - size], h[j] - h[j + size]) < slope; };
  // Distance (8-way steps) from every cell to the nearest cell of `mask`, capped at 30.
  const dist = mask => { const d = new Uint8Array(n).fill(30), q = []; for (let i = 0; i < n; i++) if (mask[i]) { d[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) { const i = q[h], x = i % size, y = (i - x) / size; if (d[i] >= 29) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X > last || Y > last) continue;
        const k = Y * size + X; if (d[k] > d[i] + 1) { d[k] = d[i] + 1; q.push(k); } } }
    return d; };
  const looks = []; let a20 = null, b20 = null, m20 = null, c20 = null, banks20 = 0, m100 = null, d100 = null;
  // Build 93 (D-273): the bend speed in each WIN-year window on its own (moved onto since the window's start), the banks
  // the bends cut a pass in it, and how far the gentle rivers lie from their own Year-100 course (by look).
  const wins = []; let wm = null, wBanks = 0, wPasses = 0;
  const gain = (v, m) => movedCells(n, v.river, m, i => gentle(v, i));
  const mask = v => { const m = new Uint8Array(n); for (let i = 0; i < n; i++) if (v.river(i)) m[i] = 1; return m; };
  const far100 = (v, d) => { let s = 0, k = 0; for (let i = 0; i < n; i++) if (v.river(i) && gentle(v, i)) { s += d[i]; k++; } return s / (k || 1); };
  const away = (v, d) => { let cnt = 0, two = 0; for (let i = 0; i < n; i++) if (v.river(i) && gentle(v, i)) { cnt++; if (d[i] >= 2) two++; } return two / (cnt || 1); };
  for (let y = 0; y < years; y++) {
    if (bot === 'novice' && y < 30) for (let s = 0; s < 5; s++) { a.plant(y * 5 + s); b.plant(y * 5 + s); }
    a.year(); b.year();
    if (y + 1 === 20) { a20 = dist(mask(a)); b20 = dist(mask(b)); m20 = [mask(a), mask(b)]; c20 = a.w.meanderCut.slice(); }
    if (y + 1 === 100) { m100 = [mask(a), mask(b)]; d100 = [dist(m100[0]), dist(m100[1])]; }
    if ((y + 1) % win === 0) {
      const now = [mask(a), mask(b)], bk = (a.w.meanderBanks || 0) - wBanks, ps = (a.w.meanderPasses || 0) - wPasses;
      if (wm && banks20) wins.push({ year: y + 1, speed: (gain(a, wm[0]) - gain(b, wm[1])) / banks20 / win * 25, banks: bk / (ps || 1) });
      wm = now; wBanks = a.w.meanderBanks || 0; wPasses = a.w.meanderPasses || 0;
    }
    if (y + 1 === 21) for (let i = 0; i < n; i++) if (a.w.meanderCut[i] > c20[i]) banks20++;
    if ((y + 1) % every && y + 1 !== years) continue;
    for (const v of [a, b]) for (let i = 0; i < n; i++) if (v.river(i)) v.ever[i] = 1;
    const mb = new Uint8Array(n); for (let i = 0; i < n; i++) if (b.river(i)) mb[i] = 1;
    const d = dist(mb); let cnt = 0, s = 0, off = 0, far = 0;
    for (let i = 0; i < n; i++) if (a.river(i) && gentle(a, i)) { cnt++; s += d[i]; if (d[i] >= 1) { off++; far += d[i]; } }
    looks.push({ year: y + 1, shift: s / (cnt || 1), off: off / (cnt || 1), far: far / (off || 1), travel: a20 ? [away(a, a20), away(b, b20)] : [0, 0],
      speed: m20 && banks20 && y + 1 > 20 ? (gain(a, m20[0]) - gain(b, m20[1])) / banks20 / (y + 1 - 20) * 25 : 0,
      late: m100 && banks20 && y + 1 > 100 ? (gain(a, m100[0]) - gain(b, m100[1])) / banks20 / (y + 1 - 100) * 25 : 0,
      from100: d100 ? [far100(a, d100[0]), far100(b, d100[1])] : null });
  }
  const oxbows = v => { const { w, river } = v, still = i => w.depth[i] > C.WATER_SHOW && !river(i), seen = new Uint8Array(n); let k = 0;
    for (let i = 0; i < n; i++) { if (seen[i] || !still(i)) continue;
      const q = [i]; seen[i] = 1; let was = 0;
      for (let h = 0; h < q.length; h++) { const c = q[h], x = c % size; if (v.ever[c]) was++;
        for (const j of [x > 0 ? c - 1 : -1, x < last ? c + 1 : -1, c - size, c + size]) if (j >= 0 && j < n && !seen[j] && still(j)) { seen[j] = 1; q.push(j); } }
      if (q.length >= 3 && q.length <= 400 && was * 2 >= q.length) k++; }
    return k; };
  const shares = v => { let r = 0, o = 0; for (let i = 0; i < n; i++) { if (v.river(i)) r++; if (v.w.depth[i] > C.WATER_SHOW) o++; } return [r / n, o / n]; };
  let cut = 0; for (let i = 0; i < n; i++) if (a.w.meanderCut[i] && a.w.meanderCut[i] >= a.w.meanderStep[i]) cut++;
  // Wetlands (forest.wet 3+) in old channels: cells that were river at some look and are not now (oxbows, backwaters).
  const oldWet = v => { let k = 0; for (let i = 0; i < n; i++) if (v.fo.wet[i] >= 3 && v.ever[i] && !v.river(i)) k++; return k; };
  // Build 76 (D-249): the mean soil under the rivers (the beds) and the cells that would be salmon gravel (sim/salmon.js).
  const { gravelBed } = await import(require('url').pathToFileURL(path.join(root, 'src', 'sim', 'salmon.js')).href);
  const beds = v => { let s = 0, k = 0, g = 0; for (let i = 0; i < n; i++) if (v.river(i)) { s += v.soil.depth[i]; k++; if (gravelBed(v.w, v.soil, v.fo, i)) g++; } return [s / (k || 1), g]; };
  return { wins, bed: [beds(a), beds(b)], wet: [oldWet(a), oldWet(b)], wood: a.w.meanderWood || 0, looks, cut, ox: [oxbows(a), oxbows(b)], sa: shares(a), sb: shares(b), moved: a.w.meandered || 0, net: a.w.meanderNet || 0, scour: [a.w.scoured || 0, a.w.scourOut || 0] };
}

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const win = +arg('window', 25), seeds = +arg('seeds', 4), years = +arg('years', 300), size = +arg('size', 256), every = +arg('every', 50);
const bots = arg('bots', 'novice,idle').split(','), rate = arg('rate', null), sets = arg('set', ''), threads = Math.max(1, os.cpus().length);
const here = path.join(__dirname, '..');
const copy = (r, more = '') => { // a copy of src with MEANDER_RATE = r (null: as built) and the --set numbers
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'meander-'));
  fs.cpSync(path.join(here, 'src'), path.join(tmp, 'src'), { recursive: true });
  const cf = path.join(tmp, 'src', 'config.js');
  let text = fs.readFileSync(cf, 'utf8');
  const set = (k, v) => { const re = new RegExp(`export const ${k} = [^;]+;`); if (!re.test(text)) throw new Error('no ' + k); text = text.replace(re, `export const ${k} = ${+v};`); };
  if (r !== null) set('MEANDER_RATE', r);
  for (const kv of more.split(',').filter(Boolean)) { const [k, v] = kv.split('='); set(k, v); }
  fs.writeFileSync(cf, text);
  return tmp;
};
const root = rate === null && !sets ? here : copy(rate, sets), before = copy(0);
(async () => {
  const jobs = [];
  for (const bot of bots) for (let seed = 1; seed <= seeds; seed++) jobs.push({ seed, years, size, bot, root, before, every, win });
  const results = new Array(jobs.length);
  let next = 0;
  const one = () => new Promise(res => {
    if (next >= jobs.length) return res();
    const j = next++, wk = new Worker(__filename, { workerData: jobs[j] });
    wk.on('message', r => { results[j] = r; wk.terminate(); one().then(res); });
    wk.on('error', e => { console.error(e); one().then(res); });
  });
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, one));
  const pct = v => (100 * v).toFixed(1) + '%';
  console.log(`MEANDER_RATE ${rate === null ? '(config)' : rate}${sets ? ' ' + sets : ''}, ${size}², ${years} years, a look every ${every}`);
  jobs.forEach((j, q) => {
    const r = results[q]; if (!r) return;
    const L = r.looks[r.looks.length - 1];
    const T = r.looks.filter(l => l.year > 20);
    console.log(`${j.bot} seed ${j.seed}: travel (share of river 2+ cells off its own Year-20 course): ${T.map(l => `Y${l.year} ${pct(l.travel[0])} (before ${pct(l.travel[1])}, bend speed ${l.speed.toFixed(2)} cells in 25 years)`).join(', ')}`);
    const late = r.looks.filter(l => l.year > 100);
    if (late.length) console.log(`${j.bot} seed ${j.seed}: bend speed after Year 100 (cells in 25 years): ${late.map(l => `Y${l.year} ${l.late.toFixed(2)}`).join(', ')}; ` +
      `river-bed soil ${r.bed[0][0].toFixed(4)} (before ${r.bed[1][0].toFixed(4)}), gravel cells ${r.bed[0][1]} (before ${r.bed[1][1]}); ` +
      `floods scoured ${r.scour[0].toFixed(2)} of soil, ${r.scour[1].toFixed(2)} out at the mouth`);
    const mean = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0, E = r.wins.filter(w => w.year <= 100), Lw = r.wins.filter(w => w.year > 100);
    console.log(`${j.bot} seed ${j.seed}: bend speed in each ${win}-year window (cells in 25 years; banks cut a pass): ${r.wins.map(w => `Y${w.year} ${w.speed.toFixed(2)} (${w.banks.toFixed(0)})`).join(', ')}; ` +
      `mean to Year 100 ${mean(E.map(w => w.speed)).toFixed(2)}, after ${mean(Lw.map(w => w.speed)).toFixed(2)}; ` +
      `gentle rivers from their own Year-100 course (cells): ${r.looks.filter(l => l.from100).map(l => `Y${l.year} ${l.from100[0].toFixed(2)} (before ${l.from100[1].toFixed(2)})`).join(', ')}`);
    console.log(`${j.bot} seed ${j.seed}: shift from the before by look ${r.looks.map(l => `Y${l.year} ${l.shift.toFixed(2)} (${pct(l.off)} moved, by ${l.far.toFixed(1)})`).join(', ')}; ` +
      `bend speed ${(L.far / ((L.year - 20) / 100)).toFixed(1)} cells a century; banks cut through ${r.cut}; oxbows ${r.ox[0]} (before ${r.ox[1]}); ` +
      `wetland in old channels ${r.wet[0]} cells (before ${r.wet[1]}); wood the bends took ${r.wood.toFixed(1)} cells of cover; ` +
      `rivers ${pct(r.sa[0])} (before ${pct(r.sb[0])}), open water ${pct(r.sa[1])} (${pct(r.sb[1])}); bends moved ${r.moved.toExponential(2)} of soil, land made or lost ${r.net.toExponential(1)}`);
  });
})();
