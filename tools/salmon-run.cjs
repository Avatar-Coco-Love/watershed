// Salmon 1 measuring run (docs/systems/salmon.md § before building, D-241): each valley is run headless and, each
// autumn when the run is worked out (sim/salmon.js), it notes:
// - the share of river cells (season-long flow over RIVER_FLOW) the way up reaches, at Year 30 and at the end;
// - the gravel cells (and ponds) by decade; the run by year: the first gravel year, the first run, the run by decade
//   (mean), the least and most over the last 100 years, and the years with no run after the first;
// - the cost of one autumn's salmon work at 256² (the way, the gravel, the run).
// Three bots (CLAUDE.md: bots are evidence, not players): `novice` plants at random in the first 30 years as in
// tools/beaver-run.cjs; `idle` plants nothing; `streamside` plants 5 dabs a year on random stream cells (flow over
// RIVER_FLOW) in the first 30 years, as a player who plants along the rivers; `inviter` (Salmon 2) plants as streamside
// and invites salmon to the first red ring whenever one shows and none is invited;
// `light` (Build 128) plants 10 dabs only, in Years 3 and 4, nearer a new player.
// It also counts the salmon notes a player would read, asking the page's own teller each autumn (ui/needs.js), and the
// autumns red rings came back (each was a note until Build 128).
// Salmon 2 adds: the red rings and the banks fed by decade. Without beavers: `--set BEAVER_ARRIVE=0`.
// Run: `node tools/salmon-run.cjs` (8 seeds × 200 years at 256², 3 bots, ~20 min on 4 cores);
// `node tools/salmon-run.cjs --seeds 2 --years 60 --bots streamside` for a quick look. `--set NAME=v[,NAME=v]` tries config numbers.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os'), fs = require('fs'), path = require('path');

