// Beavers one can see (systems/beaver-look.md, Build 132, D-317; the look is the owner's, from a mock-up): the dam as a
// pile of logs, the domed lodge and the beaver, all growing with zoom; and where the beaver swims. No DOM: tests run it
// headless. The dam and lodge are stroked with the tree marks (render/forest.js); the beaver has its own small layer (ui/swim.js).
import * as C from '../config.js';
import { damCells, belowDam } from '../sim/beaver.js';
import { isWet } from '../sim/wetland.js';
import { hash32 } from '../sim/rng.js';

const SALT_SWIM = 731;
// The marks' size at `k` CSS px a cell: 2.4 is the approved picture's.
export const markZ = k => Math.min(C.BEAVER_Z[1], Math.max(C.BEAVER_Z[0], k / 5));

// § where: each colony's dam from (ax, ay) to (ex, ey), downstream (ux, uy), the lodge point just upstream of it
// (lx, ly) and the lodge itself (hx, hy). `side`: which way along the dam the lodge lies (p = (−uy, ux)): 1, or −1 where
// another colony lives close by on that side, so that two never lie on each other far out.
export function damMarks(forest, view, size = forest.size) {
  const b = forest.beavers, k = view.side / size, z = markZ(k), out = [];
  if (!b || !b.length) return out;
  const at = c => [view.x + (c % size + 0.5) * k, view.y + (Math.floor(c / size) + 0.5) * k];
  for (let q = 0; q < b.length; q += 3) {
    const cells = damCells(size, b[q], b[q + 2]), [sx, sy] = at(b[q]), [bx, by] = at(belowDam(size, b[q], b[q + 2]));
    const [ax, ay] = at(cells[0]), [ex, ey] = at(cells[cells.length - 1]);
    const dx = bx - sx, dy = by - sy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, px = -uy, py = ux;
    const half = Math.max(15 * z, Math.hypot(ex - ax, ey - ay) + k) / 2, mx = (ax + ex) / 2, my = (ay + ey) / 2;
    const up = Math.max(k, 7), lx = sx - ux * up, ly = sy - uy * up, side = lodgeSide(b, q, size, px, py);
    out.push({ cell: b[q], z, half, mx, my, ax: mx - px * half, ay: my - py * half, ex: mx + px * half, ey: my + py * half,
      ux, uy, lx, ly, side, hx: lx - ux * 3 * z + px * side * 15 * z, hy: ly - uy * 3 * z + py * side * 15 * z });
  }
  return out;
}
function lodgeSide(b, q, size, px, py) {
  for (let r = 0; r < b.length; r += 3) {
    const dx = b[r] % size - b[q] % size, dy = Math.floor(b[r] / size) - Math.floor(b[q] / size);
    if (r !== q && dx * dx + dy * dy < C.BEAVER_CLOSE ** 2 && dx * px + dy * py > 0) return -1;
  }
  return 1;
}

