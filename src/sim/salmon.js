// Salmon 1 (spec: docs/systems/salmon.md; D-123, D-241, Q-036 a and Q-037 a as Proposed). Pure: no DOM, deterministic
// and seeded (the strays' draw has its own salt). Each autumn the run climbs from the river's mouth up the water that
// runs down to it, finds the clean, shaded gravel, and spawns there; the young come back SALMON_RETURN years later.
// The run is one number a year (a count, not animals on the map); the way and the gravel are worked out each autumn.
import * as C from '../config.js';
import { hash32 } from './rng.js';
import { isWet } from './wetland.js';
import { woodNear, damCells, belowDam } from './beaver.js';
import { yearStocks } from './stock.js';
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
// Salmon 2: once the way reaches an invited ring (`forest.fishInvite`), it takes in the water within SALMON_NEAR cells
// of it too (the invited fish are brought over the step or the strip of land) and climbs on from there. `leap` other
// than SALMON_LEAP (fishRings: a step "just over the leap") sets it everywhere; `from` starts the climb from a way
// already found (only its cells' neighbours are new) and `root` then gets, for each new cell, the way cell it left from.
// Build 96: `starts` (cells of `from`) climbs from those alone (the rest of `from` is closed under this leap already);
// `added` gets each cell the climb adds to `from`, so callers need not look over the whole map.
export function salmonWay(water, height, forest = null, open = C.OPEN_EDGES, leap = C.SALMON_LEAP, from = null, root = null, starts = null, added = null) {
  const { size, depth, fx, fy } = water, n = size * size, way = new Uint8Array(n), wet = forest && forest.wet;
  const inv = forest && forest.fishInvite >= 0 && forest.fishInvite < n ? forest.fishInvite : -1;
  const r2 = C.RIVER_FLOW * C.RIVER_FLOW;
  const holds = i => depth[i] > C.WATER_SHOW || fx[i] * fx[i] + fy[i] * fy[i] > r2 || (wet && isWet(wet[i]));
  const dam = new Uint8Array(n), b = (forest && forest.beavers) || [];
  for (let q = 0; q < b.length; q += 3) { for (const c of damCells(size, b[q], b[q + 2])) dam[c] = 1; dam[belowDam(size, b[q], b[q + 2])] = 1; }
  const stack = [];
  const seed = i => { if (!way[i] && holds(i)) { way[i] = 1; stack.push(i); } };
  if (from && starts) { way.set(from); for (const i of starts) { stack.push(i); if (root) root[i] = i; } }
  else if (from) for (let i = 0; i < n; i++) { if (from[i]) { way[i] = 1; stack.push(i); if (root) root[i] = i; } }
  else for (let k = 0; k < size; k++) {
    if (open.bottom) seed((size - 1) * size + k);
    if (open.top) seed(k);
    if (open.left) seed(k * size);
    if (open.right) seed(k * size + size - 1);
  }
  while (stack.length) {
    const i = stack.pop(), x = i % size, y = (i - x) / size, s = height[i] + depth[i];
    if (i === inv) { const R = C.SALMON_NEAR; // the invited ring: the water near it joins the way
      for (let Y = Math.max(0, y - R); Y <= Math.min(size - 1, y + R); Y++) for (let X = Math.max(0, x - R); X <= Math.min(size - 1, x + R); X++) {
        const j = Y * size + X; if (!way[j] && holds(j)) { way[j] = 1; stack.push(j); if (root) root[j] = root[i]; if (added) added.push(j); } } }
    for (let d = 0; d < 4; d++) {
      const X = x + DX[d], Y = y + DY[d];
      if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
      const j = Y * size + X;
      if (way[j] || !holds(j)) continue;
      const up = height[j] + depth[j] - s;
      if (up < -FLAT || up > leap + (dam[i] || dam[j] ? C.BEAVER_DAM : 0)) continue;
      way[j] = 1; stack.push(j); if (root) root[j] = root[i]; if (added) added.push(j);
    }
  }
  return way;
}

