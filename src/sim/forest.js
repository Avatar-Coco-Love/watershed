// Forest (spec: docs/systems/forest.md, Forests 1 and 2). Pure: no DOM, deterministic and seeded (spread and death draw
// with their own salts). Trees the player plants on soil: they grow once a season, their roots hold the soil
// against the rain (sim/soil.js reads `cover` in its wash) and their shade keeps the ground moist; open water drowns
// them into deadwood. Once a year a wood seeds its edge, old stands thin, and deadwood rots into soil.
// The Worker owns the forest with the soil; a Plant stroke reaches it as dabs (sim/worker.js).
import * as C from '../config.js';
import { hashStart, hashMore } from './rng.js';
import { makeWet, isWet } from './wetland.js';
import { readBeavers, readInvite } from './beaver.js';
import { readSalmon } from './salmon.js';
import { readStocks } from './stock.js';

const SALT_SPREAD = 801, SALT_DIE = 802, SALT_DROUGHT = 803;

// § state per cell: cover 0 (none) to 1 (closed canopy), the stand's age in years (cover-weighted when stands mix),
// deadwood on the ground in soil-depth units, `burn` (sim/fire.js: burning, or years since a fire) and `wet` (sim/wetland.js:
// soaked years, signed), `beavers` (sim/beaver.js: the colonies), `invite` (a site invited, or −1) and `rings` (the
// sites one could be invited to, not saved), `salmon` (sim/salmon.js: the run; `gravel` and `share` for its chevrons, not saved; Salmon 2:
// `fishInvite` a salmon ring invited or −1, `fishRings` and `fed` cells, saved from Audit 70). A new valley has no trees, wetlands or beavers.
export function makeForest(size, saved = null) {
  const n = size * size, f = a => a && a.length === n ? Float32Array.from(a) : new Float32Array(n);
  const b = saved && saved.burn && saved.burn.length === n ? Uint8Array.from(saved.burn) : new Uint8Array(n); // sim/fire.js
  return { size, cover: f(saved && saved.cover), age: f(saved && saved.age), dead: f(saved && saved.dead), burn: b, wet: makeWet(n, saved && saved.wet),
    beavers: readBeavers(saved && saved.beavers, n), invite: readInvite(saved && saved.invite, n), rings: [], drowned: 0, // sim/beaver.js
    salmon: readSalmon(saved && saved.salmon), gravel: [], share: 0, need: '', // sim/salmon.js (need: Build 108, not saved)
    fishInvite: readInvite(saved && saved.fishInvite, n), fishRings: cellsOf(saved && saved.fishRings, n), fed: cellsOf(saved && saved.fed, n),
    stocks: readStocks(saved && saved.stocks, n), fishSpots: [], fishPale: [], room: -1, stockNews: '' }; // Salmon 2: the ring invited, the rings, the banks fed (kept from Audit 70); sim/stock.js, room: spawners the gravel holds, −1 not known yet
}
const cellsOf = (a, n) => (Array.isArray(a) || ArrayBuffer.isView(a) ? Array.from(a).filter(c => Number.isInteger(c) && c >= 0 && c < n) : []);
// Water this deep or more is open water: saplings won't take there and grown trees drown.
export const drownDepth = () => C.SOIL_WET_DEPTH * 4;
// Can a sapling take on this cell? Only on soil, not under open water, and not on a wetland (`wet`: forest.wet; D-121).
// `whyNot` says which of the three it is, '' when one can: 'water' (or marsh; before rock, so a bare lake bed is water) or 'rock'.
export const whyNot = (soil, water, i, wet = null) => (water && water[i] >= drownDepth()) || (wet && isWet(wet[i])) ? 'water' : soil[i] >= C.SOIL_BARE ? '' : 'rock';
export const canTake = (soil, water, i, wet = null) => whyNot(soil, water, i, wet) === '';

// § planting (Q-018 a placeholder): a soft round brush, like the land brush. Each dab raises cover by `amount` × a
// sapling at the centre (fading to nothing at the edge), never past FOREST_SAPLING; the new growth is age 0,
// so a cell's age is the cover-weighted mix. A negative amount clears (Build 114): every tree in the ring is taken away,
// leaving no deadwood. Returns the changed cell box, or null.
const smooth = t => t * t * (3 - 2 * t);
export function plantDab(forest, soil, water, cx, cy, radius, amount) {
  const { size, cover, age } = forest;
  const x0 = Math.max(0, Math.ceil(cx - radius)), x1 = Math.min(size - 1, Math.floor(cx + radius));
  const y0 = Math.max(0, Math.ceil(cy - radius)), y1 = Math.min(size - 1, Math.floor(cy + radius));
  if (x0 > x1 || y0 > y1 || !amount) return null;
  let box = null;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy) / radius, i = y * size + x, c = cover[i];
      if (amount < 0) {
        if (d >= 1 || !(c > 0)) continue;
        cover[i] = 0; age[i] = 0;
        box = box ? { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x), y1: Math.max(box.y1, y) } : { x0: x, y0: y, x1: x, y1: y };
        continue;
      }
      if (d >= 1 || c >= C.FOREST_SAPLING || !canTake(soil, water, i, forest.wet)) continue;
      const add = Math.min(C.FOREST_SAPLING - c, C.FOREST_SAPLING * amount * (1 - smooth(d)));
      if (!(add > 0)) continue;
      cover[i] = c + add; age[i] = age[i] * c / cover[i];
      box = box ? { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x), y1: Math.max(box.y1, y) } : { x0: x, y0: y, x1: x, y1: y };
    }
  }
  return box;
}

