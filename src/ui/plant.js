// The Plant tool's brush (Build 98: moved out of main.js with no change in play; systems/forest.md). A dab plants
// saplings here at once (for the marks, and the Forest sheet if it shows) and is kept; on release the stroke's dabs go
// to the Worker in one message, as a land stroke's new land does. `takesAt` says whether saplings take under a screen
// point: the Plant ring is dashed where they won't (rock, open water, wetland). No DOM: tests run it headless.
import { plantDab, canTake, whyNot } from '../sim/forest.js';

// `soil` is the live soil object (its `depth` is replaced each season); `water()` the last water reply or null;
// `planted(box)` tells the tree marks (ui/treework.js); `forestShown()` whether the Forest sheet shows, and
// `paintForest(box)` repaints it over a box; `relines(box)` redraws the lines and marks over a box.
export function makePlant(forest, size, { soil, water, planted, forestShown, paintForest, relines }) {
  let dabs = [], last = null; // last: the stroke's latest dab, [x, y, clearing], whether or not it took
  return {
    get dabs() { return dabs; },
    // One dab at (x, y) in cells, radius r cells: the box of cells it planted, or null when nothing took.
    dab(x, y, r, amount) {
      last = [x, y, amount < 0];
      const w = water(), box = plantDab(forest, soil.depth, w && w.depth, x, y, r, amount);
      if (!box) return null;
      dabs.push([x, y, r, amount]);
      planted(box);
      if (forestShown() && w) paintForest(box); // the Forest sheet shows the saplings at once, even paused
      relines(box);
      return box;
    },
    // Will saplings take under this screen point?
    takesAt(view, px, py) {
      const k = size / view.side, x = Math.floor((px - view.x) * k), y = Math.floor((py - view.y) * k);
      const w = water();
      return x >= 0 && y >= 0 && x < size && y < size && canTake(soil.depth, w && w.depth, y * size + x, forest.wet);
    },
    // Build 117 (systems/replies.md): a stroke that took nowhere answers on release. The reply's name (ui/key.js NOTES),
    // by what lies under its last point, or '' when it took anywhere. Read before `send`; asked once a stroke.
    miss() {
      const l = last; last = null;
      if (!l || dabs.length) return '';
      if (l[2]) return 'plantClear';
      const at = v => Math.min(size - 1, Math.max(0, Math.round(v))), w = water(), why = whyNot(soil.depth, w && w.depth, at(l[1]) * size + at(l[0]), forest.wet);
      return why === 'water' ? 'plantWater' : why === 'rock' ? 'plantRock' : 'plantFull';
    },
    // A stroke is over: its dabs go to the Worker (`link.plant`), once.
    send(link) { if (dabs.length) link.plant(dabs.splice(0)); },
    // A stroke taken back (a pinch began): its dabs are dropped.
    clear() { dabs = []; last = null; },
  };
}
