// The salmon on the map (systems/salmon.md § look; Build 114: drawn as fish, where chevrons and red dots were). In autumn,
// on the gravel the run reached, fish heading upstream, on every sheet, drawn in the tree marks' pass (render/forest.js).
// Pure but for the canvas it is handed: tests run chevronMarks headless.
import * as C from '../config.js';
import { hash32 } from '../sim/rng.js';

const SALT_SPOT = 1002, SALT_TURN = 1004;
// § marks: at most one chevron in each square of the map SALMON_SPOT_PX wide on screen (at any zoom), on the first
// gravel cell in it. Of those squares, a share shows: the square root of the run's share of its gravel (a run that
// fills it shows them all), and never fewer than SALMON_MIN_MARKS, so a first run of a few fish still shows. The
// squares are ranked by a fixed hash, so the same ones show at every redraw. `forest.gravel` is [cell, upstream way
// 0..7 (eighths of a turn from east), ...]. Returns [{ x, y, ux, uy }] in CSS px, (ux, uy) the unit way upstream.
export function chevronMarks(forest, view, size = forest.size) {
  const g = forest.gravel, out = [];
  if (!g || !g.length || !(forest.share > 0)) return out;
  const k = view.side / size, s = Math.max(1, C.SALMON_SPOT_PX / k), taken = new Set(), spots = [];
  for (let q = 0; q < g.length; q += 2) {
    const c = g[q], x = c % size, y = (c - x) / size, gx = Math.floor(x / s), gy = Math.floor(y / s), key = gy * 65536 + gx;
    if (taken.has(key)) continue;
    taken.add(key); spots.push(q, hash32(SALT_SPOT, gx, gy));
  }
  const m = spots.length / 2, want = Math.min(m, Math.max(C.SALMON_MIN_MARKS, Math.ceil(m * Math.sqrt(Math.min(1, forest.share)))));
  let cut = Infinity;
  if (want < m) { const h = []; for (let r = 1; r < spots.length; r += 2) h.push(spots[r]); h.sort((a, b) => a - b); cut = h[want - 1]; }
  for (let r = 0; r < spots.length; r += 2) {
    if (spots[r + 1] > cut) continue;
    const q = spots[r], c = g[q], x = c % size, y = (c - x) / size, a = g[q + 1] * Math.PI / 4;
    out.push({ x: view.x + (x + 0.5) * k, y: view.y + (y + 0.5) * k, ux: Math.cos(a), uy: Math.sin(a) });
  }
  return out;
}
// § drawing, in the screen box: each as a fish (§ a fish). Returns how many were drawn.
export function drawChevrons(ctx, forest, view, x0, y0, x1, y1) {
  const W = C.SALMON_PX, pad = W + 3, marks = chevronMarks(forest, view).filter(m => m.x >= x0 - pad && m.x <= x1 + pad && m.y >= y0 - pad && m.y <= y1 + pad);
  if (!marks.length) return 0;
  drawFish(ctx, marks);
  return marks.length;
}
// § red rings (Salmon 2, Claude-led look): where the run nearly reaches gravel, a dotted circle SALMON_RING_PX round
// the way cell in the red ink, a small chevron inside pointing up the page; the ring invited, solid, its chevron bolder.
export function fishRingMarks(forest, view, size = forest.size) {
  const k = view.side / size, out = [];
  if (forest.calling !== undefined && forest.calling !== 'salmon') return out; // only while Animals is chosen with Salmon (Build 141)
  for (const c of forest.fishRings || []) out.push({ cell: c, x: view.x + (c % size + 0.5) * k, y: view.y + (Math.floor(c / size) + 0.5) * k, invited: c === forest.fishInvite });
  return out;
}
export function drawFishRings(ctx, forest, view, x0, y0, x1, y1) {
  const R = C.SALMON_RING_PX, marks = fishRingMarks(forest, view).filter(m => m.x + R + 3 >= x0 && m.x - R - 3 <= x1 && m.y + R + 3 >= y0 && m.y - R - 3 <= y1);
  if (!marks.length) return 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const m of marks) {
    ctx.setLineDash(m.invited ? [] : [2, 3]);
    ctx.strokeStyle = 'rgba(246, 240, 226, 0.85)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = C.SALMON_INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(m.x - 4, m.y + 2.5); ctx.lineTo(m.x, m.y - 2.5); ctx.lineTo(m.x + 4, m.y + 2.5);
    ctx.lineWidth = m.invited ? 2.6 : 1.8; ctx.stroke();
  }
  ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
  return marks.length;
}
// § stocked fish (Build 114): salmon put in by hand, all year, at the cells `forest.fishSpots` (sim/stock.js), each
// turned its own fixed way; at most one in each square SALMON_SPOT_PX wide on screen, the same one whatever order the
// stocks come in (B-031).
export function stockMarks(forest, view, size = forest.size) {
  const k = view.side / size, taken = new Set(), out = [];
  const pale = new Set(forest.fishPale || []); // Build 118: their water does not suit them
  for (const c of [...forest.fishSpots || []].sort((a, b) => a - b)) {
    const x = view.x + (c % size + 0.5) * k, y = view.y + (Math.floor(c / size) + 0.5) * k, key = Math.floor((y - view.y) / C.SALMON_SPOT_PX) * 65536 + Math.floor((x - view.x) / C.SALMON_SPOT_PX);
    if (taken.has(key)) continue;
    taken.add(key); const a = (hash32(SALT_TURN, c) / 4294967296 - 0.5) * 1.2, left = hash32(SALT_TURN, c, 1) & 1;
    out.push({ x, y, ux: Math.cos(a) * (left ? -1 : 1), uy: Math.sin(a), pale: pale.has(c) });
  }
  return out;
}
export function drawStocks(ctx, forest, view, x0, y0, x1, y1) {
  const marks = stockMarks(forest, view).filter(m => m.x >= x0 - 12 && m.x <= x1 + 12 && m.y >= y0 - 12 && m.y <= y1 + 12);
  for (const pale of [true, false]) { const m = marks.filter(m => m.pale === pale); if (m.length) drawFish(ctx, m, pale ? C.FISH_PALE : C.FISH_INK); }
  return marks.length;
}
// § a fish: a leaf-shaped body and a forked tail, heading (ux, uy), over a pale edge so it reads on water and woods.
export function drawFish(ctx, marks, ink = C.FISH_INK) {
  ctx.beginPath();
  for (const { x, y, ux, uy } of marks) {
    const p = (f, s) => [x + ux * f - uy * s, y + uy * f + ux * s]; // f along the fish, s to its side
    ctx.moveTo(...p(6, 0)); ctx.quadraticCurveTo(...p(1.5, 4), ...p(-3.5, 0.6)); ctx.lineTo(...p(-6.5, 2.8)); ctx.lineTo(...p(-5.4, 0));
    ctx.lineTo(...p(-6.5, -2.8)); ctx.lineTo(...p(-3.5, -0.6)); ctx.quadraticCurveTo(...p(1.5, -4), ...p(6, 0)); ctx.closePath();
  }
  ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(246, 240, 226, 0.9)'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.lineJoin = 'miter';
  ctx.fillStyle = ink; ctx.fill();
}
