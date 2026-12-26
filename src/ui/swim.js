// The beavers on the map, and the news that points to them (systems/beaver-look.md, Build 132, D-317). They lie in a small
// layer of page elements over the map canvas, moved by CSS transforms: the first thing on the map that moves by itself
// costs no redraw of the map. Three beavers at most; where they swim: render/beaver.js.
// News of beavers (they came, or left) marks its spot with a pulsing ring, or, off screen, with an arrow at the edge
// that points there, for POINT_SECONDS and as long as the note's words are up. The view never moves by itself.
import * as C from '../config.js';
import { NOTES } from './key.js';
import { BEAVER_BOX, damMarks, drawBeaver, drawLodge, makeSwimmer, markZ } from '../render/beaver.js';

// Where a mark for a map spot goes: on the spot, or at the edge of the box (inset `pad`) towards it, with its angle.
export function pointAt(x, y, box, pad = 34) {
  const x0 = box.x + pad, y0 = box.y + pad, x1 = box.x + box.w - pad, y1 = box.y + box.h - pad;
  if (x >= box.x && y >= box.y && x <= box.x + box.w && y <= box.y + box.h) return { on: true, x, y, angle: 0 };
  const X = Math.min(x1, Math.max(x0, x)), Y = Math.min(y1, Math.max(y0, y));
  return { on: false, x: X, y: Y, angle: Math.atan2(y - Y, x - X) };
}

// `water()`: the water as last drawn; `view()`; `box()`: the camera's box, from the plates to the hint's place (the screen's
// full width counts); `key`: the notes (ui/key.js).
export function makeSwim(forest, size, { water, view, box, key, map = document.getElementById('map') }) {
  const make = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };
  const layer = make('beavers'), points = make('points');
  map.after(layer); document.body.append(points); // the beavers under the plates; an arrow at the edge over them
  const less = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = !!less && less.matches; // asked once, then told: asking every frame has the page work out its styles
  if (less && less.addEventListener) less.addEventListener('change', () => { still = less.matches; });
  const swimmers = new Map(); // by dam cell: { s, el, look, jumps, dive }
  const spots = []; // news: { cell, which, age, el, arrow }
  let seenWater = null, seenWet = null, seenList = null, placed = '';

  function picture(el, z, wake) {
    const u = 1.25 * z, d = Math.min(window.devicePixelRatio || 1, 2), w = BEAVER_BOX.w * u, h = BEAVER_BOX.h * u, ctx = el.getContext('2d');
    el.width = Math.ceil(w * d); el.height = Math.ceil(h * d); el.style.width = w + 'px'; el.style.height = h + 'px';
    ctx.setTransform(d * u, 0, 0, d * u, el.width / 2, el.height / 2);
    drawBeaver(ctx, wake);
  }
  // Put a page element at (x, y), to a quarter pixel; the page is touched only when that changed (w.at).
  const put = (w, x, y, more = '') => { const at = `translate(${Math.round(x * 4) / 4}px, ${Math.round(y * 4) / 4}px)${more}`; if (w.at !== at) w.el.style.transform = w.at = at; };

  // The colonies shown, and the water they swim in, brought up to date.
  function look() {
    const b = forest.beavers || [], wt = water();
    if (!wt || (wt === seenWater && forest.wet === seenWet && b === seenList)) return;
    seenWater = wt; seenWet = forest.wet; seenList = b;
    const on = new Set(), sides = new Map(damMarks(forest, { x: 0, y: 0, side: size }, size).map(m => [m.cell, m.side]));
    for (let q = 0; q < b.length; q += 3) {
      on.add(b[q]);
      if (!swimmers.has(b[q])) { const el = make('beaver', 'canvas'); layer.append(el); swimmers.set(b[q], { s: makeSwimmer(size, b[q], b[q + 2]), el, look: '', jumps: 0, dive: 0 }); }
      swimmers.get(b[q]).s.look(wt, forest.wet, sides.get(b[q]));
    }
    for (const [c, w] of swimmers) if (!on.has(c)) { w.el.remove(); swimmers.delete(c); } // a colony that left takes its beaver with it
  }
  function place(dt) {
    const v = view(), k = v.side / size, z = markZ(k);
    if (swimmers.size) {
      const at = `${v.x} ${v.y} ${v.side}`;
      if (at !== placed) { placed = at; Object.assign(layer.style, { left: v.x + 'px', top: v.y + 'px', width: v.side + 'px', height: v.side + 'px' }); }
      for (const [c, w] of swimmers) {
        const { s, el } = w, key = z + ' ' + s.rests;
        if (s.jumps !== w.jumps) { w.jumps = s.jumps; w.dive = C.BEAVER_DIVE; el.style.opacity = 0; } // its water went: it dives, and comes up elsewhere
        if (w.dive > 0) { w.dive -= dt; continue; }
        if (el.style.opacity) el.style.opacity = '';
        if (key !== w.look) { picture(el, z, !s.rests); w.look = key; }
        const m = s.rests && damMarks(forest, { x: 0, y: 0, side: v.side }, size).find(m => m.cell === c); // on top of its lodge
        put(w, m ? m.hx : s.x * k, m ? m.hy - 5 * z : s.y * k, s.left ? ' translate(-50%, -50%) scaleX(-1)' : ' translate(-50%, -50%)');
      }
    }
    for (const p of spots) {
      const at = pointAt(v.x + (p.cell % size + 0.5) * k, v.y + (Math.floor(p.cell / size) + 0.5) * k, { x: 0, y: box().y, w: window.innerWidth, h: box().h }), cls = at.on ? 'point' : 'point off';
      if (p.el.className !== cls) p.el.className = cls;
      if (at.on) p.el.style.setProperty('--r', 26 * z + 'px'); else p.arrow.style.transform = `rotate(${at.angle}rad)`;
      put(p, at.x, at.y);
    }
  }
  return {
    // One frame: `dt` real seconds, the same at every speed. Paused, or with the phone set to less motion, they stay put.
    tick(dt, paused) {
      look();
      const k = view().side / size;
      if (!paused && !still) for (const { s } of swimmers.values()) s.swim(C.BEAVER_SWIM * markZ(k) * dt / k, dt);
      for (let i = spots.length - 1; i >= 0; i--) { const p = spots[i]; p.age += dt; if (p.age >= C.POINT_SECONDS && key.note !== NOTES[p.which]) { p.el.remove(); spots.splice(i, 1); } }
      place(dt);
    },
    // News from a spot: `which` is its note (ui/key.js NOTES), told, and its spot marked.
    news(cell, which) {
      key.tell(which);
      const el = make('point'), ring = make('ring'), arrow = make('arrow'), badge = make('badge', 'canvas'), d = Math.min(window.devicePixelRatio || 1, 2);
      badge.width = badge.height = 24 * d; const ctx = badge.getContext('2d'); ctx.scale(d, d); drawLodge(ctx, 12, 16, 1.6);
      el.append(ring, arrow, badge); points.append(el); spots.push({ cell, which, age: 0, el, arrow });
    },
    redraw() { for (const w of swimmers.values()) w.look = ''; }, // a canvas handed back blank (B-013)
    get swimmers() { return [...swimmers.values()].map(w => w.s); }, get spots() { return spots.map(p => ({ cell: p.cell, which: p.which, off: p.el.classList.contains('off') })); },
  };
}
