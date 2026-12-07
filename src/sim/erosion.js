// Rivers erode and deposit (spec: docs/systems/water.md § erosion, D-211). Pure: no DOM, deterministic, no randomness.
// Stateless "stream power": each step, soil moves from a cell to each lower neighbour in proportion to the water running
// that way (above a trickle) times the drop in the land. Fast water on a steep cell carries soil off; where the ground
// flattens or the water slows (a lake, the valley floor) more arrives than leaves, so it settles. Soil is kept exactly,
// apart from what the river carries out of the open mouth. Nothing extra to save: the land itself is the record.
import * as C from '../config.js';
import { soilFollows } from './soil.js';

// § step: `water` after stepWater (its four outflows this step), `height` changed in place. Returns soil moved this step.
// With `soil` (sim/soil.js), the change is soil first: a cut takes the soil, then the rock (ROCK_WEAR as fast); a
// deposit is new soil.
export function stepErosion(water, height, rate = C.EROSION_RATE, open = C.OPEN_EDGES, spread = C.EROSION_SPREAD, soil = null, rock = C.ROCK_WEAR) {
  const { size, out } = water, [oR, oD, oL, oU] = out, n = size * size, last = size - 1;
  const min = C.EROSION_MIN_FLOW, cap = C.EROSION_MAX_SHARE;
  const dh = water.dh || (water.dh = new Float64Array(n)), dh2 = water.dh2 || (water.dh2 = new Float64Array(n));
  dh.fill(0);
  let moved = 0, left = 0;
  // Soil a cell sends toward a neighbour: rate × (water that way − the trickle) × the drop, at most `cap` of the drop
  // (so no step can dig a cell below the neighbour it feeds, which keeps the land from rippling).
  const send = (q, drop) => {
    if (q <= min || drop <= 0) return 0;
    return Math.min(rate * (q - min) * drop, cap * drop);
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (oR[i] <= min && oD[i] <= min && oL[i] <= min && oU[i] <= min) continue; // most cells: a trickle at most
      const h = height[i];
      // Rock wears more slowly than soil (erosion.md § rock): the cut takes the cell's soil at the full rate, and what
      // it would take beyond that, from the rock beneath, only ROCK_WEAR as fast. Without soil, all land wears alike.
      let loose = soil ? soil.depth[i] : Infinity;
      const wear = s => {
        if (!s || loose >= s) { loose -= s; return s; }
        const r = loose + (s - loose) * rock;
        loose = 0;
        return r;
      };
      let s;
      if (x < last && (s = wear(send(oR[i], h - height[i + 1])))) { dh[i] -= s; dh[i + 1] += s; moved += s; }
      if (x > 0 && (s = wear(send(oL[i], h - height[i - 1])))) { dh[i] -= s; dh[i - 1] += s; moved += s; }
      if (y > 0 && (s = wear(send(oU[i], h - height[i - size])))) { dh[i] -= s; dh[i - size] += s; moved += s; }
      if (y < last && (s = wear(send(oD[i], h - height[i + size])))) { dh[i] -= s; dh[i + size] += s; moved += s; }
    }
  }
  // Spread each cell's change a little to its four neighbours (soil slumps into a fresh cut, a deposit slides off its
  // own heap): without it, sheet flow down a steep wall cut one-cell rills side by side, a comb on every contour line.
  // Kept exactly: a share meant for a cell beyond the edge stays home.
  if (spread > 0) {
    dh2.fill(0);
    const q = spread / 4;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, v = dh[i];
        if (!v) continue;
        const s = v * q;
        let stay = v - 4 * s;
        if (x < last) dh2[i + 1] += s; else stay += s;
        if (x > 0) dh2[i - 1] += s; else stay += s;
        if (y < last) dh2[i + size] += s; else stay += s;
        if (y > 0) dh2[i - size] += s; else stay += s;
        dh2[i] += stay;
      }
    }
    dh.set(dh2);
  }
  // The open mouth (OPEN_EDGES, Q-007) is the valley's base level: soil that settles in its row is carried out of the
  // valley with the river, so the mouth neither silts up nor digs itself down (that ran away: the mouth fell to 0).
  if (open.bottom) for (let i = last * size; i < n; i++) if (dh[i] > 0) { left += dh[i]; dh[i] = 0; }
  for (let i = 0; i < n; i++) {
    if (!dh[i]) continue;
    const h = Math.min(1, Math.max(0, height[i] + dh[i]));
    if (soil) soilFollows(soil, h - height[i], i);
    height[i] = h;
  }
  water.soilOut = (water.soilOut || 0) + left;
  water.soilMoved = (water.soilMoved || 0) + moved;
  return moved;
}

// § reading the land: the boxes of CONTOUR_CHUNK-sized blocks where `a` and `b` differ by more than `eps` somewhere, so
// only those are redrawn.
export function changedBoxes(a, b, size, chunk = C.CONTOUR_CHUNK, eps = 0) {
  const per = Math.ceil(size / chunk), hit = new Uint8Array(per * per), boxes = [];
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > eps) hit[Math.floor(i / size / chunk) * per + Math.floor((i % size) / chunk)] = 1;
  for (let k = 0; k < hit.length; k++) {
    if (!hit[k]) continue;
    const x0 = (k % per) * chunk, y0 = Math.floor(k / per) * chunk;
    boxes.push({ x0, y0, x1: Math.min(size - 1, x0 + chunk - 1), y1: Math.min(size - 1, y0 + chunk - 1) });
  }
  return boxes;
}
