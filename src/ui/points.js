// News that points to its spot on the map (Build 132, moved out of ui/swim.js in Build 136; systems/news.md, D-319): a pulsing
// ring there or, off screen, an arrow at the edge towards it with a small picture of what it is. A mark is up for
// POINT_SECONDS real seconds, paused too, and as long as its note's words are; it takes no taps and never moves the view.
import * as C from '../config.js';
import { NOTES } from './key.js';
import { drawLodge, markZ } from '../render/beaver.js';
import { drawEmbers } from '../render/forest.js';
import { drawFish } from '../render/salmon.js';

// § kinds (Claude-led look): the ring's and the arrow's colour, and the picture beside the arrow, 24 px a side, by the map's own drawing.
export const KINDS = {
  beavers: { ink: '#46341e', badge: ctx => drawLodge(ctx, 12, 16, 1.6) },
  fire: { ink: C.FIRE_EMBER, badge: ctx => { ctx.translate(12, 14); ctx.scale(2.6, 2.6); drawEmbers(ctx, [0, 0]); } },
  salmon: { ink: C.SALMON_INK, badge: ctx => { ctx.translate(12, 12); ctx.scale(1.6, 1.6); drawFish(ctx, [{ x: 0, y: 0, ux: 1, uy: 0 }]); } },
};

// Where a mark for a map spot goes: on the spot, or at the edge of the box (inset `pad`) towards it, with its angle.
export function pointAt(x, y, box, pad = 34) {
  const x0 = box.x + pad, y0 = box.y + pad, x1 = box.x + box.w - pad, y1 = box.y + box.h - pad;
  if (x >= box.x && y >= box.y && x <= box.x + box.w && y <= box.y + box.h) return { on: true, x, y, angle: 0 };
  const X = Math.min(x1, Math.max(x0, x)), Y = Math.min(y1, Math.max(y0, y));
  return { on: false, x: X, y: Y, angle: Math.atan2(y - Y, x - X) };
}
// Marks of two kinds off the screen the same way would lie on one spot, the later over the other (B-036): it stands POINT_APART
// px or more along the edge instead, on the nearer free side. Two of a kind may share: they say the same. `taken`: marks placed.
export function besideOthers(at, kind, taken, box, pad = 34) {
  if (at.on) return at;
  const side = at.x <= box.x + pad || at.x >= box.x + box.w - pad, hits = p => taken.some(t => !t.on && t.kind !== kind && Math.hypot(t.x - p.x, t.y - p.y) < C.POINT_APART);
  const lo = (side ? box.y : box.x) + pad, hi = (side ? box.y + box.h : box.x + box.w) - pad, from = side ? at.y : at.x;
  for (let step = 0; from - step >= lo || from + step <= hi; step += 4) for (const v of [from + step, from - step]) {
    if (v < lo || v > hi) continue;
    const p = side ? { ...at, y: v } : { ...at, x: v };
    if (!hits(p)) return p;
  }
  return at;
}
// The run's spot: the gravel cell nearest the middle of it all, or −1 with none. `gravel` is [cell, way, ...] (sim/salmon.js).
export function gravelSpot(gravel, size) {
  if (!gravel || !gravel.length) return -1;
  let mx = 0, my = 0, best = -1, bd = Infinity;
  for (let q = 0; q < gravel.length; q += 2) { mx += gravel[q] % size; my += Math.floor(gravel[q] / size); }
  mx /= gravel.length / 2; my /= gravel.length / 2;
  for (let q = 0; q < gravel.length; q += 2) { const c = gravel[q], d = (c % size - mx) ** 2 + (Math.floor(c / size) - my) ** 2; if (d < bd) { bd = d; best = c; } }
  return best;
}
export const make = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };
// Put a page element at (x, y), to a quarter pixel; the page is touched only when that changed (w.at).
export const put = (w, x, y, more = '') => { const at = `translate(${Math.round(x * 4) / 4}px, ${Math.round(y * 4) / 4}px)${more}`; if (w.at !== at) w.el.style.transform = w.at = at; };

// § wiring. `view()`; `box()`: the camera's box, from the plates to the hint's place (the screen's full width counts); `key`: the notes.
export function makePoints(size, { view, box, key }) {
  const layer = make('points'), spots = []; // { cell, which, kind, age, el, arrow }
  document.body.append(layer); // over the plates
  return {
    // Mark a cell (−1: none): `which` is its note (ui/key.js NOTES), `kind` one of KINDS.
    add(cell, which, kind) {
      if (!(cell >= 0)) return;
      const el = make('point'), ring = make('ring'), arrow = make('arrow'), badge = make('badge', 'canvas'), d = Math.min(window.devicePixelRatio || 1, 2);
      badge.width = badge.height = 24 * d; const ctx = badge.getContext('2d'); ctx.scale(d, d); KINDS[kind].badge(ctx);
      el.style.setProperty('--c', KINDS[kind].ink);
      el.append(ring, arrow, badge); layer.append(el); spots.push({ cell, which, kind, age: 0, el, arrow });
    },
    // One frame: `dt` real seconds, the same at every speed.
    tick(dt) {
      for (let i = spots.length - 1; i >= 0; i--) { const p = spots[i]; p.age += dt; if (p.age >= C.POINT_SECONDS && key.note !== NOTES[p.which]) { p.el.remove(); spots.splice(i, 1); } }
      if (!spots.length) return;
      const v = view(), k = v.side / size, b = box(), edge = { x: 0, y: b.y, w: window.innerWidth, h: b.h };
      const taken = [];
      for (const p of spots) {
        const at = besideOthers(pointAt(v.x + (p.cell % size + 0.5) * k, v.y + (Math.floor(p.cell / size) + 0.5) * k, edge), p.kind, taken, edge), cls = at.on ? 'point' : 'point off';
        if (p.el.className !== cls) p.el.className = cls;
        if (at.on) p.el.style.setProperty('--r', 26 * markZ(k) + 'px'); else p.arrow.style.transform = `rotate(${at.angle}rad)`;
        put(p, at.x, at.y); taken.push({ ...at, kind: p.kind });
      }
    },
    has: kind => spots.some(p => p.kind === kind),
    get spots() { return spots.map(p => ({ cell: p.cell, which: p.which, kind: p.kind, off: p.el.classList.contains('off') })); },
  };
}
