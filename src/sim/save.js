// Save and load one valley (D-205): pure, no DOM. A save is a JSON string; storage lives in src/ui/store.js.
import * as C from '../config.js';
import { landNumber } from './terrain.js';
import { readBeavers, readInvite, readRings, yearRings } from './beaver.js';
import { readStocks } from './stock.js';
import { readSalmon } from './salmon.js';

// § shape (SAVE_FORMAT 16)
// { format: 16, version, seed, size, land: how its start land was made (1, 2 or 3, sim/terrain.js), heights: base64 of Uint16 little-endian (height × 65535), clock: { seasons, speed, paused },
//   water: { steps, depth: base64 of Uint16 little-endian (√depth × 65535),
//            fx, fy: the season-long flow east and south, as heights of (1 + sign × √(|flow| / FLOW_SAVE_MAX)) / 2, or null,
//            snow: the snow lying on each cell (sim/snow.js), as depth, or null when none lies } or null,
//   soil: base64 of Uint16 little-endian (√soil depth × 65535) or null,
//   forest: { cover: base64 of Uint8 (cover × 255), age: base64 of Uint16 little-endian (nearest whole year; Uint8, at most 255, before 13), dead: as soil,
//             burn: base64 of Uint8 (sim/fire.js: 1 burning, 2+ years since a fire + 1),
//             wet: base64 of Uint8 (sim/wetland.js: soaked years, signed, as its low byte),
//             beavers: [dam cell, year come, flags, ...] (sim/beaver.js: 3 whole numbers a colony),
//             invites: the sites invited for next spring, cells, rings: the brown rings, cells, and ringAge: [year it came,
//             years its place has failed, ...] (sim/beaver.js, Build 141),
//             salmon: [spawners at year % 4 for the last 4 years, this year's run] (sim/salmon.js: 5 whole numbers),
//             fishInvite: the salmon ring invited, a cell or −1 (sim/salmon.js, Salmon 2),
//             fishRings: the red rings, cells, and fed: base64 of one bit a cell, the banks the last run fed (Audit 70),
//             stocks: salmon put in by hand, [cell, fish, ...] (sim/stock.js, Build 114) } or null }
// Depth is stored as its square root, so a thin film keeps fine steps and a deep lake still fits.

// § upgrades: UPGRADES[n] turns a format-n save into format n+1.
// When the save shape changes: bump SAVE_FORMAT in config.js, add UPGRADES[old] here, and a test that loads an old save.
export const UPGRADES = {
  // 1 → 2: water arrives. An old valley starts dry and fills over its first year (systems/water.md).
  1: s => ({ ...s, format: 2, water: null }),
  // 2 → 3: soil arrives (systems/soil.md). An old valley's soil is laid on its land as on a new valley's.
  2: s => ({ ...s, format: 3, soil: null }),
  // 3 → 4: trees arrive (systems/forest.md). An old valley has none yet, as a new one.
  3: s => ({ ...s, format: 4, forest: null }),
  // 4 → 5: fire arrives (systems/fire.md). An old valley's woods have never burned: no fires, no scars.
  4: s => ({ ...s, format: 5, forest: s.forest ? { ...s.forest, burn: null } : null }),
  // 5 → 6: wetlands arrive (systems/wetlands.md). An old valley has none yet: every cell starts at 0 soaked years.
  5: s => ({ ...s, format: 6, forest: s.forest ? { ...s.forest, wet: null } : null }),
  // 6 → 7: beavers arrive (systems/beavers.md). An old valley has no colonies yet; they come when its streams are ready.
  6: s => ({ ...s, format: 7, forest: s.forest ? { ...s.forest, beavers: [] } : null }),
  // 7 → 8: beavers can be invited (Beavers 2). An old valley has invited none.
  7: s => ({ ...s, format: 8, forest: s.forest ? { ...s.forest, invite: -1 } : null }),
  // 8 → 9: salmon arrive (systems/salmon.md). An old valley has no run yet; it comes when its gravel is ready.
  8: s => ({ ...s, format: 9, forest: s.forest ? { ...s.forest, salmon: [0, 0, 0, 0, 0] } : null }),
  // 9 → 10: salmon can be invited (Salmon 2). An old valley has invited none.
  9: s => ({ ...s, format: 10, forest: s.forest ? { ...s.forest, fishInvite: -1 } : null }),
  // 10 → 11: the flow, the red rings and the fed banks are kept (Audit 70, B-018). An old valley's flow settles from its
  // first steps (sim/water.js), its rings come at the next autumn and its banks at the next run, as before.
  10: s => ({ ...s, format: 11, water: s.water ? { ...s.water, fx: null, fy: null } : null, forest: s.forest ? { ...s.forest, fishRings: [], fed: null } : null }),
  // 11 → 12: snow arrives (Snowmelt 1, systems/snowmelt.md). An old valley has none lying; its next winter lays it.
  11: s => ({ ...s, format: 12, water: s.water ? { ...s.water, snow: null } : null }),
  // 12 → 13: tree ages are kept in 16 bits, not 8 (Build 101), so a stand past 255 years keeps its age. An old valley's
  // ages (255 at most) are read as they were; ages that can't be read are left as they are, and readSave drops the trees.
  12: s => ({ ...s, format: 13, forest: s.forest ? { ...s.forest, age: age8to16(s.forest.age, s.size * s.size) } : null }),
  // 13 → 14: new valleys start with the lakes on the way to the mouth filled (land 2, Build 109, D-289). An old valley
  // was made as land 1, so its Change sheet and time-lapse make its own Year 1 again, not a filled one.
  13: s => ({ ...s, format: 14, land: 1 }),
  // 14 → 15: salmon put in by hand are kept (Build 114); an old valley has none.
  14: s => ({ ...s, format: 15, forest: s.forest ? { ...s.forest, stocks: [] } : null }),
  // 15 → 16: the brown rings are kept, and every site invited, not one (Build 141). An old valley's rings are chosen as it
  // is read (rings null); its colonies carry no INVITED flag, so they count as come by themselves (D-322).
  15: s => ({ ...s, format: 16, forest: s.forest ? { ...s.forest, invites: s.forest.invite >= 0 ? [s.forest.invite] : [], rings: null } : null }),
};
function age8to16(b64, n) {
  try {
    const s = atob(b64);
    if (s.length !== n) return b64;
    const b = new Uint8Array(n * 2);
    for (let i = 0; i < n; i++) b[i * 2] = s.charCodeAt(i);
    return base64(b);
  } catch (_) { return b64; }
}

