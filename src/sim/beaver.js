// Beavers 1 and 2 (spec: docs/systems/beavers.md, D-123, D-241; Q-033 a, Q-034 a, Q-035 a as Proposed). Pure: no DOM,
// deterministic and seeded (the arrival draw has its own salt). A colony comes to a gentle stream with woods near and
// keeps a dam of land across it; the pond behind and its marsh follow by the valley's own rules (water, wetlands,
// drowning, silt). It eats the wood near the water and leaves when it runs low; its dam is kept no more and the stream
// wears it; while kept it leaks a little to the stream below (Build 74). A site close to ready shows a ring; the player can invite a colony there (`forest.invites`).
import * as C from '../config.js';
import { hash32 } from './rng.js';

const SALT_ARRIVE = 901;
// § ways: four, as the water's pipes (a dam on a diagonal would leak between its cells): east, south, west, north.
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

// § state: `forest.beavers`, a flat list of 3 numbers a colony: [dam cell, year come, flags]. It lives with the trees,
// which the Worker owns. flags: bits 0–1 the way the stream runs at the dam (downstream), bits 2–4 the dam's cells on
// one side of the site, bits 5–7 on the other (each at most 3, so a dam is at most BEAVER_DAM_WIDE = 7 cells), bit 8
// (INVITED, Build 141) that the player invited it. Up to BEAVER_MAX invited and as many that came by themselves.
export const INVITED = 256;
export function readBeavers(saved, n) {
  const out = [];
  if (!Array.isArray(saved)) return out;
  for (let q = 0; q + 2 < saved.length && out.length < 6 * C.BEAVER_MAX; q += 3) {
    const [cell, year, flags] = [saved[q], saved[q + 1], saved[q + 2]];
    if (Number.isInteger(cell) && cell >= 0 && cell < n && Number.isInteger(year) && year >= 0 && Number.isInteger(flags) && flags >= 0 && flags < 512) out.push(cell, year, flags);
  }
  return out;
}
// A salmon ring invited (Salmon 2): a cell, or −1 for none (anything else reads as none).
export const readInvite = (v, n) => Number.isInteger(v) && v >= 0 && v < n ? v : -1;
// The brown rings (Build 141) and the sites invited, as saved: { rings: cells, ringAge: [year it came, years failing, ...], invites: cells }.
export function readRings(saved, n) {
  const out = { rings: [], ringAge: [], invites: [] }, s = saved || {}, age = Array.isArray(s.ringAge) ? s.ringAge : [], whole = v => Number.isInteger(v) && v >= 0 ? v : 0;
  if (Array.isArray(s.rings)) s.rings.forEach((c, r) => { if (readInvite(c, n) >= 0 && out.rings.length < C.BEAVER_MAX) { out.rings.push(c); out.ringAge.push(whole(age[2 * r]), whole(age[2 * r + 1])); } });
  if (Array.isArray(s.invites)) out.invites = s.invites.filter(c => readInvite(c, n) >= 0).slice(0, C.BEAVER_MAX);
  return out;
}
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
// `ease` loosens every limit that many times (a ring that already stands, § rings).
export function streamFit(water, height, i, ease = 1) {
  const { size, fx, fy, depth } = water, x = i % size, y = (i - x) / size, R = C.BEAVER_REACH;
  if (x < R || y < R || x >= size - R || y >= size - R) return false;
  const f2 = fx[i] * fx[i] + fy[i] * fy[i], lo = C.RIVER_FLOW / ease, hi = C.RIVER_FLOW * C.BEAVER_FLOW * ease;
  if (!(f2 > lo * lo) || f2 > hi * hi || !(depth[i] < C.BEAVER_DEEP * ease)) return false;
  const s = height[i] + depth[i];
  const m = Math.min(height[i - 1] + depth[i - 1], height[i + 1] + depth[i + 1], height[i - size] + depth[i - size], height[i + size] + depth[i + size]);
  if (!(s - m < C.MEANDER_SLOPE * ease)) return false;
  // The land beneath falls gently along the stream too (Claude-led, Build 66): a stream's last cell before a lake has a
  // flat surface but a steep bed above it, where a dam would back up nothing.
  const along = Math.abs(fx[i]) >= Math.abs(fy[i]) ? 1 : size;
  return Math.abs(height[i - along] - height[i + along]) < 2 * C.MEANDER_SLOPE * ease;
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

// § spacing, and the player's three places (Build 141, D-322): a colony the player invited carries INVITED in its flags;
// only those count against BEAVER_MAX for the player. Those that came by themselves have a limit of their own, as large.
function apartFrom(cells, size, i) { // is a cell BEAVER_APART cells or more from every cell of the list?
  const x = i % size, y = (i - x) / size, A2 = C.BEAVER_APART * C.BEAVER_APART;
  for (const c of cells) { const X = c % size, Y = (c - X) / size; if ((X - x) * (X - x) + (Y - y) * (Y - y) < A2) return false; }
  return true;
}
const homesOf = forest => (forest.beavers || []).filter((_, q) => q % 3 === 0);
export const invitedHomes = forest => (forest.beavers || []).filter((v, q) => q % 3 === 2 && v & INVITED).length;
export const placesLeft = forest => Math.max(0, C.BEAVER_MAX - invitedHomes(forest));

// § rings (the brown circles; systems/beaver-rings.md). `forest.rings` is a list of cells; `forest.ringAge` two numbers
// each: the year it came, and how many years in a row its place has failed. They are chosen once a year and stay put.
// Where a ring may come: a fit stream with half of BEAVER_WOOD near or more, the most wooded first, BEAVER_APART from the
// colonies and from each other, as many as the player has places left. [cell, wood, ...], best first.
function ringCands(forest, water, height) {
  const cand = [], size = water.size;
  for (let i = 0, n = size * size; i < n; i++) {
    if (!streamFit(water, height, i)) continue;
    const w = woodNear(forest.cover, size, i);
    if (w >= C.BEAVER_WOOD / 2) cand.push([i, w]);
  }
  return cand.sort((p, q) => q[1] - p[1] || p[0] - q[0]);
}
function addRings(rings, forest, water, cand, year) {
  const room = placesLeft(forest), taken = [...homesOf(forest), ...rings.map(r => r[0])];
  for (const [c] of cand) {
    if (rings.length >= room) break;
    if (apartFrom(taken, water.size, c)) { rings.push([c, year, 0]); taken.push(c); }
  }
}
// The rings a valley would show with none standing yet.
export function ringSites(forest, water, height) {
  const out = [];
  if (placesLeft(forest)) addRings(out, forest, water, ringCands(forest, water, height), 0);
  return out.map(r => r[0]);
}
// Can a ring stand at this cell (or a colony be invited to it)? The looser limits: BEAVER_RING_EASE times the stream's.
const ringHolds = (forest, water, height, i) => streamFit(water, height, i, C.BEAVER_RING_EASE) && woodNear(forest.cover, water.size, i) >= C.BEAVER_WOOD * C.BEAVER_RING_WOOD;
export function canInvite(forest, water, height, i) {
  return i >= 0 && i < water.size * water.size && placesLeft(forest) > 0 && apartFrom(homesOf(forest), water.size, i) &&
    ((forest.rings || []).includes(i) || ringHolds(forest, water, height, i));
}
// A year for the rings. One stays until its place has failed the looser limits BEAVER_RING_YEARS in a row, or its wood is
// all but gone; an invited one stays whatever the stream did. A ring whose wood never grew for BEAVER_RING_STAY years
// gives way to a ready site that has no room or stands too near. One pass a year; the rest of the year nothing moves.
export function yearRings(forest, water, height, year) {
  const { size } = water, homes = homesOf(forest), age = forest.ringAge || [], asked = forest.invites || [];
  let rings = (forest.rings || []).map((c, r) => [c, age[2 * r] | 0, age[2 * r + 1] | 0]);
  for (const c of asked) if (!rings.some(r => r[0] === c) && canInvite(forest, water, height, c) && apartFrom(rings.map(r => r[0]), size, c)) rings.push([c, year, 0]); // asked as the year turned
  rings = rings.filter(r => {
    r[2] = ringHolds(forest, water, height, r[0]) ? 0 : r[2] + 1;
    return apartFrom(homes, size, r[0]) && woodNear(forest.cover, size, r[0]) >= C.BEAVER_WOOD * C.BEAVER_RING_BARE && (r[2] < C.BEAVER_RING_YEARS || asked.includes(r[0]));
  });
  const room = placesLeft(forest);
  if (rings.length > room) rings = [...rings.filter(r => asked.includes(r[0])), ...rings.filter(r => !asked.includes(r[0]))].slice(0, room);
  if (room) {
    const cand = ringCands(forest, water, height);
    addRings(rings, forest, water, cand, year);
    const poor = r => !asked.includes(r[0]) && year - r[1] >= C.BEAVER_RING_STAY && woodNear(forest.cover, size, r[0]) < C.BEAVER_WOOD;
    for (const [c, w] of cand) {
      if (w < C.BEAVER_WOOD || !rings.some(poor)) break;
      if (!apartFrom(homes, size, c)) continue;
      let out = rings.filter(r => !apartFrom([r[0]], size, c));
      if (!out.length && rings.length >= room) out = rings.filter(poor).slice(0, 1);
      if (out.length && out.every(poor)) { rings = rings.filter(r => !out.includes(r)); rings.push([c, year, 0]); break; }
    }
  }
  setRings(forest, rings);
}
function setRings(forest, rings) { forest.rings = rings.map(r => r[0]); forest.ringAge = rings.flatMap(r => [r[1], r[2]]); }
function dropRing(forest, cell) {
  const r = forest.rings.indexOf(cell);
  if (r >= 0) { forest.rings.splice(r, 1); forest.ringAge.splice(2 * r, 2); }
}

// § a year, after the wetland count (sim/water.js): each colony eats its wood, and leaves when the wood near falls
// under BEAVER_LEAVE of BEAVER_WOOD (its dam is kept no more: the stream wears it); the rings are looked over; every ring
// the player invited beavers to (`forest.invites`, cells, cleared each year) gets a colony; and if fewer than BEAVER_MAX
// that came by themselves live here, a ready site gets one with chance BEAVER_ARRIVE (a draw per seed and year): the most
// wooded one BEAVER_APART from every colony and every ring, or else the most wooded ring that is ready. Then every colony
// tops its dam back up to BEAVER_DAM over the bed below it. The land a dam adds is soil on top, tallied in `forest.built`.
// Returns the colony that came by itself this year, else the last invited one, or −1.
export function yearBeavers(forest, soil, height, water, seed, year) {
  const size = water.size, b = forest.beavers || (forest.beavers = []), cover = forest.cover;
  for (let q = b.length - 3; q >= 0; q -= 3) {
    eatWood(forest, size, b[q]);
    if (woodNear(cover, size, b[q]) < C.BEAVER_WOOD * C.BEAVER_LEAVE) b.splice(q, 3); // the wood ran low (or a fire took it)
  }
  yearRings(forest, water, height, year);
  let came = -1;
  const settle = (c, by) => { b.push(c, year, layDam(water, height, c) | by); dropRing(forest, c); came = c; };
  for (const c of forest.invites || []) if (forest.rings.includes(c)) settle(c, INVITED);
  forest.invites = [];
  if (colonies(forest) - invitedHomes(forest) < C.BEAVER_MAX && hash32(seed, SALT_ARRIVE, year) / 4294967296 < C.BEAVER_ARRIVE) {
    const { ready } = findSites(water, height, cover), homes = homesOf(forest);
    let best = -1, most = -1, ring = -1, ringWood = C.BEAVER_WOOD;
    for (let r = 0; r < ready.length; r += 2) if (ready[r + 1] > most && apartFrom(homes, size, ready[r]) && apartFrom(forest.rings, size, ready[r])) { best = ready[r]; most = ready[r + 1]; }
    if (best < 0) for (const c of forest.rings) { const w = woodNear(cover, size, c); if (w >= ringWood && ringHolds(forest, water, height, c)) { if (w > ringWood || ring < 0) { ring = c; ringWood = w; } } }
    if (best >= 0 || ring >= 0) settle(best >= 0 ? best : ring, 0);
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
