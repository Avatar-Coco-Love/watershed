// Soil (spec: docs/systems/soil.md, D-213). Pure: no DOM, deterministic, no randomness.
// Soil is the loose top layer of the land: `height` includes it, and the rock beneath lies at height − soil. Rain washes
// it down slopes, less where tree roots hold it (sim/forest.js); rivers cut it first and lay it down where
// they slow (sim/erosion.js keeps it in step). Moisture is how wet the ground has been lately, read from the water.
import * as C from '../config.js';

// § start: deep on gentle ground, thin on steep slopes, none on cliffs (the slope is the steepest drop to a neighbour).
export function slopeAt(height, size, i) {
  const x = i % size, y = (i - x) / size, h = height[i];
  let s = 0;
  if (x > 0) s = Math.max(s, Math.abs(h - height[i - 1]));
  if (x < size - 1) s = Math.max(s, Math.abs(h - height[i + 1]));
  if (y > 0) s = Math.max(s, Math.abs(h - height[i - size]));
  if (y < size - 1) s = Math.max(s, Math.abs(h - height[i + size]));
  return s;
}
export function startSoil(height, size) {
  const depth = new Float32Array(size * size);
  for (let i = 0; i < depth.length; i++) {
    const k = Math.max(0, 1 - slopeAt(height, size, i) / C.SOIL_BARE_SLOPE);
    depth[i] = Math.min(height[i], C.SOIL_START * k);
  }
  return depth;
}
// Moisture (0 dry … 1 soaked) as the water stands now: a fresh valley or a loaded save starts from today's water.
export const wetness = d => Math.min(1, d / C.SOIL_WET_DEPTH);
// `depth` a saved soil depth (or null: start it from the land); `water` a water depth to start the moisture from.
export function makeSoil(height, size, depth = null, water = null) {
  const soil = { size, depth: depth && depth.length === size * size ? Float32Array.from(depth) : startSoil(height, size), moist: new Float32Array(size * size), washed: 0, out: 0 };
  if (water) for (let i = 0; i < soil.moist.length; i++) soil.moist[i] = wetness(water[i]);
  fitSoil(soil, height);
  return soil;
}
// Soil can never be thicker than the land is high (after a stroke lowers it, say): the brush moves the rock (Q-017 a).
export function fitSoil(soil, height) {
  const d = soil.depth;
  for (let i = 0; i < d.length; i++) if (d[i] > height[i]) d[i] = height[i];
}

// § wash: rain carries soil from each cell to each lower neighbour, SOIL_WASH_RATE × rain × drop, at most
// SOIL_WASH_MAX_SHARE of the drop, and never more than the cell holds (bare rock gives nothing). `rain` is the step's rain
// as a share of the usual spring rain (3 in a wet spring). Kept exactly, apart from what reaches the mouth's row
// (it leaves with the river, as in erosion). Also eases the moisture toward the water now on each cell. With `cover`
// (sim/forest.js), roots hold the soil (the wash out of a cell × (1 − FOREST_HOLD × cover)) and shade keeps the ground
// at least FOREST_SHADE × cover moist.
export function stepWash(soil, height, waterDepth, rain, steps = 1, open = C.OPEN_EDGES, cover = null) {
  const { size, depth, moist } = soil, n = size * size, last = size - 1;
  const rate = C.SOIL_WASH_RATE * rain * steps, cap = C.SOIL_WASH_MAX_SHARE;
  const dh = soil.dh || (soil.dh = new Float64Array(n));
  dh.fill(0);
  let moved = 0, left = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, have = depth[i];
      if (have <= 0) continue;
      const h = height[i];
      const dR = x < last ? h - height[i + 1] : 0, dL = x > 0 ? h - height[i - 1] : 0;
      const dD = y < last ? h - height[i + size] : 0, dU = y > 0 ? h - height[i - size] : 0;
      const r = cover ? rate * (1 - C.FOREST_HOLD * cover[i]) : rate;
      const s = d => d > 0 ? Math.min(r * d, cap * d) : 0;
      let sR = s(dR), sL = s(dL), sD = s(dD), sU = s(dU), sum = sR + sL + sD + sU;
      if (!sum) continue;
      if (sum > have) { const k = have / sum; sR *= k; sL *= k; sD *= k; sU *= k; sum = have; }
      dh[i] -= sum; moved += sum;
      if (sR) dh[i + 1] += sR; if (sL) dh[i - 1] += sL; if (sD) dh[i + size] += sD; if (sU) dh[i - size] += sU;
    }
  }
  if (open.bottom) for (let i = last * size; i < n; i++) if (dh[i] > 0) { left += dh[i]; dh[i] = 0; }
  const ease = Math.min(1, steps / C.WATER_STEPS_PER_SEASON);
  for (let i = 0; i < n; i++) {
    if (dh[i]) { height[i] += dh[i]; depth[i] = Math.max(0, depth[i] + dh[i]); }
    const wet = cover ? Math.max(wetness(waterDepth[i]), C.FOREST_SHADE * cover[i]) : wetness(waterDepth[i]);
    moist[i] += (wet - moist[i]) * ease;
  }
  soil.washed += moved; soil.out += left;
  return moved;
}

// § rivers: erosion's change to the land is soil first: a cut takes soil, then rock; a deposit is new soil.
export function soilFollows(soil, dh, i) {
  const d = soil.depth[i] + dh;
  soil.depth[i] = d > 0 ? d : 0;
}

// § reading: the share of the valley that is bare rock, thin soil, and deep soil (the soil sheet's three steps).
export function soilStep(d) { return d < C.SOIL_BARE ? 0 : d < C.SOIL_DEEP ? 1 : 2; }
export function soilShares(soil) {
  const c = [0, 0, 0];
  for (const d of soil.depth) c[soilStep(d)]++;
  const n = soil.depth.length;
  return { bare: c[0] / n, thin: c[1] / n, deep: c[2] / n };
}
