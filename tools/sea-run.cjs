// Sea-reaching valleys, measured for Design 105 (docs/systems/sea.md, D-288): does a new valley's water reach the
// mouth, and what would a change to the start land do? Each valley is run headless; at Years 10, 30 and the end it
// notes, of the river cells (season-long flow over RIVER_FLOW):
// - `reach`: the share on the salmon way (sim/salmon.js salmonWay, from the mouth up, steps of SALMON_LEAP at most);
// - `top`: how far up the map the way's highest river cell lies (0 the mouth's row, 100 the top edge), and `sea`: yes
//   when it lies past SEA_ROWS (half the map) up: a river that runs from the valley's upper half to the mouth;
// - the salmon: the first year with a run, the run at the end (as tools/salmon-run.cjs), and the need a "what's
//   missing" note would name each autumn until the first run (docs/systems/salmon-notes.md);
// - the arrows' trace (docs/systems/views.md § the sea arrows): the cells marked "to the sea" by a cheap walk down
//   each river's flow, how many agree with the way with no leap limit, and the ms it takes at 256².
// Shapes (candidates only: none is in the game): `none` (the land as made today), `carve` (a channel down the valley
// line, made to fall all the way to the mouth), `breach` (the same, along the least-cut path from the valley's head to
// the mouth's lowest point), `fill` (the lakes on that path filled to their spill level, so the head's water runs on),
// `outlet` (the lake most land drains to, in the upper 60% of the map, kept at the size its rain fills (LAKE_SHARE
// of the land it gathers) and given a way out at that level, cut to the mouth), `plane` (the land's floor, flat at height 0
// today, tilted to fall PLANE to the mouth, then `breach`), `floor` (every lake reaching into the inner half of the
// valley floor filled as `fill`), `tilt` (the valley tilted twice as much), `land` (the game's own land 2,
// sim/terrain.js § fill, Build 109), `land3` (its land 3, § round beds, Build 121); every other shape starts from land 1. The land changed is noted (`fill` and
// `floor`: raised, not lowered).
// Bots: `idle` plants nothing, `novice` plants at random in the first 30 years (as tools/salmon-run.cjs).
// Run: `node tools/sea-run.cjs --seeds 32 --years 30 --shapes none` (~2 min on 4 cores);
// `node tools/sea-run.cjs --seeds 32 --years 60 --bots novice --shapes none,carve,breach,fill` (~25 min);
// `--set 'EVAPORATION=[2, 4, 3, 1.5]'` tries other config numbers.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os'), path = require('path');
// DROP: a channel falls at least this a cell (twice the salmon way's FLAT); MISS_STREAMS: fewer stream cells on the
// way than this names the way as the salmon's need (SALMON_MISS_STREAMS in the spec).
const SEA_ROWS = 0.5, DROP = 2e-4, PLANE = 0.05, LAKE_SHARE = 0.08, MISS_STREAMS = 40;

