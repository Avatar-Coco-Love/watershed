// Salmon 1 (spec: docs/systems/salmon.md; D-123, D-241, Q-036 a and Q-037 a as Proposed). Pure: no DOM, deterministic
// and seeded (the strays' draw has its own salt). Each autumn the run climbs from the river's mouth up the water that
// runs down to it, finds the clean, shaded gravel, and spawns there; the young come back SALMON_RETURN years later.
// The run is one number a year (a count, not animals on the map); the way and the gravel are worked out each autumn.
import * as C from '../config.js';
import { hash32 } from './rng.js';
import { isWet } from './wetland.js';
import { woodNear, damCells, belowDam } from './beaver.js';
import { isWetYear } from './weather.js';

const SALT_STRAY = 1001;
// § ways: four, as the water's pipes (east, south, west, north); a chevron's upstream way is one of eight (0 east, then
// clockwise: 2 south, 4 west, 6 north).
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
// Water a fish may slip down between two cells of one lake (its surface is never quite flat).
const FLAT = 1e-4;

// § state: `forest.salmon`, 5 whole numbers: the spawners of the last SALMON_RETURN years, kept at slot year % 4, then
// this year's run. It lives with the trees, which the Worker owns. Anything unreadable reads as no run.
export function readSalmon(saved) {
  const out = [0, 0, 0, 0, 0];
  if (!Array.isArray(saved)) return out;
  for (let k = 0; k < 5; k++) { const v = saved[k]; if (Number.isInteger(v) && v >= 0) out[k] = v; }
  return out;
}
export const runOf = forest => (forest.salmon ? forest.salmon[4] : 0);

// § the way up: 1 on every cell the run reaches. It starts at the water in the open edges' rows (the mouth) and climbs
// to each of the 4 neighbours that holds water (open, a river, or a wetland) whose surface stands no lower than this
// cell's (less FLAT: water there runs down to here) and no more than SALMON_LEAP above it; a step onto, off or past a
// beaver's dam may be BEAVER_DAM higher (Q-036 a: salmon leap a dam). The set does not depend on the order of visits.
export function salmonWay(water, height, forest = null, open = C.OPEN_EDGES) {
  const { size, depth, fx, fy } = water, n = size * size, way = new Uint8Array(n), wet = forest && forest.wet;
  const r2 = C.RIVER_FLOW * C.RIVER_FLOW;
  const holds = i => depth[i] > C.WATER_SHOW || fx[i] * fx[i] + fy[i] * fy[i] > r2 || (wet && isWet(wet[i]));
  const dam = new Uint8Array(n), b = (forest && forest.beavers) || [];
  for (let q = 0; q < b.length; q += 3) { for (const c of damCells(size, b[q], b[q + 2])) dam[c] = 1; dam[belowDam(size, b[q], b[q + 2])] = 1; }
  const stack = [];
  const seed = i => { if (!way[i] && holds(i)) { way[i] = 1; stack.push(i); } };
  for (let k = 0; k < size; k++) {
    if (open.bottom) seed((size - 1) * size + k);
    if (open.top) seed(k);
    if (open.left) seed(k * size);
    if (open.right) seed(k * size + size - 1);
  }
  while (stack.length) {
    const i = stack.pop(), x = i % size, y = (i - x) / size, s = height[i] + depth[i];
    for (let d = 0; d < 4; d++) {
      const X = x + DX[d], Y = y + DY[d];
      if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
      const j = Y * size + X;
      if (way[j] || !holds(j)) continue;
      const up = height[j] + depth[j] - s;
      if (up < -FLAT || up > C.SALMON_LEAP + (dam[i] || dam[j] ? C.BEAVER_DAM : 0)) continue;
      way[j] = 1; stack.push(j);
    }
  }
  return way;
}

