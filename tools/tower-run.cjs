// Towers by the lakes (B-032, Build 122): single cells that stand over half a contour line (TOWER) above all four
// neighbours, in valleys nobody shapes, and whether the rivers and salmon stay the same. Each valley runs headless; looked at
// every autumn's end. Of each valley: the first year with a tower, the most at one time, the tallest, the ones at the end;
// a river to the sea at Years 10, 30 and the end (as tools/sea-run.cjs: the salmon way reaches the upper half of the map); the
// first run and the run at the end; the gentle river cells the rivers moved onto since Year 20 (tools/bend-speed.cjs) and the soil
// the bends moved; the soil the floods scoured, the share out at the mouth, and the soil made or lost by it (0: kept).
// Bots: `idle` plants nothing, `novice` plants at random in the first 30 years (as tools/sea-run.cjs).
// Run: `node tools/tower-run.cjs --seeds 32 --years 60 --bots idle,novice` (~12 min on 4 cores); `--src <dir>` runs another
// build's src (a git worktree), to compare old with new; `--set SCOUR_RATE=0` tries config numbers; `--land 2` runs
// the start land of 0.3.109 to 0.3.123 (land 3 since, systems/meadows.md); `--out f.json` also writes the raw results, so
// `tools/sweep.cjs` can join runs of other seeds with `report`. Over 16 seeds go to GitHub Actions through it (docs/systems/sweeps.md).
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os'), fs = require('fs'), path = require('path'), { movedCells } = require('./bend-speed.cjs');
const TOWER = 0.02;

function towers(h, size, over = TOWER) { // cells over all four neighbours by more than `over` (the map's edge left out)
  let count = 0, tall = 0, at = -1;
  for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
    const i = y * size + x, k = h[i] - Math.max(h[i - 1], h[i + 1], h[i - size], h[i + size]);
    if (k > over) count++;
    if (k > tall) { tall = k; at = i; }
  }
  return { count, tall, at };
}

async function runValley({ seed, years, size, bot, root, land }) {
  const src = f => require('url').pathToFileURL(path.join(root, f)).href;
  const C = await import(src('config.js')), W = await import(src('sim/water.js')), S = await import(src('sim/soil.js'));
  const Fo = await import(src('sim/forest.js')), Sa = await import(src('sim/salmon.js')), { rand01 } = await import(src('sim/rng.js'));
  const { makeTerrain } = await import(src('sim/terrain.js'));
  const n = size * size, SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(seed, size, land), h = t.height;
  const w = W.makeWater(size, seed), soil = S.makeSoil(h, size), fo = Fo.makeForest(size);
  const plant = k => { for (let a = 0; a < 200; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n);
    if (Fo.canTake(soil.depth, w.depth, i, fo.wet)) { Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16 * size / 256, C.PLANT_RATE); return; } } };
  const river = i => W.flowAt(w, i) > C.RIVER_FLOW;
  const gentle = i => { const x = i % size, y = (i - x) / size; return x > 0 && y > 0 && x < size - 1 && y < size - 1 &&
    Math.max(h[i] - h[i - 1], h[i] - h[i + 1], h[i] - h[i - size], h[i] - h[i + size]) < C.MEANDER_SLOPE; };
  const sea = () => { const way = Sa.salmonWay(w, h, fo); for (let i = 0; i < n / 2; i++) if (way[i] && river(i)) return 1; return 0; };
  const r = { start: towers(h, size), firstTower: -1, most: 0, tall: 0, at: [], sea: {}, firstRun: -1 };
  let m20 = null;
  for (let y = 0; y < years; y++) {
    if (y < 30 && bot === 'novice') for (let s = 0; s < 5; s++) plant(y * 5 + s);
    W.advanceWater(w, h, 2 * SS, true, soil, fo);
    if (r.firstRun < 0 && fo.salmon[4] > 0) r.firstRun = y + 1;
    if (y === 9 || y === 29 || y === years - 1) r.sea[y + 1] = sea();
    W.advanceWater(w, h, 2 * SS, true, soil, fo);
    const k = towers(h, size);
    if (k.count && r.firstTower < 0) r.firstTower = y + 1;
    if (k.count > r.most) r.most = k.count;
    if (k.tall > r.tall) { r.tall = k.tall; r.at = [k.at % size, Math.floor(k.at / size), y + 1]; }
    if (y === years - 1) r.end = k;
    if (y === 19) { m20 = new Uint8Array(n); for (let i = 0; i < n; i++) if (river(i)) m20[i] = 1; }
  }
  r.moved = m20 ? movedCells(n, river, m20, gentle) : 0; r.bends = w.meandered || 0; r.run = fo.salmon[4];
  r.scoured = w.scoured || 0; r.scourOut = w.scourOut || 0;
  return r;
}