// § shapes: each takes the made land and changes it in place; returns the cells lowered and the deepest cut.
function valleyLine(rand01, C, seed, size) { // the same line sim/terrain.js carves (SALT_VALLEY 202)
  const p1 = rand01(seed, 202, 1) * Math.PI * 2, p2 = rand01(seed, 202, 2) * Math.PI * 2, xs = [];
  for (let y = 0; y < size; y++) { const t = y / size; xs.push(Math.round(size * (0.5 + C.VALLEY_WANDER * (Math.sin(t * 5 + p1) * 0.7 + Math.sin(t * 11 + p2) * 0.3)))); }
  return xs;
}
function cutAlong(h, size, cells, R = 2, start = Infinity) { // lower a soft channel R cells wide either side of a path
  // falling to the mouth (from `start` at most), never under a floor falling to 0 at the mouth
  const before = h.slice(), aim = new Float32Array(cells.length);
  let low = start;
  cells.forEach((i, k) => { low = Math.min(h[i], low - DROP); aim[k] = Math.max(low, (cells.length - k) * DROP * 0.25); });
  cells.forEach((i, k) => {
    const x = i % size, y = (i - x) / size;
    for (let Y = Math.max(0, y - R); Y <= Math.min(size - 1, y + R); Y++) for (let X = Math.max(0, x - R); X <= Math.min(size - 1, x + R); X++) {
      const d = Math.hypot(X - x, Y - y) / (R + 1), j = Y * size + X, to = aim[k] + d * d * 0.01;
      if (h[j] > to) h[j] = to;
    }
  });
  let lowered = 0, deepest = 0, sum = 0;
  for (let i = 0; i < h.length; i++) { const c = before[i] - h[i]; if (c > 0.002) { lowered++; sum += c; } deepest = Math.max(deepest, c); }
  return { lowered, deepest, mean: lowered ? sum / lowered : 0 };
}
function carve(h, size, C, rand01, seed) {
  const xs = valleyLine(rand01, C, seed, size), cells = [];
  for (let y = 0; y < size; y++) { // a 4-way path down the line (a step sideways where the line moves)
    const x = Math.max(0, Math.min(size - 1, xs[y])), px = y ? Math.max(0, Math.min(size - 1, xs[y - 1])) : x;
    for (let X = px; X !== x; X += Math.sign(x - px)) cells.push(y * size + X);
    cells.push(y * size + x);
  }
  return cutAlong(h, size, cells);
}
function flood(h, size, eps = 0) { // a priority flood from the mouth's row: each cell's way out (`from`) and the level it
  // must stand at to drain (`fill`: its spill level, eps higher than the cell it drains to)
  const n = size * size, from = new Int32Array(n).fill(-1), fill = new Float32Array(n), done = new Uint8Array(n), heap = [], order = [];
  const push = (i, k) => { heap.push([k, i]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  for (let x = 0; x < size; x++) { const i = (size - 1) * size + x; done[i] = 1; fill[i] = h[i]; push(i, h[i]); }
  while (heap.length) {
    const [k, i] = pop(), x = i % size, y = (i - x) / size; order.push(i);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
      const j = Y * size + X; if (done[j]) continue; done[j] = 1; from[j] = i; fill[j] = Math.max(h[j], k + eps); push(j, fill[j]);
    }
  }
  return { from, fill, order };
}
function head(h, size, C, rand01, seed) { // the valley's head: the lowest cell near the valley line in the top 8 rows
  const xs = valleyLine(rand01, C, seed, size); let hd = -1;
  for (let y = 0; y < 8; y++) for (let x = Math.max(0, xs[y] - 12); x <= Math.min(size - 1, xs[y] + 12); x++) { const i = y * size + x; if (hd < 0 || h[i] < h[hd]) hd = i; }
  return hd;
}
function breach(h, size, C, rand01, seed) { // least-cut: the head's way out from the flood, cut to fall all the way
  const { from } = flood(h, size), cells = [];
  for (let i = head(h, size, C, rand01, seed); i >= 0; i = from[i]) cells.push(i);
  return cutAlong(h, size, cells);
}
function fillStem(h, size, C, rand01, seed, floor = false) { // fill the lakes the head's way out runs through (or, with
  // `floor`, every lake that reaches into the valley floor) to their spill level
  const { from, fill } = flood(h, size, DROP), before = h.slice(), stack = [], seen = new Uint8Array(size * size);
  for (let i = head(h, size, C, rand01, seed); i >= 0; i = from[i]) { seen[i] = 1; stack.push(i); }
  if (floor) { const xs = valleyLine(rand01, C, seed, size), half = Math.round(C.VALLEY_WIDTH * size * 0.5);
    for (let y = 0; y < size; y++) for (let x = Math.max(0, xs[y] - half); x <= Math.min(size - 1, xs[y] + half); x++) { const i = y * size + x; if (!seen[i] && fill[i] > h[i] + 1e-6) { seen[i] = 1; stack.push(i); } } }
  while (stack.length) {
    const i = stack.pop(), x = i % size, y = (i - x) / size; if (fill[i] > h[i]) h[i] = fill[i]; else if (!seen[i]) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
      const j = Y * size + X; if (!seen[j] && fill[j] > before[j] + 1e-6) { seen[j] = 1; stack.push(j); }
    }
  }
  let raised = 0, most = 0, sum = 0; for (let i = 0; i < h.length; i++) { const c = h[i] - before[i]; if (c > 0.002) { raised++; sum += c; } most = Math.max(most, c); }
  return { lowered: raised, deepest: most, mean: raised ? sum / raised : 0 }; // here: cells raised and the most raised
}
function plane(h, size, C, rand01, seed) { // the land's floor (clamped at 0 today) tilted to fall PLANE to the mouth,
  // then the least-cut channel from the head (breach); the channel never needs to go below the floor
  const before = h.slice();
  for (let i = 0; i < h.length; i++) { const p = PLANE * (1 - Math.floor(i / size) / (size - 1)); if (h[i] < p) h[i] = p; }
  const raised = h.slice(), cut = breach(h, size, C, rand01, seed);
  let up = 0; for (let i = 0; i < h.length; i++) if (raised[i] - before[i] > 0.002) up++;
  return { ...cut, raised: up };
}
function outlet(h, size, C, rand01, seed) { // the lake with the most land draining to it (pit in the upper 60% of the
  // map) gets a way out at the level where its water would stand by the rain it gathers, cut along its way to the mouth
  const n = size * size, { from, fill, order } = flood(h, size), acc = new Float32Array(n).fill(1);
  for (let q = order.length - 1; q >= 0; q--) { const i = order[q]; if (from[i] >= 0) acc[from[i]] += acc[i]; }
  const comp = new Int32Array(n).fill(-1), lakes = [];
  for (let s = 0; s < n; s++) {
    if (comp[s] >= 0 || !(fill[s] > h[s] + 1e-6)) continue;
    const cells = [s], id = lakes.length; comp[s] = id;
    for (let q = 0; q < cells.length; q++) { const i = cells[q], x = i % size, y = (i - x) / size;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
        const j = Y * size + X; if (comp[j] < 0 && fill[j] > h[j] + 1e-6 && Math.abs(fill[j] - fill[s]) < 1e-7) { comp[j] = id; cells.push(j); } } }
    let pit = s, gather = 0; for (const i of cells) { if (h[i] < h[pit]) pit = i; gather = Math.max(gather, acc[i]); }
    lakes.push({ cells, pit, gather });
  }
  const pick = lakes.filter(l => Math.floor(l.pit / size) < size * 0.6).sort((a, b) => b.gather - a.gather)[0];
  if (!pick) return { lowered: 0, deepest: 0, mean: 0 };
  const hs = pick.cells.map(i => h[i]).sort((a, b) => a - b), keep = Math.max(1, Math.floor(pick.gather * LAKE_SHARE));
  const level = Math.min(fill[pick.pit] - 1e-3, keep >= hs.length ? Infinity : hs[keep]);
  const cells = []; for (let i = pick.pit; i >= 0; i = from[i]) cells.push(i);
  return { ...cutAlong(h, size, cells, 2, level), lake: pick.cells.length, kept: Math.min(keep, hs.length), gather: pick.gather };
}
function tilt(h, size) { const before = h.slice(); for (let i = 0; i < h.length; i++) h[i] = Math.max(0, h[i] - Math.floor(i / size) / size * 0.15);
  let lowered = 0, deepest = 0, sum = 0; for (let i = 0; i < h.length; i++) { const c = before[i] - h[i]; if (c > 0.002) { lowered++; sum += c; } deepest = Math.max(deepest, c); }
  return { lowered, deepest, mean: lowered ? sum / lowered : 0 }; }

