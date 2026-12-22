// The stocked salmon's numbers, measured (Build 116, docs/systems/stocked.md; D-295): five bots put salmon in as a player
// can, and each stock is followed autumn by autumn: it lives, joins the run, halves away, or loses its water.
// - `none`: plants as the novice, never stocks. The base line, and the lakes of Year 3 are counted here (question 5).
// - `novice`: 5 random woods a year (as tools/salmon-run.cjs) and one tap of Invite a year on any drawn water, Years 3 to 12.
// - `keeper`: stocks the 3 largest lakes in Year 3, and from then on plants 5 woods a year on their shores, lake by lake.
// - `bare`: the same 3 taps, plants nothing. - `flood`: 24 taps on the largest lake in Year 3, plants nothing.
// A tap comes as spring starts, so its first autumn is half a year on. Bots are evidence, not players (CLAUDE.md).
// One process runs its valleys one after the other; split the seeds over a few and merge what they wrote (each valley
// stands alone, so the split changes no number):
//   node tools/stock-run.cjs --from 1 --seeds 11 --out a.json & node tools/stock-run.cjs --from 12 --seeds 11 --out b.json & ...
//   node tools/stock-run.cjs --merge a.json,b.json,c.json
// Also `--years 30 --size 256 --bots none,novice,keeper,bare,flood`; `--set NAME=v[,NAME=v]` tries config numbers;
// `--cost` times one autumn's yearStocks with 24 stocks, and feeding the trees on their shores (run it with nothing beside it).
// `--against DIR` (Build 119) runs each valley on the build in DIR (a git worktree) and then here with the same taps and
// planting, cell for cell, and prints the two side by side; `--merge` merges its files too.
const crypto = require('crypto'), os = require('os'), fs = require('fs'), path = require('path');
const BOTS = ['none', 'novice', 'keeper', 'bare', 'flood'], FROM = 3, TILL = 12, WITHIN = 10, SOON = 5;

async function load(root) {
  const src = f => import(require('url').pathToFileURL(path.join(root, 'src', f)).href);
  const [C, W, S, Fo, Sa, St, R, T] = await Promise.all(['config.js', 'sim/water.js', 'sim/soil.js', 'sim/forest.js', 'sim/salmon.js', 'sim/stock.js', 'sim/rng.js', 'sim/terrain.js'].map(src));
  return { C, W, S, Fo, Sa, St, rand01: R.rand01, makeTerrain: T.makeTerrain };
}
const root0 = path.join(__dirname, '..');

// § the lakes drawn now: open water joined side by side, the largest first (then by first cell): lists of cells.
function drawnLakes(w, C) {
  const { size, depth } = w, n = size * size, seen = new Uint8Array(n), out = [];
  for (let i0 = 0; i0 < n; i0++) {
    if (seen[i0] || !(depth[i0] > C.WATER_SHOW)) continue;
    const cells = [i0]; seen[i0] = 1;
    for (let q = 0; q < cells.length; q++) { const i = cells[q], x = i % size;
      for (const j of [x + 1 < size ? i + 1 : -1, x > 0 ? i - 1 : -1, i + size, i - size]) if (j >= 0 && j < n && !seen[j] && depth[j] > C.WATER_SHOW) { seen[j] = 1; cells.push(j); } }
    out.push(cells);
  }
  return out.sort((a, b) => b.length - a.length || a[0] - b[0]);
}

