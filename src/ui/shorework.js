// When lake shores and rivers move (moved from main.js § shores, Build 44, nothing changed in play; systems/shores.md).
// The water last swept on waits; it is taken SHORE_TAKE_ROWS rows a frame, in frames free of a band or a save slice;
// then its blocks whose shore may have moved are retraced, SHORE_BLOCKS a frame, and those that changed on screen
// relined. The first water of a visit is taken and traced whole, at the next full redraw. No DOM: tests run it headless.
import * as C from '../config.js';
import { setWater, takeWater, finishWater, stepShores, staleRiver } from '../render/shores.js';

// § shore work. `shores` from render/shores.js `makeShores`; `onScreen(box)` says whether a box of cells shows;
// `relines(box)` redraws the lines over a box; `full()` asks for a whole redraw, lines too (B-033); `still()`: the clock is paused. `now()` gives real ms.
export function makeShoreWork(shores, { onScreen, relines, full, still = () => false, now = () => performance.now() }) {
  let waiting = null, taking = null, turn = 0, takenAt = -1e9;
  let riverTurn = 0; // a block whose river alone changed is relined every RIVER_RELINE_EVERY shore turns; paused, every turn
  const sw = {
    // A sweep of the water sheet ended: this water is next to take (a newer one replaces it while it waits).
    give(water) { waiting = water; },
    // The sheet was painted whole at once (a sheet change, a visit's first water): take this water whole, now.
    setNow(water) { waiting = taking = null; setWater(shores, water, true); shores.highCleared = false; full(); },
    // Is there shore work left: a water waiting or being taken, blocks to retrace or rivers to reline?
    get due() { return !!(waiting || taking || shores.queue.length || shores.stale.length); },
    // Shores take every other free frame when they have work, so worn land or trees never hold them back (nor they those).
    turn() { return sw.due && !!(++turn & 1); },
    // One frame of shore work.
    move() {
      // A new water waits while blocks are queued, up to SHORE_TAKE_GAP_MS: taking every repaint at 10× left no turns to
      // retrace in (measured: the queue stuck at 220 blocks).
      const t0 = now();
      if (!taking && waiting && (!shores.queue.length || t0 - takenAt >= C.SHORE_TAKE_GAP_MS)) {
        taking = { water: waiting, row: 0 }; waiting = null; takenAt = t0;
      }
      if (taking) {
        const n = shores.size, t = taking;
        if (!shores.filled) { setWater(shores, t.water, true); shores.highCleared = false; taking = null; full(); return; }
        const y1 = Math.min(n - 1, t.row + C.SHORE_TAKE_ROWS - 1);
        takeWater(shores, t.water, t.row, y1); t.row = y1 + 1;
        if (shores.highCleared) { shores.highCleared = false; if (shores.showHigh) full(); } // a new spring: the dashes go
        if (t.row >= n) { finishWater(shores); taking = null; }
        return;
      }
      // Paused, with no block left to retrace, the rivers need not wait their turn: old river ink stood up to 14 s (Audit 140).
      const b = stepShores(shores, C.SHORE_BLOCKS, onScreen) || (++riverTurn % C.RIVER_RELINE_EVERY === 0 || still() && !shores.queue.length) && staleRiver(shores, onScreen);
      if (b) relines(b);
    },
  };
  return sw;
}