function raisedFrom(before, h) { let raised = 0, most = 0, sum = 0; for (let i = 0; i < h.length; i++) { const c = h[i] - before[i]; if (c > 0.002) { raised++; sum += c; } most = Math.max(most, c); }
  return { lowered: raised, deepest: most, mean: raised ? sum / raised : 0 }; } // land 2 against land 1: cells raised

// § the arrows' trace: each river cell steps to the 8-way neighbour its flow points at; a walk that leaves by the
// mouth's row marks every cell on it "to the sea" (2), one that stops (a cell with no river flow out of it: a lake, a
// loop) "ends" (1). Each cell is settled once, so the whole map costs one pass.
function seaTrace(size, fx, fy, riverFlow) {
  const n = size * size, end = new Uint8Array(n), path = [], r2 = riverFlow * riverFlow * 0.25;
  for (let s = 0; s < n; s++) {
    if (end[s] || fx[s] * fx[s] + fy[s] * fy[s] <= riverFlow * riverFlow) continue;
    let i = s, got = 0; path.length = 0;
    for (;;) {
      if (end[i]) { got = end[i]; break; }
      end[i] = 3; path.push(i); // 3: on this walk (a loop meets it)
      const a = fx[i], b = fy[i], x = i % size, y = (i - x) / size;
      if (a * a + b * b <= r2) { got = 1; break; }
      const X = x + Math.round(a / Math.hypot(a, b) * 1.08), Y = y + Math.round(b / Math.hypot(a, b) * 1.08);
      if (Y >= size) { got = 2; break; } // past the mouth's row
      if (X < 0 || X >= size || Y < 0) { got = 1; break; }
      const j = Y * size + X; if (end[j] === 3) { got = 1; break; }
      i = j;
    }
    for (const c of path) end[c] = got;
  }
  return end;
}