// § one valley. Each tap becomes { year, reply, small, joined, gone, why, full, at10 }: autumns after the tap (1 is the first).
// `acts` (a run's own `acts`, [year, 'tap' or 'dab', cell]): do those instead of what the bot would choose.
async function runValley({ seed, years = 30, size = 256, bot, root = root0, acts = null }) {
  const { C, W, S, Fo, Sa, St, rand01, makeTerrain } = await load(root);
  const n = size * size, SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const did = []; let now_ = 0;
  const dab = i => { did.push([now_, 'dab', i]); return Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16 * size / 256, C.PLANT_RATE); };
  const plant = k => { for (let a = 0; a < 200; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n); if (Fo.canTake(soil.depth, w.depth, i, fo.wet)) return dab(i); } };
  const pick = (list, ...k) => list[Math.floor(rand01(seed, ...k) * list.length)];
  const taps = []; let own = []; // own[q]: the taps whose fish are in stock q of forest.stocks
  const tap = (i, year) => {
    did.push([year, 'tap', i]);
    const at = fo.stocks.length / 2, same = fo.stocks.findIndex((v, q) => q % 2 === 0 && v === i) / 2;
    const reply = Sa.seaWay(w, t.height, fo, size)[i] ? 'run' : 'lake'; // as ui/invite.js answered up to 0.3.118 (since Build 118: sim/stock.js stockState)
    const one = { year, cell: i, fed: 0, reply, small: St.bodyOf(w, fo, size, i).cells.length < C.STOCK_CELLS, joined: 0, gone: 0, why: '', full: 0, at10: 0 };
    taps.push(one); St.addStock(fo, i);
    if (same >= 0) own[same].push(one);
    else { own[at] = [one]; if (own.length > C.STOCK_MAX) for (const o of own.shift()) { o.gone = 1; o.why = 'pushed out'; } }
  };
  // What the rule is about to look at: read when yearStocks itself reads the stocks (the way and the room of that moment).
  let list = fo.stocks || [], seen = null;
  Object.defineProperty(fo, 'stocks', { get() { if (seen) { const f = seen; seen = null; f(); } return list; }, set(v) { list = v; }, enumerable: true });
  // § at a year's end, for --against: the whole valley's woods; the mean cover within SALMON_FEED_R of the water of every
  // lake tapped, and each such lake's cells (0: dry).
  const look = () => {
    const near = new Set(), lakesNow = [...new Set(taps.map(o => o.cell))].map(c => {
      const at = St.waterNear(w, fo.wet, size, c % size, Math.floor(c / size), C.STOCK_SEEK); if (at < 0) return { cell: c, id: -1, cells: 0 };
      const { cells } = St.bodyOf(w, fo, size, at), R = C.SALMON_FEED_R;
      for (const i of cells) for (let Y = Math.max(0, Math.floor(i / size) - R); Y <= Math.min(size - 1, Math.floor(i / size) + R); Y++) for (let X = Math.max(0, i % size - R); X <= Math.min(size - 1, i % size + R); X++) if (!St.holdsWater(w, fo.wet, Y * size + X)) near.add(Y * size + X);
      return { cell: c, id: cells.reduce((a, i) => Math.min(a, i), n), cells: cells.length, open: cells.filter(i => w.depth[i] > C.WATER_SHOW).length };
    });
    let sum = 0, shore = 0, open = 0, wet = 0, deep = 0; for (let i = 0; i < n; i++) { sum += fo.cover[i]; if (w.depth[i] > C.WATER_SHOW) { open++; deep += w.depth[i]; } if (St.holdsWater(w, fo.wet, i)) wet++; } for (const i of near) shore += fo.cover[i];
    return { woods: sum, shore: near.size ? shore / near.size : 0, open, wet, deep, lakes: lakesNow }; // open: cells of drawn water; wet: all a fish can live in; deep: the drawn water's volume
  };
  const runs = [], looks = {}, lakeFish = []; let lakes = null, shores = [], firstRun = 0;
  for (let y = 1; y <= years; y++) {
    now_ = y;
    if (acts) for (const [when, what, i] of acts) if (when === y) { if (what === 'tap') tap(i, y); else dab(i); }
    if (!acts && (bot === 'none' || bot === 'novice')) for (let s = 0; s < 5; s++) plant((y - 1) * 5 + s);
    if (y === FROM && !(acts && bot !== 'none')) {
      const all = drawnLakes(w, C), big = all.slice(0, 3);
      if (bot === 'none') lakes = all.map(c => { const at = c.reduce((a, i) => (w.depth[i] > w.depth[a] ? i : a), c[0]), body = St.bodyOf(w, fo, size, at).cells.length; return { at, open: c.length, small: body < C.STOCK_CELLS, dried: 0 }; });
      if (bot === 'keeper' || bot === 'bare') big.forEach((c, k) => tap(pick(c, 991, k, 0), y));
      if (bot === 'flood' && big.length) for (let k = 0; k < 24; k++) tap(pick(big[0], 991, 0, k), y);
      if (bot === 'keeper') shores = big.map(c => c[0]);
    }
    if (!acts && bot === 'novice' && y >= FROM && y <= TILL) {
      const drawn = []; for (let i = 0; i < n; i++) if (w.depth[i] > C.WATER_SHOW || W.flowAt(w, i) > C.RIVER_FLOW) drawn.push(i);
      if (drawn.length) tap(pick(drawn, 992, y, 0), y);
    }
    if (shores.length) for (let s = 0; s < 5; s++) { // the land beside the lake as it lies now
      const k = ((y - FROM) * 5 + s) % shores.length, at = St.waterNear(w, fo.wet, size, shores[k] % size, Math.floor(shores[k] / size), C.STOCK_SEEK); if (at < 0) continue;
      const side = new Set(); for (const i of St.bodyOf(w, fo, size, at).cells) for (const j of [i + 1, i - 1, i + size, i - size]) if (j >= 0 && j < n && Fo.canTake(soil.depth, w.depth, j, fo.wet) && !St.holdsWater(w, fo.wet, j)) side.add(j);
      if (side.size) dab(pick([...side].sort((a, b) => a - b), 993, y, s));
    }
    let fate = null;
    seen = () => {
      const way = Sa.salmonWay(w, t.height, fo), room = Sa.findGravel(w, t.height, soil, fo, way).cells.length, in_ = [];
      fate = own.map((mine, q) => {
        const at = St.waterNear(w, fo.wet, size, list[2 * q] % size, Math.floor(list[2 * q] / size), C.STOCK_SEEK);
        if (at < 0) return { mine, to: 'dried' };
        if (way[at] && room > 0) return { mine, to: 'run' };
        let b = in_.find(b => b.seen[at]); if (!b) { b = St.bodyOf(w, fo, size, at); b.at = at; in_.push(b); }
        return { mine, to: 'lake', b };
      });
    };
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo); // to the start of autumn: the run and the stocks' year are worked out
    const now = new Map(); for (let q = 0; q < list.length; q += 2) now.set(list[q], list[q + 1]);
    const next = new Map();
    for (const { mine, to, b } of fate || []) for (const o of mine) {
      const k = y - o.year + 1, fish = b ? now.get(b.at) || 0 : 0;
      if (to === 'run') o.joined = k;
      else if (to === 'dried') { o.gone = k; o.why = 'dried'; }
      else if (!fish) { o.gone = k; o.why = b.cells.length < C.STOCK_CELLS ? 'too small' : 'bare'; }
      else { if (!o.full && fish >= Math.max(1, Math.floor(b.cells.length * C.STOCK_PER_CELL)) && b.cells.length >= C.STOCK_CELLS && b.shade >= C.STOCK_SHADE) o.full = k; if (b.cells.length >= C.STOCK_CELLS && b.shade >= C.STOCK_SHADE) o.fed++; if (y === 10) o.at10 = fish; if (!next.has(b.at)) next.set(b.at, []); next.get(b.at).push(o); }
    }
    own = []; for (let q = 0; q < list.length; q += 2) own.push(next.get(list[q]));
    if (own.some(m => !m) || next.size !== own.length) throw new Error(`${bot} seed ${seed} Year ${y}: the tool lost a stock`);
    if (lakes && y < FROM + WITHIN) for (const l of lakes) if (!l.dried && St.waterNear(w, fo.wet, size, l.at % size, Math.floor(l.at / size), C.STOCK_SEEK) < 0) l.dried = y - FROM + 1;
    runs.push(fo.salmon[4]); lakeFish.push(list.reduce((s, v, q) => s + (q % 2 ? v : 0), 0)); if (!firstRun && fo.salmon[4] > 0) firstRun = y;
    W.advanceWater(w, t.height, 2 * SS, true, soil, fo);
    if (y === 10 || y === 30 || y === years) looks[y] = look();
  }
  const h = crypto.createHash('sha1'); for (const a of [t.height, soil.depth, fo.cover, fo.age, fo.dead, fo.wet, w.depth]) h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength));
  return { looks, hash: h.digest('hex'), acts: did, bot, seed, firstRun, runs, lakeFish, taps, lakes: lakes && lakes.map(({ open, small, dried }) => ({ open, small, dried })) };
}