// § to the sea (Build 106, systems/views.md § the sea arrows, D-286): the water that reaches the mouth, for the Water
// sheet's arrows. The salmon way with no leap limit (water runs over a waterfall, fish do not) and no invite (an
// invited ring is not water to the sea). `water` may lack `size` (the main thread's): it is passed in.
export function seaWay(water, height, forest, size) {
  const f = forest ? { wet: forest.wet, beavers: forest.beavers, fishInvite: -1 } : null;
  return salmonWay({ ...water, size }, height, f, C.OPEN_EDGES, Infinity);
}

// § gravel: a reached stream cell (season-long flow over RIVER_FLOW, at most BEAVER_FLOW times it) whose silt laid this
// year (`soil.siltYear`, sim/silt.js) is under SALMON_SILT, its soil under SALMON_SOIL (the bed is stones), and wood
// within SALMON_SHADE cells summing SALMON_SHADE_WOOD (shade keeps it cool). Returns { cells: [cell, upstream way, ...],
// ponds }: ponds counts each beaver colony whose dam is on the run and each patch (4 ways) of wetland on it, each worth
// SALMON_POND gravel cells (Q-036 a: the young grow there) where there is gravel to spawn on at all.
// A cell that would be gravel if the run reached it (the stream, silt, bed and shade tests above).
export function gravelBed(water, soil, forest, i) {
  const { size, fx, fy } = water, f2 = fx[i] * fx[i] + fy[i] * fy[i], silt = soil.siltYear || null;
  if (!(f2 > C.RIVER_FLOW * C.RIVER_FLOW) || f2 > (C.RIVER_FLOW * C.BEAVER_FLOW) ** 2 || !(soil.depth[i] < C.SALMON_SOIL) || (silt && !(silt[i] < C.SALMON_SILT))) return false;
  return woodNear(forest.cover, size, i, C.SALMON_SHADE) >= C.SALMON_SHADE_WOOD;
}
export function findGravel(water, height, soil, forest, way) {
  const { size, fx, fy } = water, n = size * size, cells = [];
  for (let i = 0; i < n; i++) {
    if (!way[i] || !gravelBed(water, soil, forest, i)) continue;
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

// § the need (Build 108, systems/salmon-notes.md, D-287): with no run, the one thing that blocks it, for the key's note.
// Of the stream cells on the way: fewer than SALMON_MISS_STREAMS: 'way' (the river does not reach far enough); one
// clean and shaded: 'soon' (gravel waits for strays); else the more of clean-but-bare ('shade') and shaded-but-muddy
// ('mud'), shade on a tie (woods also hold the slopes). '' once a run comes. Pools are never named: they never block a run.
export function salmonNeed(water, soil, forest, way, run = 0) {
  if (run > 0) return '';
  const { size, fx, fy } = water, n = size * size, silt = soil.siltYear || null, lo = C.RIVER_FLOW ** 2, hi = (C.RIVER_FLOW * C.BEAVER_FLOW) ** 2;
  let streams = 0, gravel = 0, bare = 0, mud = 0;
  for (let i = 0; i < n; i++) {
    if (!way[i]) continue;
    const f2 = fx[i] * fx[i] + fy[i] * fy[i];
    if (!(f2 > lo) || f2 > hi) continue;
    streams++;
    const clean = soil.depth[i] < C.SALMON_SOIL && !(silt && !(silt[i] < C.SALMON_SILT));
    const shade = woodNear(forest.cover, size, i, C.SALMON_SHADE) >= C.SALMON_SHADE_WOOD;
    if (clean && shade) gravel++; else if (clean) bare++; else if (shade) mud++;
  }
  return streams < C.SALMON_MISS_STREAMS ? 'way' : gravel ? 'soon' : bare >= mud ? 'shade' : 'mud';
}

// § a year's run, at the start of autumn (sim/water.js). The young of the spawners SALMON_RETURN years ago come back:
// spawners × SALMON_GROW, less SALMON_FLOOD of them if the spring after they were laid was a wet year's (floods scour
// the eggs). A valley with gravel and no run gets SALMON_STRAY fish with chance SALMON_STRAY_CHANCE (a draw per seed
// and year), or for sure if salmon are invited (Salmon 2) and none came in the last SALMON_RETURN years. The run spawns on the gravel, at most SALMON_PER_CELL a gravel cell. Sets `forest.salmon`, and
// `forest.gravel` (the gravel cells and their upstream way, for the chevrons; cleared in winter) and `forest.share`
// (the share of the gravel the run fills, 0 to 1). Returns the run.
// The run's way, its gravel, and `room`, the spawners that gravel holds, as the water stands now.
export function runRoom(forest, soil, height, water) {
  const way = salmonWay(water, height, forest), { cells, ponds } = findGravel(water, height, soil, forest, way);
  return { way, cells, room: cells.length ? C.SALMON_PER_CELL * (cells.length / 2 + C.SALMON_POND * ponds) : 0 }; // ponds rear young; gravel is where they spawn
}
export function yearSalmon(forest, soil, height, water, seed, year) {
  const s = forest.salmon || (forest.salmon = readSalmon(null)), slot = year % C.SALMON_RETURN;
  const { way, cells, room } = runRoom(forest, soil, height, water); forest.room = room;
  let run = Math.round(s[slot] * C.SALMON_GROW * (isWetYear(seed, year - C.SALMON_RETURN + 1) ? 1 - C.SALMON_FLOOD : 1));
  const invited = forest.fishInvite >= 0 && s.every(v => !v); // Salmon 2: an invite starts a run (not fills a gap) at once
  if (run === 0 && room > 0 && (invited || hash32(seed, SALT_STRAY, year) / 4294967296 < C.SALMON_STRAY_CHANCE)) run = C.SALMON_STRAY;
  const lakes = [];
  run += yearStocks(forest, water, way, room, lakes); // salmon the player put in the run's own water (Build 114)
  s[slot] = Math.min(run, room); s[4] = run;
  forest.gravel = run > 0 ? cells : [];
  forest.share = room > 0 ? Math.min(1, run / room) : 0;
  forest.need = salmonNeed(water, soil, forest, way, run); // Build 108: the one thing missing, for the key's note
  if (run > 0) forest.fed = feedBanks(forest, soil, height, water, cells, forest.share); // kept through an empty autumn
  if (lakes.length) feedLakes(forest, soil, height, water, lakes, run > 0 ? forest.fed : []); // Build 119
  forest.fishRings = fishRings(forest, soil, height, water); // Salmon 2: once a year (see tools/ring-time.cjs)
  return run;
}

// § feeding the land (Salmon 2, Proposed): the spawned-out fish feed the banks within SALMON_FEED_R cells of the
// gravel they spawned on (cells not under water nor streams themselves): soil SALMON_FEED_SOIL deeper (the land rises
// with it, as with deadwood that rots) and woods SALMON_FEED_GROW × cover × (1 − cover) thicker, each by the run's share
// of its gravel. Returns the cells fed. `cells`: every `step`th entry is a cell; `fed`: cells marked in it are
// passed over; `land` false: the trees only, no soil (a lake's shore, D-303).
export function feedBanks(forest, soil, height, water, cells, share, step = 2, fed = new Uint8Array(water.size * water.size), land = true) {
  const { size, depth } = water, out = [], R = C.SALMON_FEED_R, r2 = C.RIVER_FLOW * C.RIVER_FLOW;
  const ds = C.SALMON_FEED_SOIL * share, grow = C.SALMON_FEED_GROW * share, cover = forest.cover;
  for (let q = 0; q < cells.length; q += step) {
    const c = cells[q], x = c % size, y = (c - x) / size;
    for (let Y = Math.max(0, y - R); Y <= Math.min(size - 1, y + R); Y++) for (let X = Math.max(0, x - R); X <= Math.min(size - 1, x + R); X++) {
      const i = Y * size + X;
      if (fed[i] || depth[i] > C.WATER_SHOW || water.fx[i] * water.fx[i] + water.fy[i] * water.fy[i] > r2) continue;
      fed[i] = 1; out.push(i);
    }
  }
  for (const i of out) {
    if (land) { const h = Math.fround(height[i] + ds); if (h <= 1) { soil.depth[i] += h - height[i]; height[i] = h; } }
    const k = cover[i]; if (k > 0) cover[i] = Math.min(1, k + grow * k * (1 - k));
  }
  return out;
}
// The salmon put in a lake feed the trees on its shore the same way, but not the soil, which would slowly fill the lake
// (Build 119, D-299, D-303; systems/stocked.md): the lake's water in the gravel's place, its share the fish it has of the most it holds. What the run fed this autumn (`ran`) is not fed again,
// nor any cell twice; `forest.fed` stays the run's. A lake just full that feeds woods says so in its news. Returns the cells fed.
export function feedLakes(forest, soil, height, water, lakes, ran) {
  const fed = new Uint8Array(water.size * water.size), out = []; let woods = false;
  for (const i of ran) fed[i] = 1;
  for (const l of lakes) for (const i of l.cells) fed[i] = 1; // the lake's own water and marsh
  for (const { cells, share, filled } of lakes) {
    const shore = feedBanks(forest, soil, height, water, cells, share, 1, fed, false);
    if (filled && shore.some(i => forest.cover[i] >= C.FOREST_MARK_MIN)) woods = true;
    for (const i of shore) out.push(i);
  }
  if (woods && forest.stockNews === 'stockFull') forest.stockNews = 'stockFeeds';
  return out;
}

// The patches of water off `way` (4 ways; `water` holds() as salmonWay's) within SALMON_NEAR of `way` and, for each, the way cell nearest it (the lowest of those as
// near): [[site, patch size], ...]. Only patches with a cell in reach of the way (nearMask) are labelled, and only their
// edge cells (beside a cell not of it) in reach look round them: the nearest pair always has an edge cell (a cell
// further in has a nearer neighbour).
function patchSites(way, water, wet, size) {
  const n = size * size, R = C.SALMON_NEAR, near = nearMask(way, size, R), patch = new Uint8Array(n), stack = [], out = [];
  const { depth, fx, fy } = water, show = C.WATER_SHOW, r2 = C.RIVER_FLOW * C.RIVER_FLOW;
  const off = j => !way[j] && (depth[j] > show || fx[j] * fx[j] + fy[j] * fy[j] > r2 || (wet && isWet(wet[j])));
  for (let i0 = 0; i0 < n; i0++) {
    if (!near[i0] || patch[i0] || !off(i0)) continue;
    let k = 0, site = -1, best = Infinity; patch[i0] = 1; stack.push(i0);
    while (stack.length) {
      const c = stack.pop(), x = c % size, y = (c - x) / size; let shore = false; k++;
      for (let d = 0; d < 4; d++) {
        const X = x + DX[d], Y = y + DY[d], j = Y * size + X;
        if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
        if (patch[j]) continue;
        if (off(j)) { patch[j] = 1; stack.push(j); } else shore = true;
      }
      if (!shore || !near[c]) continue;
      for (let Y = Math.max(0, y - R); Y <= Math.min(size - 1, y + R); Y++) for (let X = Math.max(0, x - R); X <= Math.min(size - 1, x + R); X++) {
        const i = Y * size + X; if (!way[i]) continue;
        const d = (X - x) * (X - x) + (Y - y) * (Y - y);
        if (d < best || (d === best && i < site)) { best = d; site = i; }
      }
    }
    if (site >= 0) out.push([site, k]);
  }
  return out;
}
// 1 on every cell within R cells (a square) of a cell set in `on`: a sliding count along the rows, then the columns.
function nearMask(on, size, R) {
  const row = new Uint8Array(on.length), out = new Uint8Array(on.length), e = Math.min(R, size - 1);
  for (let y = 0; y < size; y++) {
    const o = y * size; let c = 0;
    for (let x = 0; x <= e; x++) c += on[o + x];
    for (let x = 0; x < size; x++) { if (c) row[o + x] = 1; if (x + R + 1 < size) c += on[o + x + R + 1]; if (x >= R) c -= on[o + x - R]; }
  }
  for (let x = 0; x < size; x++) {
    let c = 0;
    for (let y = 0; y <= e; y++) c += row[y * size + x];
    for (let y = 0; y < size; y++) { if (c) out[y * size + x] = 1; if (y + R + 1 < size) c += row[(y + R + 1) * size + x]; if (y >= R) c -= row[(y - R) * size + x]; }
  }
  return out;
}

// § rings (Salmon 2, D-123; Q-035 a, Q-037 a): where the run nearly reaches gravel, worked out on the way as it would be
// with no invite. Sites to try: (a) where the way climbed again with steps up to SALMON_STEP (just over the leap) leaves
// the way, ranked by the gravel beds (gravelBed) above; (b) for each patch of water off the way (a lake with no outlet,
// a cut-off stream) within SALMON_NEAR cells of it, the way cell nearest the patch, ranked by the patch's size. The
// best SALMON_RING_TRY are each tried as if invited (salmonWay takes in the water near the site and climbs on): a ring
// where that wins SALMON_RING_GAIN gravel cells or more, the most first (then by cell), each SALMON_RING_APART from the
// others, SALMON_RINGS at most. The invited ring is kept first while it is a site. A list of cells.
export function fishRings(forest, soil, height, water) {
  const { size } = water, n = size * size, bare = { ...forest, fishInvite: -1 }, way = salmonWay(water, height, bare);
  const prio = new Map(), bump = (c, v) => prio.set(c, Math.max(prio.get(c) || 0, v));
  // (a) the gravel above a step: only the cells the wider climb added (Build 96: not a look over the whole map).
  const root = new Int32Array(n).fill(-1), up = [];
  salmonWay(water, height, bare, C.OPEN_EDGES, C.SALMON_STEP, way, root, null, up);
  const above = new Map();
  for (const i of up) if (gravelBed(water, soil, forest, i)) above.set(root[i], (above.get(root[i]) || 0) + 1);
  for (const [c, k] of above) bump(c, k);
  // (b) patches of water off the way, each bumping the way cell nearest it (patchSites; Build 96: no look round every way cell).
  for (const [site, k] of patchSites(way, water, forest.wet, size)) bump(site, k);
  const tried = [...prio.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, C.SALMON_RING_TRY), gains = [];
  for (const [c] of tried) { // each try climbs from its ring alone (the way is closed under the leap) and counts what it adds
    const more = [];
    salmonWay(water, height, { ...bare, fishInvite: c }, C.OPEN_EDGES, C.SALMON_LEAP, way, null, [c], more);
    let gain = 0;
    for (const i of more) if (gravelBed(water, soil, forest, i)) gain++;
    if (gain >= C.SALMON_RING_GAIN) gains.push([c, gain]);
  }
  gains.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const out = [], A2 = C.SALMON_RING_APART ** 2, inv = forest.fishInvite;
  if (inv >= 0 && gains.some(([c]) => c === inv)) out.push(inv);
  for (const [c] of gains) {
    if (out.length >= C.SALMON_RINGS) break;
    const x = c % size, y = (c - x) / size;
    if (out.every(o => (o % size - x) ** 2 + (Math.floor(o / size) - y) ** 2 >= A2)) out.push(c);
  }
  return out;
}