// § a season: grow (logistic, slower on thin, dry soil), age a quarter year, and drown under open water.
// `soil` is sim/soil.js's { depth, moist }; `water` the water depth now. Kept exactly: what drowns becomes deadwood.
export function stepForest(forest, soil, water) {
  const { cover, age, dead } = forest, { depth, moist } = soil, n = cover.length, deep = drownDepth();
  let drowned = 0;
  for (let i = 0; i < n; i++) {
    let c = cover[i];
    if (!(c > 0)) continue;
    if (water && water[i] >= deep) {
      const lost = c * C.FOREST_DROWN;
      c -= lost; dead[i] += lost * C.FOREST_WOOD; drowned += lost;
    } else {
      const fit = (0.5 + 0.5 * moist[i]) * Math.min(1, depth[i] / C.SOIL_DEEP);
      c += C.FOREST_GROW * c * (1 - c) * fit;
    }
    if (c < C.FOREST_GONE) { dead[i] += c * C.FOREST_WOOD; c = 0; age[i] = 0; } else age[i] += 0.25;
    cover[i] = Math.min(1, c);
  }
  forest.drowned += drowned;
  return forest;
}

// § a year (Forest 2), at the end of each year's last season: spread, age and death, deadwood into soil.
// `soil` { depth }, `height` the land (deadwood that rots raises it, as soil does), `water` the depth now, `year` the
// year just ended. Every draw is seeded from (seed, salt, year, cell), so batching and order never change the valley.
// Fast path (Build 24, D-220): the draws' shared start (seed, salt, year) is hashed once a year, the 4 neighbours are
// unrolled, and age, death and rot visit only the cells with trees or deadwood (listed during the spread pass). The
// valley comes out bit for bit as before: tests/forest3.test.cjs runs the plain version beside it.
let live = new Int32Array(0); // scratch: the cells with cover or deadwood this year (the Worker's own copy)
// Seeder i (cover c; hs the year's spread hash) seeds neighbour j (below a sapling's cover) in direction d: 1 if a
// sapling took, else 0. A fire scar under FIRE_RESEED_YEARS years (burn 2 to 1 + that) takes seed FIRE_RESEED times as
// readily (Fire 2, systems/fire.md § what a burn leaves: ash and light).
const scarAt = (burn, j) => burn !== null && burn[j] >= 2 && burn[j] < 2 + C.FIRE_RESEED_YEARS;
function sow(cover, age, depth, water, deep, j, hs, i, d, c, burn, wet) {
  if (!(depth[j] >= C.SOIL_BARE) || (water && water[j] >= deep) || (wet && isWet(wet[j]))) return 0;
  if ((hashMore(hashMore(hs, i), d) >>> 0) / 4294967296 >= C.FOREST_SPREAD * c * (scarAt(burn, j) ? C.FIRE_RESEED : 1)) return 0;
  const was = cover[j]; cover[j] = C.FOREST_SAPLING; age[j] = age[j] * was / C.FOREST_SAPLING;
  return 1;
}
export function yearForest(forest, soil, height, water, seed, year) {
  const { size, cover, age, dead } = forest, depth = soil.depth, n = size * size, burn = forest.burn || null, wet = forest.wet || null;
  const SAP = C.FOREST_SAPLING, SEED = C.FOREST_SEED_COVER, OLD = C.FOREST_OLD, DIE = C.FOREST_DIE;
  const FALL = C.FOREST_FALL, WOOD = C.FOREST_WOOD, ROT = C.FOREST_ROT, deep = drownDepth();
  if (live.length < n) live = new Int32Array(n);
  // § spread: a wood (cover ≥ FOREST_SEED_COVER) seeds each of its 4 neighbours with soil and no water, with chance
  // FOREST_SPREAD × its cover (never onto a wetland, D-121); a seeded neighbour gets a sapling (age 0, mixed in) if it had less. A seeded cell is
  // never a seeder the same year (a sapling is far below FOREST_SEED_COVER), so the order of cells never matters.
  // A neighbour newly seeded from bare ground needs no age, death or rot this year (age 0, no deadwood), so the list
  // of living cells made here is complete.
  const hs = hashStart(seed, SALT_SPREAD, year), hd = hashStart(seed, SALT_DIE, year);
  let seeded = 0, k = 0;
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++, i++) {
      const c = cover[i];
      if (!(c > 0) && !(dead[i] > 0)) continue;
      live[k++] = i;
      if (!(c >= SEED)) continue;
      if (x < size - 1 && !(cover[i + 1] >= SAP)) seeded += sow(cover, age, depth, water, deep, i + 1, hs, i, 0, c, burn, wet);
      if (x > 0 && !(cover[i - 1] >= SAP)) seeded += sow(cover, age, depth, water, deep, i - 1, hs, i, 1, c, burn, wet);
      if (y < size - 1 && !(cover[i + size] >= SAP)) seeded += sow(cover, age, depth, water, deep, i + size, hs, i, 2, c, burn, wet);
      if (y > 0 && !(cover[i - size] >= SAP)) seeded += sow(cover, age, depth, water, deep, i - size, hs, i, 3, c, burn, wet);
    }
  }
  // § age and death: past FOREST_OLD an old stand falls in gaps: each year, by a seeded draw per cell and year, it loses
  // FOREST_FALL of its cover with chance FOREST_DIE × (age / FOREST_OLD) / FOREST_FALL, so on average FOREST_DIE × (age /
  // FOREST_OLD) a year, rising with age. What falls becomes deadwood; young trees take the gap at once (age 0, mixed in),
  // so the cell's age drops and it regrows: an old wood renews itself in patches, not all at once.
  // § rot: a share FOREST_ROT of the deadwood becomes soil (and land height) on its cell. Both kept exactly.
  let died = 0, rotted = 0;
  for (let q = 0; q < k; q++) {
    const i = live[q], ci = cover[i];
    if (ci > 0 && age[i] > OLD && (hashMore(hd, i) >>> 0) / 4294967296 < DIE * age[i] / OLD / FALL) {
      const lost = ci * FALL;
      cover[i] = ci - lost; age[i] *= 1 - FALL; dead[i] += lost * WOOD; died += lost;
    }
    const dw = dead[i];
    if (dw > 0) {
      const r = dw < 1e-9 ? dw : dw * ROT;
      dead[i] = dw - r; depth[i] += r; if (height) height[i] += r; rotted += r;
    }
  }
  forest.seeded = (forest.seeded || 0) + seeded; forest.died = (forest.died || 0) + died; forest.rotted = (forest.rotted || 0) + rotted;
  return forest;
}

