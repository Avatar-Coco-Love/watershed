// Forest (spec: docs/systems/forest.md, Forests 1 and 2). Pure: no DOM, deterministic and seeded (spread and death draw
// with their own salts). Trees the player plants on soil: they grow once a season, their roots hold the soil
// against the rain (sim/soil.js reads `cover` in its wash) and their shade keeps the ground moist; open water drowns
// them into deadwood. Once a year a wood seeds its edge, old stands thin, and deadwood rots into soil.
// The Worker owns the forest with the soil; a Plant stroke reaches it as dabs (sim/worker.js).
import * as C from '../config.js';
import { hash32 } from './rng.js';

const SALT_SPREAD = 801, SALT_DIE = 802;

// § state per cell: cover 0 (none) to 1 (closed canopy), the stand's age in years (cover-weighted when stands mix),
// and deadwood on the ground in soil-depth units. A new valley has no trees.
export function makeForest(size, saved = null) {
  const n = size * size, f = a => a && a.length === n ? Float32Array.from(a) : new Float32Array(n);
  return { size, cover: f(saved && saved.cover), age: f(saved && saved.age), dead: f(saved && saved.dead), drowned: 0 };
}
// Water this deep or more is open water: saplings won't take there and grown trees drown.
export const drownDepth = () => C.SOIL_WET_DEPTH * 4;
// Can a sapling take on this cell? Only on soil, and not under open water.
export const canTake = (soil, water, i) => soil[i] >= C.SOIL_BARE && !(water && water[i] >= drownDepth());

// § planting (Q-018 a placeholder): a soft round brush, like the land brush. Each dab raises cover by `amount` × a
// sapling at the centre (fading to nothing at the edge), never past FOREST_SAPLING; the new growth is age 0,
// so a cell's age is the cover-weighted mix. Returns the changed cell box, or null.
const smooth = t => t * t * (3 - 2 * t);
export function plantDab(forest, soil, water, cx, cy, radius, amount) {
  const { size, cover, age } = forest;
  const x0 = Math.max(0, Math.ceil(cx - radius)), x1 = Math.min(size - 1, Math.floor(cx + radius));
  const y0 = Math.max(0, Math.ceil(cy - radius)), y1 = Math.min(size - 1, Math.floor(cy + radius));
  if (x0 > x1 || y0 > y1 || !(amount > 0)) return null;
  let box = null;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy) / radius, i = y * size + x, c = cover[i];
      if (d >= 1 || c >= C.FOREST_SAPLING || !canTake(soil, water, i)) continue;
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
export function yearForest(forest, soil, height, water, seed, year) {
  const { size, cover, age, dead } = forest, depth = soil.depth, n = size * size;
  // § spread: a wood (cover ≥ FOREST_SEED_COVER) seeds each of its 4 neighbours with soil and no water, with chance
  // FOREST_SPREAD × its cover; a seeded neighbour gets a sapling (age 0, mixed in) if it had less. A seeded cell is
  // never a seeder the same year (a sapling is far below FOREST_SEED_COVER), so the order of cells never matters.
  let seeded = 0;
  for (let i = 0; i < n; i++) {
    const c = cover[i];
    if (!(c >= C.FOREST_SEED_COVER)) continue;
    const x = i % size;
    for (let d = 0; d < 4; d++) {
      const j = d === 0 ? (x < size - 1 ? i + 1 : -1) : d === 1 ? (x > 0 ? i - 1 : -1) : d === 2 ? i + size : i - size;
      if (j < 0 || j >= n || cover[j] >= C.FOREST_SAPLING || !canTake(depth, water, j)) continue;
      if (hash32(seed, SALT_SPREAD, year, i, d) / 4294967296 >= C.FOREST_SPREAD * c) continue;
      const was = cover[j]; cover[j] = C.FOREST_SAPLING; age[j] = age[j] * was / C.FOREST_SAPLING; seeded++;
    }
  }
  // § age and death: past FOREST_OLD an old stand falls in gaps: each year, by a seeded draw per cell and year, it loses
  // FOREST_FALL of its cover with chance FOREST_DIE × (age / FOREST_OLD) / FOREST_FALL, so on average FOREST_DIE × (age /
  // FOREST_OLD) a year, rising with age. What falls becomes deadwood; young trees take the gap at once (age 0, mixed in),
  // so the cell's age drops and it regrows: an old wood renews itself in patches, not all at once.
  // § rot: a share FOREST_ROT of the deadwood becomes soil (and land height) on its cell. Both kept exactly.
  let died = 0, rotted = 0;
  for (let i = 0; i < n; i++) {
    const c = cover[i];
    if (c > 0 && age[i] > C.FOREST_OLD && hash32(seed, SALT_DIE, year, i) / 4294967296 < C.FOREST_DIE * age[i] / C.FOREST_OLD / C.FOREST_FALL) {
      const lost = c * C.FOREST_FALL;
      cover[i] = c - lost; age[i] *= 1 - C.FOREST_FALL; dead[i] += lost * C.FOREST_WOOD; died += lost;
    }
    const dw = dead[i];
    if (dw > 0) {
      const r = dw < 1e-9 ? dw : dw * C.FOREST_ROT;
      dead[i] = dw - r; depth[i] += r; if (height) height[i] += r; rotted += r;
    }
  }
  forest.seeded = (forest.seeded || 0) + seeded; forest.died = (forest.died || 0) + died; forest.rotted = (forest.rotted || 0) + rotted;
  return forest;
}

// § reading: the share of the valley under any trees (cover ≥ FOREST_MARK_MIN, what the map marks) and under a closed
// canopy (≥ 0.8), and the mean cover.
export function forestShares(forest) {
  let any = 0, closed = 0, sum = 0;
  for (const c of forest.cover) { if (c >= C.FOREST_MARK_MIN) any++; if (c >= 0.8) closed++; sum += c; }
  const n = forest.cover.length;
  return { wooded: any / n, closed: closed / n, mean: sum / n };
}
