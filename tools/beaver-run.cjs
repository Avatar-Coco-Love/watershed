// Beavers 1 measuring run (docs/systems/beavers.md § before building, D-241): each valley is run twice headless, side by
// side under the same weather and planting: once as built and once with BEAVER_MAX 0 (no beavers, the before).
// - the first ready site's year and the first colony's year; colonies alive at each decade;
// - each dam's pond, a year on: open water (deeper than WATER_SHOW) within 8 cells of the dam over the before, and the
//   cells there whose water stands deeper than the before's by half of WATER_SHOW or more;
//   wetland within 6 cells of it 10 years on, against the before;
// - below each dam (the cell just downstream): the season-long flow at the end of each dry summer (the sponge) and the
//   season-long flow at the end of a wet year's spring (the flood), against the before;
// - land the dams added (`forest.built`); rivers and open water at the end against the before; the cost of a year's
//   beaver work at 256².
// Beavers 2 (eat, leave): how long each colony stayed (ended by the run's end: "+"), years from a colony's coming to
// the next at a site within BEAVER_APART of it after it left (the cycle), years until a left dam's crest is under half
// of BEAVER_DAM over the bed below, and cells burned (fresh scars) within 8 cells of any dam, against the before.
// Four bots (CLAUDE.md: bots are evidence, not players); `inviter` (Beavers 2) is below, by the code: `novice` plants at random in the first 30 years as in
// tools/fire-run.cjs; `idle` plants nothing; `streamside` plants one wood by the gentle stream nearest the map's
// centre in Year 2 (four holds of the Plant brush along it), as a player who reads the spec's hint would.
// Run: `node tools/beaver-run.cjs` (4 seeds × 100 years at 256², 3 bots, ~10 min on 4 cores);
// `node tools/beaver-run.cjs --seeds 2 --years 40 --bots streamside` for a quick look. `--dam d` tries BEAVER_DAM = d; `--set NAME=v` any config number.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os'), fs = require('fs'), path = require('path');

async function makeValley(root, seed, size) {
  const src = f => require('url').pathToFileURL(path.join(root, 'src', f)).href;
  const C = await import(src('config.js')), W = await import(src('sim/water.js')), S = await import(src('sim/soil.js'));
  const Fo = await import(src('sim/forest.js')), B = await import(src('sim/beaver.js')), { rand01 } = await import(src('sim/rng.js'));
  const { makeTerrain } = await import(src('sim/terrain.js')), Wx = await import(src('sim/weather.js')), { isWet } = await import(src('sim/wetland.js'));
  const n = size * size, t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const v = { C, W, B, Wx, isWet, t, w, soil, fo, rand01 };
  v.plantRandom = k => { for (let a = 0; a < 50; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n);
    if (Fo.canTake(soil.depth, w.depth, i, fo.wet)) { Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16 * size / 256, C.PLANT_RATE); return; } } };
  v.plantAt = (x, y) => Fo.plantDab(fo, soil.depth, w.depth, x, y, 16 * size / 256, 1);
  v.steps = k => W.advanceWater(w, t.height, k, true, soil, fo);
  return v;
}