// § the table: one line a bot, then the eight questions of docs/systems/stocked.md.
const med = a => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (k, n) => (n ? (100 * k / n).toFixed(0) + '%' : 'none') + ` (${k} of ${n})`, num = v => (v === Infinity ? 'never' : !Number.isFinite(v) ? '-' : +v.toFixed(2));
const lives = (o, k) => (o.joined && o.joined <= k) || !(o.gone && o.gone <= k), inLake = (o, k) => !(o.joined && o.joined <= k) && lives(o, k);
function table(results) {
  const of = b => results.filter(r => r.bot === b).sort((a, c) => a.seed - c.seed), taps = b => of(b).flatMap(r => r.taps), out = [];
  const year = k => r => (r.runs.length >= k ? r.runs[k - 1] : NaN), first = r => r.firstRun || Infinity;
  for (const b of BOTS) { const r = of(b), t = taps(b); if (!r.length) continue; const why = {}; for (const o of t) if (o.gone && !o.joined) why[o.why] = (why[o.why] || 0) + 1;
    out.push(`${b}: ${r.length} valleys, first run Year ${num(med(r.map(first)))}, run at Years 10 and 30 ${num(med(r.map(year(10))))} and ${num(med(r.map(year(30))))}, fish in lakes ${num(med(r.map(v => v.lakeFish[9])))} and ${num(med(r.map(v => v.lakeFish[29])))} (medians)` +
      (t.length ? `; ${t.length} taps: joined ${t.filter(o => o.joined).length}, still in a lake ${t.filter(o => inLake(o, 99)).length}, gone ${Object.entries(why).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}` : '')); }
  const k = taps('keeper'), v = taps('novice'), e = taps('bare'), at10 = o => pct(o.filter(x => lives(x, WITHIN)).length, o.length) + `: in a lake ${o.filter(x => inLake(x, WITHIN)).length}, joined ${o.filter(x => x.joined && x.joined <= WITHIN).length}`;
  const full = o => { const s = o.filter(x => inLake(x, WITHIN)); return `${num(med(s.map(x => x.full || Infinity)))} years (${s.filter(x => x.full).length} of ${s.length} filled)`; };
  out.push(`1 keeper, alive or joined after ${WITHIN} years: ${at10(k)}`, `2 novice, the same: ${at10(v)}`);
  const empty = e.filter(o => o.gone); out.push(`3 bare, years to none: ${num(med(empty.map(o => o.gone)))} (${empty.length} of ${e.length} emptied, ${e.filter(o => o.joined).length} joined the run)`);
  out.push(`4 to a full lake, of those in a lake after ${WITHIN} years: keeper ${full(k)}, novice ${full(v)}`);
  const L = of('none').flatMap(r => r.lakes || []); for (const m of [1, 4]) { const l = L.filter(x => x.open >= m), s = l.filter(x => x.small).length, d = l.filter(x => !x.small && x.dried).length; out.push(`5 lakes drawn in Year ${FROM}, ${m} cells or more, too small or dry within ${WITHIN} years: ${pct(s + d, l.length)}: small ${s}, dried ${d}`); }
  const a = of('novice'), z = of('none'), by4 = r => r.runs.slice(26, 30).reduce((s, v) => s + v, 0); // four year-classes come in turn: one autumn is one of them
  const ratio = (f, l = a.map((r, q) => (z[q] ? f(r) / f(z[q]) : NaN)).filter(v => !Number.isNaN(v))) => num(med(l)); // no run without stocks: never fewer, so Infinity counts
  out.push(`6 novice against none: first run Year ${num(med(a.map(first)))} and ${num(med(z.map(first)))}; Year 30's run ${num(med(a.map(year(30))))} and ${num(med(z.map(year(30))))}, ${num(med(a.map(year(30))) / med(z.map(year(30))))}× (seed by seed ${ratio(year(30))}×; Years 27 to 30 together ${num(med(a.map(by4)) / med(z.map(by4)))}×, seed by seed ${ratio(by4)}×)`);
  const f = of('flood'), p = of('keeper'), all = r => r.lakeFish[9] + r.runs[9], one = r => (r.taps[0] ? r.taps[0].at10 : 0);
  out.push(`7 Year 10, flood and keeper: salmon in all ${num(med(f.map(all)))} and ${num(med(p.map(all)))} (flood more on ${f.filter((r, q) => p[q] && all(r) > all(p[q])).length} of ${f.length}); in the largest lake ${num(med(f.map(one)))} and ${num(med(p.map(one)))}`);
  for (const [name, o] of [['novice, keeper and bare', [...v, ...k, ...e]], ['novice', v], ['keeper', k], ['bare', e]]) { const r = o.filter(x => x.reply === 'run'), l = o.filter(x => x.reply === 'lake');
    out.push(`8 ${name}: "stockedRun" joined within ${SOON} years ${pct(r.filter(x => x.joined && x.joined <= SOON).length, r.length)}; "stockedLake" not gone to the run by then ${pct(l.filter(x => !(x.joined && x.joined <= SOON)).length, l.length)}`); }
  return out;
}