// § heights ↔ base64 (Uint16: steps of 1/65535, far finer than any brush stroke)
function bytes16(height, f = v => v) {
  const bytes = new Uint8Array(height.length * 2), dv = new DataView(bytes.buffer);
  for (let i = 0; i < height.length; i++) dv.setUint16(i * 2, Math.round(Math.min(1, Math.max(0, f(height[i]))) * 65535), true);
  return bytes;
}
function base64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function decodeHeights(b64, n, f = v => v) {
  const s = atob(b64);
  if (s.length !== n * 2) return null;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = f((s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8)) / 65535);
  return out;
}
// § bytes ↔ base64 (Uint8: cover in steps of 1/255; ages are whole years in Uint16, see ageUp)
function bytes8(a, f) {
  const bytes = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) bytes[i] = Math.round(Math.min(255, Math.max(0, f(a[i]))));
  return bytes;
}
function decodeBytes(b64, n, f) {
  const s = atob(b64);
  if (s.length !== n) return null;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = f(s.charCodeAt(i));
  return out;
}
const decodeDepth = (b64, n) => decodeHeights(b64, n, v => v * v);
// § ages ↔ heights (Build 101): whole years, 0 to 65535, as a Uint16 each.
const ageUp = a => Math.round(a) / 65535, decodeAge = (b64, n) => decodeHeights(b64, n, v => Math.round(v * 65535));
// § flow ↔ heights (Audit 70): signed, kept as its square root so a trickle keeps fine steps and a river still fits.
const flowUp = v => (1 + Math.sign(v) * Math.sqrt(Math.min(1, Math.abs(v) / C.FLOW_SAVE_MAX))) / 2;
const flowDown = u => { const t = 2 * u - 1; return Math.sign(t) * t * t * C.FLOW_SAVE_MAX; };
// § cells ↔ bits (Audit 70): a set of cells, one bit a cell, base64.
function bits(cells, n) { const b = new Uint8Array((n + 7) >> 3); for (const c of cells) if (c >= 0 && c < n) b[c >> 3] |= 1 << (c & 7); return base64(b); }
function readBits(b64, n) {
  const s = atob(b64), out = [];
  if (s.length !== (n + 7) >> 3) return null;
  for (let k = 0; k < s.length; k++) { const v = s.charCodeAt(k); if (v) for (let j = 0; j < 8; j++) if (v & (1 << j) && k * 8 + j < n) out.push(k * 8 + j); }
  return out;
}
// A list of cells (the red rings): anything not a cell is dropped.
const readCells = (a, n) => Array.isArray(a) ? a.filter(c => Number.isInteger(c) && c >= 0 && c < n) : [];

