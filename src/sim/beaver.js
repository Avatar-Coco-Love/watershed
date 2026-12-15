// Beavers 1 and 2 (spec: docs/systems/beavers.md, D-123, D-241; Q-033 a, Q-034 a, Q-035 a as Proposed). Pure: no DOM,
// deterministic and seeded (the arrival draw has its own salt). A colony comes to a gentle stream with woods near and
// keeps a dam of land across it; the pond behind and its marsh follow by the valley's own rules (water, wetlands,
// drowning, silt). It eats the wood near the water and leaves when it runs low; its dam is kept no more and the stream
// wears it; while kept it leaks a little to the stream below (Build 74). A site close to ready shows a ring; the player can invite a colony there (`forest.invite`).
import * as C from '../config.js';
import { hash32 } from './rng.js';

const SALT_ARRIVE = 901;
// § ways: four, as the water's pipes (a dam on a diagonal would leak between its cells): east, south, west, north.
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

// § state: `forest.beavers`, a flat list of 3 numbers a colony: [dam cell, year come, flags]. It lives with the trees,
// which the Worker owns. flags: bits 0–1 the way the stream runs at the dam (downstream), bits 2–4 the dam's cells on
// one side of the site, bits 5–7 on the other (each at most 3, so a dam is at most BEAVER_DAM_WIDE = 7 cells).
export function readBeavers(saved, n) {
  const out = [];
  if (!Array.isArray(saved)) return out;
  for (let q = 0; q + 2 < saved.length && out.length < 3 * C.BEAVER_MAX; q += 3) {
    const [cell, year, flags] = [saved[q], saved[q + 1], saved[q + 2]];
    if (Number.isInteger(cell) && cell >= 0 && cell < n && Number.isInteger(year) && year >= 0 && Number.isInteger(flags) && flags >= 0 && flags < 256) out.push(cell, year, flags);
  }
  return out;
}
// The invited site (Beavers 2): a cell, or −1 for none (anything else reads as none).
export const readInvite = (v, n) => Number.isInteger(v) && v >= 0 && v < n ? v : -1;
export const colonies = forest => (forest.beavers ? forest.beavers.length / 3 : 0);
// The dam's cells, in order from one bank to the other (the site among them), and the cell just below the site.
export function damCells(size, cell, flags) {
  const way = flags & 3, a = (flags >> 2) & 7, b = (flags >> 5) & 7, p = (way + 1) & 3, x = cell % size, y = (cell - x) / size, out = [];
  for (let k = -a; k <= b; k++) { const X = x + k * DX[p], Y = y + k * DY[p]; if (X >= 0 && Y >= 0 && X < size && Y < size) out.push(Y * size + X); }
  return out;
}
export function belowDam(size, cell, flags) {
  const way = flags & 3, x = cell % size + DX[way], y = Math.floor(cell / size) + DY[way];
  return x >= 0 && y >= 0 && x < size && y < size ? y * size + x : cell;
}

// § the rule: the wood near a cell, and whether it is a ready site. The cover summed over the square of side
// 2 × BEAVER_REACH + 1 around it (cells off the map count as none).
export function woodNear(cover, size, i, reach = C.BEAVER_REACH) {
  const x = i % size, y = (i - x) / size;
  let s = 0;
  for (let Y = Math.max(0, y - reach); Y <= Math.min(size - 1, y + reach); Y++) for (let X = Math.max(0, x - reach), e = Math.min(size - 1, x + reach); X <= e; X++) s += cover[Y * size + X];
  return s;
}
// A stream cell fit for a dam (wood aside): season-long flow over RIVER_FLOW and at most BEAVER_FLOW times it, water
// under BEAVER_DEEP (not a lake), gentle (its water surface drops less than MEANDER_SLOPE to its lowest neighbour), and
// its bed gentle along the flow (the land two cells apart differs by under 2 × MEANDER_SLOPE), and far enough from the map's edge for the dam and the wood square.
export function streamFit(water, height, i) {
  const { size, fx, fy, depth } = water, x = i % size, y = (i - x) / size, R = C.BEAVER_REACH;
  if (x < R || y < R || x >= size - R || y >= size - R) return false;
  const f2 = fx[i] * fx[i] + fy[i] * fy[i], lo = C.RIVER_FLOW, hi = C.RIVER_FLOW * C.BEAVER_FLOW;
  if (!(f2 > lo * lo) || f2 > hi * hi || !(depth[i] < C.BEAVER_DEEP)) return false;
  const s = height[i] + depth[i];
  const m = Math.min(height[i - 1] + depth[i - 1], height[i + 1] + depth[i + 1], height[i - size] + depth[i - size], height[i + size] + depth[i + size]);
  if (!(s - m < C.MEANDER_SLOPE)) return false;
  // The land beneath falls gently along the stream too (Claude-led, Build 66): a stream's last cell before a lake has a
  // flat surface but a steep bed above it, where a dam would back up nothing.
  const along = Math.abs(fx[i]) >= Math.abs(fy[i]) ? 1 : size;
  return Math.abs(height[i - along] - height[i + along]) < 2 * C.MEANDER_SLOPE;
}
// Every site now: { ready: [cell, wood, ...], close } (close: fit streams with half of BEAVER_WOOD or more, not ready).
export function findSites(water, height, cover) {
  const n = water.size * water.size, ready = [];
  let close = 0;
  for (let i = 0; i < n; i++) {
    if (!streamFit(water, height, i)) continue;
    const w = woodNear(cover, water.size, i);
    if (w >= C.BEAVER_WOOD) ready.push(i, w); else if (w >= C.BEAVER_WOOD / 2) close++;
  }
  return { ready, close };
}