// § against another build (Build 119): the same taps and planting with and without what changed; one block a bot.
function pairs(list) {
  const out = [], x = v => (Number.isFinite(v) ? v.toFixed(3) + '×' : '-');
  for (const bot of BOTS) {
    const l = list.filter(p => p.now.bot === bot).sort((a, b) => a.now.seed - b.now.seed); if (!l.length) continue;
    const fed = l.filter(p => p.now.taps.some(o => o.fed)), same = l.filter(p => p.was.hash === p.now.hash);
    out.push(`${bot}: ${l.length} valleys, a lake suited its salmon in ${fed.length}; identical at the end ${same.length}, of those where none did ${same.filter(p => !fed.includes(p)).length} of ${l.length - fed.length}`);
    for (const y of Object.keys(l[0].now.looks)) {
      const of = (k, f) => l.map(p => f(p[k].looks[y])), ratio = f => { const a = of('was', f), b = of('now', f), r = a.map((v, q) => b[q] / v).filter(Number.isFinite), s = v => v.reduce((c, d) => c + d, 0); return `medians ${num(med(a))} to ${num(med(b))}, all together ${x(s(b) / s(a))}, seed by seed ${x(med(r))} (${x(Math.min(...r))} to ${x(Math.max(...r))}), more on ${a.filter((v, q) => b[q] > v).length}`; };
      out.push(`  Year ${y}: the valley's woods: ${ratio(v => v.woods)}`);
      if (l[0].now.taps.length) out.push(`  Year ${y}: cover by the tapped lakes: ${ratio(v => v.shore)}`);
      if (l[0].now.taps.length) { const c = []; // lakes fed and still with salmon, each once, before and after
        for (const p of l) { const seen = new Set(); for (const o of p.now.taps) { if (!o.fed || !inLake(o, 999)) continue; const b = p.now.looks[y].lakes.find(v => v.cell === o.cell), a = p.was.looks[y].lakes.find(v => v.cell === o.cell); if (!a || !b || (seen.has(b.id) && b.id >= 0)) continue; seen.add(b.id); if (a.cells) c.push([a.cells, b.cells, a.open, b.open]); } }
        const s = q => c.reduce((v, p) => v + p[q], 0); out.push(`  Year ${y}: cells of the ${c.length} lakes fed: ${s(0)} to ${s(1)}, ${x(s(1) / s(0))}; lake by lake ${x(med(c.map(p => p[1] / p[0])))}, under 0.95 in ${c.filter(p => p[1] / p[0] < 0.95).length}, over 1.05 in ${c.filter(p => p[1] / p[0] > 1.05).length}`);
        if (c.length && c[0][2]) out.push(`  Year ${y}: of them drawn as water: ${s(2)} to ${s(3)}, ${x(s(3) / s(2))}; lake by lake ${x(med(c.map(p => p[3] / p[2])))}`); }
      if (l[0].now.looks[y].open) out.push(`  Year ${y}: the valley's drawn water, cells: ${ratio(v => v.open)}; its volume: ${ratio(v => v.deep)}`);
      out.push(`  Year ${y}: the run: medians ${num(med(l.map(p => p.was.runs[y - 1])))} to ${num(med(l.map(p => p.now.runs[y - 1])))}; the four years to it, all together ${x(l.reduce((s, p) => s + p.now.runs.slice(Math.max(0, y - 4), y).reduce((a, b) => a + b, 0), 0) / l.reduce((s, p) => s + p.was.runs.slice(Math.max(0, y - 4), y).reduce((a, b) => a + b, 0), 0))}, this year alone ${x(l.reduce((s, p) => s + p.now.runs[y - 1], 0) / l.reduce((s, p) => s + p.was.runs[y - 1], 0))}`);
    }
    const t = k => l.flatMap(p => p[k].taps); if (t('now').length) out.push(`  alive or joined after ${WITHIN} years: ${pct(t('was').filter(o => lives(o, WITHIN)).length, t('was').length)} to ${pct(t('now').filter(o => lives(o, WITHIN)).length, t('now').length)}`);
  }
  return out;
}