// § drought (Links 3, systems/links.md C, D-257): at the start of the summer of a dry year that follows a dry year (the
// caller checks the years), each young stand (younger than DROUGHT_YOUNG years) on dry ground (moisture under DROUGHT_DRY)
// dies outright with chance DROUGHT_KILL × (1 − moisture / DROUGHT_DRY). The draw is shared by a patch of DROUGHT_PATCH ×
// DROUGHT_PATCH cells (seeded per patch and year), so a stand dies in patches the map can show, driest cells first.
// Its trees stand dead: DROUGHT_SNAG times the deadwood a fallen stand leaves, dry fuel for the summer's fires, then soil as
// it rots; the gap reseeds from the woods around it. A closed canopy keeps its floor damp (shade), so sparse saplings die
// first and old woods never do. Returns the cover lost.
export function droughtForest(forest, soil, seed, year) {
  const { size, cover, age, dead } = forest, moist = soil.moist, DRY = C.DROUGHT_DRY, P = C.DROUGHT_PATCH;
  const hs = hashStart(seed, SALT_DROUGHT, year), wood = C.FOREST_WOOD * C.DROUGHT_SNAG, pw = Math.ceil(size / P);
  let lost = 0, cells = 0;
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++, i++) {
      const c = cover[i];
      if (!(c > 0) || !(age[i] < C.DROUGHT_YOUNG) || !(moist[i] < DRY)) continue;
      if ((hashMore(hs, Math.floor(y / P) * pw + Math.floor(x / P)) >>> 0) / 4294967296 >= C.DROUGHT_KILL * (1 - moist[i] / DRY)) continue;
      dead[i] += c * wood; cover[i] = 0; age[i] = 0; lost += c; cells++;
    }
  }
  forest.parched = (forest.parched || 0) + lost; forest.parchedCells = cells;
  return lost;
}

// § reading: the share of the valley under any trees (cover ≥ FOREST_MARK_MIN, what the map marks) and under a closed
// canopy (≥ 0.8), and the mean cover.
export function forestShares(forest) {
  let any = 0, closed = 0, sum = 0;
  for (const c of forest.cover) { if (c >= C.FOREST_MARK_MIN) any++; if (c >= 0.8) closed++; sum += c; }
  const n = forest.cover.length;
  return { wooded: any / n, closed: closed / n, mean: sum / n };
}