// § gravel: a reached stream cell (season-long flow over RIVER_FLOW, at most BEAVER_FLOW times it) whose silt laid this
// year (`soil.siltYear`, sim/silt.js) is under SALMON_SILT, its soil under SALMON_SOIL (the bed is stones), and wood
// within SALMON_SHADE cells summing SALMON_SHADE_WOOD (shade keeps it cool). Returns { cells: [cell, upstream way, ...],
// ponds }: ponds counts each beaver colony whose dam is on the run and each patch (4 ways) of wetland on it, each worth
// SALMON_POND gravel cells (Q-036 a: the young grow there) where there is gravel to spawn on at all.
export function findGravel(water, height, soil, forest, way) {
  const { size, fx, fy } = water, n = size * size, lo = C.RIVER_FLOW * C.RIVER_FLOW, hi = (C.RIVER_FLOW * C.BEAVER_FLOW) ** 2;
  const silt = soil.siltYear || null, cells = [];
  for (let i = 0; i < n; i++) {
    if (!way[i]) continue;
    const f2 = fx[i] * fx[i] + fy[i] * fy[i];
    if (!(f2 > lo) || f2 > hi || !(soil.depth[i] < C.SALMON_SOIL) || (silt && !(silt[i] < C.SALMON_SILT))) continue;
    if (woodNear(forest.cover, size, i, C.SALMON_SHADE) < C.SALMON_SHADE_WOOD) continue;
    // Upstream is against the flow: its angle in eighths of a turn, 0 east, 2 south (the page's y runs down).
    cells.push(i, (Math.round(Math.atan2(-fy[i], -fx[i]) / (Math.PI / 4)) + 8) % 8);
  }
  let ponds = 0;
  const b = forest.beavers || [];
  for (let q = 0; q < b.length; q += 3) { const c = b[q]; if (way[c] || way[belowDam(size, c, b[q + 2])]) ponds++; }
  const wet = forest.wet;
  if (wet) {
    const seen = new Uint8Array(n), stack = [];
    for (let i = 0; i < n; i++) {
      if (seen[i] || !way[i] || !isWet(wet[i])) continue;
      ponds++; seen[i] = 1; stack.push(i);
      while (stack.length) {
        const c = stack.pop(), x = c % size, y = (c - x) / size;
        for (let d = 0; d < 4; d++) {
          const X = x + DX[d], Y = y + DY[d], j = Y * size + X;
          if (X >= 0 && Y >= 0 && X < size && Y < size && !seen[j] && way[j] && isWet(wet[j])) { seen[j] = 1; stack.push(j); }
        }
      }
    }
  }
  return { cells, ponds };
}

// § a year's run, at the start of autumn (sim/water.js). The young of the spawners SALMON_RETURN years ago come back:
// spawners × SALMON_GROW, less SALMON_FLOOD of them if the spring after they were laid was a wet year's (floods scour
// the eggs). A valley with gravel and no run gets SALMON_STRAY fish with chance SALMON_STRAY_CHANCE (a draw per seed
// and year). The run spawns on the gravel, at most SALMON_PER_CELL a gravel cell. Sets `forest.salmon`, and
// `forest.gravel` (the gravel cells and their upstream way, for the chevrons; cleared in winter) and `forest.share`
// (the share of the gravel the run fills, 0 to 1). Returns the run.
export function yearSalmon(forest, soil, height, water, seed, year) {
  const s = forest.salmon || (forest.salmon = readSalmon(null)), slot = year % C.SALMON_RETURN;
  const { cells, ponds } = findGravel(water, height, soil, forest, salmonWay(water, height, forest));
  const room = cells.length ? C.SALMON_PER_CELL * (cells.length / 2 + C.SALMON_POND * ponds) : 0; // ponds rear young; gravel is where they spawn
  let run = Math.round(s[slot] * C.SALMON_GROW * (isWetYear(seed, year - C.SALMON_RETURN + 1) ? 1 - C.SALMON_FLOOD : 1));
  if (run === 0 && room > 0 && hash32(seed, SALT_STRAY, year) / 4294967296 < C.SALMON_STRAY_CHANCE) run = C.SALMON_STRAY;
  s[slot] = Math.min(run, room); s[4] = run;
  forest.gravel = run > 0 ? cells : [];
  forest.share = room > 0 ? Math.min(1, run / room) : 0;
  return run;
}