async function runValley({ seed, years, size, bot, root, before }) {
  const n = size * size, SS = 30;
  const a = await makeValley(root, seed, size), b = await makeValley(before, seed, size), { C, B, Wx, W } = a;
  const near = (v, i, r, test) => { const x = i % size, y = (i - x) / size; let k = 0;
    for (let Y = Math.max(0, y - r); Y <= Math.min(size - 1, y + r); Y++) for (let X = Math.max(0, x - r); X <= Math.min(size - 1, x + r); X++) if (test(v, Y * size + X)) k++;
    return k; };
  const open = (v, j) => v.w.depth[j] > C.WATER_SHOW, marsh = (v, j) => a.isWet(v.fo.wet[j]);
  let firstReady = -1, firstColony = -1, plantedAt = -1, readyAfterPlant = -1, site = -1;
  const byDecade = [], ponds = [], marshes = [], dry = [], wet = [], seen = new Map();
  let live = new Map(); const invited = new Set(), byInvite = [], stays = [], cycles = [], worn = [], left = [], sites = []; let burnA = 0, burnB = 0;
  for (let y = 0; y < years; y++) {
    // `inviter` (Beavers 2): the novice's planting, and each spring it invites the first ring, if any.
    if (bot === 'inviter' && y < 30) for (let s = 0; s < 5; s++) { a.plantRandom(y * 5 + s); b.plantRandom(y * 5 + s); }
    if (bot === 'inviter') { const r = B.ringSites(a.fo, a.w, a.t.height); if (r.length) { a.fo.invite = r[0]; invited.add(r[0]); } }
    if (bot === 'novice' && y < 30) for (let s = 0; s < 5; s++) { a.plantRandom(y * 5 + s); b.plantRandom(y * 5 + s); }
    if (bot === 'streamside' && y === 1) { // the gentle stream nearest the centre; four holds along it
      let best = -1, bd = Infinity;
      for (let i = 0; i < n; i++) { if (!B.streamFit(a.w, a.t.height, i)) continue; const x = i % size, yy = (i - x) / size, d = (x - size / 2) ** 2 + (yy - size / 2) ** 2; if (d < bd) { bd = d; best = i; } }
      if (best >= 0) { site = best; plantedAt = y; const x = best % size, yy = (best - x) / size;
        for (const [dx, dy] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) for (let k = 0; k < 4; k++) { a.plantAt(x + dx, yy + dy); b.plantAt(x + dx, yy + dy); } }
    }
    const isDry = Wx.isDryYear(seed, y), isWetY = Wx.isWetYear(seed, y);
    a.steps(SS); b.steps(SS); // to the end of spring: a wet year's flood
    if (isWetY) for (const [, info] of seen) if (y > info.year) wet.push([W.flowAt(a.w, info.below), W.flowAt(b.w, info.below)]);
    a.steps(SS); b.steps(SS); // to the end of summer
    if (isDry) for (const [cell, info] of seen) if (y > info.year) dry.push([W.flowAt(a.w, info.below), W.flowAt(b.w, info.below)]);
    a.steps(2 * SS); b.steps(2 * SS);
    const col = a.fo.beavers;
    for (let q = 0; q < col.length; q += 3) if (!seen.has(col[q])) seen.set(col[q], { year: y, below: B.belowDam(size, col[q], col[q + 2]) });
    if (firstColony < 0 && col.length) firstColony = y + 1;
    { // Beavers 2: comings and leavings, the left dams' crests, fire near dams
      const now = new Map(); for (let q = 0; q < col.length; q += 3) now.set(col[q] + ':' + col[q + 1], { cell: col[q], come: col[q + 1], flags: col[q + 2] });
      for (const [k, c] of now) if (!live.has(k)) {
        const cx = c.cell % size, cy = Math.floor(c.cell / size);
        const back = left.find(l => !l.back && (l.cell % size - cx) ** 2 + (Math.floor(l.cell / size) - cy) ** 2 < C.BEAVER_APART ** 2);
        if (back) { back.back = true; cycles.push(c.come - back.come); }
        if (!sites.includes(c.cell)) sites.push(c.cell);
      }
      for (const [k, c] of live) if (!now.has(k)) { stays.push(y - c.come); if (invited.has(c.cell)) byInvite.push(y - c.come); left.push({ ...c, at: y, below: B.belowDam(size, c.cell, c.flags), wornAt: -1 }); }
      live = now;
      for (const l of left) if (l.wornAt < 0 && a.t.height[l.cell] - a.t.height[l.below] < C.BEAVER_DAM / 2) { l.wornAt = y; worn.push(y - l.at); }
      for (const s of sites) { burnA += near(a, s, 8, (v, j) => v.fo.burn[j] === 2); burnB += near(b, s, 8, (v, j) => v.fo.burn[j] === 2); }
    }
    if (firstReady < 0 || (bot === 'streamside' && readyAfterPlant < 0)) {
      const { ready } = B.findSites(a.w, a.t.height, a.fo.cover);
      if (firstReady < 0 && ready.length) firstReady = y + 1;
      if (bot === 'streamside' && readyAfterPlant < 0 && plantedAt >= 0) for (let r = 0; r < ready.length; r += 2) { const i = ready[r], dx = i % size - site % size, dy = Math.floor(i / size) - Math.floor(site / size); if (dx * dx + dy * dy < 400) { readyAfterPlant = y + 1; break; } }
    }
    for (const [cell, info] of seen) {
      if (y === info.year + 1) ponds.push(`${near(a, cell, 8, open) - near(b, cell, 8, open)}/${near(a, cell, 8, (v, j) => a.w.depth[j] > b.w.depth[j] + C.WATER_SHOW / 2)}`);
      if (y === info.year + 10) marshes.push([near(a, cell, 6, marsh), near(b, cell, 6, marsh)]);
    }
    if ((y + 1) % 10 === 0) byDecade.push(col.length / 3);
  }
  const shares = v => { let r = 0, o = 0; for (let i = 0; i < n; i++) { if (W.flowAt(v.w, i) > C.RIVER_FLOW) r++; if (v.w.depth[i] > C.WATER_SHOW) o++; } return [r / n, o / n]; };
  // Cost: a year's beaver work (yearBeavers: the arrival draw, a scan on the years it falls, the top-ups) on the end
  // state, over 100 years of draws, the state put back after each (outside the timing); and one full scan alone.
  const built = a.fo.built || 0, save = a.fo.beavers.slice(), h = a.t.height.slice(), sd = a.soil.depth.slice();
  let ns = 0n;
  for (let k = 0; k < 100; k++) {
    const t0 = process.hrtime.bigint(); B.yearBeavers(a.fo, a.soil, a.t.height, a.w, seed, 10000 + k); ns += process.hrtime.bigint() - t0;
    a.fo.beavers = save.slice(); a.t.height.set(h); a.soil.depth.set(sd);
  }
  const t1 = process.hrtime.bigint(); for (let k = 0; k < 10; k++) B.findSites(a.w, a.t.height, a.fo.cover);
  const ms = Number(ns) / 1e6 / 100, scan = Number(process.hrtime.bigint() - t1) / 1e6 / 10;
  for (const [, c] of live) { stays.push((years - 1 - c.come) + '+'); if (invited.has(c.cell)) byInvite.push((years - 1 - c.come) + '+'); }
  const unworn = left.filter(l => l.wornAt < 0).map(l => (years - 1 - l.at) + '+');
  return { byInvite, stays, cycles, worn: [...worn, ...unworn], burnA, burnB, firstReady, firstColony, plantedAt, readyAfterPlant, byDecade, ponds, marshes, dry, wet, built, sa: shares(a), sb: shares(b), ms, scan, colonies: [...seen.keys()].length };
}

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = +arg('seeds', 4), years = +arg('years', 100), size = +arg('size', 256), dam = arg('dam', null);
const bots = arg('bots', 'novice,idle,streamside').split(','), threads = Math.max(1, os.cpus().length);
const here = path.join(__dirname, '..');
const copy = (re, v, from = here) => { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beaver-'));
  fs.cpSync(path.join(from, 'src'), path.join(tmp, 'src'), { recursive: true });
  const cf = path.join(tmp, 'src', 'config.js'); fs.writeFileSync(cf, fs.readFileSync(cf, 'utf8').replace(re, v)); return tmp; };