// § a dam: across the stream at the site, at a right angle to its flow, out each side to the bank that stands as high
// as the crest (at most half of BEAVER_DAM_WIDE cells a side; where the bank is lower the pond spills round the end).
// Returns the colony's flags.
export function layDam(water, height, i) {
  const { size, fx, fy } = water, way = Math.abs(fx[i]) >= Math.abs(fy[i]) ? (fx[i] >= 0 ? 0 : 2) : (fy[i] >= 0 ? 1 : 3);
  const p = (way + 1) & 3, x = i % size, y = (i - x) / size, crest = height[belowDam(size, i, way)] + C.BEAVER_DAM;
  const side = sign => {
    let k = 0;
    for (let s = 1; s <= Math.min(7, (C.BEAVER_DAM_WIDE - 1) >> 1); s++) {
      const X = x + sign * s * DX[p], Y = y + sign * s * DY[p];
      if (X < 0 || Y < 0 || X >= size || Y >= size || height[Y * size + X] >= crest) break; // the bank holds the pond
      k = s;
    }
    return k;
  };
  return way | (side(-1) << 2) | (side(1) << 5);
}

// § eating (Beavers 2): a colony fells `amount` of cover a year from the wooded cells within BEAVER_REACH of its dam,
// nearest first (the trees by the water go first). What it fells lies as deadwood (fuel, then soil as it rots); a cell
// left under FOREST_GONE is felled whole. Returns the cover felled.
let NEAR = null; // the offsets within reach, nearest first (ties in row order)
function nearFirst() {
  if (NEAR) return NEAR;
  const R = C.BEAVER_REACH, o = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) o.push([dx, dy]);
  return (NEAR = o.sort((a, b) => a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]));
}
export function eatWood(forest, size, cell, amount = C.BEAVER_EAT) {
  const { cover, age, dead } = forest, x = cell % size, y = (cell - x) / size;
  let need = amount;
  for (const [dx, dy] of nearFirst()) {
    if (!(need > 0)) break;
    const X = x + dx, Y = y + dy;
    if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
    const j = Y * size + X, c = cover[j];
    if (!(c > 0)) continue;
    let take = Math.min(c, need);
    if (c - take < C.FOREST_GONE) { take = c; age[j] = 0; }
    cover[j] = c - take; dead[j] += take * C.FOREST_WOOD; need -= take;
  }
  return amount - Math.max(0, need);
}

// § a leaking dam (Build 74, Q-038 a, D-125): every water step a colony's dam lets BEAVER_LEAK of the water standing
// just upstream of each of its cells seep through to the cell just below, so the stream below keeps running through a
// dry summer while the pond stays. Water only moves: the valley's total is unchanged. Returns the depth moved.
export function leakDams(water, b, share = C.BEAVER_LEAK) {
  if (!b || !b.length || !(share > 0)) return 0;
  const { size, depth } = water, n = size * size;
  let moved = 0;
  for (let q = 0; q < b.length; q += 3) {
    const way = b[q + 2] & 3, step = DX[way] + DY[way] * size;
    for (const c of damCells(size, b[q], b[q + 2])) {
      const up = c - step, down = c + step, x = c % size, ux = up % size, dx = down % size;
      if (up < 0 || down < 0 || up >= n || down >= n || Math.abs(ux - x) > 1 || Math.abs(dx - x) > 1) continue; // off the map
      const m = depth[up] * share;
      if (!(m > 0)) continue;
      depth[up] -= m; depth[down] += m; moved += m;
    }
  }
  return moved;
}

