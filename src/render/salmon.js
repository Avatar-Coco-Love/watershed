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
// § red rings (Salmon 2, Claude-led look): where the run nearly reaches gravel, a dotted circle SALMON_RING_PX round
// the way cell in the red ink, a small chevron inside pointing up the page; the ring invited, solid, its chevron bolder.
export function fishRingMarks(forest, view, size = forest.size) {
  const k = view.side / size, out = [];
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
// § fed banks (Salmon 2, Claude-led look): the banks the last run fed, small red dots over a pale edge, at most one in
// each SALMON_FED_PX square on screen (the first fed cell in it), so a fed stream reads as a dotted red border all
// year. Returns the dots' centres in CSS px.
export function fedMarks(forest, view, size = forest.size) {
  const f = forest.fed, out = [];
  if (!f || !f.length) return out;
  const k = view.side / size, s = Math.max(1, C.SALMON_FED_PX / k), taken = new Set();
  for (const c of f) {
    const x = c % size, y = (c - x) / size, key = Math.floor(y / s) * 65536 + Math.floor(x / s);
    if (taken.has(key)) continue;
    taken.add(key); out.push({ x: view.x + (x + 0.5) * k, y: view.y + (y + 0.5) * k });
  }
  return out;
}
export function drawFed(ctx, forest, view, x0, y0, x1, y1) {
  const dots = fedMarks(forest, view).filter(d => d.x >= x0 - 3 && d.x <= x1 + 3 && d.y >= y0 - 3 && d.y <= y1 + 3);
  if (!dots.length) return 0;
  ctx.fillStyle = 'rgba(246, 240, 226, 0.8)'; ctx.beginPath();
  for (const d of dots) { ctx.moveTo(d.x + 2.6, d.y); ctx.arc(d.x, d.y, 2.6, 0, Math.PI * 2); }
  ctx.fill();
  ctx.fillStyle = C.SALMON_INK; ctx.beginPath();
  for (const d of dots) { ctx.moveTo(d.x + 1.6, d.y); ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2); }
  ctx.fill();
  return dots.length;
}
