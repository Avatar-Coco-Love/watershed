// The Animals tool (Beavers 2, Q-035 a; systems/animals.md, beavers.md § Beavers 2). In the code it is still `invite`, the
// button's name until Build 133. A site close to ready shows a brown dotted ring (render/forest.js § rings): with Beavers
// chosen, a tap on it, or Enter (or E) with the keyboard brush there, has a colony come the next spring if the site still
// can take one (sim/beaver.js canInvite). With Salmon chosen a tap on water puts 20 salmon in (sim/stock.js, Build 114; the
// reply says how they will fare, Build 118), and one on a red ring (`forest.fishRings`, sim/salmon.js, Salmon 2) has them climb
// there. One invite of each kind at a time: a new one replaces the last. A tap meant for the other animal changes nothing and
// says which to choose. I steps the keyboard brush between the chosen animal's rings. No DOM: tests run it.
import * as C from '../config.js';
import { addStock, bodyOf, fishIn, stockSpots, stockState, waterNear } from '../sim/stock.js';
import { salmonWay } from '../sim/salmon.js';
import { ringSites } from '../sim/beaver.js';
import { stockedText } from './stockwords.js';

// The ring of a list of cells whose centre is nearest a screen point, within BEAVER_HIT_PX (a 44 px target), or −1.
export function ringAt(rings, view, size, px, py) {
  const k = view.side / size;
  let best = -1, bd = C.BEAVER_HIT_PX * C.BEAVER_HIT_PX;
  for (const c of rings || []) {
    const dx = view.x + (c % size + 0.5) * k - px, dy = view.y + (Math.floor(c / size) + 0.5) * k - py, d = dx * dx + dy * dy;
    if (d <= bd) { bd = d; best = c; }
  }
  return best;
}
// A red ring to invite salmon at: one not invited yet (the salmon notes, ui/needs.js, Build 128).
export const ringWaits = forest => (forest.fishRings || []).some(c => c !== forest.fishInvite);

// `link.invite(cell)` tells the Worker; `tell(note, text)` shows a one-season note (ui/key.js NOTES); `relines(box)` redraws
// the marks over a box of cells, `box(cell)` the box round a ring (ui/treework.js).
export function makeInvite(forest, size, { link, tell, relines, box, water = () => null, height = null, stocked = null, animal = () => 'salmon' }) {
  let turn = -1;
  // The run's own way (leaps and invited ring too) in the water last seen; none known before the first season's flow.
  const wayOf = w => (w.fx ? salmonWay({ ...w, size }, height, forest) : null);
  // Gravel not counted yet (a valley just loaded) reads as some: the first season's reply puts it right.
  const room = () => (forest.room < 0 ? 1 : forest.room);
  const show = (w, way) => { if (stocked) { const { spots, pale } = stockSpots(forest, w, size, way, room()); stocked(forest.stocks, spots, pale); } };
  // Why no brown ring is on the map (ui/animals.js says it in the line too), or '' when one is.
  const noBrown = () => (forest.rings || []).length ? '' : (forest.beavers || []).length >= 3 * C.BEAVER_MAX ? 'beaverFull' : 'beaverNone';
  return {
    // A loaded valley shows its fish at once, before the Worker's first season, and its brown rings (not saved; Audit 140: a
    // valley opened paused had none, and the plate said beavers need woods).
    show() {
      const w = water(); if (!w) return;
      if (w.fx) forest.rings = ringSites(forest, { ...w, size }, height);
      if (forest.stocks.length) show(w, wayOf(w));
    },
    // A tap at a screen point, for the animal chosen; its reply says what came of it. Returns the cell that took it, or −1.
    // Where two rings of different kinds are in reach, the chosen animal's own wins.
    tap(view, px, py) {
      const beavers = animal() === 'beavers', brown = ringAt(forest.rings, view, size, px, py), red = ringAt(forest.fishRings, view, size, px, py);
      const c = beavers ? brown : red;
      if (c >= 0) {
        const slot = beavers ? 'invite' : 'fishInvite', was = forest[slot];
        forest[slot] = c; link.invite(c, !beavers); tell(beavers ? 'invited' : 'fishInvited');
        if (was >= 0 && was !== c) relines(box(was));
        relines(box(c));
        return c;
      }
      if (beavers ? red >= 0 : brown >= 0) { tell(beavers ? 'redRing' : 'brownRing'); return -1; }
      const w = water(), k = view.side / size, at = w ? waterNear(w, forest.wet, size, (px - view.x) / k - 0.5, (py - view.y) / k - 0.5, Math.max(1, C.STOCK_TAP_PX / k)) : -1;
      if (beavers) { tell(at >= 0 ? 'beaverWater' : noBrown() || 'beaverMiss'); return -1; }
      if (at < 0) { tell('inviteMiss'); return -1; }
      addStock(forest, at); link.stock(at);
      const way = wayOf(w), body = bodyOf(w, forest, size, at), fish = fishIn(forest, w, size, body);
      show(w, way);
      const s = stockState(forest, w, size, way, room(), at, fish, body);
      tell('stocked', stockedText(s.state, fish, s.cap));
      return at;
    },
    // I: the centre of the chosen animal's next ring, in cells ({ x, y }), for the keyboard brush; null when there is none.
    next() {
      const beavers = animal() === 'beavers', r = (beavers ? forest.rings : forest.fishRings) || [];
      if (!r.length) { tell(beavers ? noBrown() : 'noRed'); return null; }
      turn = (turn + 1) % r.length;
      return { x: r[turn] % size + 0.5, y: Math.floor(r[turn] / size) + 0.5 };
    },
  };
}