// § write. `water` is { steps, depth, snow? } (the water as last seen, and how many steps it has taken), or null; `soil` a soil
// depth per cell (as last seen), or null; `forest` sim/forest.js's { cover, age, dead, burn, wet, beavers, invites, rings, ringAge, salmon, fishInvite, fishRings, fed }, or null;
// `water` may carry fx, fy (the season-long flow, Audit 70).
// `saveSteps` does it in slices (Audit 30): it copies the valley first, then pauses (yield) after each slice of work,
// none over ~10 ms on a 4× throttled phone (the write is its own slice), and returns the save. The game runs one slice a frame for its autosave, so
// a save no longer stalls a frame for ~85 ms; `makeSave` runs every slice at once (on hide, close, the menu).
export function* saveSteps(terrain, clock, water = null, soil = null, forest = null) {
  const w = water && water.depth ? { steps: water.steps, depth: water.depth.slice(), fx: water.fx ? water.fx.slice() : null, fy: water.fy ? water.fy.slice() : null, snow: water.snow ? water.snow.slice() : null } : null;
  const f = forest ? { cover: forest.cover.slice(), age: forest.age.slice(), dead: forest.dead.slice(), burn: forest.burn ? forest.burn.slice() : new Uint8Array(forest.cover.length),
    wet: forest.wet ? forest.wet.slice() : new Int8Array(forest.cover.length), beavers: forest.beavers ? forest.beavers.slice() : [], invites: (forest.invites || []).slice(), rings: (forest.rings || []).slice(), ringAge: (forest.ringAge || []).slice(),
    salmon: readSalmon(forest.salmon), fishInvite: forest.fishInvite >= 0 ? forest.fishInvite : -1,
    fishRings: (forest.fishRings || []).slice(), fed: (forest.fed || []).slice(), stocks: (forest.stocks || []).slice() } : null;
  const head = { format: C.SAVE_FORMAT, version: C.VERSION, seed: terrain.seed, size: terrain.size, land: landNumber(terrain.land) }, height = terrain.height.slice();
  const cl = { seasons: clock.seasons, speed: clock.speed, paused: clock.paused }, so = soil ? soil.slice() : null;
  yield;
  const b16 = function* (a, g) { const b = bytes16(a, g); yield; const s = base64(b); yield; return s; };
  const b8 = function* (a, g) { const s = base64(bytes8(a, g)); yield; return s; };
  const heights = yield* b16(height);
  const depth = w ? yield* b16(w.depth, Math.sqrt) : null;
  const fx = w && w.fx ? yield* b16(w.fx, flowUp) : null, fy = w && w.fy ? yield* b16(w.fy, flowUp) : null;
  const snow = w && w.snow ? yield* b16(w.snow, Math.sqrt) : null;
  const soilText = so ? yield* b16(so, Math.sqrt) : null;
  let trees = null;
  if (f) trees = { cover: yield* b8(f.cover, c => c * 255), age: yield* b16(f.age, ageUp), dead: yield* b16(f.dead, Math.sqrt), burn: yield* b8(f.burn, v => v), wet: yield* b8(f.wet, v => v & 255), beavers: f.beavers, invites: f.invites, rings: f.rings, ringAge: f.ringAge, salmon: f.salmon, fishInvite: f.fishInvite, fishRings: f.fishRings, fed: bits(f.fed, f.cover.length), stocks: f.stocks };
  const text = JSON.stringify({ ...head, heights, clock: cl, water: w ? { steps: w.steps, depth, fx, fy, snow } : null, soil: soilText, forest: trees });
  yield; // the caller writes it in a slice of its own
  return text;
}
export function makeSave(terrain, clock, water = null, soil = null, forest = null) {
  const g = saveSteps(terrain, clock, water, soil, forest);
  for (;;) { const r = g.next(); if (r.done) return r.value; }
}

// Fed banks that can't be read are none (they come back with the next run).
function fedOf(b64, n) { if (typeof b64 !== 'string') return []; try { return readBits(b64, n) || []; } catch (_) { return []; } }

