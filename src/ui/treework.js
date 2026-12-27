// The tree marks (moved from main.js § forest, Build 59, nothing changed in play; systems/forest.md § drawing).
// Once a season the Worker sends back its trees. They are taken on the worn land's terms: only with the last stroke's
// seq and no stroke in hand. Marks are redrawn by block where some cell's cover crossed a FOREST_MARK_STEP; each block
// is queued once, and one is relined a frame. A block off screen is dropped: the view moving there draws it whole.
// Build 77: a block whose cover crossed a step but whose marks at this view came out as they show is not relined; a
// frame checks blocks for TREE_CHECK_MS until one needs it (a grown valley at 10× queues most blocks every season).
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
// each that left (Beavers 2); `marks(box)` gives one number for the marks a block shows now (render/forest.js marksKey; null:
// every block is relined); `ran()` of a run of salmon in a valley that had none (Salmon 1); `fedBanks()` of a run
// that
// fed the banks (`lost(cell)`: an invited site that got no beavers, Build 141; once, and not in the first run's season; Salmon 2).
export function makeTreeWork(forest, size, { onScreen, relines, marks = null, arrived = null, left = null, ran = null, fedBanks = null, news = null, lost = null }) {
  const n = size, CH = C.CONTOUR_CHUNK, per = Math.ceil(n / CH);
  // The marks key each block was last stroked with (by block index), and those relined but not yet stroked.
  let shown = new Map(), pend = new Map();
  const tw = {
    drawn: marksOf(forest), // each cell's mark step as last drawn
    queue: [], // blocks of marks still to reline
    passed: 0, // blocks passed over since the start, their marks as shown (Build 77; for tests and tools)
    get known() { return shown.size; }, // blocks whose stroked marks are known (for tests and tools)
    // A reply from the Worker with trees, `held` while a stroke or a key brush is in hand. Returns whether it was taken.
    take(r, seq, held) {
      if (r.stockNews && news) news(r.stockNews); // Build 118: told once, so also when the trees are not taken
      if (r.seq !== seq || held) return false;
      pend.clear(); // new trees: keys taken before them are not what will be stroked
      forest.cover = r.cover; forest.age = r.age; forest.dead = r.dead; if (r.wet) forest.wet = r.wet;
      if (r.beavers) tw.beavers(r.beavers);
      if (r.rings) tw.rings(r.rings, r.invites, r.ringAge);
      if (r.salmon) tw.salmon(r.salmon, r.gravel || [], r.share || 0, r.fed || []);
      if (r.fishRings) tw.fishRings(r.fishRings, r.fishInvite);
      if (r.stocks) { tw.stocks(r.stocks, r.fishSpots || [], r.fishPale || []); forest.room = r.room; }
      if (typeof r.need === 'string') forest.need = r.need; // Build 108: the salmon's missing need (ui/needs.js)
      const now = marksOf(forest);
      tw.add(changedBoxes(tw.drawn, now, n, CH, 0.5).map(b => ({ ...b, trees: true }))); tw.drawn = now;
      return true;
    },
    // The colonies as the Worker has them: when a dam came or went all are relined (a box round each, wide enough for its
    // lodge at any zoom; a colony near another turns its lodge the other way, render/beaver.js), and each new one is told to `arrived`.
    beavers(list) {
      const old = forest.beavers || [], had = new Set(), have = new Set();
      for (let q = 0; q < old.length; q += 3) had.add(old[q]);
      for (let q = 0; q < list.length; q += 3) have.add(list[q]);
      forest.beavers = list;
      const gone = [...had].filter(c => !have.has(c)), came = [...have].filter(c => !had.has(c));
      if (gone.length || came.length) tw.add([...new Set([...had, ...have])].map(c => tw.box(c, 28)));
      if (arrived) for (const c of came) arrived(c);
      if (left) for (const c of gone) left(c);
    },
    // Beavers 2: the rings (sites one could invite a colony to) and the sites invited, as the Worker has them; a ring that
    // came, went or changed is relined. An invite that brought no beavers (its wood gone) is told to `lost` (Build 141).
    rings(list, invites = [], age = []) {
      const old = forest.rings || [], was = forest.invites || [], homes = (forest.beavers || []).filter((_, q) => q % 3 === 0);
      forest.rings = list; forest.invites = invites; forest.ringAge = age;
      const other = (a, b) => a.filter(c => !b.includes(c));
      tw.add([...other(old, list), ...other(list, old), ...other(was, invites), ...other(invites, was)].map(c => tw.box(c)));
      if (lost) for (const c of other(was, invites)) if (!homes.includes(c)) lost(c);
    },
    // Build 141: the rings show only while the Animals tool is chosen with their animal ('beavers', 'salmon', or '' for
    // neither; render/forest.js); a change relines them, first in the queue.
    calling(name) {
      if (forest.calling === name) return;
      forest.calling = name;
      tw.add([...forest.rings || [], ...forest.fishRings || []].map(c => tw.box(c)), true);
    },
    // Salmon 1: the run as the Worker has it (sim/salmon.js). The blocks under the chevrons that came or went are
    // relined (a chevron reaches SALMON_PX past its cell, ~4 cells at the widest view); a valley that had no run at all
    // and now has one is told to `ran`.
    // Salmon 2: `fed`, the banks the run fed (cells): not drawn since Build 114.
    salmon(list, gravel, share, fed = []) {
      const was = forest.salmon || [0, 0, 0, 0, 0], old = forest.gravel || [], oldFed = forest.fed || [];
      forest.salmon = list; forest.gravel = gravel; forest.share = share; forest.fed = fed;
      // Only what changed is relined: the Worker sends the same banks every season (B-019, Audit 70: ~176 blocks a season).
      if (!same(old, gravel)) tw.add(tw.blocks([old, gravel], 4));
      if (ran && list[4] > 0 && was.every(v => !v)) ran();
      else if (fedBanks && fed.length && !tw.fedTold && !same(oldFed, fed)) { tw.fedTold = true; fedBanks(); } // once a session, not with the first run's note
    },
    // Build 114: the salmon put in by hand, and where they show; relined where a fish came, went, or
    // turned paler or back (Build 118: `pale`, those whose water does not suit them).
    stocks(list, spots, pale = []) {
      const old = forest.fishSpots || [], had = new Set(old), on = new Set(spots);
      const wasPale = new Set(forest.fishPale || []), isPale = new Set(pale);
      forest.stocks = list; forest.fishSpots = spots; forest.fishPale = pale;
      const moved = [...old.filter(c => !on.has(c)), ...spots.filter(c => !had.has(c) || wasPale.has(c) !== isPale.has(c))];
      // One fish shows in each SALMON_SPOT_PX square of the screen, so a fish that stays can show or hide with one that
      // came or went near it: it is relined too, or it stands there cut at a block's edge (B-031).
      const near = c => moved.some(m => Math.abs(m % n - c % n) <= C.STOCK_NEAR && Math.abs(Math.floor(m / n) - Math.floor(c / n)) <= C.STOCK_NEAR);
      tw.add(tw.blocks([pairs(moved.length ? [...moved, ...spots.filter(c => had.has(c) && near(c))] : [])], 9), true);
    },
    // Salmon 2: the red rings (where the run nearly reaches gravel) and the one invited (or −1); a ring that came, went
    // or changed is relined.
    fishRings(list, invite = -1) {
      const old = forest.fishRings || [], was = forest.fishInvite, on = new Set(list), had = new Set(old);
      forest.fishRings = list; forest.fishInvite = invite;
      const moved = [...old.filter(c => !on.has(c)), ...list.filter(c => !had.has(c))];
      if (was !== invite) moved.push(was, invite);
      tw.add(moved.filter(c => c >= 0).map(c => tw.box(c)), true); // first in the queue: a ring is a call to act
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
    // A box of cells round a dam or ring, wide enough for its marks at any zoom (BEAVER_HIT_PX at zoom 1 is ~16 cells; a
    // dam's lodge reaches 24 px from it, 28 cells on the smallest map).
    box(c, R = 16) { const x = c % n, y = Math.floor(c / n); return { x0: Math.max(0, x - R), y0: Math.max(0, y - R), x1: Math.min(n - 1, x + R), y1: Math.min(n - 1, y + R) }; },
    // Blocks of marks to redraw, each block queued once; `first` puts them at the head of the queue. Only blocks queued
    // for the trees alone (`trees`) may be passed over: anything else queued on the same block makes it a must.
    add(boxes, first = false) {
      const id = b => `${b.x0},${b.y0},${b.x1},${b.y1}`, have = new Map(tw.queue.map(b => [id(b), b])), fresh = []; // whole boxes: a ring's is wider than a block at its corner (B-039)
      for (const b of boxes) { const q = have.get(id(b)); if (!q) fresh.push(b); else { if (!b.trees) q.trees = false; if (first) { tw.queue.splice(tw.queue.indexOf(q), 1); fresh.push(q); } } } // `first` moves one already waiting too
      if (first) tw.queue.unshift(...fresh); else tw.queue.push(...fresh);
      if (boxes.length) pend.clear(); // the valley changed: keys taken before it are not what will be stroked
    },
    // The layer was stroked over a box of cells (null: all of it, render/frame.js): blocks it touched show what was
    // relined in them since, or nothing known.
    stroked(box) {
      if (!box) shown = new Map();
      else for (let by = Math.floor(box.y0 / CH); by <= Math.floor(box.y1 / CH); by++) for (let bx = Math.floor(box.x0 / CH); bx <= Math.floor(box.x1 / CH); bx++) shown.delete(by * per + bx);
      for (const [k, m] of pend) shown.set(k, m);
      pend.clear();
    },
    // A cell lost its trees (fire): its marks count as gone.
    clear(i) { tw.drawn[i] = 0; pend.clear(); },
    // A Plant dab changed a box of cells, relined at once by the caller: note its marks as drawn.
    planted(box) {
      pend.clear();
      for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) { const i = y * n + x; tw.drawn[i] = markOf(forest, i); }
    },
    // The trees were put back (a stroke taken back): every mark is as drawn from them.
    reset() { tw.drawn = marksOf(forest); pend.clear(); },
    // Drop blocks off screen from the head of the queue (drawn whole when the view moves there).
    prune() { while (tw.queue.length && !onScreen(tw.queue[0])) tw.queue.shift(); },
    // One frame of tree marks (Build 77): a block queued for the trees whose marks show as they are now is passed over,
    // for up to TREE_CHECK_MS, until one needs relining. With a long queue, queued blocks beside it that need it too
    // join it, within TREE_JOIN blocks a side (never two far apart: they would reline one wide box between them).
    move() {
      const until = performance.now() + C.TREE_CHECK_MS;
      for (let k = 0; tw.queue.length && (k === 0 || performance.now() < until); k++) {
        const b = tw.queue.shift();
        if (!onScreen(b) || tw.same(b)) continue; // off screen: drawn whole when the view moves there
        let box = b;
        const side = C.TREE_JOIN * CH, long = tw.queue.length >= C.TREE_JOIN_QUEUE;
        for (let j = 0; long && j < tw.queue.length;) {
          const q = tw.queue[j], x0 = Math.min(box.x0, q.x0), y0 = Math.min(box.y0, q.y0), x1 = Math.max(box.x1, q.x1), y1 = Math.max(box.y1, q.y1);
          if (x1 - x0 >= side || y1 - y0 >= side || !onScreen(q)) { j++; continue; }
          tw.queue.splice(j, 1);
          if (!tw.same(q)) box = { x0, y0, x1, y1 };
        }
        return relines(box);
      }
    },
    // A block queued for the trees alone whose marks show as they are now (counted in `passed`); else its marks are
    // noted as relined.
    same(b) {
      if (!b.trees || !marks) return false;
      const key = Math.floor(b.y0 / CH) * per + Math.floor(b.x0 / CH), m = marks(b);
      if (shown.get(key) === m) { tw.passed++; return true; }
      pend.set(key, m); return false;
    },
  };
  return tw;
}
