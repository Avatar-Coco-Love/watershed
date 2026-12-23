// Meanders 1 and 2 (spec: docs/systems/meanders.md, D-122 slow wander, D-240, D-247). Pure: no DOM, deterministic, no randomness.
// On gentle ground a river eats the outside of each bend and builds a beach on the inside, so over decades its bends
// creep sideways; a loop whose neck is cut through is left behind as a pond (nothing extra: the water takes the short
// way downhill). Soil is kept exactly: what the outer bank loses settles by the inner bank. Nothing new to save.
import * as C from '../config.js';
import { soilFollows } from './soil.js';

// § ways: the eight neighbours, east first, turning toward the south (the map's y runs down), as render/rivers.js wayOf.
const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
const T = Math.tan(Math.PI / 8);
export function way8(vx, vy) {
  const ax = Math.abs(vx), ay = Math.abs(vy);
  if (ay <= ax * T) return vx >= 0 ? 0 : 4;
  if (ax <= ay * T) return vy >= 0 ? 2 : 6;
  return vx >= 0 ? (vy >= 0 ? 1 : 7) : (vy >= 0 ? 3 : 5);
}

// § step: after a wearing step (sim/erosion.js), with the season-long flow (fx, fy). `height` and `soil` change in place;
// with `cover` (sim/forest.js) roots slow the bank's loss and a wood loses cover as its soil goes. Returns soil moved.
// The rule, for each river cell on the outer edge of a river (a dry bank beside it) on gentle ground:
// - the bend: the river's heading MEANDER_REACH cells upstream and downstream (each the mean flow of a 3×3 block, so a
//   wide river reads as one); bend = sin of the turn between them. Its centre lies the way the heading changed.
// - the bank on the far side from the centre loses MEANDER_RATE × flow × bend of land, at most MEANDER_SHARE of its step
//   above the river: its soil first, the rock beneath at ROCK_WEAR; roots slow it (FOREST_HOLD × cover).
// - the same amount settles on the river cell nearest the inner bank, across the river toward the centre (the beach).
// - Meanders 2: the river cell at the outer edge is scoured to MEANDER_POOL below the lowest bed across the river, onto
//   the same beach, so the soil wash cannot fill the cut back in: the bend keeps travelling (D-247).
// - Build 76 trials, both off (D-250): MEANDER_BEACH caps the beach (§ carry below), MEANDER_ALONG reads the scour's bed
//   up and down the river too. Neither kept bends travelling after Year 100: the wash fills every bed (meanders.md).
export function stepMeander(water, height, rate = C.MEANDER_RATE, soil = null, cover = null, slope = C.MEANDER_SLOPE, scour = C.MEANDER_SCOUR, beach = C.MEANDER_BEACH, heap = C.MEANDER_HEAP) {
  if (!(rate > 0)) return 0;
  const { size, fx, fy } = water, n = size * size, last = size - 1, min2 = C.RIVER_FLOW * C.RIVER_FLOW, reach = C.MEANDER_REACH;
  const dh = water.mh || (water.mh = new Float64Array(n));
  dh.fill(0);
  const river = i => fx[i] * fx[i] + fy[i] * fy[i] > min2;
  const inside = (x, y) => x >= 1 && y >= 1 && x < last && y < last;
  // The heading at (x, y): the summed flow of its 3×3 block, as a unit vector (into hx, hy); false where there is none.
  let hx = 0, hy = 0;
  const heading = (x, y) => {
    let sx = 0, sy = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = (y + dy) * size + x + dx; sx += fx[k]; sy += fy[k]; }
    const m = Math.hypot(sx, sy);
    if (!(m > 0)) return false;
    hx = sx / m; hy = sy / m; return true;
  };
  // Follow the heading `reach` cells, along it (+1) or against it (−1); the cell reached, or −1 off the river.
  const follow = (x, y, sign) => {
    for (let s = 0; s < reach; s++) {
      if (!heading(x, y)) return -1;
      const w = way8(sign * hx, sign * hy);
      x += DX[w]; y += DY[w];
      if (!inside(x, y) || !river(y * size + x)) return -1;
    }
    return y * size + x;
  };
  // Build 76 (D-249): the beach stops MEANDER_POOL under the inner bank beside it; what would rise above that is carried
  // MEANDER_REACH cells down the river and laid there, so the beds do not fill and the river keeps a bank to cut.
  const carry = (px, py, wi, p) => {
    const X = px + DX[wi], Y = py + DY[wi];
    if (!inside(X, Y)) return;
    const ib = Y * size + X, over = height[p] + dh[p] - (height[ib] + dh[ib] - C.MEANDER_POOL);
    if (!(over > 0)) return;
    const d = follow(px, py, 1);
    if (d < 0 || d === p) return;
    const e = Math.min(over, dh[p] > 0 ? dh[p] : 0) * beach; // only this pass's deposit moves on
    if (e > 0 && height[d] + dh[d] + e <= 1) { dh[p] -= e; dh[d] += e; carried += e; }
  };
  // Build 122 (B-032; off, D-308): a beach laid on one cell, or a cell the bends cut all round, stands alone as a pillar. Its
  // soil over MEANDER_HEAP above all four neighbours slides off onto them, the lowest first. Kept exactly; rock stands.
  const at = k => height[k] + dh[k], around = [0, 0, 0, 0], worked = new Set(); // cells laid on, and those beside a cut
  let slid = 0;
  const slump = p => {
    if (!inside(p % size, (p - p % size) / size)) return;
    around[0] = p - 1; around[1] = p + 1; around[2] = p - size; around[3] = p + size; around.sort((a, b) => at(a) - at(b) || a - b);
    const over = at(p) - at(around[3]) - heap;
    let left = Math.min(over, soil ? soil.depth[p] + dh[p] : Infinity), k = 1;
    if (!(left > 0)) return;
    dh[p] -= left; slid += left;
    while (left > 0) { // the k lowest rise together to the next one's height
      const s = Math.min(left / k, k < 4 ? at(around[k]) - at(around[0]) : Infinity);
      for (let q = 0; q < k; q++) dh[around[q]] += s;
      left -= s * k; if (k < 4) k++;
    }
  };
  let moved = 0, net = 0, banks = 0, scoured = 0, carried = 0;
  const mc = water.meanderCut;
  for (let y = 2; y < last - 1; y++) {
    for (let x = 2; x < last - 1; x++) {
      const j = y * size + x;
      if (!river(j)) continue;
      // An edge cell: some neighbour is dry bank, higher than the river cell.
      let edge = false;
      for (let w = 0; w < 8 && !edge; w++) { const k = j + DY[w] * size + DX[w]; if (!river(k) && height[k] > height[j]) edge = true; }
      if (!edge) continue;
      const a = follow(x, y, -1), b = follow(x, y, 1);
      if (a < 0 || b < 0 || Math.abs(height[a] - height[b]) >= slope * 2 * reach) continue; // steep: a mountain stream stays in its cut
      heading(a % size, (a - a % size) / size); const ux = hx, uy = hy;
      heading(b % size, (b - b % size) / size); const vx = hx, vy = hy;
      const bend = Math.abs(ux * vy - uy * vx);
      if (bend < C.MEANDER_MIN_BEND) continue;
      heading(x, y);
      const cx = vx - ux, cy = vy - uy, along = cx * hx + cy * hy, wi = way8(cx - along * hx, cy - along * hy);
      const o = j - DY[wi] * size - DX[wi], step = height[o] - height[j] + C.MEANDER_POOL; // down to a pool below the bed
      if (river(o) || height[o] <= height[j]) continue; // the outside here is river too, or nothing to undercut
      let s = Math.min(rate * Math.sqrt(fx[j] * fx[j] + fy[j] * fy[j]) * bend, C.MEANDER_SHARE * step);
      if (cover) s *= 1 - C.FOREST_HOLD * cover[o];
      const loose = soil ? Math.max(0, soil.depth[o] + Math.min(0, dh[o])) : Infinity; // soil left after this pass's cuts
      let r = loose >= s ? s : loose + (s - loose) * C.ROCK_WEAR;
      r = Math.min(r, height[o] + dh[o]); // never below 0
      if (!(r > 0)) continue;
      if (cover && soil && cover[o] > 0 && loose > 0) { // undercut trees fall in
        const c0 = cover[o]; cover[o] *= Math.max(0, 1 - Math.min(s, loose) / loose);
        if (mc) water.meanderWood = (water.meanderWood || 0) + c0 - cover[o]; // measuring only
      }
      // Across the river toward the centre: the last river cell before the inner bank (at most 4 × reach cells).
      let px = x, py = y;
      for (let k = 0; k < 4 * reach; k++) {
        const X = px + DX[wi], Y = py + DY[wi];
        if (!inside(X, Y) || !river(Y * size + X)) break;
        px = X; py = Y;
      }
      const p = py * size + px;
      if (height[p] + dh[p] + r > 1) continue;
      // Meanders 2, the scour (D-247): the river's outer edge is kept down to MEANDER_POOL below the lowest bed across
      // the river (what the soil wash and the bank slump bring in, the flow round the bend carries to the beach).
      if (scour > 0 && p !== j) {
        let bed = Infinity, qx = x, qy = y;
        for (let k = 0; k < 4 * reach; k++) { qx += DX[wi]; qy += DY[wi]; const q = qy * size + qx; bed = Math.min(bed, height[q] + dh[q]); if (q === p) break; }
        if (C.MEANDER_ALONG > 0) bed = Math.min(bed, height[a] + dh[a], height[b] + dh[b]); // Build 76: the bed up and down the river too
        const e = (height[j] + dh[j] - Math.max(0, bed - C.MEANDER_POOL)) * scour * C.MEANDER_SHARE; // never below 0 (B-022)
        if (e > 0) {
          const bedSoil = soil ? Math.max(0, soil.depth[j] + Math.min(0, dh[j])) : Infinity, t = bedSoil >= e ? e : bedSoil + (e - bedSoil) * C.ROCK_WEAR;
          if (height[p] + dh[p] + r + t <= 1) { dh[j] -= t; dh[p] += t; moved += t; scoured += t; }
        }
      }
      dh[o] -= r; dh[p] += r; moved += r;
      if (heap > 0) for (const c of [p, o - 1, o + 1, o - size, o + size, j - 1, j + 1, j - size, j + size]) worked.add(c);
      if (beach > 0) carry(px, py, wi, p);
      if (mc) { if (!mc[o]) water.meanderStep[o] = step; mc[o] += r; banks++; } // measuring only (tools/meander-run.cjs)
    }
  }
  if (heap > 0) for (const p of worked) slump(p);
  if (mc) { water.meanderBanks = (water.meanderBanks || 0) + banks; water.meanderPasses = (water.meanderPasses || 0) + 1; }
  for (let k = 0; k < n; k++) {
    if (!dh[k]) continue;
    const h = height[k] + dh[k];
    if (soil) soilFollows(soil, h - height[k], k);
    net += h - height[k]; height[k] = h;
  }
  water.meandered = (water.meandered || 0) + moved;
  water.meanderCarried = (water.meanderCarried || 0) + carried; // measuring only: beach surplus carried downstream
  water.meanderScoured = scoured; // this pass's share from the river's outer edge (the rest: banks)
  water.meanderSlid = (water.meanderSlid || 0) + slid; // measuring only: soil that slid off lone heaps
  water.meanderNet = (water.meanderNet || 0) + net; // the land the bends made or lost: 0 but for rounding
  return moved;
}
