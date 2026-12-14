// The Invite tool (Beavers 2, Q-035 a as Proposed; systems/beavers.md § Beavers 2): a site close to ready shows a dotted
// ring (render/forest.js § rings). With Invite chosen, a tap or click on a ring, or Enter (or E) with the keyboard brush
// on it, invites a colony there: it comes the next spring if the site still can take one (sim/beaver.js canInvite).
// I steps the keyboard brush from ring to ring. One invite at a time: a new one replaces the last. No DOM: tests run it.
// Salmon 2: the red rings (`forest.fishRings`, sim/salmon.js) take an invite too, for salmon; one of each at a time.
import * as C from '../config.js';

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
const allRings = forest => [...(forest.rings || []), ...(forest.fishRings || [])];

// `link.invite(cell)` tells the Worker; `tell(note)` shows a one-season note (ui/key.js NOTES); `relines(box)` redraws
// the marks over a box of cells, `box(cell)` the box round a ring (ui/treework.js).
export function makeInvite(forest, size, { link, tell, relines, box }) {
  let turn = -1;
  return {
    // A tap at a screen point: invites the ring there, or says how. Returns the cell invited, or −1.
    tap(view, px, py) {
      const kind = { fish: false }, c = ringAt(forest, view, size, px, py, kind);
      if (c < 0) { tell(allRings(forest).length ? 'inviteMiss' : 'inviteNone'); return -1; }
      const slot = kind.fish ? 'fishInvite' : 'invite', was = forest[slot];
      forest[slot] = c; link.invite(c, kind.fish); tell(kind.fish ? 'fishInvited' : 'invited');
      if (was >= 0 && was !== c) relines(box(was));
      relines(box(c));
      return c;
    },
    // I: the next ring's centre, in cells ({ x, y }), for the keyboard brush; null when there is none.
    next() {
      const r = allRings(forest);
      if (!r.length) { tell('inviteNone'); return null; }
      turn = (turn + 1) % r.length;
      return { x: r[turn] % size + 0.5, y: Math.floor(r[turn] / size) + 0.5 };
    },
  };
}