// § the dam and the lodge
export function drawDams(ctx, forest, view, x0, y0, x1, y1) {
  const marks = damMarks(forest, view).filter(m => { const r = Math.max(m.half, 21 * m.z) + 12 * m.z; // past every mark of it
    return m.mx + r >= x0 && m.mx - r <= x1 && m.my + r >= y0 && m.my - r <= y1; });
  if (!marks.length) return 0;
  ctx.strokeStyle = C.BEAVER_INK; ctx.lineCap = 'round';
  for (const { ax, ay, half, ux, uy, z } of marks) {
    const px = -uy, py = ux, at = (a, f) => [ax + px * a + ux * f, ay + py * a + uy * f]; // a along the dam, f downstream
    ctx.lineWidth = 1.8 * z; ctx.beginPath();
    for (const f of [-1.5 * z, 1.5 * z]) { ctx.moveTo(...at(0, f)); ctx.lineTo(...at(2 * half, f)); }
    ctx.stroke();
    ctx.lineWidth = z; ctx.beginPath();
    for (let i = 0, n = Math.max(3, Math.round(2 * half / (5 * z))); i <= n; i++) {
      const a = 2 * half * i / n, lean = (i % 2 ? -2 : 2) * z;
      ctx.moveTo(...at(a + lean, -3.5 * z)); ctx.lineTo(...at(a - lean, 4 * z));
    }
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  for (const m of marks) drawLodge(ctx, m.hx, m.hy, m.z);
  return marks.length;
}
// A dome, flat side down at (x, y), three pale lines fanning in to its top. Also in an invited ring (render/forest.js).
export function drawLodge(ctx, x, y, z) {
  ctx.fillStyle = C.BEAVER_INK; ctx.beginPath(); ctx.arc(x, y, 5 * z, 0, Math.PI, true); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.BEAVER_PALE; ctx.lineWidth = 0.7 * z; ctx.beginPath();
  for (const a of [-2.5, 0, 2.5]) { ctx.moveTo(x + a * z, y - 0.8 * z); ctx.lineTo(x + 0.35 * a * z, y - 3.8 * z); }
  ctx.stroke();
}

// § the beaver, side on, facing right, its middle at (0, 0), in units of 1.25z CSS px. `wake`: it is in water.
export const BEAVER_BOX = { w: 28, h: 14 }; // units its picture needs, wake and outline included
const shape = (ctx, x, y, a, b, turn = 0) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, turn, 0, Math.PI * 2); };
export function drawBeaver(ctx, wake = true) {
  const body = [[0, 0, 5, 2.7], [5.2, -1.2, 2.4, 2], [-7.6, 0.4, 3.2, 1.4, 0.1]];
  ctx.lineCap = 'round';
  if (wake) { ctx.strokeStyle = 'rgba(50, 90, 120, 0.75)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(2, 4.4); ctx.moveTo(-9, 3); ctx.lineTo(-13, 4); ctx.stroke(); }
  ctx.strokeStyle = '#f4eedd'; ctx.lineWidth = 1.4; for (const s of body) { shape(ctx, ...s); ctx.stroke(); }
  ctx.fillStyle = '#6b4423'; for (const s of body) { shape(ctx, ...s); ctx.fill(); }
  ctx.fillStyle = '#3a2614'; shape(ctx, -7.6, 0.4, 3, 1.2, 0.1); ctx.fill(); shape(ctx, 4.3, -3, 0.8, 0.8); ctx.fill();
  ctx.fillStyle = '#fff'; shape(ctx, 5.9, -1.7, 0.45, 0.45); ctx.fill();
}

// § where it swims: the wet cells upstream of its dam within BEAVER_SWIM_REACH, on the side away from the lodge: open
// water, a drawn river or marsh, joined edge to edge. Of the patches there it takes one with open water, else one with
// river, else marsh, the nearest to the lodge first; it swims to that best kind of water, and through the rest. Returns
// { has(x, y), start, to } with `start` and `to` as [x, y] in cells, or null: nothing wet near (it rests on its lodge).
// `at`: where it is now; it keeps to its patch while that is as good as any.
export function swimWater(water, wet, size, cell, flags, side = 1, at = null) {
  const R = C.BEAVER_SWIM_REACH, W = 2 * R + 1, cx = cell % size, cy = Math.floor(cell / size), below = belowDam(size, cell, flags);
  const ux = below % size - cx, uy = Math.floor(below / size) - cy, kind = new Uint8Array(W * W), patch = new Int16Array(W * W).fill(-1);
  for (let v = 0; v < W; v++) for (let u = 0; u < W; u++) {
    const x = cx + u - R, y = cy + v - R, dx = u - R, dy = v - R;
    if (x < 0 || y < 0 || x >= size || y >= size || dx * ux + dy * uy > -1 || (dy * ux - dx * uy) * side > 2) continue;
    const i = y * size + x;
    kind[v * W + u] = water.depth[i] > C.WATER_SHOW ? 3 : water.flow && water.flow[i] > C.RIVER_FLOW ? 2 : wet && isWet(wet[i]) ? 1 : 0;
  }
  const home = [R - 3 * ux + 3 * side * uy, R - 3 * uy - 3 * side * ux]; // 3 cells upstream, 3 away from the lodge
  const now = at ? (Math.floor(at[1]) - cy + R) * W + Math.floor(at[0]) - cx + R : -1;
  let best = null;
  for (let s = 0; s < W * W; s++) {
    if (!kind[s] || patch[s] >= 0) continue;
    const cells = [s]; patch[s] = s;
    for (let h = 0; h < cells.length; h++) for (const j of around(cells[h], W)) if (kind[j] && patch[j] < 0) { patch[j] = s; cells.push(j); }
    const most = [3, 2, 1].find(t => cells.filter(c => kind[c] === t).length >= 3) || 0, to = cells.filter(c => kind[c] >= most);
    let near = to[0], nd = Infinity;
    for (const c of to) { const d = (c % W - home[0]) ** 2 + (Math.floor(c / W) - home[1]) ** 2; if (d < nd) { nd = d; near = c; } }
    const here = now >= 0 && now < W * W && patch[now] === s;
    if (!best || most > best.most || (most === best.most && (here || (!best.here && nd < best.nd)))) best = { s, most, nd, near, to, here };
  }
  if (!best) return null;
  const mid = c => [cx - R + c % W + 0.5, cy - R + Math.floor(c / W) + 0.5];
  const index = (x, y) => { const u = Math.floor(x) - cx + R, v = Math.floor(y) - cy + R; return u < 0 || v < 0 || u >= W || v >= W ? -1 : v * W + u; };
  const has = (x, y) => { const j = index(x, y); return j >= 0 && patch[j] === best.s; };
  // Does the straight line from a to b stay on the patch? Every cell it crosses is asked, however little of it.
  const clear = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], cuts = [0, 1];
    for (const [p, d] of [[a[0], dx], [a[1], dy]]) if (d) for (let g = Math.floor(Math.min(p, p + d)) + 1; g < Math.max(p, p + d); g++) cuts.push((g - p) / d);
    cuts.sort((p, q) => p - q);
    for (let q = 1; q < cuts.length; q++) { const t = (cuts[q - 1] + cuts[q]) / 2; if (!has(a[0] + dx * t, a[1] + dy * t)) return false; }
    return true;
  };
  // The way from a point to a cell of the patch, as straight legs that stay on it.
  const wayTo = (from, goal) => {
    const s = index(...from), e = index(...goal), prev = new Map([[e, -1]]), q = [e];
    for (let h = 0; h < q.length && !prev.has(s); h++) for (const j of around(q[h], W)) if (patch[j] === best.s && !prev.has(j)) { prev.set(j, q[h]); q.push(j); }
    const pts = []; for (let c = s; c >= 0; c = prev.get(c) ?? -1) pts.push(mid(c));
    const legs = []; let a = from;
    for (let i = 0; i < pts.length;) { let j = pts.length - 1; while (j > i && !clear(a, pts[j])) j--; legs.push(pts[j]); a = pts[j]; i = j + 1; }
    return legs;
  };
  return { has, clear, wayTo, start: mid(best.near), to: best.to.map(mid), kind: best.most };
}
function around(c, W) {
  const u = c % W, out = [];
  if (u > 0) out.push(c - 1); if (u < W - 1) out.push(c + 1); if (c >= W) out.push(c - W); if (c < W * (W - 1)) out.push(c + W);
  return out;
}

