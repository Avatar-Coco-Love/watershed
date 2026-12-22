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
    for (const j of [x + 1 < size ? i + 1 : -1, x > 0 ? i - 1 : -1, y + 1 < size ? i + size : -1, y > 0 ? i - size : -1]) {
      if (j < 0 || seen[j]) continue;
      seen[j] = 1;
      if (holdsWater(water, forest.wet, j)) cells.push(j);
      else { shore++; if (forest.cover[j] >= C.FOREST_MARK_MIN) wooded++; }
    }
  }
  return { cells, seen, shade: shore ? wooded / shore : 0 };
}
// § where the fish show: for each stock its own cell first, then others of its water, spread out by a fixed draw, more
// of them the more fish. Worked out by the Worker each season, and here at once when the player puts salmon in.
export function stockSpots(forest, water, size) {
  const out = [], s = forest.stocks || [];
  for (let q = 0; q < s.length; q += 2) {
    const at = waterNear(water, forest.wet, size, s[q] % size, Math.floor(s[q] / size), C.STOCK_SEEK);
    if (at < 0) continue;
    const want = Math.min(C.STOCK_MARKS, Math.ceil(Math.sqrt(s[q + 1]) / 1.5)), mine = [at];
    const body = bodyOf(water, forest, size, at).cells.map(c => [hash32(SALT_FISH, c), c]).sort((a, b) => a[0] - b[0]);
    for (const [, c] of body) {
      if (mine.length >= want) break;
      if (mine.every(m => (m % size - c % size) ** 2 + (Math.floor(m / size) - Math.floor(c / size)) ** 2 >= C.STOCK_APART ** 2)) mine.push(c);
    }
    out.push(...mine);
  }
  return out;
}
// Put salmon in at `cell`: more fish where that spot has some, a new stock elsewhere; past STOCK_MAX the oldest goes.
export function addStock(forest, cell) {
  const s = forest.stocks || (forest.stocks = []);
  for (let q = 0; q < s.length; q += 2) if (s[q] === cell) { s[q + 1] += C.STOCK_FISH; return; }
  s.push(cell, C.STOCK_FISH);
  if (s.length > C.STOCK_MAX * 2) s.splice(0, 2);
}
// § a year. `way`: the run's way (1 a cell); `room`: the spawners the gravel holds. Returns the fish that join the run.
export function yearStocks(forest, water, way, room) {
  const s = forest.stocks || [], size = water.size, left = [], bodies = [];
  let join = 0;
  for (let q = 0; q < s.length; q += 2) {
    const at = waterNear(water, forest.wet, size, s[q] % size, Math.floor(s[q] / size), C.STOCK_SEEK);
    if (at < 0) continue; // the water is gone, and they with it
    if (way[at] && room > 0) { join += s[q + 1]; continue; }
    const same = bodies.find(b => b.seen[at] && b.has.has(at));
    if (same) { left[same.slot + 1] += s[q + 1]; continue; } // two stocks in one lake are one
    const b = bodyOf(water, forest, size, at); bodies.push({ ...b, has: new Set(b.cells), slot: left.length });
    left.push(at, s[q + 1]);
  }
  forest.stocks = [];
  for (const b of bodies) {
    const suits = b.cells.length >= C.STOCK_CELLS && b.shade >= C.STOCK_SHADE, was = left[b.slot + 1];
    const cap = Math.max(1, Math.floor(b.cells.length * C.STOCK_PER_CELL));
    const now = suits ? Math.min(Math.max(cap, 1), Math.ceil(was * C.STOCK_GROW)) : Math.floor(was / 2);
    if (now > 0) forest.stocks.push(left[b.slot], now);
  }
  return join;
}