async function runValley({ seed, years, size, bot, shape, root }) {
  const src = f => require('url').pathToFileURL(path.join(root, 'src', f)).href;
  const C = await import(src('config.js')), W = await import(src('sim/water.js')), S = await import(src('sim/soil.js'));
  const Fo = await import(src('sim/forest.js')), Sa = await import(src('sim/salmon.js')), { rand01 } = await import(src('sim/rng.js'));
  const { makeTerrain } = await import(src('sim/terrain.js'));
  const n = size * size, SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(seed, size, shape === 'land' ? 2 : shape === 'land3' ? 3 : 1);
  const cut = shape === 'carve' ? carve(t.height, size, C, rand01, seed) : shape === 'breach' ? breach(t.height, size, C, rand01, seed)
    : shape === 'fill' ? fillStem(t.height, size, C, rand01, seed) : shape === 'floor' ? fillStem(t.height, size, C, rand01, seed, true)
    : shape === 'plane' ? plane(t.height, size, C, rand01, seed) : shape === 'outlet' ? outlet(t.height, size, C, rand01, seed)
    : shape === 'tilt' ? tilt(t.height, size) : shape.startsWith('land') ? raisedFrom(makeTerrain(seed, size, 1).height, t.height) : { lowered: 0, deepest: 0, mean: 0 };
  const w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const plant = k => { for (let a = 0; a < 200; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n);
    if (Fo.canTake(soil.depth, w.depth, i, fo.wet)) { Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16 * size / 256, C.PLANT_RATE); return; } } };
  const look = () => {
    const way = Sa.salmonWay(w, t.height, fo), wide = Sa.salmonWay(w, t.height, fo, C.OPEN_EDGES, 1e9);
    let r = 0, k = 0, top = size;
    for (let i = 0; i < n; i++) if (W.flowAt(w, i) > C.RIVER_FLOW) { r++; if (way[i]) { k++; top = Math.min(top, Math.floor(i / size)); } }
    const t0 = process.hrtime.bigint(); for (let q = 0; q < 9; q++) seaTrace(size, w.fx, w.fy, C.RIVER_FLOW);
    const end = seaTrace(size, w.fx, w.fy, C.RIVER_FLOW), ms = Number(process.hrtime.bigint() - t0) / 1e6 / 10;
    let sea = 0, agree = 0, rr = 0; for (let i = 0; i < n; i++) if (W.flowAt(w, i) > C.RIVER_FLOW) { rr++; if (end[i] === 2) sea++; if ((end[i] === 2) === !!wide[i]) agree++; }
    const tw0 = process.hrtime.bigint(); for (let q = 0; q < 10; q++) Sa.salmonWay(w, t.height, fo, C.OPEN_EDGES, 1e9); const wms = Number(process.hrtime.bigint() - tw0) / 1e6 / 10;
    return { reach: r ? k / r : 0, top: Math.round(100 * (size - top) / size), traced: r ? sea / r : 0, agree: rr ? agree / rr : 1, ms, wms };
  };
  const { woodNear } = await import(src('sim/beaver.js'));
  const needs = []; let lastNeed = '';
  const missing = run => { // § the salmon's missing need (docs/systems/salmon-notes.md): the one to name this autumn
    if (run > 0) return 'run';
    const way = Sa.salmonWay(w, t.height, fo), silt = soil.siltYear; let streams = 0, gravel = 0, shadeOnly = 0, mudOnly = 0;
    for (let i = 0; i < n; i++) {
      if (!way[i]) continue; const f = W.flowAt(w, i); if (!(f > C.RIVER_FLOW) || f > C.RIVER_FLOW * C.BEAVER_FLOW) continue;
      streams++; const clean = soil.depth[i] < C.SALMON_SOIL && !(silt && !(silt[i] < C.SALMON_SILT)), shade = woodNear(fo.cover, size, i, C.SALMON_SHADE) >= C.SALMON_SHADE_WOOD;
      if (clean && shade) gravel++; else if (clean) shadeOnly++; else if (shade) mudOnly++;
    }
    return streams < MISS_STREAMS ? 'way' : gravel ? 'soon' : shadeOnly >= mudOnly ? 'shade' : 'mud';
  };
  const at = {}; let firstRun = -1;
  for (let y = 0; y < years; y++) {
    if (y < 30 && bot === 'novice') for (let s = 0; s < 5; s++) plant(y * 5 + s);
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo);
    if (firstRun < 0 && fo.salmon[4] > 0) firstRun = y + 1;
    if (firstRun < 0 || y < firstRun + 1) { const m = missing(fo.salmon[4]); if (m !== lastNeed) { needs.push(`Y${y + 1} ${m}`); lastNeed = m; } }
    if (y === 9 || y === 29 || y === years - 1) at[y + 1] = look();
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo);
  }
  return { at, firstRun, run: fo.salmon[4], cut, needs };
}

