// Draws each frame on screen: the map sheet scaled up, the contour and tree-mark layer, the overlay arrows, the frame
// line and the brush ring. Moved out of main.js word for word (Build 23); main.js keeps the game and tells this what
// changed: `relines` for land or marks that changed, `damageScreen` for a screen box, `dirty`/`full` for the rest.
import * as C from '../config.js';
import { drawContours } from './contours.js';
import { drawShores } from './shores.js';
import { drawTrees, drawPlantRing, drawInviteRing, drawSmoke } from './forest.js';

export const union = (a, b) => a ? { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) } : { ...b };
export const join = (a, b) => !a ? b : !b ? a : union(a, b);
// A box of cells cut into CONTOUR_CHUNK blocks (all of a stroke's draft lines at once cost 100 ms on a slow phone).
export function blocksOf(b, c = C.CONTOUR_CHUNK) {
  const out = [];
  for (let y = b.y0; y <= b.y1; y += c) for (let x = b.x0; x <= b.x1; x += c) out.push({ x0: x, y0: y, x1: Math.min(b.x1, x + c - 1), y1: Math.min(b.y1, y + c - 1) });
  return out;
}

// `o`: canvas, ctx, sheet (the one-pixel-per-cell map image), terrain, contours, shores, forest, brush, game, and callbacks:
// view() and water() (both change), brushRadius(), takesAt(px, py) for the Plant ring, overlay() for the flow arrows,
// stroked(box) once lines and marks are stroked over a box of cells (null: all of them).
export function makeFrame(o) {
  const { canvas, ctx, sheet, terrain, contours, shores, forest, brush, game } = o;
  // Contours are stroked once into a screen-sized layer, then only where the land changes or when the view moves.
  const layer = document.createElement('canvas'), layerCtx = layer.getContext('2d');
  let layerView = null, layerBox = null, viewMovedAt = -1e9, fullStrokes = 0, linesAt = -1e9, drafted = null, drafts = 0;
  // § draw. The whole screen when the view moved; otherwise only the damaged box (land that changed, the brush ring
  // before and after), since filling every pixel twice over at 2× is most of a slow phone's frame (D-207).
  let damage = null, lastRing = null, drawnView = null, dpr = 1, drawn = 0;
  // Getters stay getters here (Object.assign below would copy their values once).
  const f = { full: true, dirty: true, get moving() { return performance.now() - viewMovedAt < C.CONTOUR_SETTLE_MS; }, get drafting() { return !!drafted; }, get fullStrokes() { return fullStrokes; }, get drafts() { return drafts; }, get drawn() { return drawn; } };
  function ringBox() {
    if (!brush.visible) return null;
    const view = o.view(), k = view.side / terrain.size, cx = view.x + brush.x * k, cy = view.y + brush.y * k, r = Math.max(o.brushRadius() * k, C.BEAVER_HIT_PX) + 3;
    return { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r };
  }
  function draw() {
    if (lost() || glide()) return;
    const w = window.innerWidth, h = window.innerHeight, view = o.view(), { x, y, side } = view;
    drawn++;
    const moved = !drawnView || drawnView.x !== x || drawnView.y !== y || drawnView.side !== side, ring = ringBox();
    // Lines stroked this frame (a held brush's catch-up) cover land changed in earlier frames too: copy all of them (B-006).
    // A layer last drawn scaled (a pinch or pan, then a frame at rest) is stroked whole on its next frame, so that
    // frame copies it whole too: a damaged box alone left the scaled lines, gaps and all, everywhere else (B-016).
    const box = f.full || moved || layerStale() ? null : join(join(join(damage, lastRing), ring), linesDue() ? screenBox(layerBox) : null);
    f.full = false; damage = null; lastRing = ring; drawnView = { ...view }; f.dirty = false;
    ctx.save();
    if (box) {
      if (box.x1 < 0 || box.y1 < 0 || box.x0 > w || box.y0 > h) return ctx.restore();
      const d = canvas.width / w, lo = v => Math.floor(v * d) / d, hi = v => Math.ceil(v * d) / d;
      ctx.beginPath(); ctx.rect(lo(box.x0), lo(box.y0), hi(box.x1) - lo(box.x0), hi(box.y1) - lo(box.y0)); ctx.clip();
    }
    ctx.clearRect(0, 0, w, h); // the page's paper shows round the map, and § glide's `under` sheet through a moved frame
    ctx.imageSmoothingEnabled = true;
    drawSheet(box);
    drawLayer(w, h, box);
    o.overlay();
    ctx.strokeStyle = '#3b3428'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 0.5, y - 0.5, side + 1, side + 1);
    if (brush.visible) {
      const k = side / terrain.size, cx = x + brush.x * k, cy = y + brush.y * k, r = Math.max(C.BRUSH_RING_MIN_PX, o.brushRadius() * k);
      const lowering = game.tool === 'plant' || (game.tool === 'lower') !== brush.invert;
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, side, side); ctx.clip();
      ctx.strokeStyle = 'rgba(59, 52, 40, 0.8)'; ctx.lineWidth = 1.5;
      if (game.tool === 'plant' && !o.clearing()) drawPlantRing(ctx, cx, cy, r, o.takesAt);
      else if (game.tool === 'invite') drawInviteRing(ctx, cx, cy); // Beavers 2: the reach of a tap, a lodge at its centre
      else {
        ctx.setLineDash(lowering ? [4, 4] : []);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]); ctx.beginPath();
        ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy); if (!lowering) { ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5); }
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // The map sheet (tints, shading, water), scaled up smoothly. With a damaged box, only the cells under it (and two more
  // each side, so the smoothing at the copied edge is the same as for the whole sheet) are scaled.
  function drawSheet(box) {
    const { x, y, side } = o.view(), n = terrain.size, k = side / n;
    if (!box) return ctx.drawImage(sheet, x, y, side, side);
    const c0 = v => Math.max(0, Math.floor(v) - 2), c1 = v => Math.min(n, Math.ceil(v) + 2);
    const sx0 = c0((box.x0 - x) / k), sy0 = c0((box.y0 - y) / k), sx1 = c1((box.x1 - x) / k), sy1 = c1((box.y1 - y) / k);
    if (sx1 <= sx0 || sy1 <= sy0) return;
    ctx.drawImage(sheet, sx0, sy0, sx1 - sx0, sy1 - sy0, x + sx0 * k, y + sy0 * k, (sx1 - sx0) * k, (sy1 - sy0) * k);
  }
  // The contour layer: all of it when the view moved, else just the screen box where the land changed. While a pinch,
  // pan or wheel is still moving the view, the lines already drawn are scaled instead (re-stroking every line costs far
  // more than a frame on a slow phone), and stroked sharp again once the view has rested CONTOUR_SETTLE_MS (D-207).
  const linesDue = (now = performance.now()) => !!layerBox && !((brush.pointer !== null || brush.key) && now - linesAt < C.BRUSH_LINES_MS);
  const layerStale = () => { const view = o.view(); return !layerView || layerView.x !== view.x || layerView.y !== view.y || layerView.side !== view.side; };
  function drawLayer(w, h, box) {
    const view = o.view(), same = !layerStale();
    if (!same && !layerBox && layerView && performance.now() - viewMovedAt < C.CONTOUR_SETTLE_MS) {
      const s = view.side / layerView.side;
      ctx.save(); ctx.beginPath(); ctx.rect(view.x, view.y, view.side, view.side); ctx.clip();
      ctx.drawImage(layer, view.x - layerView.x * s, view.y - layerView.y * s, w * s, h * s);
      return ctx.restore();
    }
    if (!same) fullStrokes++;
    // Under a held brush the lines catch up BRUSH_LINES_MS apart, the shading every frame, and as one-device-pixel
    // drafts: stroking full-width lines over a growing hill was most of a slow phone's frame (B-001, Build 22). The
    // drafted cells are stroked sharp as soon as the brush lifts (main.js § loop).
    const held = brush.pointer !== null || brush.key, now = performance.now();
    if (same && !linesDue(now)) return blitLayer(w, h, box);
    const draft = same && held;
    if (draft) { drafted = union(drafted, layerBox); drafts++; }
    linesAt = now;
    // Lines over a changed cell run from the centre of the cell before it to the centre of the cell after it.
    const r = same ? screenBox(layerBox) : { x0: 0, y0: 0, x1: w, y1: h };
    // Snap the box to whole device pixels, so a partial redraw leaves no faint seam at its edge.
    const d = layer.width / w, lo = v => Math.floor(v * d) / d, hi = v => Math.ceil(v * d) / d;
    r.x0 = lo(r.x0); r.y0 = lo(r.y0); r.x1 = hi(r.x1); r.y1 = hi(r.y1);
    layerCtx.save();
    layerCtx.beginPath(); layerCtx.rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); layerCtx.clip();
    layerCtx.clearRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
    drawSmoke(layerCtx, forest, view, r.x0, r.y0, r.x1, r.y1); // a fire's smoke, under the lines (systems/fire.md)
    drawContours(layerCtx, contours, view, r.x0, r.y0, r.x1, r.y1, draft ? 1 / d : 0);
    if (shores) drawShores(layerCtx, shores, view, r.x0, r.y0, r.x1, r.y1, draft ? 1 / d : 0); // lakes inked (render/shores.js)
    const water = o.water();
    drawTrees(layerCtx, forest, water && water.depth, view, r.x0, r.y0, r.x1, r.y1);
    layerCtx.restore();
    if (o.stroked) o.stroked(same ? layerBox : null); // the marks now show over this box of cells, or all (ui/treework.js)
    layerView = { ...view }; layerBox = null;
    blitLayer(w, h, box);
  }
  // Copy only the part of the layer over the map (lines never leave it), and only the damaged box when there is one:
  // every pixel copied costs a slow phone, and a clip alone does not spare the copy (B-001).
  function blitLayer(w, h, box) {
    const view = o.view(), b = box || { x0: view.x, y0: view.y, x1: view.x + view.side, y1: view.y + view.side };
    const d = layer.width / w, x0 = Math.max(0, Math.floor(Math.max(view.x, b.x0) * d)), y0 = Math.max(0, Math.floor(Math.max(view.y, b.y0) * d));
    const x1 = Math.min(layer.width, Math.ceil(Math.min(view.x + view.side, b.x1) * d)), y1 = Math.min(layer.height, Math.ceil(Math.min(view.y + view.side, b.y1) * d));
    if (x1 > x0 && y1 > y0) ctx.drawImage(layer, x0, y0, x1 - x0, y1 - y0, x0 / d, y0 / d, (x1 - x0) / d, (y1 - y0) / d);
  }
  // The screen box a changed cell box can touch: lines over a cell run to the centres of the cells either side.
  function screenBox(b, pad = 2) {
    const view = o.view(), k = view.side / terrain.size;
    return { x0: view.x + (b.x0 - 1) * k - pad, y0: view.y + (b.y0 - 1) * k - pad, x1: view.x + (b.x1 + 2) * k + pad, y1: view.y + (b.y1 + 2) * k + pad };
  }

  // § glide (Build 61). While two fingers are down (and from Build 94 a mouse pan or the wheel, D-274), the frame
  // already drawn is moved and scaled by a CSS transform on the canvas: the browser's compositor does that without
  // repainting a pixel, where a redraw of the sheet and the lines at 2× pixels cost a slow phone most of a frame (37 fps
  // in Audit 60). A real draw comes when the fingers lift (the pan ends, the wheel rests WHEEL_REST_MS), when they
  // rest CONTOUR_SETTLE_MS, or when the canvas was emptied (a resize); it clears the transform. Damage from the running
  // valley waits for that draw. Returns true when the transform stood in for a draw.
  // Land the moved frame uncovers (panning, or zooming out) shows the map sheet without lines from `under`, a copy of
  // the sheet at one pixel a cell behind the screen canvas, scaled by the compositor too, so no paper slides in.
  let gliding = false, glidden = false, under = null;
  function glide() {
    const view = o.view();
    if (gliding && drawnView && !f.full && performance.now() - viewMovedAt < C.CONTOUR_SETTLE_MS) {
      const s = view.side / drawnView.side, tx = view.x - drawnView.x * s, ty = view.y - drawnView.y * s;
      canvas.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      under.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.side / under.width})`;
      under.hidden = false; glidden = true; f.dirty = false;
      return true;
    }
    if (glidden) { canvas.style.transform = ''; under.hidden = true; glidden = false; }
    return false;
  }
  function makeUnder() {
    under = document.createElement('canvas'); under.width = sheet.width; under.height = sheet.height; under.hidden = true;
    under.setAttribute('aria-hidden', 'true');
    Object.assign(under.style, { position: 'fixed', left: '0', top: '0', transformOrigin: '0 0', willChange: 'transform', pointerEvents: 'none' });
    canvas.parentNode.insertBefore(under, canvas); // behind the screen canvas
  }

  // § lost canvas (B-013). A phone short of graphics memory may take a canvas away and hand it back blank, its scale
  // reset to 1: the frame then drew at half size in a corner over stale pixels. Chrome fires `contextrestored`; an
  // older browser does not, so a frame also checks the scale. Either way main.js repaints every sheet (o.restored).
  // While lost, nothing draws; back with the wrong scale, every sheet is repainted and the next frame draws whole.
  // The scale is compared loosely: Firefox keeps it as a 32-bit float, so 1.0909… (a 110% screen) comes back a hair
  // off, and an exact test took every frame for a lost canvas and never drew (B-014, Audit 50).
  const lost = () => {
    if (ctx.isContextLost && ctx.isContextLost()) return true;
    const t = ctx.getTransform && ctx.getTransform();
    if (!t || (Math.abs(t.a - dpr) < 1e-3 && Math.abs(t.d - dpr) < 1e-3)) return false;
    o.restored();
    return true;
  };
  for (const c of [canvas, layer]) c.addEventListener('contextrestored', () => o.restored());

  // § what main.js tells the frame
  return Object.assign(f, {
    draw,
    // Redraw only the lines and marks over a box of cells (the land under it is repainted by the caller, if at all).
    relines(box) { layerBox = union(layerBox, box); damage = join(damage, screenBox(box)); f.dirty = true; },
    // Redraw the whole screen, its lines and marks with it: `full` alone copies the lines as last stroked, so a valley
    // opened paused kept the layer of its first frame, before its water was in: no rivers, no shores (B-033).
    restroke() { layerView = layerBox = null; f.full = f.dirty = true; },
    damageScreen(box) { damage = join(damage, box); f.dirty = true; },
    // The screen was resized: both canvases at device pixels (at most 2×), the layer restroked whole.
    resize(w, h, scale) {
      dpr = scale;
      canvas.width = layer.width = Math.round(w * dpr); canvas.height = layer.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerView = null; f.full = true;
    },
    viewMoved() { viewMovedAt = performance.now(); f.dirty = true; },
    // Two fingers, a mouse pan or the wheel began (true) or all stopped (false): § glide. The stop draws the frame at
    // the view it left.
    glide(on) {
      gliding = on;
      if (on) { if (!under) makeUnder(); under.getContext('2d').drawImage(sheet, 0, 0); }
      canvas.style.transformOrigin = '0 0'; canvas.style.willChange = on ? 'transform' : '';
      f.dirty = true;
    },
    // The view has rested CONTOUR_SETTLE_MS since a pinch or pan: stroke the lines sharp again.
    settle(now) { if (!f.dirty && layerStale() && now - viewMovedAt >= C.CONTOUR_SETTLE_MS) f.dirty = f.full = true; },
    // The cells drafted under a held brush, in blocks to stroke sharp one a frame; then none until the next hold.
    takeDrafts() { const b = drafted ? blocksOf(drafted) : []; drafted = null; return b; },
  });
}
