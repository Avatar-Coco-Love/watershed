// Links 2, floods scour the beds (spec: docs/systems/links.md B, D-255). Pure: no DOM, deterministic, no randomness.
// In a wet year the swollen rivers pick up the loose soil of their beds and carry it on down: each fast river cell
// (season-long flow over SCOUR_FLOW × RIVER_FLOW) loses a share of its bed soil (never its rock), which travels along
// the flow until the water slows (a lake, a slack reach: it settles there) or leaves the valley at the mouth. So the beds
// the wash and the bends fill are emptied again by the big floods, and the bends find a bank to cut. Soil is kept
// exactly: what leaves at the mouth is counted (water.scourOut). Nothing new to save.
import * as C from '../config.js';
import { way8 } from './meander.js';
import { laySoil, OUT } from './lay.js';

const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
const AHEAD = [0, -1, 1]; // straight on first: a tie keeps the heading
const NONE = -2, VISIT = -3; // where scoured soil goes (OUT: off the valley at the mouth): not worked out yet; on the way

// § scour: `extra` is how much harder than usual it rains this step (as sim/silt.js staySilt: 2 in a wet spring, 0 in an
// ordinary year); `steps` the water steps this call stands for. A fast river cell gives up
// SCOUR_RATE × extra / SILT_EXTRA_PER_YEAR × steps / (steps a season) of its soil, so a cell runs fast all through a wet
// year loses about SCOUR_RATE of it (compounding a little less). Returns the soil moved.
export function scourBeds(soil, height, water, extra, steps = 1, open = C.OPEN_EDGES, lay = C.SCOUR_LAY) {
  if (!(extra > 0) || !(C.SCOUR_RATE > 0)) return 0;
  const { size, fx, fy } = water, n = size * size, last = size - 1;
  const k = Math.min(1, C.SCOUR_RATE * extra / C.SILT_EXTRA_PER_YEAR * steps / C.WATER_STEPS_PER_SEASON);
  const min2 = (C.SCOUR_FLOW * C.RIVER_FLOW) ** 2;
  const fast = i => fx[i] * fx[i] + fy[i] * fy[i] > min2;
  const to = water.scourTo || (water.scourTo = new Int32Array(n));
  to.fill(NONE);
  // Where the soil from fast cell i settles: follow the flow down its channel to the first cell that is not fast;
  // off the open bottom edge it leaves; against a closed edge, or round a loop, it stays on the last fast cell.
  const path = [];
  const settle = i => {
    path.length = 0;
    let j = i, end;
    for (;;) {
      if (to[j] === VISIT) { end = path[path.length - 1]; break; } // round a loop: it stays on the last cell
      if (to[j] !== NONE) { end = to[j]; break; }
      if (!fast(j)) { end = j; break; }
      path.push(j); to[j] = VISIT;
      // On: of the three cells ahead (the heading and the ways either side), the one with the most flow, so a diagonal
      // or bending river is followed down its channel, not onto its bank.
      const w0 = way8(fx[j], fy[j]), jx = j % size, jy = (j - jx) / size;
      let x = -1, y = -1, best = -1, gone = false;
      for (const d of AHEAD) {
        const w = (w0 + d + 8) % 8, X = jx + DX[w], Y = jy + DY[w];
        if (X < 0 || Y < 0 || X > last || Y > last) { if (d === 0 && (Y > last && open.bottom || Y < 0 && open.top || X > last && open.right || X < 0 && open.left)) gone = true; continue; }
        const k = Y * size + X, f = fx[k] * fx[k] + fy[k] * fy[k];
        if (f > best) { best = f; x = X; y = Y; }
      }
      if (gone) { end = OUT; break; }
      if (x < 0) { end = j; break; }
      j = y * size + x;
    }
    for (const p of path) to[p] = end;
    return end;
  };
  // First what each fast cell gives (read before anything moves, so the order of cells changes nothing), then the moves.
  const take = water.scourTake || (water.scourTake = new Float64Array(n));
  let any = false;
  for (let i = 0; i < n; i++) {
    take[i] = 0;
    if (!fast(i) || !(soil.depth[i] > 0)) continue;
    take[i] = soil.depth[i] * k; any = true;
  }
  if (!any) return 0;
  // Then where it settles. Without `lay` (up to 0.3.131): all on the one slack cell the flow brought it to, which raises towers (B-032).
  // With `lay` (SCOUR_LAY, on since Build 131, D-316): all that comes to one slack cell is laid out over the slack water round it, what finds no room runs
  // on down the river (sim/lay.js), and what has nowhere to go stays on the beds it came from, each giving up the same share less. Kept exactly.
  const come = water.scourCome || (water.scourCome = new Float64Array(n)), ends = [];
  if (lay) come.fill(0);
  if (lay) for (let i = 0; i < n; i++) {
    if (!(take[i] > 0)) continue;
    const e = to[i] !== NONE ? to[i] : settle(i);
    if (e < 0 || e === i || fast(e)) continue;
    if (!(come[e] > 0)) ends.push(e);
    come[e] += take[i];
  }
  ends.sort((p, q) => p - q);
  const lie = ends.map(e => ({ e, left: come[e] }));
  let moved = 0, out = lie.length ? laySoil(soil, height, water, lie, fast, k => to[k] !== NONE ? to[k] : settle(k)) : 0;
  for (const { e, left } of lie) come[e] = (come[e] - left) / come[e]; // now the share that found room
  for (let i = 0; i < n; i++) {
    if (!(take[i] > 0)) continue;
    const e = to[i] !== NONE ? to[i] : settle(i);
    if (e === i || lay && e >= 0 && fast(e)) continue; // nowhere to go
    const t = lay && e >= 0 ? take[i] * come[e] : take[i];
    if (!(t > 0) || !lay && e >= 0 && height[e] + t > 1) continue; // the place it would settle is full: it stays
    height[i] -= t; soil.depth[i] -= t;
    if (e < 0) out += t;
    else if (!lay) { height[e] += t; soil.depth[e] += t; }
    moved += t;
  }
  water.scoured = (water.scoured || 0) + moved; // measuring only: soil the floods moved
  water.scourOut = (water.scourOut || 0) + out;  // ... and the share of it that left at the mouth
  return moved;
}