// `--set NAME=v` tries another config number (e.g. `--set BEAVER_EAT=2`); `--dam d` is `--set BEAVER_DAM=d`.
// Several: `--set BEAVER_EAT=3,BEAVER_LEAVE=0.25`.
const set = arg('set', dam === null ? null : 'BEAVER_DAM=' + dam), sets = set ? set.split(',').map(p => p.split('=')) : [];
let root = here;
for (const [k, v] of sets) { const prev = root; root = copy(new RegExp(`export const ${k} = [^;]+;`), `export const ${k} = ${+v};`, prev); }
const before = copy(/export const BEAVER_MAX = [^;]+;/, 'export const BEAVER_MAX = 0;');
(async () => {
  const jobs = [];
  for (const bot of bots) for (let seed = 1; seed <= seeds; seed++) jobs.push({ seed, years, size, bot, root, before });
  const results = new Array(jobs.length);
  let next = 0;
  const one = () => new Promise(res => {
    if (next >= jobs.length) return res();
    const j = next++, wk = new Worker(__filename, { workerData: jobs[j] });
    wk.on('message', r => { results[j] = r; wk.terminate(); one().then(res); });
    wk.on('error', e => { console.error(e); one().then(res); });
  });
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, one));
  const pct = v => (100 * v).toFixed(1) + '%', mean = l => l.length ? l.reduce((s, v) => s + v, 0) / l.length : NaN;
  const pair = l => l.length ? `${mean(l.map(p => p[0])).toExponential(2)} vs ${mean(l.map(p => p[1])).toExponential(2)} (${l.length})` : 'none';
  console.log(`${set || '(config)'}, ${size}², ${years} years; each against the same valley with no beavers`);
  jobs.forEach((j, q) => {
    const r = results[q]; if (!r) return;
    console.log(`${j.bot} seed ${j.seed}: first ready Y${r.firstReady}, first colony Y${r.firstColony}` +
      (j.bot === 'streamside' ? ` (planted Y${r.plantedAt + 1}, its site ready Y${r.readyAfterPlant})` : '') +
      `; colonies by decade ${r.byDecade.join(' ')} (${r.colonies} ever); ponds (open cells within 8 over the before / cells deeper by half a WATER_SHOW) ${r.ponds.join(', ')}; ` +
      `wetland within 6 at +10y ${r.marshes.map(m => m[0] + ' vs ' + m[1]).join(', ') || 'none'}; below dams, dry summer ${pair(r.dry)}, wet year ${pair(r.wet)}; ` +
      `dams built ${r.built.toExponential(2)}; rivers ${pct(r.sa[0])} (before ${pct(r.sb[0])}), open ${pct(r.sa[1])} (${pct(r.sb[1])}); ${r.ms.toFixed(2)} ms a year (a scan ${r.scan.toFixed(2)} ms)`);
    console.log(`  Beavers 2: stays ${r.stays.join(' ') || 'none'}; cycles ${r.cycles.join(' ') || 'none'}; left dams worn under half after ${r.worn.join(' ') || 'none'}; fresh scars near dams ${r.burnA} vs ${r.burnB}` + (j.bot === 'inviter' ? `; invited colonies stayed ${r.byInvite.join(' ') || 'none'}` : ''));
  });
})();
