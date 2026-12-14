// Salmon chevrons (systems/salmon.md § look, Salmon 1; Claude-led look). In autumn, on the gravel the run reached, small
// chevrons pointing upstream in the survey's red ink, on every sheet, drawn in the tree marks' pass (render/forest.js).
// Pure but for the canvas it is handed: tests run chevronMarks headless.
import * as C from '../config.js';
import { hash32 } from '../sim/rng.js';

const SALT_SPOT = 1002;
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
// § drawing, in the screen box: each chevron a "<" opening downstream, its point upstream (about 60°), 8 px long, over a
// pale paper edge so it reads on water and woods alike. Returns the chevrons drawn.
export function drawChevrons(ctx, forest, view, x0, y0, x1, y1) {
  const W = C.SALMON_PX, pad = W + 3, marks = chevronMarks(forest, view).filter(m => m.x >= x0 - pad && m.x <= x1 + pad && m.y >= y0 - pad && m.y <= y1 + pad);
  if (!marks.length) return 0;
  ctx.beginPath();
  for (const m of marks) {
    const px = -m.uy, py = m.ux, tx = m.x + m.ux * W * 0.8, ty = m.y + m.uy * W * 0.8, bx = m.x - m.ux * W * 0.8, by = m.y - m.uy * W * 0.8, a = W * 0.9;
    ctx.moveTo(bx + px * a, by + py * a); ctx.lineTo(tx, ty); ctx.lineTo(bx - px * a, by - py * a);
  }
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(246, 240, 226, 0.85)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = C.SALMON_INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
  return marks.length;
}
