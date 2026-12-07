// Water as "virtual pipes" (D-206, spec: docs/systems/water.md). Pure: no DOM, deterministic, no randomness yet.
// Build 6 ships only the step itself, as the stand-in the performance budget measures (D-207). Rain by season,
// saving and drawing come with Water 1 (Build 7).
import * as C from '../config.js';

// § state: depth per cell plus four outflows (right, down, left, up), the same size and order as terrain.height.
export function makeWater(size) {
  const n = size * size, f = () => new Float32Array(n);
  return { size, depth: f(), out: [f(), f(), f(), f()], rainIn: 0, evaporated: 0, outflow: 0 };
}

// Total water in the valley (summed in double precision, for the mass-balance check).
export function waterTotal(water) {
  let s = 0; for (const d of water.depth) s += d; return s;
}

// § step: rain on every cell, push water downhill along the drop in water surface, then evaporate.
// Only the bottom edge is open (the mouth, Q-007 a); the other three edges are walls.
export function stepWater(water, height, rain = 0, evaporation = 0) {
  const { size, depth, out } = water, [oR, oD, oL, oU] = out, n = size * size;
  const keep = C.PIPE_KEEP, rate = C.PIPE_RATE;
  if (rain > 0) { for (let i = 0; i < n; i++) depth[i] += rain; water.rainIn += rain * n; }
  // Outflows: keep part of last step's flow, add more where the neighbour's surface is lower; never more than held.
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, d = depth[i], s = height[i] + d;
      let r = 0, dn = 0, l = 0, u = 0;
      if (d > 0) {
        if (x < size - 1) r = Math.max(0, oR[i] * keep + rate * (s - height[i + 1] - depth[i + 1]));
        if (x > 0) l = Math.max(0, oL[i] * keep + rate * (s - height[i - 1] - depth[i - 1]));
        if (y > 0) u = Math.max(0, oU[i] * keep + rate * (s - height[i - size] - depth[i - size]));
        // The mouth: below the bottom row the ground keeps falling at the same slope as the last step down.
        dn = y < size - 1 ? Math.max(0, oD[i] * keep + rate * (s - height[i + size] - depth[i + size]))
          : Math.max(0, oD[i] * keep + rate * d);
        const sum = r + dn + l + u;
        if (sum > d) { const k = d / sum; r *= k; dn *= k; l *= k; u *= k; }
      }
      oR[i] = r; oD[i] = dn; oL[i] = l; oU[i] = u;
    }
  }
  // Apply: each cell loses its outflows and gains its neighbours' outflows toward it.
  let left = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      let gain = 0;
      if (x > 0) gain += oR[i - 1];
      if (x < size - 1) gain += oL[i + 1];
      if (y > 0) gain += oD[i - size];
      if (y < size - 1) gain += oU[i + size];
      else left += oD[i];
      depth[i] = Math.max(0, depth[i] - oR[i] - oD[i] - oL[i] - oU[i] + gain);
    }
  }
  water.outflow += left;
  if (evaporation > 0) {
    let gone = 0;
    for (let i = 0; i < n; i++) { const e = depth[i] * evaporation; depth[i] -= e; gone += e; }
    water.evaporated += gone;
  }
  return water;
}
