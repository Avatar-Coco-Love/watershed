// Flow arrows on the water overlay sheet (systems/water.md § the water overlay): short ink arrows along the rivers,
// pointing the way the water runs, spaced so they never crowd at any zoom. Finding them is pure (tests run it headless).
import * as C from '../config.js';

// § find: the visible cells are cut into squares about ARROW_SPACING_PX wide on screen, aligned to the map so a pan
// leaves them in place. In each square the cell with the most flow gets an arrow, if it carries a river; one too close
// to an arrow already placed is dropped. Returns [{ x, y, dx, dy, k, sea }] in cells (centre, unit direction, strength
// 0..1, and Build 106: `sea` when its cell is on the `sea` mask, the water that reaches the mouth; systems/views.md).
export function findArrows(size, flow, fx, fy, view, screenW, screenH, spacing = C.ARROW_SPACING_PX, sea = null) {
  const px = view.side / size, step = Math.max(1, Math.ceil(spacing / px)), out = [];
  if (!flow || !fx || !fy) return out;
  const cx0 = Math.max(0, Math.floor(-view.x / px)), cy0 = Math.max(0, Math.floor(-view.y / px));
  const cx1 = Math.min(size, Math.ceil((screenW - view.x) / px)), cy1 = Math.min(size, Math.ceil((screenH - view.y) / px));
  const near = (spacing * 0.7 / px) ** 2;
  for (let by = Math.floor(cy0 / step) * step; by < cy1; by += step) {
    for (let bx = Math.floor(cx0 / step) * step; bx < cx1; bx += step) {
      let best = -1, bf = C.RIVER_FLOW;
      for (let y = by; y < Math.min(size, by + step); y++) {
        for (let x = bx, i = y * size + bx; x < Math.min(size, bx + step); x++, i++) if (flow[i] > bf) { bf = flow[i]; best = i; }
      }
      if (best < 0) continue;
      const len = Math.hypot(fx[best], fy[best]);
      if (!(len > 0)) continue;
      const x = best % size + 0.5, y = Math.floor(best / size) + 0.5;
      if (out.some(a => (a.x - x) ** 2 + (a.y - y) ** 2 < near)) continue;
      out.push({ x, y, dx: fx[best] / len, dy: fy[best] / len, k: Math.min(1, (bf - C.RIVER_FLOW) / (C.RIVER_FULL - C.RIVER_FLOW)), sea: !!(sea && sea[best]) });
    }
  }
  return out;
}

// § draw: each arrow is a short stroke with an open head, longer where the river is stronger, over a pale halo so it
// reads on the deep blue. Build 106 (D-286): the arrows to the sea in strong ink, those that end in a lake faded, drawn
// first so the strong ones lie on top. Claude-led look picks; change any with one line.
export const ARROW_INK = {
  sea: { halo: 'rgba(240, 236, 224, 0.9)', haloW: 4, ink: 'rgba(12, 30, 64, 1)', inkW: 2 },
  lake: { halo: 'rgba(240, 236, 224, 0.4)', haloW: 3, ink: 'rgba(18, 40, 78, 0.5)', inkW: 1.25 },
};
export function drawArrows(ctx, arrows, view, size, spacing = C.ARROW_SPACING_PX) {
  const k = view.side / size;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const sea of [false, true]) {
    const ink = sea ? ARROW_INK.sea : ARROW_INK.lake;
    let any = false;
    ctx.beginPath();
    for (const a of arrows) {
      if (!!a.sea !== sea) continue;
      any = true;
      const cx = view.x + a.x * k, cy = view.y + a.y * k, half = spacing * (0.18 + 0.12 * a.k), head = 4.5;
      const tx = cx + a.dx * half, ty = cy + a.dy * half;
      ctx.moveTo(cx - a.dx * half, cy - a.dy * half); ctx.lineTo(tx, ty);
      // The head: two short strokes back from the tip, 35° either side.
      const bx = -a.dx * head, by = -a.dy * head, c = 0.819, s = 0.574;
      ctx.moveTo(tx + bx * c - by * s, ty + bx * s + by * c); ctx.lineTo(tx, ty); ctx.lineTo(tx + bx * c + by * s, ty - bx * s + by * c);
    }
    if (!any) continue;
    ctx.strokeStyle = ink.halo; ctx.lineWidth = ink.haloW; ctx.stroke();
    ctx.strokeStyle = ink.ink; ctx.lineWidth = ink.inkW; ctx.stroke();
  }
  ctx.restore();
}
