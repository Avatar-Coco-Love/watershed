// The worn land (moved from main.js § worn land, Build 53, nothing changed in play; systems/water.md § erosion, D-211).
// Once a season the Worker sends back the land its rivers have worn. It is taken only when no stroke is in hand or still
// on its way to the Worker (seq); then only the blocks whose land has moved LAND_REDRAW_DELTA since they were last drawn
// are queued, and LAND_REDRAW_BLOCKS of them redrawn a frame (all at once restroked most of the screen's lines in one
// frame: measured, the water sheet at 10× fell from 52 to 40 fps; two scattered blocks still joined into one wide box of
// lines). No DOM: tests run it headless.
import * as C from '../config.js';
import { changedBoxes } from '../sim/erosion.js';

// § worn work. `terrain` holds the land shown (`height`, `size`); `redraw(box)` repaints a box of cells on the map.
export function makeWornWork(terrain, { redraw }) {
  const n = terrain.size;
  const drawn = terrain.height.slice(); // the land as last drawn on the map
  const ww = {
    worn: 0, // worn lands taken (tests)
    queue: [], // blocks still to redraw
    drawn,
    // A reply from the Worker with worn land, `held` while a stroke or a key brush is in hand. Its seq must be the last
    // stroke's: older land would undo the stroke. Returns whether it was taken.
    take(r, seq, held) {
      if (r.seq !== seq || held) return false;
      terrain.height.set(r.height); ww.worn++;
      ww.queue = changedBoxes(drawn, terrain.height, n, C.CONTOUR_CHUNK, C.LAND_REDRAW_DELTA);
      return true;
    },
    // A box of cells is being redrawn: note its land as drawn.
    mark(box) {
      for (let y = box.y0; y <= box.y1; y++) drawn.set(terrain.height.subarray(y * n + box.x0, y * n + box.x1 + 1), y * n + box.x0);
    },
    // One frame of worn land: LAND_REDRAW_BLOCKS blocks redrawn.
    move() { for (let k = 0; k < C.LAND_REDRAW_BLOCKS && ww.queue.length; k++) redraw(ww.queue.shift()); },
  };
  return ww;
}
