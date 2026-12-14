// The tree marks (moved from main.js § forest, Build 59, nothing changed in play; systems/forest.md § drawing).
// Once a season the Worker sends back its trees. They are taken on the worn land's terms: only with the last stroke's
// seq and no stroke in hand. Marks are redrawn by block where some cell's cover crossed a FOREST_MARK_STEP; each block
// is queued once, and one is relined a frame. A block off screen is dropped: the view moving there draws it whole.
// Fire's marks (ui/firework.js) and a Plant stroke feed the same queue. No DOM: tests run it headless.
import * as C from '../config.js';
import { changedBoxes } from '../sim/erosion.js';
import { isWet } from '../sim/wetland.js';

export const markStep = c => Math.floor(c / C.FOREST_MARK_STEP);
// Cells as [cell, 0, ...] pairs, for blocks().
const pairs = cells => { const out = []; for (const c of cells) out.push(c, 0); return out; };
// A cell's marks as drawn: its cover's step, and 128 if it is wetland (marsh tufts, Wetlands 1), so either change relines.
const WET_BIT = 128;
export const markOf = (forest, i) => markStep(forest.cover[i]) | (forest.wet && isWet(forest.wet[i]) ? WET_BIT : 0);
// A plain loop: `Uint8Array.from(cover, markStep)` took ~23 ms on a 4× throttled phone, once a season (Audit 30).
export const marksOf = forest => { const m = new Uint8Array(forest.cover.length); for (let i = 0; i < m.length; i++) m[i] = markOf(forest, i); return m; };
// Two lists hold the same numbers in the same order.
const same = (a, b) => a.length === b.length && a.every((v, k) => v === b[k]);