// § spacing and inviting. Is a cell BEAVER_APART cells or more from every colony in `b`?
function apartFrom(b, size, i) {
  const x = i % size, y = (i - x) / size, A2 = C.BEAVER_APART * C.BEAVER_APART;
  for (let q = 0; q < b.length; q += 3) { const X = b[q] % size, Y = (b[q] - X) / size; if ((X - x) * (X - x) + (Y - y) * (Y - y) < A2) return false; }
  return true;
}
// Could a colony be invited to this cell now? A fit stream, wood near of half BEAVER_WOOD or more (close or ready),
// apart from every colony, and room under BEAVER_MAX (Q-035 a).
export function canInvite(forest, water, height, i) {
  const b = forest.beavers || [];
  return b.length < 3 * C.BEAVER_MAX && i >= 0 && i < water.size * water.size && streamFit(water, height, i) &&
    woodNear(forest.cover, water.size, i) >= C.BEAVER_WOOD / 2 && apartFrom(b, water.size, i);
}
// The rings on the map (Beavers 2): the sites a colony could be invited to, the most wooded first, each BEAVER_APART
// from the colonies and from each other, as many as there is room for under BEAVER_MAX. A list of cells.
export function ringSites(forest, water, height) {
  const b = (forest.beavers || []).slice(), size = water.size, cand = [];
  if (b.length >= 3 * C.BEAVER_MAX) return [];
  for (let i = 0, n = size * size; i < n; i++) {
    if (!streamFit(water, height, i)) continue;
    const w = woodNear(forest.cover, size, i);
    if (w >= C.BEAVER_WOOD / 2) cand.push(i, w);
  }
  const order = [];
  for (let r = 0; r < cand.length; r += 2) order.push(r);
  order.sort((p, q) => cand[q + 1] - cand[p + 1] || cand[p] - cand[q]);
  const out = [];
  for (const r of order) {
    if (b.length >= 3 * C.BEAVER_MAX) break;
    if (apartFrom(b, size, cand[r])) { out.push(cand[r]); b.push(cand[r], 0, 0); }
  }
  return out;
}

// § a year, after the wetland count (sim/water.js): each colony eats its wood, and leaves when the wood near falls
// under BEAVER_LEAVE of BEAVER_WOOD (its dam is kept no more: the stream wears it); then an invited site (`forest.invite`,
// a cell or −1, cleared each year) gets a colony if it still can, or else, if fewer than BEAVER_MAX live here, the
// ready site with the most wood, BEAVER_APART cells or more from every colony, gets one with chance BEAVER_ARRIVE (a
// draw per seed and year); then every colony tops its dam back up to BEAVER_DAM over the bed below it. The land a dam
// adds is soil on top, tallied in `forest.built`. Returns the colony that came this year, or −1.
export function yearBeavers(forest, soil, height, water, seed, year) {
  const size = water.size, b = forest.beavers || (forest.beavers = []), cover = forest.cover;
  for (let q = b.length - 3; q >= 0; q -= 3) {
    eatWood(forest, size, b[q]);
    if (woodNear(cover, size, b[q]) < C.BEAVER_WOOD * C.BEAVER_LEAVE) b.splice(q, 3); // the wood ran low (or a fire took it)
  }
  let came = -1;
  const invite = forest.invite >= 0 ? forest.invite : -1;
  forest.invite = -1;
  if (invite >= 0 && canInvite(forest, water, height, invite)) { b.push(invite, year, layDam(water, height, invite)); came = invite; }
  else if (b.length < 3 * C.BEAVER_MAX && hash32(seed, SALT_ARRIVE, year) / 4294967296 < C.BEAVER_ARRIVE) {
    const { ready } = findSites(water, height, cover);
    let best = -1, most = -1;
    for (let r = 0; r < ready.length; r += 2) if (ready[r + 1] > most && apartFrom(b, size, ready[r])) { best = ready[r]; most = ready[r + 1]; }
    if (best >= 0) { b.push(best, year, layDam(water, height, best)); came = best; }
  }
  let built = 0;
  for (let q = 0; q < b.length; q += 3) {
    const crest = height[belowDam(size, b[q], b[q + 2])] + C.BEAVER_DAM;
    for (const c of damCells(size, b[q], b[q + 2])) {
      const h = Math.fround(crest), add = h - height[c]; // the land is Float32: tally what it really gains
      if (!(add > 0) || h > 1) continue;
      height[c] = h; if (soil) soil.depth[c] += add; built += add;
    }
  }
  forest.built = (forest.built || 0) + built;
  return came;
}
