// Forest (spec: docs/systems/forest.md, Forest 1). Pure: no DOM, deterministic, no randomness yet (spread, Forest 2,
// will draw with its own salt). Trees the player plants on soil: they grow once a season, their roots hold the soil
// against the rain (sim/soil.js reads `cover` in its wash) and their shade keeps the ground moist; open water drowns
// them into deadwood. The Worker owns the forest with the soil; a Plant stroke reaches it as dabs (sim/worker.js).
import * as C from '../config.js';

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

// § reading: the share of the valley under any trees (cover ≥ FOREST_MARK_MIN, what the map marks) and under a closed
// canopy (≥ 0.8), and the mean cover.
export function forestShares(forest) {
  let any = 0, closed = 0, sum = 0;
  for (const c of forest.cover) { if (c >= C.FOREST_MARK_MIN) any++; if (c >= 0.8) closed++; sum += c; }
  const n = forest.cover.length;
  return { wooded: any / n, closed: closed / n, mean: sum / n };
}
