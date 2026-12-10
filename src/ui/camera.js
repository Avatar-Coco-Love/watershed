// The camera: where the map sits on screen, how far it is zoomed in, and the moves that change it. Pure math (no DOM),
// in CSS pixels. `box` is the free space for the map (a rectangle); `fit` is the square the whole valley fills at
// zoom 1, centred in the box. Zoomed in, the map overflows the box but never leaves a gap inside it (D-107).
import * as C from '../config.js';

export function makeCamera() {
  return { fit: { x: 0, y: 0, side: 1 }, box: { x: 0, y: 0, w: 1, h: 1 }, zoom: 1, x: 0, y: 0 };
}

// § the view: the map's top-left corner and side on screen
export function viewOf(cam) { return { x: cam.x, y: cam.y, side: cam.fit.side * cam.zoom }; }

// Where a screen point falls on the map, as a share of its side (0..1 inside).
export function mapPoint(cam, sx, sy) {
  const v = viewOf(cam);
  return { u: (sx - v.x) / v.side, w: (sy - v.y) / v.side };
}
const middle = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

// § moves. place(): zoom to `zoom` with map point (u, w) under screen point (sx, sy); every other move uses it.
export function place(cam, u, w, sx, sy, zoom) {
  cam.zoom = Math.min(C.MAX_ZOOM, Math.max(1, zoom));
  const side = cam.fit.side * cam.zoom;
  cam.x = sx - u * side; cam.y = sy - w * side;
  clamp(cam);
}
export function zoomAt(cam, sx, sy, zoom) { const p = mapPoint(cam, sx, sy); place(cam, p.u, p.w, sx, sy, zoom); }
export function panBy(cam, dx, dy) { cam.x += dx; cam.y += dy; clamp(cam); }

// The free space as a rectangle and the valley's square centred in it. Without a box, the square is the box.
export function fitIn(box) {
  const side = Math.min(box.w, box.h);
  return { x: box.x + (box.w - side) / 2, y: box.y + (box.h - side) / 2, side };
}

// The screen changed size: keep the same zoom and the same spot in the middle of the box.
export function setFit(cam, fit, box = { x: fit.x, y: fit.y, w: fit.side, h: fit.side }) {
  const m = middle(cam.box), p = mapPoint(cam, m.x, m.y), m2 = middle(box);
  cam.fit = fit; cam.box = box;
  place(cam, p.u, p.w, m2.x, m2.y, cam.zoom);
}

// § start view (D-107): a box clearly taller than wide opens zoomed to fill its height (at most START_ZOOM_MAX),
// centred on the valley's middle; a wide or near-square box opens on the whole valley.
export function startZoom(box) {
  const r = box.h / box.w;
  return r <= 1 + C.START_SQUARE_SLACK ? 1 : Math.min(C.START_ZOOM_MAX, r);
}
export function startView(cam) {
  const m = middle(cam.box);
  place(cam, 0.5, 0.5, m.x, m.y, startZoom(cam.box));
}

// Pan just enough to bring map point (u, w) inside the box, `margin` pixels in from its edge.
export function keepInView(cam, u, w, margin) {
  const v = viewOf(cam), b = cam.box, sx = v.x + u * v.side, sy = v.y + w * v.side;
  const push = (s, a, len) => s < a + margin ? a + margin - s : s > a + len - margin ? a + len - margin - s : 0;
  const dx = push(sx, b.x, b.w), dy = push(sy, b.y, b.h);
  if (dx || dy) panBy(cam, dx, dy);
}

// The map always covers the box where it is big enough; where it is smaller (one way only, at low zoom), it is
// centred that way, so no paper gap opens inside the box.
function clamp(cam) {
  const b = cam.box, side = cam.fit.side * cam.zoom;
  const axis = (p, a, len) => side >= len ? Math.min(a, Math.max(a + len - side, p)) : a + (len - side) / 2;
  cam.x = axis(cam.x, b.x, b.w);
  cam.y = axis(cam.y, b.y, b.h);
}
