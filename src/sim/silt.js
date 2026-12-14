// Flood silt (spec: docs/systems/floods.md § silt, D-217). Pure: no DOM, deterministic, no randomness.
// In a wet year the swollen rivers carry fine silt from the hills beyond the valley and spread it with their water: where
// the flood stands slow beside a river (the plain, a river-fed lake), it settles as new soil. Rivers themselves run too
// fast to drop it. The more the plain rises, the less water stands on it, so a plain builds up to its banks and no more.
import * as C from '../config.js';
import { isWet } from './wetland.js';

// § near a river: 1 where a cell lies within SILT_REACH cells (square) of a river cell (season-long flow > RIVER_FLOW).
// Two passes of a running count (rows, then columns), so the cost does not grow with the reach.
function nearRiver(water, reach, buf) {
  const { size } = water, n = size * size, last = size - 1;
  const a = buf.a || (buf.a = new Uint16Array(n)), b = buf.b || (buf.b = new Uint16Array(n));
  const { fx, fy } = water, r2 = C.RIVER_FLOW * C.RIVER_FLOW; // flow squared (sim/water.js flowAt, without the root)
  for (let i = 0; i < n; i++) a[i] = fx[i] * fx[i] + fy[i] * fy[i] > r2 ? 1 : 0;
  // Rows: b[i] = rivers within reach to the left or right; then columns: a[i] = cells of b within reach above or below.
  for (let y = 0; y < size; y++) {
    const r = y * size;
    let s = 0;
    for (let x = 0; x <= Math.min(last, reach); x++) s += a[r + x];
    for (let x = 0; x < size; x++) {
      b[r + x] = s;
      if (x + reach + 1 <= last) s += a[r + x + reach + 1];
      if (x - reach >= 0) s -= a[r + x - reach];
    }
  }
  for (let x = 0; x < size; x++) {
    let s = 0;
    for (let y = 0; y <= Math.min(last, reach); y++) s += b[y * size + x] ? 1 : 0;
    for (let y = 0; y < size; y++) {
      a[y * size + x] = s;
      if (y + reach + 1 <= last) s += b[(y + reach + 1) * size + x] ? 1 : 0;
      if (y - reach >= 0) s -= b[(y - reach) * size + x] ? 1 : 0;
    }
  }
  return a;
}

// § lay: `extra` is how much harder than usual it rains this step (rain share − 1: 2 in a wet spring, 0 in an ordinary
// year); `steps` the water steps this call stands for. Each cell near a river gets
// SILT_RATE × extra / SILT_EXTRA_PER_YEAR × steps / (steps a season) × (its water / SILT_DEPTH, at most 1) × (how slow its
// water runs: 1 − flow / RIVER_FLOW), so a cell flooded slow and deep all through a wet year gets SILT_RATE.
// With `soil.siltMap` (a Float32Array) each cell's silt is also added there.
// A wetland (`wet`: forest.wet) catches WETLAND_SILT times as much (D-121: reeds slow the flood and hold what it drops).
// Nothing settles in the mouth's row (it leaves with the river) or on a cell already at the top. Returns silt laid.
export function staySilt(soil, height, water, extra, steps = 1, open = C.OPEN_EDGES, wet = null) {
  if (!(extra > 0) || !(C.SILT_RATE > 0)) return 0;
  const { size, depth, fx, fy } = water, n = size * size;
  const near = nearRiver(water, C.SILT_REACH, soil.siltBuf || (soil.siltBuf = {}));
  const k = C.SILT_RATE * extra / C.SILT_EXTRA_PER_YEAR * steps / C.WATER_STEPS_PER_SEASON;
  const end = open.bottom ? (size - 1) * size : n;
  let laid = 0;
  for (let i = 0; i < end; i++) {
    if (!near[i]) continue;
    const d = depth[i];
    if (d <= C.SILT_MIN_DEPTH) continue;
    const slow = 1 - Math.sqrt(fx[i] * fx[i] + fy[i] * fy[i]) / C.RIVER_FLOW;
    if (slow <= 0) continue;
    const s = Math.min(k * Math.min(1, d / C.SILT_DEPTH) * slow * (wet && isWet(wet[i]) ? C.WETLAND_SILT : 1), 1 - height[i]);
    if (s <= 0) continue;
    height[i] += s; soil.depth[i] += s; laid += s;
    if (soil.siltMap) soil.siltMap[i] += s; // where it settled (tests and measuring only)
    if (soil.siltYear) soil.siltYear[i] += s; // this year's, for the salmon's gravel (sim/salmon.js)
  }
  soil.silted = (soil.silted || 0) + laid;
  return laid;
}