async function runValley({ seed, years, size, bot, root }) {
  const src = f => require('url').pathToFileURL(path.join(root, 'src', f)).href;
  const C = await import(src('config.js')), W = await import(src('sim/water.js')), S = await import(src('sim/soil.js'));
  const Fo = await import(src('sim/forest.js')), Sa = await import(src('sim/salmon.js')), { rand01 } = await import(src('sim/rng.js')), { makeNeeds } = await import(src('ui/needs.js'));
  const { makeTerrain } = await import(src('sim/terrain.js'));
  const n = size * size, SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const plant = (k, stream) => { for (let a = 0; a < 200; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n);
    if (stream && !(W.flowAt(w, i) > C.RIVER_FLOW)) continue;
    if (Fo.canTake(soil.depth, w.depth, i, fo.wet) || stream) { Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16 * size / 256, C.PLANT_RATE); return; } } };
  const reach = () => { const way = Sa.salmonWay(w, t.height, fo); let r = 0, k = 0; for (let i = 0; i < n; i++) if (W.flowAt(w, i) > C.RIVER_FLOW) { r++; if (way[i]) k++; } return r ? k / r : 0; };
  const runs = [], gravel = [], ponds = [], rings = [], fed = [], teller = makeNeeds(), notes = [];
  let hadRing = false, hadRun = false, ringsBack = 0;
  let invited = -1, firstGravel = -1, firstRun = -1, reach30 = 0;
  for (let y = 0; y < years; y++) {
    if (y < 30 && bot === 'novice') for (let s = 0; s < 5; s++) plant(y * 5 + s, false);
    if (y < 30 && (bot === 'streamside' || bot === 'inviter')) for (let s = 0; s < 5; s++) plant(y * 5 + s, true);
    if ((y === 2 || y === 3) && bot === 'light') for (let s = 0; s < 5; s++) plant(y * 5 + s, false);
    if (bot === 'inviter' && fo.fishInvite < 0 && fo.fishRings.length) { fo.fishInvite = fo.fishRings[0]; if (invited < 0) invited = y + 1; }
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo); // to the start of autumn: the run is worked out
    const run = fo.salmon[4], ring = fo.fishRings.some(c => c !== fo.fishInvite), fish = fo.salmon.some(v => v > 0);
    if (fo.fishRings.length && !hadRing) ringsBack++; hadRing = fo.fishRings.length > 0;
    if (run > 0 && !hadRun) notes.push(`${teller.ran ? teller.ran() : 'salmon'} Y${y + 1}`); hadRun = fish;
    const note = teller.pick({ year: y + 1, season: 2, need: fo.need, salmon: fo.salmon, ring, busy: false }); if (note) notes.push(`${note} Y${y + 1}`);
    const p = Sa.findGravel(w, t.height, soil, fo, Sa.salmonWay(w, t.height, fo));
    if (firstGravel < 0 && p.cells.length > 0) firstGravel = y + 1;
    if (firstRun < 0 && run > 0) firstRun = y + 1;
    runs.push(run);
    if ((y + 1) % 10 === 0) { gravel.push(p.cells.length / 2); ponds.push(p.ponds); rings.push(fo.fishRings.length); fed.push(fo.fed.length); }
    if (y === 29) reach30 = reach();
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo);
  }
  // Cost: one autumn's salmon work on the end state (the way, the gravel, the run), 20 times, the run put back after each.
  const keep = fo.salmon.slice(); let ns = 0n;
  for (let k = 0; k < 20; k++) { const t0 = process.hrtime.bigint(); Sa.yearSalmon(fo, soil, t.height, w, seed, 10000 + k); ns += process.hrtime.bigint() - t0; fo.salmon = keep.slice(); }
  const byDecade = []; for (let d = 0; d < runs.length; d += 10) byDecade.push(Math.round(runs.slice(d, d + 10).reduce((s, v) => s + v, 0) / 10));
  const last = runs.slice(-100), zeros = firstRun < 0 ? 0 : runs.slice(firstRun - 1).filter(v => v === 0).length;
  return { reach30, reachEnd: reach(), gravel, ponds, rings, fed, invited, firstGravel, firstRun, byDecade, lo: Math.min(...last), hi: Math.max(...last), zeros, notes, ringsBack, ms: Number(ns) / 1e6 / 20 };
}

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = +arg('seeds', 8), years = +arg('years', 200), size = +arg('size', 256), first = +arg('from', 1);
const bots = arg('bots', 'novice,idle,streamside,inviter').split(','), threads = Math.max(1, os.cpus().length);
const here = path.join(__dirname, '..');
const set = arg('set', null);
let root = here;
if (set) {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'salmon-'));
  fs.cpSync(path.join(here, 'src'), path.join(root, 'src'), { recursive: true });
  const cf = path.join(root, 'src', 'config.js'); let s = fs.readFileSync(cf, 'utf8');
  for (const [k, v] of set.split(',').map(p => p.split('='))) s = s.replace(new RegExp(`export const ${k} = [^;]+;`), `export const ${k} = ${+v};`);
  fs.writeFileSync(cf, s);
}
(async () => {
  const jobs = [];
  for (const bot of bots) for (let seed = first; seed < first + seeds; seed++) jobs.push({ seed, years, size, bot, root });
  const results = new Array(jobs.length);
  let next = 0;
  const one = () => new Promise(res => {
    if (next >= jobs.length) return res();
    const j = next++, wk = new Worker(__filename, { workerData: jobs[j] });
    wk.on('message', r => { results[j] = r; wk.terminate(); one().then(res); });
    wk.on('error', e => { console.error(e); one().then(res); });
  });
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, one));
  const pct = v => (100 * v).toFixed(0) + '%';
  console.log(`${set || '(config)'}, ${size}², ${years} years`);
  jobs.forEach((j, q) => {
    const r = results[q]; if (!r) return;
    console.log(`${j.bot} seed ${j.seed}: reach ${pct(r.reach30)} at Y30, ${pct(r.reachEnd)} at the end; first gravel Y${r.firstGravel}, first run Y${r.firstRun}; ` +
      `gravel by decade ${r.gravel.join(' ')} (ponds ${r.ponds.join(' ')}); run by decade ${r.byDecade.join(' ')}; last 100 years ${r.lo} to ${r.hi}, ` +
      `${r.zeros} years with none after the first; rings by decade ${r.rings.join(' ')}${r.invited > 0 ? ` (invited Y${r.invited})` : ''}; ` +
      `banks fed by decade ${r.fed.join(' ')}; notes ${r.notes.join(', ') || 'none'}; rings came back ${r.ringsBack}; ${r.ms.toFixed(2)} ms an autumn`);
  });
})();
