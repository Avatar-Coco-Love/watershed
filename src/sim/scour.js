// Links 2, floods scour the beds (spec: docs/systems/links.md B, D-255). Pure: no DOM, deterministic, no randomness.
// In a wet year the swollen rivers pick up the loose soil of their beds and carry it on down: each fast river cell
// (season-long flow over SCOUR_FLOW × RIVER_FLOW) loses a share of its bed soil (never its rock), which travels along
// the flow until the water slows (a lake, a slack reach: it settles there) or leaves the valley at the mouth. So the beds
// the wash and the bends fill are emptied again by the big floods, and the bends find a bank to cut. Soil is kept
// exactly: what leaves at the mouth is counted (water.scourOut). Nothing new to save.
import * as C from '../config.js';
import { way8 } from './meander.js';

const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
const AHEAD = [0, -1, 1]; // straight on first: a tie keeps the heading
const OUT = -1, NONE = -2, VISIT = -3; // where scoured soil goes: off the valley at the mouth; not worked out yet; on the way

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
  // Then where it settles. As built (Build 79): all on the one slack cell the flow brought it to, which raises towers (B-032).
  // With `lay` (Build 122, SCOUR_LAY, off: D-308): all that comes to one slack cell is laid over the slack water round it, and what
  // finds no room there stays on the beds it came from, each giving up the same share less. Soil is kept exactly.
  const come = water.scourCome || (water.scourCome = new Float64Array(n)), ends = [];
  if (lay) come.fill(0);
  if (lay) for (let i = 0; i < n; i++) {
    if (!(take[i] > 0)) continue;
    const e = to[i] !== NONE ? to[i] : settle(i);
    if (e < 0 || e === i) continue;
    if (!(come[e] > 0)) ends.push(e);
    come[e] += take[i];
  }
  ends.sort((p, q) => p - q);
  for (const e of ends) come[e] = layOver(soil, height, water, e, come[e], fast) / come[e]; // now the share that found room
  let moved = 0, out = 0;
  for (let i = 0; i < n; i++) {
    if (!(take[i] > 0)) continue;
    const e = to[i] !== NONE ? to[i] : settle(i);
    if (e === i) continue; // nowhere to go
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

// § lay (Build 122, B-032): `amount` of soil spread over the slack standing water joined to cell `e`, as if poured in there: it
// runs to the lowest beds and fills them level, never over the lowest dry bank round them, and never onto
// the fast river. Returns the soil laid: less than `amount` if full.
function layOver(soil, height, water, e, amount, fast) {
  const { size, depth } = water, last = size - 1, seen = water.scourSeen || (water.scourSeen = new Int32Array(size * size));
  const mark = water.scourMark = (water.scourMark || 0) + 1, heap = [], bed = [];
  const push = i => { // a heap, lowest ground first
    seen[i] = mark; let c = heap.push(i) - 1;
    while (c) { const p = (c - 1) >> 1; if (height[heap[p]] <= height[i]) break; heap[c] = heap[p]; c = p; }
    heap[c] = i;
  };
  const pop = () => {
    const top = heap[0], end = heap.pop(), m = heap.length; if (!m) return top;
    let c = 0;
    for (;;) { let k = 2 * c + 1; if (k >= m) break; if (k + 1 < m && height[heap[k + 1]] < height[heap[k]]) k++; if (height[heap[k]] >= height[end]) break; heap[c] = heap[k]; c = k; }
    heap[c] = end; return top;
  };
  // The beds of the pool, out to where the soil would fill them level: `room` is what they hold up to `level`.
  let level = -1, room = 0, top = 1;
  push(e);
  while (heap.length) {
    const i = pop(), h = height[i];
    if (i !== e && fast(i)) continue;
    if (i !== e && !(depth[i] > C.SILT_MIN_DEPTH)) { top = h; break; } // the lowest dry bank
    if (h > level) { if (bed.length) { room += (h - level) * bed.length; if (room >= amount) break; } level = h; }
    room += level - h; bed.push(i);
    const x = i % size;
    if (x > 0 && seen[i - 1] !== mark) push(i - 1);
    if (x < last && seen[i + 1] !== mark) push(i + 1);
    if (i >= size && seen[i - size] !== mark) push(i - size);
    if (i < size * last && seen[i + size] !== mark) push(i + size);
  }
  // Fill them, lowest first.
  bed.sort((p, q) => height[p] - height[q] || p - q);
  let left = amount, to = height[bed[0]], k = 0;
  while (k < bed.length && left > 0) {
    while (k < bed.length && height[bed[k]] <= to) k++;
    const next = Math.min(k < bed.length ? height[bed[k]] : 1, top), up = Math.min(next - to, left / k);
    if (!(up > 0)) break;
    to += up; left -= up * k;
    if (to >= top) break;
  }
  let laid = 0;
  for (const i of bed) { const t = to - height[i]; if (t > 0) { height[i] += t; soil.depth[i] += t; laid += t; } }
  return laid;
}
