// Draws the woods on the map (systems/forest.md § drawing): small tree marks as on a survey sheet, a short stem and a
// round head in ink green-grey, vector at screen size like the contours (they are stroked into the same layer). The
// marks sit on a fixed pattern: candidate spots on a grid about FOREST_MARK_PX apart on screen (the nearest power-of-two number of
// cells, so the pattern holds still while the view pans), each kept or not by its own fixed draw against the cover
// under it: more marks the higher the cover, none below FOREST_MARK_MIN, none on open water.
import * as C from '../config.js';
import { hash32 } from '../sim/rng.js';

const SALT_X = 701, SALT_Y = 702, SALT_KEEP = 703;
const HEAD_PX = 2.3, STEM_PX = 2.6; // Claude-led look picks

// Cells between candidate spots at this zoom (`k` CSS px a cell): a power of two, never under a quarter cell.
export function markSpacing(k) {
  return Math.max(0.25, 2 ** Math.round(Math.log2(C.FOREST_MARK_PX / k)));
}
// The share of candidate spots that carry a mark at cover `c`.
export const markDensity = c => c < C.FOREST_MARK_MIN ? 0 : 0.25 + 0.75 * (c - C.FOREST_MARK_MIN) / (1 - C.FOREST_MARK_MIN);

// § marks: the spots to draw inside the screen box (x0, y0)-(x1, y1), as [x, y, x, y, ...] in CSS px.
export function findMarks(forest, water, view, x0, y0, x1, y1) {
  const { size, cover } = forest, k = view.side / size, S = markSpacing(k), level = Math.round(Math.log2(S) * 4), pad = 6;
  const g0 = v => Math.floor(v / k / S) - 1, g1 = v => Math.ceil(v / k / S) + 1;
  const gx0 = Math.max(0, g0(Math.max(view.x, x0 - pad) - view.x)), gx1 = Math.min(Math.ceil(size / S) - 1, g1(Math.min(view.x + view.side, x1 + pad) - view.x));
  const gy0 = Math.max(0, g0(Math.max(view.y, y0 - pad) - view.y)), gy1 = Math.min(Math.ceil(size / S) - 1, g1(Math.min(view.y + view.side, y1 + pad) - view.y));
  const out = [];
  // Most of a valley (all of a new one) has no trees: a plain scan of the box's cells is far cheaper than its spots.
  const cx0 = Math.floor(gx0 * S), cx1 = Math.min(size - 1, Math.ceil((gx1 + 1) * S)), cy0 = Math.floor(gy0 * S), cy1 = Math.min(size - 1, Math.ceil((gy1 + 1) * S));
  let any = false;
  for (let y = cy0; y <= cy1 && !any; y++) for (let i = y * size + cx0, e = y * size + cx1; i <= e; i++) if (cover[i] >= C.FOREST_MARK_MIN) { any = true; break; }
  if (!any) return out;
  for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const cx = (gx + 0.15 + 0.7 * hash32(SALT_X, level, gx, gy) / 4294967296) * S;
      const cy = (gy + 0.15 + 0.7 * hash32(SALT_Y, level, gx, gy) / 4294967296) * S;
      const i = Math.min(size - 1, Math.floor(cy)) * size + Math.min(size - 1, Math.floor(cx));
      const p = markDensity(cover[i]);
      if (!p || hash32(SALT_KEEP, level, gx, gy) / 4294967296 >= p) continue;
      if (water && water[i] > C.WATER_SHOW) continue;
      out.push(view.x + cx * k, view.y + cy * k);
    }
  }
  return out;
}
// § drawing: the marks in the screen box, all in two paths (heads, then stems).
export function drawTrees(ctx, forest, water, view, x0, y0, x1, y1) {
  const m = findMarks(forest, water, view, x0, y0, x1, y1);
  if (!m.length) return 0;
  ctx.fillStyle = C.FOREST_INK; ctx.strokeStyle = C.FOREST_INK; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < m.length; i += 2) { ctx.moveTo(m[i], m[i + 1] + STEM_PX); ctx.lineTo(m[i], m[i + 1]); }
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < m.length; i += 2) { ctx.moveTo(m[i] + HEAD_PX, m[i + 1] - HEAD_PX); ctx.arc(m[i], m[i + 1] - HEAD_PX, HEAD_PX, 0, Math.PI * 2); }
  ctx.fill();
  return m.length / 2;
}
// § the Plant brush's ring: solid where saplings will take, dashed where they won't (rock, open water); a small tree
// head at the centre instead of the land brush's cross. `takes(x, y)` answers for a screen point.
export function drawPlantRing(ctx, cx, cy, r, takes) {
  const parts = 48;
  ctx.beginPath();
  for (let p = 0; p < parts; p++) {
    const a0 = p / parts * Math.PI * 2, a1 = (p + 1) / parts * Math.PI * 2, am = (a0 + a1) / 2;
    if (!takes(cx + Math.cos(am) * r, cy + Math.sin(am) * r) && p % 2) continue;
    ctx.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r); ctx.arc(cx, cy, r, a0, a1);
  }
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 5); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - 2.5, 2.5, 0, Math.PI * 2); ctx.stroke();
}
