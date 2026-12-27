// The beavers' brown circles as a player meets them (Build 141, systems/beaver-rings.md): each valley is run through the
// Worker's own host at 256², a season at a time, with woods planted by gentle streams in Year 2 (three of them, four holds
// of the brush each). Two runs a seed: `watch` only looks (how long each circle stands, how often one goes, blinks, or a
// colony comes to a place that had none); `ask` taps one every few years, in turn, in any season, and sees whether
// beavers live there the next spring. A circle still standing at the end counts by the years it has stood ("+").
// Run: `node tools/brown-rings.cjs [--seeds 8] [--years 60] [--root <a folder with another src>] [--from 1]`.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os'), path = require('path');

async function run({ seed, years, root, ask }) {
  const src = f => require('url').pathToFileURL(path.join(root, 'src', f)).href, size = 256;
  const C = await import(src('config.js')), B = await import(src('sim/beaver.js')), { makeWaterHost } = await import(src('sim/worker.js')), { makeTerrain } = await import(src('sim/terrain.js'));
  const host = makeWaterHost(), t = makeTerrain(seed, size);
  host({ type: 'init', size, seed, land: t.land, height: t.height, steps: 0 });
  const born = new Map(), gone = [], lives = [], asked = [], decades = [], stays = [];
  let blinks = 0, moves = 0, seq = 1, wait = null, turn = 0, next = 5 * 4, prev = [], elsewhere = 0, came = 0, live = new Map();
  for (let s = 0; s < years * 4; s++) {
    const r = host({ type: 'steps', n: C.WATER_STEPS_PER_SEASON });
    if (s === 3) { // the end of Year 1: woods by the gentle streams nearest three points of the map
      const water = { size, depth: r.depth, fx: r.fx, fy: r.fy }, dabs = [];
      for (const [px, py] of [[128, 128], [70, 90], [180, 170]]) {
        let best = -1, bd = Infinity;
        for (let i = 0; i < size * size; i++) { if (!B.streamFit(water, r.height, i)) continue; const d = (i % size - px) ** 2 + (Math.floor(i / size) - py) ** 2; if (d < bd) { bd = d; best = i; } }
        if (best >= 0) for (const [dx, dy] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) for (let k = 0; k < 4; k++) dabs.push([best % size + dx, Math.floor(best / size) + dy, 16, 1]);
      }
      host({ type: 'plant', dabs, seq: seq++ });
    }
    const rings = r.rings, homes = new Map(); for (let q = 0; q < r.beavers.length; q += 3) homes.set(r.beavers[q], r.beavers[q + 1]);
    const now = new Set(rings);
    for (const c of prev) if (!now.has(c) && !homes.has(c)) { moves++; gone.push([c, s]); }
    for (const [c, at] of born) if (!now.has(c)) { lives.push([(s - at) / 4, homes.has(c)]); born.delete(c); }
    for (const c of now) if (!born.has(c)) { born.set(c, s); if (gone.some(g => g[0] === c && s - g[1] <= 12)) blinks++; }
    for (const [c, y] of homes) if (!live.has(c)) { came++; if (!prev.includes(c)) elsewhere++; }
    for (const [c, y] of live) if (!homes.has(c)) stays.push(Math.floor(s / 4) - y);
    live = homes;
    if (wait && s % 4 === 3) { asked.push(homes.has(wait.c)); wait = null; }
    if (ask && !wait && s >= next && s % 4 !== 3 && rings.length) { const c = rings[turn++ % rings.length]; host({ type: 'invite', cell: c, seq: seq++ }); wait = { c }; next = s + 13; } // 13 seasons: another season each time
    if ((s + 1) % 40 === 0) decades.push(homes.size);
    prev = rings;
  }
  const open = [...born].map(([, at]) => (years * 4 - at) / 4);
  return { seed, lives, open, moves, blinks, asked, decades, elsewhere, came, stays };
}
if (!isMainThread) { run(workerData).then(r => parentPort.postMessage(r)); return; }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = +arg('seeds', 8), from = +arg('from', 1), years = +arg('years', 60), root = path.resolve(arg('root', path.join(__dirname, '..')));
(async () => {
  const jobs = [], out = [];
  for (const ask of [false, true]) for (let k = 0; k < seeds; k++) jobs.push({ seed: from + k, years, root, ask });
  const one = q => new Promise((ok, no) => { const w = new Worker(__filename, { workerData: jobs[q] }); w.on('message', r => { out[q] = r; ok(); }); w.on('error', no); });
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(os.cpus().length, jobs.length) }, async () => { while (next < jobs.length) await one(next++); }));
  const med = l => l.length ? l.slice().sort((a, b) => a - b)[l.length >> 1] : NaN;
  for (const ask of [false, true]) {
    const rs = out.filter((r, q) => jobs[q].ask === ask), all = rs.flatMap(r => [...r.lives.map(l => l[0]), ...r.open]), sum = f => rs.reduce((s, r) => s + f(r), 0), asked = rs.flatMap(r => r.asked);
    console.log(`${ask ? 'ask' : 'watch'}: ${all.length} circles; stand (median) ${med(all)} y, under a year ${(100 * all.filter(l => l < 1).length / all.length).toFixed(0)}%, under 5 ${(100 * all.filter(l => l < 5).length / all.length).toFixed(0)}%; ` +
      `gone with no beavers there ${(sum(r => r.moves) / rs.length).toFixed(1)} times a valley, back within 3 years ${(sum(r => r.blinks) / rs.length).toFixed(1)}; colonies ${sum(r => r.came)} (${sum(r => r.elsewhere)} where no circle stood), by decade ${rs[0].decades.map((_, d) => (sum(r => r.decades[d]) / rs.length).toFixed(1)).join(' ')}, stays (median) ${med(rs.flatMap(r => r.stays))} y` +
      (ask ? `; taps ${asked.length}, beavers came ${asked.filter(Boolean).length}` : ''));
    if (arg('each', '')) for (const r of rs) console.log(`  seed ${r.seed}: ${r.lives.map(l => l[0] + (l[1] ? 'b' : '')).join(' ')} | ${r.open.join(' ')}+ | moves ${r.moves} blinks ${r.blinks} decades ${r.decades.join('')} asked ${r.asked.map(Number).join('')} stays ${r.stays.join(' ')}`);
  }
})();
