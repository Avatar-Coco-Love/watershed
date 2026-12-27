// The beavers on the map, and the news that points to them (systems/beaver-look.md, Build 132, D-317). They lie in a small
// layer of page elements over the map canvas, moved by CSS transforms: the first thing on the map that moves by itself
// costs no redraw of the map. Six beavers at most (three the player placed, three that came by themselves); where they swim: render/beaver.js.
// News of beavers (they came, or left) marks its spot: ui/points.js.
import * as C from '../config.js';
import { make, makePoints, put } from './points.js';
import { BEAVER_BOX, damMarks, drawBeaver, makeSwimmer, markZ } from '../render/beaver.js';

// `water()`: the water as last drawn; `view()`; `box()`: the camera's box, from the plates to the hint's place (the screen's
// full width counts); `key`: the notes (ui/key.js).
export function makeSwim(forest, size, { water, view, box, key, map = document.getElementById('map') }) {
  const layer = make('beavers'), points = makePoints(size, { view, box, key });
  map.after(layer); // under the plates
  const less = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = !!less && less.matches; // asked once, then told: asking every frame has the page work out its styles
  if (less && less.addEventListener) less.addEventListener('change', () => { still = less.matches; });
  const swimmers = new Map(); // by dam cell: { s, el, look, jumps, dive }
  let seenWater = null, seenWet = null, seenList = null, placed = '';

  function picture(el, z, wake) {
    const u = 1.25 * z, d = Math.min(window.devicePixelRatio || 1, 2), w = BEAVER_BOX.w * u, h = BEAVER_BOX.h * u, ctx = el.getContext('2d');
    el.width = Math.ceil(w * d); el.height = Math.ceil(h * d); el.style.width = w + 'px'; el.style.height = h + 'px';
    ctx.setTransform(d * u, 0, 0, d * u, el.width / 2, el.height / 2);
    drawBeaver(ctx, wake);
  }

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
  }
  return {
    // One frame: `dt` real seconds, the same at every speed. Paused, or with the phone set to less motion, they stay put.
    tick(dt, paused) {
      look();
      const k = view().side / size;
      if (!paused && !still) for (const { s } of swimmers.values()) s.swim(C.BEAVER_SWIM * markZ(k) * dt / k, dt);
      place(dt); points.tick(dt);
    },
    // News of beavers from a spot: `which` is its note (ui/key.js NOTES), told, and its spot marked.
    news(cell, which) { key.tell(which); points.add(cell, which, 'beavers'); },
    point: points.add, marked: points.has, // other news marks its spot too: fire, salmon (systems/news.md)
    redraw() { for (const w of swimmers.values()) w.look = ''; }, // a canvas handed back blank (B-013)
    get swimmers() { return [...swimmers.values()].map(w => w.s); }, get spots() { return points.spots; },
  };
}
