// The Invite tool (Beavers 2, Q-035 a as Proposed; systems/beavers.md § Beavers 2): a site close to ready shows a dotted
// ring (render/forest.js § rings). With Invite chosen, a tap or click on a ring, or Enter (or E) with the keyboard brush
// on it, invites a colony there: it comes the next spring if the site still can take one (sim/beaver.js canInvite).
// I steps the keyboard brush from ring to ring. One invite at a time: a new one replaces the last. No DOM: tests run it.
// Salmon 2: the red rings (`forest.fishRings`, sim/salmon.js) take an invite too, for salmon; one of each at a time.
// Build 114: a tap on any other water puts salmon in there (sim/stock.js). Build 118: the reply says how they will fare.
import * as C from '../config.js';
import { addStock, bodyOf, fishIn, stockSpots, stockState, waterNear } from '../sim/stock.js';
import { salmonWay } from '../sim/salmon.js';
import { stockedText } from './stockwords.js';

// The ring whose centre is nearest a screen point, within BEAVER_HIT_PX (a 44 px target), or −1. With `fish` set to
// an object, its `fish` says whether that ring is a salmon ring.
export function ringAt(forest, view, size, px, py, kind = null) {
  const k = view.side / size;
  let best = -1, bd = C.BEAVER_HIT_PX * C.BEAVER_HIT_PX;
  for (const [list, fish] of [[forest.rings || [], false], [forest.fishRings || [], true]]) for (const c of list) {
    const dx = view.x + (c % size + 0.5) * k - px, dy = view.y + (Math.floor(c / size) + 0.5) * k - py, d = dx * dx + dy * dy;
    if (d <= bd) { bd = d; best = c; if (kind) kind.fish = fish; }
  }
  return best;
}
// A red ring to invite salmon at: one not invited yet (the salmon notes, ui/needs.js, Build 128).
export const ringWaits = forest => (forest.fishRings || []).some(c => c !== forest.fishInvite);
const allRings = forest => [...(forest.rings || []), ...(forest.fishRings || [])];

// `link.invite(cell)` tells the Worker; `tell(note, text)` shows a one-season note (ui/key.js NOTES); `relines(box)` redraws
// the marks over a box of cells, `box(cell)` the box round a ring (ui/treework.js).
export function makeInvite(forest, size, { link, tell, relines, box, water = () => null, height = null, stocked = null }) {
  let turn = -1;
  // The run's own way (leaps and invited ring too) in the water last seen; none known before the first season's flow.
  const wayOf = w => (w.fx ? salmonWay({ ...w, size }, height, forest) : null);
  // Gravel not counted yet (a valley just loaded) reads as some: the first season's reply puts it right.
  const room = () => (forest.room < 0 ? 1 : forest.room);
  const show = (w, way) => { if (stocked) { const { spots, pale } = stockSpots(forest, w, size, way, room()); stocked(forest.stocks, spots, pale); } };
  return {
    // A loaded valley shows its fish at once, before the Worker's first season.
    show() { const w = water(); if (w && forest.stocks.length) show(w, wayOf(w)); },
    // A tap at a screen point: invites the ring there, or says how. Returns the cell invited, or −1.
    tap(view, px, py) {
      const kind = { fish: false }, c = ringAt(forest, view, size, px, py, kind);
      if (c < 0) {
        const w = water(), k = view.side / size, at = w ? waterNear(w, forest.wet, size, (px - view.x) / k - 0.5, (py - view.y) / k - 0.5, Math.max(1, C.STOCK_TAP_PX / k)) : -1;
        if (at < 0) { tell('inviteMiss'); return -1; }
        addStock(forest, at); link.stock(at);
        const way = wayOf(w), body = bodyOf(w, forest, size, at), fish = fishIn(forest, w, size, body);
        show(w, way);
        const s = stockState(forest, w, size, way, room(), at, fish, body);
        tell('stocked', stockedText(s.state, fish, s.cap));
        return at;
      }
      const slot = kind.fish ? 'fishInvite' : 'invite', was = forest[slot];
      forest[slot] = c; link.invite(c, kind.fish); tell(kind.fish ? 'fishInvited' : 'invited');
      if (was >= 0 && was !== c) relines(box(was));
      relines(box(c));
      return c;
    },
    // I: the next ring's centre, in cells ({ x, y }), for the keyboard brush; null when there is none.
    next() {
      const r = allRings(forest);
      if (!r.length) { tell('inviteMiss'); return null; }
      turn = (turn + 1) % r.length;
      return { x: r[turn] % size + 0.5, y: Math.floor(r[turn] / size) + 0.5 };
    },
  };
}
