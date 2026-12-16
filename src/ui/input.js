// Pointer, wheel and zoom keys on the map. One finger or the left mouse button shapes the land; two fingers pinch to
// zoom and drag to pan; on a PC the wheel zooms and the middle button (or Alt + drag) pans; + and − zoom, 0 fits.
import * as C from '../config.js';
import { mapPoint, place, zoomAt, panBy } from './camera.js';

// § wiring. hooks: onMap(e), press(e, invert), move(e), release(), cancel(), hover(e | null), view(), pinch(on)
export function makeInput(canvas, cam, hooks) {
  const pts = new Map(); // every pointer that is down: id → { x, y }
  let mode = 'none', shaper = null, strokeAt = 0, pinch = null, panner = null;

  const two = () => { const [a, b] = [...pts.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
  function startPinch() {
    const m = two(), p = mapPoint(cam, m.x, m.y);
    pinch = { u: p.u, w: p.w, d: m.d, zoom: cam.zoom };
  }
  // § glide. Two fingers, a mouse pan and the wheel all move the drawn frame by a CSS transform (render/frame.js § glide,
  // D-237; the wheel and pan from Build 94, D-274): it starts when the first of them starts and ends with the last.
  const gliders = new Set();
  let wheelRest = 0;
  function glideBy(who, on) {
    const was = gliders.size > 0;
    if (on) gliders.add(who); else gliders.delete(who);
    if (was !== gliders.size > 0) hooks.pinch(!was);
  }

  canvas.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* a synthetic pointer */ }
    e.preventDefault();
    if (e.pointerType !== 'mouse' && pts.size >= 2) {
      // A second finger turns the touch into a pinch. If the first finger only just landed, its shaping was the start
      // of the pinch, not a stroke: undo it.
      if (mode === 'shape') {
        if (performance.now() - strokeAt < C.PINCH_GRACE_MS) hooks.cancel(); else hooks.release();
        shaper = null;
      }
      if (mode !== 'pinch') glideBy('pinch', true); // two fingers down: the frame glides (§ glide)
      mode = 'pinch'; startPinch(); return;
    }
    if (mode !== 'none') return;
    if (e.pointerType === 'mouse' && (e.button === 1 || (e.button === 0 && e.altKey))) {
      mode = 'pan'; panner = e.pointerId; glideBy('pan', true); return;
    }
    if (!hooks.onMap(e)) return;
    mode = 'shape'; shaper = e.pointerId; strokeAt = performance.now();
    hooks.press(e, e.button === 2 || e.shiftKey);
  });

  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId), dx = p ? e.clientX - p.x : 0, dy = p ? e.clientY - p.y : 0;
    if (p) { p.x = e.clientX; p.y = e.clientY; }
    if (mode === 'pinch' && p && pts.size >= 2) {
      const m = two();
      place(cam, pinch.u, pinch.w, m.x, m.y, pinch.zoom * m.d / pinch.d); hooks.view();
    } else if (mode === 'pan' && e.pointerId === panner) { panBy(cam, dx, dy); hooks.view(); }
    else if (mode === 'shape' && e.pointerId === shaper) hooks.move(e);
    else if (mode === 'none' && e.pointerType === 'mouse') hooks.hover(e);
  });

  const up = e => {
    if (!pts.delete(e.pointerId)) return;
    if (mode === 'shape' && e.pointerId === shaper) { shaper = null; mode = 'none'; hooks.release(e); }
    else if (mode === 'pan' && e.pointerId === panner) { mode = 'none'; glideBy('pan', false); }
    // A pinch ends only when every finger has lifted, so the last finger never paints.
    else if (mode === 'pinch' && pts.size === 0) { mode = 'none'; glideBy('pinch', false); }
    else if (mode === 'pinch' && pts.size >= 2) startPinch();
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', e => { if (mode === 'none' && e.pointerType === 'mouse') hooks.hover(null); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // § wheel: zoom about the cursor (a trackpad pinch arrives as a wheel with Ctrl held, and works the same). A wheel
  // has no lift: its glide ends once it has rested WHEEL_REST_MS, and the frame is then drawn sharp.
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    glideBy('wheel', true); clearTimeout(wheelRest);
    wheelRest = setTimeout(() => glideBy('wheel', false), C.WHEEL_REST_MS);
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    zoomAt(cam, e.clientX, e.clientY, cam.zoom * Math.exp(-dy * C.WHEEL_ZOOM)); hooks.view();
  }, { passive: false });

  // § keys: + and − zoom about the middle of the map area, 0 fits the whole valley
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const b = cam.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (e.key === '+' || e.key === '=') zoomAt(cam, cx, cy, cam.zoom * C.KEY_ZOOM);
    else if (e.key === '-' || e.key === '_') zoomAt(cam, cx, cy, cam.zoom / C.KEY_ZOOM);
    else if (e.key === '0') zoomAt(cam, cx, cy, 1);
    else return;
    e.preventDefault(); hooks.view();
  });

  return { get mode() { return mode; } };
}