function report(rows) { // rows: [{ bot, seed, years, r }] → one line per valley, then a summary per bot
  const out = [], med = a => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : '-', sum = a => a.reduce((s, v) => s + v, 0);
  for (const { bot, seed, r } of rows) out.push(`${bot} ${seed}: towers from Y${r.firstTower}, most ${r.most}, tallest ${r.tall.toFixed(3)} at ${r.at.join(',')}, at the end ${r.end.count} (${r.end.tall.toFixed(3)}); ` +
    `sea ${Object.entries(r.sea).map(([y, s]) => `Y${y} ${s}`).join(' ')}; first run Y${r.firstRun}, run ${r.run}; moved ${r.moved} cells, bends ${r.bends.toFixed(2)}; scoured ${r.scoured.toFixed(2)}, out ${r.scourOut.toFixed(2)}`);
  for (const bot of new Set(rows.map(q => q.bot))) {
    const mine = rows.filter(q => q.bot === bot), R = mine.map(q => q.r), years = mine[0].years, runs = R.map(r => r.firstRun).filter(v => v > 0);
    out.push(`== ${bot}: valleys with a tower ${R.filter(r => r.firstTower > 0).length}/${R.length} (at the end ${R.filter(r => r.end.count).length}; start land ${R.filter(r => r.start.count).length}), tallest ${Math.max(...R.map(r => r.tall)).toFixed(3)}; ` +
      `sea ${[10, 30, years].map(y => `Y${y} ${sum(R.map(r => r.sea[y] || 0))}`).join(', ')}; first run median Y${med(runs)} mean ${(sum(runs) / runs.length).toFixed(2)} (${R.length - runs.length} never), run median ${med(R.map(r => r.run))} mean ${Math.round(sum(R.map(r => r.run)) / R.length)}; ` +
      `moved ${sum(R.map(r => r.moved))} cells, bends ${sum(R.map(r => r.bends)).toFixed(1)}; scoured ${sum(R.map(r => r.scoured)).toFixed(1)}, out ${sum(R.map(r => r.scourOut)).toFixed(1)}`);
  }
  return out;
}
module.exports = { towers, TOWER, report };

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }
if (require.main !== module) return;

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = +arg('seeds', 32), years = +arg('years', 60), size = +arg('size', 256), first = +arg('from', 1);
const land = +arg('land', 3), bots = arg('bots', 'idle').split(','), threads = Math.max(1, os.cpus().length), sets = arg('set', '');
let root = path.resolve(arg('src', path.join(__dirname, '..', 'src')));
if (sets) { // a copy of src with other config numbers
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tower-')); fs.cpSync(root, tmp, { recursive: true }); root = tmp;
  const cf = path.join(tmp, 'config.js'); let s = fs.readFileSync(cf, 'utf8');
  for (const [k, v] of sets.split(';').map(p => p.split('='))) s = s.replace(new RegExp(`export const ${k} = [^;]+;`), `export const ${k} = ${v};`);
  fs.writeFileSync(cf, s);
}
(async () => {
  const jobs = []; for (const bot of bots) for (let seed = first; seed < first + seeds; seed++) jobs.push({ seed, years, size, bot, root, land });
  const results = new Array(jobs.length); let next = 0;
  const one = () => new Promise(res => {
    if (next >= jobs.length) return res();
    const j = next++, wk = new Worker(__filename, { workerData: jobs[j] });
    wk.on('message', r => { results[j] = r; wk.terminate(); one().then(res); });
    wk.on('error', e => { console.error(e); one().then(res); });
  });
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, one));
  console.log(`${sets || '(config)'}, ${root}, land ${land}, ${size}², ${years} years`);
  const rows = jobs.map((j, q) => ({ bot: j.bot, seed: j.seed, years, r: results[q] })).filter(q => q.r), out = arg('out', '');
  if (out) fs.writeFileSync(out, JSON.stringify(rows));
  for (const line of report(rows)) console.log(line);
  if (rows.length < jobs.length) process.exitCode = 1; // a valley that crashed
})();
