// The camera: where the map sits on screen, how far it is zoomed in, and the moves that change it. Pure math (no DOM),
// in CSS pixels. `fit` is the box the whole valley fills at zoom 1; zoomed in, the map overflows it but never leaves a gap.
import * as C from '../config.js';

export function makeCamera() { return { fit: { x: 0, y: 0, side: 1 }, zoom: 1, x: 0, y: 0 }; }

// § the view: the map's top-left corner and side on screen
export function viewOf(cam) { return { x: cam.x, y: cam.y, side: cam.fit.side * cam.zoom }; }

// Where a screen point falls on the map, as a share of its side (0..1 inside).
export function mapPoint(cam, sx, sy) {
  const v = viewOf(cam);
  return { u: (sx - v.x) / v.side, w: (sy - v.y) / v.side };
}

// § moves. place(): zoom to `zoom` with map point (u, w) under screen point (sx, sy); every other move uses it.
export function place(cam, u, w, sx, sy, zoom) {
  cam.zoom = Math.min(C.MAX_ZOOM, Math.max(1, zoom));
  const side = cam.fit.side * cam.zoom;
  cam.x = sx - u * side; cam.y = sy - w * side;
  clamp(cam);
}
export function zoomAt(cam, sx, sy, zoom) { const p = mapPoint(cam, sx, sy); place(cam, p.u, p.w, sx, sy, zoom); }
export function panBy(cam, dx, dy) { cam.x += dx; cam.y += dy; clamp(cam); }

// The screen changed size: keep the same zoom and the same spot in the middle of the fit box.
export function setFit(cam, fit) {
  const f = cam.fit, p = mapPoint(cam, f.x + f.side / 2, f.y + f.side / 2);
  cam.fit = fit;
  place(cam, p.u, p.w, fit.x + fit.side / 2, fit.y + fit.side / 2, cam.zoom);
}

// Pan just enough to bring map point (u, w) inside the fit box, `margin` pixels in from its edge.
export function keepInView(cam, u, w, margin) {
  const v = viewOf(cam), f = cam.fit, sx = v.x + u * v.side, sy = v.y + w * v.side;
  const push = (s, a) => s < a + margin ? a + margin - s : s > a + f.side - margin ? a + f.side - margin - s : 0;
  const dx = push(sx, f.x), dy = push(sy, f.y);
  if (dx || dy) panBy(cam, dx, dy);
}

// The map always covers the fit box: no paper gap opens inside it when zoomed in.
function clamp(cam) {
  const f = cam.fit, side = f.side * cam.zoom;
  cam.x = Math.min(f.x, Math.max(f.x + f.side - side, cam.x));
  cam.y = Math.min(f.y, Math.max(f.y + f.side - side, cam.y));
}