// § cost: one autumn's yearStocks with STOCK_MAX stocks on drawn water at Year 5, 200 times; `apart` puts them in as many
// waters as there are (a look over each), else at random. `way` empty, so every stock stays: the dearest case.
async function cost({ seed, size }) {
  const { C, W, S, Fo, Sa, St, rand01, makeTerrain } = await load(root0), n = size * size;
  const t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size), way = new Uint8Array(n);
  W.advanceWater(w, t.height, 18 * C.WATER_STEPS_PER_SEASON, true, soil, fo);
  const L = drawnLakes(w, C), one = apart => { const at = []; for (let k = 0; k < C.STOCK_MAX; k++) { const c = L[apart ? k % L.length : 0]; at.push(c[Math.floor(rand01(seed, 994, k, 0) * c.length)], C.STOCK_FISH); }
    const ms = [], feed = []; let shore = 0, fedLakes = 0; fo.cover.fill(0.5); // trees on every shore: all of them are fed
    for (let k = 0; k < 200; k++) { fo.stocks = at.slice(); const lakes = [], t0 = process.hrtime.bigint(); St.yearStocks(fo, w, way, 0, lakes); const t1 = process.hrtime.bigint(); shore = Sa.feedLakes(fo, soil, t.height, w, lakes, []).length; const t2 = process.hrtime.bigint(); fedLakes = lakes.length; ms.push(Number(t1 - t0) / 1e6); feed.push(Number(t2 - t1) / 1e6); }
    const say = a => { a.sort((p, q) => p - q); return `median ${a[100].toFixed(2)} ms, p95 ${a[190].toFixed(2)}`; }; return `${say(ms)}, feeding ${shore} cells by ${fedLakes} of them ${say(feed)}`; };
  return `seed ${seed}, ${size}², ${L.length} lakes: ${C.STOCK_MAX} stocks in as many waters ${one(true)}; all in the largest ${one(false)}`;
}

