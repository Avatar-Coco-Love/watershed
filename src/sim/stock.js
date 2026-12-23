// Salmon the player puts in (Build 114, D-295; systems/salmon.md § stocked). Pure: no DOM, no randomness. A stock is
// [cell, fish] in the flat list `forest.stocks`: where they were put, and how many there are. Once a year, at the start
// of autumn, after the run (sim/salmon.js): a stock whose water is on the run's way joins the run, if there is gravel for
// it; any other lives where it is, growing while the lake suits it and halving each year while it doesn't.
import * as C from '../config.js';
import { hash32 } from './rng.js';
import { isWet } from './wetland.js';

const SALT_FISH = 1003;
export function readStocks(a, n) {
  const out = [];
  if (Array.isArray(a)) for (let q = 0; q + 1 < a.length && out.length < C.STOCK_MAX * 2; q += 2)
    if (Number.isInteger(a[q]) && a[q] >= 0 && a[q] < n && Number.isInteger(a[q + 1]) && a[q + 1] > 0) out.push(a[q], a[q + 1]);
  return out;
}
// Does a cell hold water a fish can live in: open water, a river or a wetland (as salmonWay)?
export function holdsWater(water, wet, i) {
  const { depth, fx, fy } = water;
  return depth[i] > C.WATER_SHOW || (fx && fx[i] * fx[i] + fy[i] * fy[i] > C.RIVER_FLOW * C.RIVER_FLOW) || !!(wet && isWet(wet[i]));
}
// The nearest cell with water to (x, y), within R cells, or −1.
export function waterNear(water, wet, size, x, y, R) {
  let best = -1, bd = R * R + 1e-9;
  for (let Y = Math.max(0, Math.ceil(y - R)); Y <= Math.min(size - 1, y + R); Y++) for (let X = Math.max(0, Math.ceil(x - R)); X <= Math.min(size - 1, x + R); X++) {
    const d = (X - x) ** 2 + (Y - y) ** 2, i = Y * size + X;
    if (d <= bd && holdsWater(water, wet, i) && (best < 0 || d < bd)) { best = i; bd = d; }
  }
  return best;
}
// § a body of water: its cells joined side by side from `start`, and the share of its shore with trees.
export function bodyOf(water, forest, size, start) {
  const n = size * size, seen = new Uint8Array(n), cells = [start]; seen[start] = 1;
  let shore = 0, wooded = 0;
  for (let q = 0; q < cells.length; q++) {
    const i = cells[q], x = i % size, y = (i - x) / size;
    for (let d = 0; d < 4; d++) { // east, west, south, north
      const j = d === 0 ? (x + 1 < size ? i + 1 : -1) : d === 1 ? (x > 0 ? i - 1 : -1) : d === 2 ? (y + 1 < size ? i + size : -1) : y > 0 ? i - size : -1;
      if (j < 0 || seen[j]) continue;
      seen[j] = 1;
      if (holdsWater(water, forest.wet, j)) cells.push(j);
      else { shore++; if (forest.cover[j] >= C.FOREST_MARK_MIN) wooded++; }
    }
  }
  return { cells, seen, shade: shore ? wooded / shore : 0 };
}
// § how they fare (Build 118, systems/stocked.md): the one answer the year below, the reply to a tap, the news and the
// paler fish all read. For salmon in the water at cell `at`, `fish` of them, next autumn: 'run' (it is on the run's way and
// there is gravel: they join it), 'soon' (on the way, no gravel yet), 'small' (too few cells), 'bare' (too few trees on its
// shore), 'grows' or 'full'. All but 'run' live by the water itself: `suits` says whether they grow, up to `cap`, or halve.
const joins = (way, room, at) => !!(way && way[at]) && room > 0;
export function stockState(forest, water, size, way, room, at, fish = 0, body = bodyOf(water, forest, size, at)) {
  const big = body.cells.length >= C.STOCK_CELLS, suits = big && body.shade >= C.STOCK_SHADE;
  const cap = Math.max(1, Math.floor(body.cells.length * C.STOCK_PER_CELL)), run = joins(way, room, at);
  const state = run ? 'run' : way && way[at] ? 'soon' : !big ? 'small' : !suits ? 'bare' : fish >= cap ? 'full' : 'grows';
  return { state, suits, cap, thins: !run && !suits, body };
}
// All the salmon put in by hand that live in one body of water.
export function fishIn(forest, water, size, body) {
  const s = forest.stocks || [], has = new Set(body.cells);
  let sum = 0;
  for (let q = 0; q < s.length; q += 2) if (has.has(waterNear(water, forest.wet, size, s[q] % size, Math.floor(s[q] / size), C.STOCK_SEEK))) sum += s[q + 1];
  return sum;
}
// § where the fish show: for each stock its own cell first, then others of its water, spread out by a fixed draw, more
// of them the more fish. Worked out by the Worker each season, and here at once when the player puts salmon in.
// `spots` where they show, `pale` those of them whose water does not suit them (drawn paler, Build 118). Stocks in one
// water share its cells and their order, worked out once (Audit 120; it was once a stock: 11 to 33 ms with 24 in).
export function stockSpots(forest, water, size, way = null, room = 0) {
  const spots = [], pale = [], s = forest.stocks || [], waters = [], n = size * size;
  for (let q = 0; q < s.length; q += 2) {
    const at = waterNear(water, forest.wet, size, s[q] % size, Math.floor(s[q] / size), C.STOCK_SEEK);
    if (at < 0) continue;
    let w = waters.find(w => w.has[at]);
    if (!w) {
      const body = bodyOf(water, forest, size, at), has = new Uint8Array(n), order = new Float64Array(body.cells.length);
      body.cells.forEach((c, k) => { has[c] = 1; order[k] = hash32(SALT_FISH, c) * n + c; }); // the draw first, then the cell
      waters.push(w = { body, has, order: order.sort() });
    }
    const want = Math.min(C.STOCK_MARKS, Math.ceil(Math.sqrt(s[q + 1]) / 1.5)), mine = [at];
    for (let k = 0; k < w.order.length && mine.length < want; k++) {
      const c = w.order[k] % n;
      if (mine.every(m => (m % size - c % size) ** 2 + (Math.floor(m / size) - Math.floor(c / size)) ** 2 >= C.STOCK_APART ** 2)) mine.push(c);
    }
    spots.push(...mine); if (stockState(forest, water, size, way, room, at, s[q + 1], w.body).thins) pale.push(...mine);
  }
  return { spots, pale };
}
// Put salmon in at `cell`: more fish where that spot has some, a new stock elsewhere; past STOCK_MAX the oldest goes.
export function addStock(forest, cell) {
  const s = forest.stocks || (forest.stocks = []);
  for (let q = 0; q < s.length; q += 2) if (s[q] === cell) { s[q + 1] += C.STOCK_FISH; return; }
  s.push(cell, C.STOCK_FISH);
  if (s.length > C.STOCK_MAX * 2) s.splice(0, 2);
}
// § a year. `way`: the run's way (1 a cell); `room`: the spawners the gravel holds. Returns the fish that join the run.
// Build 118: `forest.stockNews` gets the one piece of news of the year, the first of NEWS that came true, or ''. Each stock
// tells each kind once (`forest.stockTold`: cell → kinds told; kept for the visit, not saved, never read by the rule).
const NEWS = ['stockBare', 'stockSmall', 'stockSoon', 'stockJoined', 'stockFull'];
const DWINDLE = { bare: 'stockBare', small: 'stockSmall', soon: 'stockSoon' };
// Build 119: `lakes` gets each water that suits its salmon after the year's change: { cells, share (of the most it holds),
// filled (they grew to that this autumn) }; sim/salmon.js feeds its shore.
export function yearStocks(forest, water, way, room, lakes = []) {
  const s = forest.stocks || [], size = water.size, left = [], bodies = [], was = forest.stockTold || new Map(), news = [];
  let join = 0;
  for (let q = 0; q < s.length; q += 2) {
    const at = waterNear(water, forest.wet, size, s[q] % size, Math.floor(s[q] / size), C.STOCK_SEEK);
    if (at < 0) continue; // the water is gone, and they with it
    if (joins(way, room, at)) { join += s[q + 1]; news.push(['stockJoined', new Set()]); continue; }
    const same = bodies.find(b => b.seen[at] && b.has.has(at)), told = was.get(s[q]) || [];
    if (same) { left[same.slot + 1] += s[q + 1]; for (const k of told) same.told.add(k); continue; } // two stocks in one lake are one
    const b = bodyOf(water, forest, size, at); bodies.push({ ...b, has: new Set(b.cells), slot: left.length, told: new Set(told) });
    left.push(at, s[q + 1]);
  }
  forest.stocks = []; forest.stockTold = new Map();
  for (const b of bodies) {
    const at = left[b.slot], fish = left[b.slot + 1], { state, suits, cap } = stockState(forest, water, size, way, room, at, fish, b);
    const now = suits ? Math.min(cap, Math.ceil(fish * C.STOCK_GROW)) : Math.floor(fish / 2);
    if (now <= 0) continue;
    forest.stocks.push(at, now); forest.stockTold.set(at, b.told);
    if (suits) lakes.push({ cells: b.cells, share: now / cap, filled: fish < cap && now === cap });
    if (!suits) news.push([DWINDLE[state], b.told]);
    else if (fish < cap && now === cap) news.push(['stockFull', b.told]);
  }
  forest.stockNews = NEWS.find(k => news.some(([n, told]) => n === k && !told.has(k))) || '';
  for (const [n, told] of news) if (n === forest.stockNews) told.add(n); // one note speaks for all it is true of
  return join;
}