// § read: returns { seed, size, land, height, clock, water, soil, forest } or { error } (never throws). Older formats are upgraded step by step;
// a save from a newer game, or a broken one, is refused so the caller starts a fresh valley instead of misreading it.
export function readSave(text, upgrades = UPGRADES, current = C.SAVE_FORMAT) {
  let s;
  try { s = JSON.parse(text); } catch (_) { return { error: 'not JSON' }; }
  if (!s || typeof s !== 'object' || !Number.isInteger(s.format)) return { error: 'no format' };
  if (s.format > current) return { error: `newer format ${s.format}` };
  while (s.format < current) {
    const up = upgrades[s.format];
    if (!up) return { error: `no upgrade from format ${s.format}` };
    try { s = up(s); } catch (_) { return { error: `upgrade from format ${s.format} failed` }; }
  }
  const size = s.size, seed = s.seed;
  if (!Number.isInteger(size) || size < 2 || !Number.isFinite(seed) || typeof s.heights !== 'string') return { error: 'bad fields' };
  let height;
  try { height = decodeHeights(s.heights, size * size); } catch (_) { height = null; }
  if (!height) return { error: 'bad heights' };
  const c = s.clock || {};
  const clock = {
    seasons: Number.isFinite(c.seasons) && c.seasons >= 0 ? c.seasons : 0,
    speed: C.SPEEDS.includes(c.speed) ? c.speed : 1,
    paused: c.paused === true,
  };
  // Water that can't be read is dropped (the valley starts dry), never a reason to lose the land.
  let water = null;
  const w = s.water;
  if (w && Number.isInteger(w.steps) && w.steps >= 0 && typeof w.depth === 'string') {
    let depth = null;
    try { depth = decodeDepth(w.depth, size * size); } catch (_) { depth = null; }
    // A flow that can't be read is none: it settles from the next steps (sim/water.js), never a reason to lose the water.
    let fx = null, fy = null;
    if (depth && typeof w.fx === 'string' && typeof w.fy === 'string') {
      try { fx = decodeHeights(w.fx, size * size, flowDown); fy = decodeHeights(w.fy, size * size, flowDown); } catch (_) { fx = fy = null; }
      if (!fx || !fy) fx = fy = null;
    }
    // Snow that can't be read is none (Snowmelt 1): the next winter lays it, never a reason to lose the water.
    let snow = null;
    if (depth && typeof w.snow === 'string') { try { snow = decodeDepth(w.snow, size * size); } catch (_) { snow = null; } }
    if (depth) water = { steps: w.steps, depth, fx, fy, snow };
  }
  // Soil that can't be read is laid afresh on the land (soil: null), like an upgraded save's.
  let soil = null;
  if (typeof s.soil === 'string') { try { soil = decodeDepth(s.soil, size * size); } catch (_) { soil = null; } }
  // Trees that can't be read are dropped (the valley is bare of trees), never a reason to lose the land.
  let forest = null;
  const f = s.forest;
  if (f && typeof f.cover === 'string' && typeof f.age === 'string' && typeof f.dead === 'string') {
    try {
      const cover = decodeBytes(f.cover, size * size, v => v / 255), age = decodeAge(f.age, size * size), dead = decodeDepth(f.dead, size * size);
      // Scars that can't be read are dropped (no fires, no scars), never a reason to lose the trees.
      let burn = null;
      if (typeof f.burn === 'string') { try { const b = decodeBytes(f.burn, size * size, v => v); burn = b && Uint8Array.from(b); } catch (_) { burn = null; } }
      // Wetlands that can't be read start again at 0 (none yet), never a reason to lose the trees.
      let wet = null;
      if (typeof f.wet === 'string') { try { const b = decodeBytes(f.wet, size * size, v => v > 127 ? v - 256 : v); wet = b && Int8Array.from(b); } catch (_) { wet = null; } }
      // Colonies that can't be read are dropped one by one (sim/beaver.js readBeavers); their dams are land, kept. A run
      // that can't be read is none (sim/salmon.js readSalmon).
      if (cover && age && dead) forest = { cover, age, dead, burn: burn || new Uint8Array(size * size), wet: wet || new Int8Array(size * size), beavers: readBeavers(f.beavers, size * size), ...readRings(f, size * size), salmon: readSalmon(f.salmon), fishInvite: readInvite(f.fishInvite, size * size),
        fishRings: readCells(f.fishRings, size * size), fed: fedOf(f.fed, size * size), stocks: readStocks(f.stocks, size * size) };
    } catch (_) { forest = null; }
    // An older save's rings (Build 141): chosen now, once, so they show at once even if it opens paused (Audit 140).
    if (forest && !Array.isArray(f.rings) && water && water.fx) yearRings(forest, { size, ...water }, height, Math.floor(water.steps / (4 * C.WATER_STEPS_PER_SEASON)));
  }
  const land = landNumber(s.land); // a land number that can't be read is the old land (only Year 1 is made from it)
  return { seed, size, land, height, clock, water, soil, forest };
}