module.exports = { runValley, table, pairs, BOTS };
if (require.main !== module) return;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const merge = arg('merge', null), set = arg('set', null), first = +arg('from', 1), seeds = +arg('seeds', 8), size = +arg('size', 256), years = +arg('years', 30);
  if (merge) { const all = merge.split(',').flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))); console.log((all[0].now ? pairs(all) : table(all)).join('\n')); return; }
  if (process.argv.includes('--cost')) { for (let s = first; s < first + Math.min(seeds, 4); s++) console.log(await cost({ seed: s, size })); return; }
  const against = arg('against', null);
  if (against) {
    const list = [], file = arg('out', null);
    for (let seed = first; seed < first + seeds; seed++) for (const bot of arg('bots', 'none,novice,keeper,bare').split(',')) {
      const was = await runValley({ seed, years, size, bot, root: path.resolve(against) }), now = await runValley({ seed, years, size, bot, acts: was.acts });
      was.acts = now.acts = null; list.push({ was, now }); if (file) fs.writeFileSync(file, JSON.stringify(list));
    }
    console.log(pairs(list).join('\n')); return;
  }
  let root = root0;
  if (set) {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'stock-')); fs.cpSync(path.join(root0, 'src'), path.join(root, 'src'), { recursive: true });
    const cf = path.join(root, 'src', 'config.js'); let s = fs.readFileSync(cf, 'utf8');
    for (const [k, v] of set.split(',').map(p => p.split('='))) { const re = new RegExp(`export const ${k} = [^;]+;`); if (!re.test(s)) throw new Error(`no number ${k} in config.js`); s = s.replace(re, `export const ${k} = ${+v};`); }
    fs.writeFileSync(cf, s); fs.copyFileSync(path.join(root0, 'package.json'), path.join(root, 'package.json'));
  }
  const results = [], file = arg('out', null); // written after each valley, so a stopped run keeps what it had
  for (let seed = first; seed < first + seeds; seed++) for (const bot of arg('bots', BOTS.join(',')).split(',')) { results.push(await runValley({ seed, years, size, bot, root })); if (file) fs.writeFileSync(file, JSON.stringify(results)); }
  if (set) fs.rmSync(root, { recursive: true });
  console.log(`${set || '(config)'}, ${size}², ${years} years, seeds ${first} to ${first + seeds - 1}`); console.log(table(results).join('\n'));
})();