if (!isMainThread) { runValley(workerData).then(r => parentPort.postMessage(r)); return; }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = +arg('seeds', 32), years = +arg('years', 30), size = +arg('size', 256), first = +arg('from', 1);
const bots = arg('bots', 'idle').split(','), shapes = arg('shapes', 'none').split(','), threads = Math.max(1, os.cpus().length);
const here = path.join(__dirname, '..'), set = arg('set', null); // `--set NAME=v;NAME=v` tries config numbers (a list too)
let root = here;
if (set) {
  const fs = require('fs'); root = fs.mkdtempSync(path.join(os.tmpdir(), 'sea-'));
  fs.cpSync(path.join(here, 'src'), path.join(root, 'src'), { recursive: true });
  const cf = path.join(root, 'src', 'config.js'); let s = fs.readFileSync(cf, 'utf8');
  for (const [k, v] of set.split(';').map(p => p.split('='))) s = s.replace(new RegExp(`export const ${k} = [^;]+;`), `export const ${k} = ${v};`);
  fs.writeFileSync(cf, s);
}
(async () => {
  const jobs = [];
  for (const shape of shapes) for (const bot of bots) for (let seed = first; seed < first + seeds; seed++) jobs.push({ seed, years, size, bot, shape, root });
  const results = new Array(jobs.length);
  let next = 0;
  const one = () => new Promise(res => {
    if (next >= jobs.length) return res();
    const j = next++, wk = new Worker(__filename, { workerData: jobs[j] });
    wk.on('message', r => { results[j] = r; wk.terminate(); one().then(res); });
    wk.on('error', e => { console.error(e); one().then(res); });
  });
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, one));
  const pct = v => (100 * v).toFixed(0) + '%', sum = {};
  console.log(`${set || '(config)'}, ${size}², ${years} years; sea = the way reaches past ${SEA_ROWS * 100}% of the map up`);
  jobs.forEach((j, q) => {
    const r = results[q]; if (!r) return;
    const k = `${j.shape} ${j.bot}`, s = sum[k] || (sum[k] = { sea10: 0, sea30: 0, seaEnd: 0, runs: [], none: 0, n: 0, ms: 0, wms: 0, agree: 0, low: 0, deep: 0 });
    const e = r.at[years]; s.n++; s.sea10 += r.at[10] && r.at[10].top > SEA_ROWS * 100; s.sea30 += r.at[30] && r.at[30].top > SEA_ROWS * 100;
    s.seaEnd += e.top > SEA_ROWS * 100; if (r.firstRun > 0) s.runs.push(r.firstRun); else s.none++;
    s.ms = Math.max(s.ms, e.ms); s.wms = Math.max(s.wms, e.wms); s.agree += e.agree; s.low += r.cut.lowered; s.deep = Math.max(s.deep, r.cut.deepest);
    console.log(`${k} seed ${j.seed}: ` + Object.entries(r.at).map(([y, a]) => `Y${y} reach ${pct(a.reach)} top ${a.top}% traced ${pct(a.traced)} (agree ${pct(a.agree)})`).join('; ') +
      `; needs ${(r.needs || []).join(', ')}; first run Y${r.firstRun}, run ${r.run}; cut ${r.cut.lowered} cells${r.cut.raised ? ` (floor raised ${r.cut.raised})` : ''}${r.cut.lake ? ` (lake ${r.cut.lake} cells kept ${r.cut.kept}, gathers ${r.cut.gather})` : ''}, deepest ${r.cut.deepest.toFixed(3)}, mean ${r.cut.mean.toFixed(3)}; trace ${e.ms.toFixed(2)} ms, way ${e.wms.toFixed(2)} ms`);
  });
  for (const [k, s] of Object.entries(sum)) {
    const r = s.runs.slice().sort((a, b) => a - b), med = r.length ? r[Math.floor(r.length / 2)] : '-';
    console.log(`== ${k}: sea at Y10 ${s.sea10}/${s.n}, Y30 ${s.sea30}/${s.n}, Y${years} ${s.seaEnd}/${s.n}; first run median Y${med} (${s.none} never);` +
      ` trace ≤ ${s.ms.toFixed(2)} ms, way ≤ ${s.wms.toFixed(2)} ms, agree ${pct(s.agree / s.n)}; cut ${Math.round(s.low / s.n)} cells a valley, deepest ${s.deep.toFixed(3)}`);
  }
})();