// § a swimmer: one colony's beaver. `x, y` in cells; `left`: it faces left; `rests`: on the lodge (no water near).
export function makeSwimmer(size, cell, flags) {
  const s = { cell, flags, x: 0, y: 0, left: false, rests: true, jumps: 0, legs: [], pause: 0, trip: 0, pond: null,
    // New water or marsh on the map: it swims on if its way is still wet, finds another way, or is put where there is water.
    look(water, wet, side) {
      const was = s.rests ? null : [s.x, s.y], pond = s.pond = swimWater(water, wet, size, cell, flags, side, was);
      s.rests = !pond;
      if (!pond) { s.legs = []; if (was) s.jumps++; return; }
      if (!was || !pond.has(s.x, s.y)) { [s.x, s.y] = pond.start; s.legs = []; if (was) s.jumps++; return; }
      let a = [s.x, s.y];
      for (const b of s.legs) { if (!pond.clear(a, b)) { s.legs = []; break; } a = b; }
    },
    // It swims `d` cells on (`dt` real seconds); at the end of its way it waits a moment, then picks another end.
    swim(d, dt) {
      if (s.rests || !s.pond) return;
      if (s.pause > 0) { s.pause -= dt; return; }
      if (!s.legs.length) {
        const far = c => Math.hypot(c[0] - s.x, c[1] - s.y), most = Math.max(...s.pond.to.map(far));
        const ends = s.pond.to.filter(c => far(c) >= most * 0.6);
        s.legs = most < 0.5 ? [] : s.pond.wayTo([s.x, s.y], ends[hash32(SALT_SWIM, cell, s.trip++) % ends.length]);
        if (!s.legs.length) { s.pause = 1; return; }
      }
      while (d > 0 && s.legs.length) {
        const [gx, gy] = s.legs[0], dx = gx - s.x, dy = gy - s.y, l = Math.hypot(dx, dy);
        if (Math.abs(dx) > 0.3) s.left = dx < 0;
        if (l <= d) { s.x = gx; s.y = gy; s.legs.shift(); d -= l; } else { s.x += dx / l * d; s.y += dy / l * d; d = 0; }
      }
      if (!s.legs.length) s.pause = C.BEAVER_WAIT;
    } };
  return s;
}
