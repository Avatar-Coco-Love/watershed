// Where the soil the floods bring comes to rest (B-032, Build 124; spec: docs/systems/erosion.md § towers). Pure: no DOM,
// deterministic, no randomness, soil kept exactly. sim/scour.js brings the soil; nothing here is saved.
import * as C from '../config.js';

const DX = [1, 0, -1, 0, 1, -1, -1, 1], DY = [0, 1, 0, -1, 1, 1, -1, -1]; // the four sides, then the corners
export const OUT = -1; // off the valley at the mouth

// § lay: for one flood step. `ends` lists the soil the rivers bring: { e, left }, `left` of it to the slack cell `e`. `fast(i)` tells
// the fast river cells; `settle(i)` where the soil from one of them comes to rest (OUT: the mouth). SCOUR_FAN_SHARE of what comes is
// laid as a delta, highest at `e` and falling SCOUR_FAN a cell outward, at most SCOUR_FAN_REACH cells; the rest fills the lowest beds of
// that slack water, level. What finds no room runs on with the river: out by the strongest outlet, down to the next slack water, and so
// on, or out at the mouth. Each `left` is then what found no room anywhere; returns what left the valley. The water stands still
// meanwhile, so each stretch of slack water is mapped once, and its lowest beds are filled once a round.
export function laySoil(soil, height, water, ends, fast, settle) {
  const { size, depth, fx, fy } = water, last = size - 1, n = size * size;
  const buf = water.layBuf || (water.layBuf = { pool: new Int32Array(n), at: new Int32Array(n), reach: new Int32Array(n) });
  const { pool: poolOf, at, reach: reachOf } = buf, pools = [null], reaches = [null];
  poolOf.fill(0); reachOf.fill(0);
  const wet = k => depth[k] > C.SILT_MIN_DEPTH && !fast(k);
  // The cells joined to `e` side to side (`ways` 4) or also corner to corner (8), `each` called for every neighbour that is not one.
  const spread = (e, mark, id, ways, each) => {
    const cells = [e]; mark[e] = id;
    for (let q = 0; q < cells.length; q++) {
      const i = cells[q], x = i % size, y = (i - x) / size;
      for (let w = 0; w < ways; w++) {
        const X = x + DX[w], Y = y + DY[w];
        if (X < 0 || Y < 0 || X > last || Y > last) continue;
        const k = Y * size + X;
        if (mark[k] === id) continue;
        if (!mark[k] && wet(k)) { mark[k] = id; cells.push(k); } else each(k, q);
      }
    }
    return cells;
  };
  // One slack water: its cells, how high each may be laid (`top`: SCOUR_FAN_OVER over the water, SCOUR_FAN over the bed of a fast cell beside and over all
  // four neighbours can reach) and the level the lowest beds may fill to (`level`: its lowest dry bank, SCOUR_EDGE over the lowest fast bed).
  const poolAt = e => {
    if (poolOf[e]) return pools[poolOf[e]];
    let level = 1;
    const beds = [], id = pools.length, cells = spread(e, poolOf, id, 4, (k, q) => {
      const f = fast(k);
      level = Math.min(level, height[k] + (f ? C.SCOUR_EDGE : 0));
      if (f) beds[q] = Math.min(beds[q] === undefined ? 1 : beds[q], height[k] + C.SCOUR_FAN);
    });
    const cap = cells.map((i, q) => { at[i] = q; return Math.min(1, height[i] + depth[i] + C.SCOUR_FAN_OVER, beds[q] === undefined ? 1 : beds[q]); });
    const top = cap.map((c, q) => {
      const i = cells[q], x = i % size, y = (i - x) / size; let m = -1;
      for (let w = 0; w < 4; w++) {
        const X = x + DX[w], Y = y + DY[w];
        if (X >= 0 && Y >= 0 && X <= last && Y <= last) { const k = Y * size + X; m = Math.max(m, poolOf[k] === id ? cap[at[k]] : height[k]); }
      }
      return Math.min(c, m + C.SCOUR_FAN);
    });
    return pools[id] = { id, cells, top, level, come: 0, full: false };
  };
  // Lay `amount` on `cells`, cell q up to min(limit[q], H - fall[q]), H such that it all fits; returns what was laid (less if full).
  // H is found by Newton steps, halving where one overshoots.
  const fill = (amount, cells, limit, fall) => {
    const m = cells.length;
    let room = 0, H = 0;
    for (let q = 0; q < m; q++) { const r = limit[q] - height[cells[q]]; if (r > 0) { room += r; H = Math.max(H, limit[q] + fall[q]); } }
    if (!(room > 0)) return 0;
    if (room > amount) {
      let lo = 0, hi = H;
      for (let k = 0; k < 40 && hi - lo > 1e-9; k++) {
        let v = 0, on = 0;
        for (let q = 0; q < m; q++) { const h = height[cells[q]], t = H - fall[q], l = limit[q]; if (t <= h || l <= h) continue; if (t < l) { v += t - h; on++; } else v += l - h; }
        if (v > amount) hi = H; else lo = H;
        if (Math.abs(v - amount) < 1e-12) { lo = H; break; }
        const next = on ? H - (v - amount) / on : -1;
        H = next > lo && next < hi ? next : (lo + hi) / 2;
      }
      H = lo;
    }
    let laid = 0;
    for (let q = 0; q < m; q++) { const i = cells[q], t = Math.min(limit[q], H - fall[q]) - height[i]; if (t > 0) { height[i] += t; soil.depth[i] += t; laid += t; } }
    return laid;
  };
  const fan = (p, e, amount) => {
    const R = C.SCOUR_FAN_REACH, ex = e % size, ey = (e - ex) / size, cells = [], limit = [], fall = [];
    for (let y = Math.max(0, ey - R); y <= Math.min(last, ey + R); y++) for (let x = Math.max(0, ex - R); x <= Math.min(last, ex + R); x++) {
      const i = y * size + x;
      if (poolOf[i] !== p.id) continue; // most cells round a lake's edge: asked before the square root (Build 131: the same land, sooner)
      const d = Math.hypot(x - ex, y - ey);
      if (d <= R) { cells.push(i); limit.push(p.top[at[i]]); fall.push(C.SCOUR_FAN * d); }
    }
    return fill(amount, cells, limit, fall);
  };
  // The ways on from the slack water at `e`, corners too: where each fast cell beside it leads, the strongest first.
  const reachAt = e => {
    if (reachOf[e]) return reaches[reachOf[e]];
    const id = reaches.length, r = reaches[id] = { id, on: [] }, doors = new Set();
    spread(e, reachOf, id, 8, k => { if (fast(k)) doors.add(k); });
    const flow = k => fx[k] * fx[k] + fy[k] * fy[k];
    for (const k of [...doors].sort((a, b) => flow(b) - flow(a) || a - b)) {
      const g = settle(k);
      if (g !== OUT && (fast(g) || reachOf[g] === id) || r.on.includes(g)) continue;
      r.on.push(g);
      if (g === OUT) break; // nothing goes past the mouth
    }
    return r;
  };
  let out = 0, going = ends.map(end => ({ end, e: end.e, tried: new Set() }));
  while (going.length) {
    const touched = [];
    for (const g of going) {
      const p = g.pool = poolAt(g.e);
      g.end.left -= fan(p, g.e, g.end.left * C.SCOUR_FAN_SHARE);
      if (!p.come) touched.push(p);
      p.come += g.end.left;
    }
    for (const p of touched) { // the lowest beds, all that came at once; what is over is shared out alike
      const laid = p.full ? 0 : fill(p.come, p.cells, p.cells.map(() => p.level), p.cells.map(() => 0));
      p.over = p.come > 0 ? Math.max(0, 1 - laid / p.come) : 0; p.come = 0;
      if (p.over > 1e-9) p.full = true; else p.over = 0; // beds only rise while soil is laid
    }
    going = going.filter(g => {
      if (!((g.end.left *= g.pool.over) > 0)) return false;
      const r = reachAt(g.e); g.tried.add(r.id);
      const next = r.on.find(k => k === OUT || !g.tried.has(reachOf[k]));
      if (next === undefined) return false;
      if (next === OUT) { out += g.end.left; g.end.left = 0; return false; }
      g.e = next; return true;
    });
  }
  return out;
}