// § tree work. `forest` holds the trees shown (`cover`, `age`, `dead`) and the wetlands (`wet`); `size` is the map's side in cells.
// `onScreen(box)` says whether a box of cells shows; `relines(box)` redraws the lines and marks over a box.
// `arrived(cell)` hears of each colony new since the last reply (sim/beaver.js), for the note (ui/key.js); `left(cell)` of
// each that left (Beavers 2); `ran()` of a run of salmon in a valley that had none (Salmon 1); `fedBanks()` of a run
// that fed the banks (once, and not in the first run's season), `ringed()` of salmon rings where there were none (Salmon 2).
export function makeTreeWork(forest, size, { onScreen, relines, arrived = null, left = null, ran = null, fedBanks = null, ringed = null }) {
  const n = size;
  const tw = {
    drawn: marksOf(forest), // each cell's mark step as last drawn
    queue: [], // blocks of marks still to reline
    // A reply from the Worker with trees, `held` while a stroke or a key brush is in hand. Returns whether it was taken.
    take(r, seq, held) {
      if (r.seq !== seq || held) return false;
      forest.cover = r.cover; forest.age = r.age; forest.dead = r.dead; if (r.wet) forest.wet = r.wet;
      if (r.beavers) tw.beavers(r.beavers);
      if (r.rings) tw.rings(r.rings, r.invite);
      if (r.salmon) tw.salmon(r.salmon, r.gravel || [], r.share || 0, r.fed || []);
      if (r.fishRings) tw.fishRings(r.fishRings, r.fishInvite);
      const now = marksOf(forest);
      tw.add(changedBoxes(tw.drawn, now, n, C.CONTOUR_CHUNK, 0.5)); tw.drawn = now;
      return true;
    },
    // The colonies as the Worker has them: a dam that came or went is relined (a box round it, wide enough for the
    // lodge at any zoom), and each new one is told to `arrived`.
    beavers(list) {
      const old = forest.beavers || [], had = new Set(), have = new Set();
      for (let q = 0; q < old.length; q += 3) had.add(old[q]);
      for (let q = 0; q < list.length; q += 3) have.add(list[q]);
      forest.beavers = list;
      const box = tw.box, gone = [...had].filter(c => !have.has(c)), came = [...have].filter(c => !had.has(c));
      tw.add([...gone, ...came].map(box));
      if (arrived) for (const c of came) arrived(c);
      if (left) for (const c of gone) left(c);
    },
    // Beavers 2: the rings (sites one could invite a colony to) and the site invited (or −1), as the Worker has them;
    // a ring that came, went or changed is relined.
    rings(list, invite = -1) {
      const old = forest.rings || [], was = forest.invite, on = new Set(list), had = new Set(old);
      forest.rings = list; forest.invite = invite;
      const moved = [...old.filter(c => !on.has(c)), ...list.filter(c => !had.has(c))];
      if (was !== invite) moved.push(was, invite);
      tw.add(moved.filter(c => c >= 0).map(c => tw.box(c)));
    },
    // Salmon 1: the run as the Worker has it (sim/salmon.js). The blocks under the chevrons that came or went are
    // relined (a chevron reaches SALMON_PX past its cell, ~4 cells at the widest view); a valley that had no run at all
    // and now has one is told to `ran`.
    // Salmon 2: `fed`, the banks the run fed (cells), relined where they came or went.
    salmon(list, gravel, share, fed = []) {
      const was = forest.salmon || [0, 0, 0, 0, 0], old = forest.gravel || [], oldFed = forest.fed || [];
      forest.salmon = list; forest.gravel = gravel; forest.share = share; forest.fed = fed;
      // Only what changed is relined: the Worker sends the same banks every season (B-019, Audit 70: ~176 blocks a season).
      if (!same(old, gravel)) tw.add(tw.blocks([old, gravel], 4));
      if (!same(oldFed, fed)) tw.add(tw.blocks([pairs(oldFed), pairs(fed)], 2));
      if (ran && list[4] > 0 && was.every(v => !v)) ran();
      else if (fedBanks && fed.length && !tw.fedTold && !same(oldFed, fed)) { tw.fedTold = true; fedBanks(); } // once a session, not with the first run's note
    },
    // Salmon 2: the red rings (where the run nearly reaches gravel) and the one invited (or −1); a ring that came, went
    // or changed is relined.
    fishRings(list, invite = -1) {
      const old = forest.fishRings || [], was = forest.fishInvite, on = new Set(list), had = new Set(old);
      forest.fishRings = list; forest.fishInvite = invite;
      const moved = [...old.filter(c => !on.has(c)), ...list.filter(c => !had.has(c))];
      if (was !== invite) moved.push(was, invite);
      tw.add(moved.filter(c => c >= 0).map(c => tw.box(c)), true); // first in the queue: a ring is a call to act
      if (ringed && list.length && !old.length) ringed();
    },
    // The CONTOUR_CHUNK blocks within `pad` cells of the cells in lists of [cell, way, ...].
    blocks(lists, pad) {
      const CH = C.CONTOUR_CHUNK, seen = new Set(), out = [];
      for (const l of lists) for (let q = 0; q < l.length; q += 2) {
        const x = l[q] % n, y = Math.floor(l[q] / n);
        for (let by = Math.floor(Math.max(0, y - pad) / CH); by <= Math.floor(Math.min(n - 1, y + pad) / CH); by++)
          for (let bx = Math.floor(Math.max(0, x - pad) / CH); bx <= Math.floor(Math.min(n - 1, x + pad) / CH); bx++) {
            const k = by * 4096 + bx;
            if (!seen.has(k)) { seen.add(k); out.push({ x0: bx * CH, y0: by * CH, x1: Math.min(n - 1, bx * CH + CH - 1), y1: Math.min(n - 1, by * CH + CH - 1) }); }
          }
      }
      return out;
    },
    // A box of cells round a dam or ring, wide enough for its marks at any zoom (BEAVER_HIT_PX at zoom 1 is ~16 cells).
    box(c) { const x = c % n, y = Math.floor(c / n), R = 16; return { x0: Math.max(0, x - R), y0: Math.max(0, y - R), x1: Math.min(n - 1, x + R), y1: Math.min(n - 1, y + R) }; },
    // Blocks of marks to redraw, each block queued once; `first` puts them at the head of the queue.
    add(boxes, first = false) {
      const have = new Set(tw.queue.map(b => b.x0 + ',' + b.y0)), fresh = boxes.filter(b => !have.has(b.x0 + ',' + b.y0));
      if (first) tw.queue.unshift(...fresh); else tw.queue.push(...fresh);
    },
    // A cell lost its trees (fire): its marks count as gone.
    clear(i) { tw.drawn[i] = 0; },
    // A Plant dab changed a box of cells, relined at once by the caller: note its marks as drawn.
    planted(box) {
      for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) { const i = y * n + x; tw.drawn[i] = markOf(forest, i); }
    },
    // The trees were put back (a stroke taken back): every mark is as drawn from them.
    reset() { tw.drawn = marksOf(forest); },
    // Drop blocks off screen from the head of the queue (drawn whole when the view moves there).
    prune() { while (tw.queue.length && !onScreen(tw.queue[0])) tw.queue.shift(); },
    // One frame of tree marks: one block relined.
    move() { if (tw.queue.length) relines(tw.queue.shift()); },
  };
  return tw;
}
