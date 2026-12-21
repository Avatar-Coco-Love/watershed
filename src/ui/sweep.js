// The water sweep (moved from main.js § water sweep, Build 51, nothing changed in play; Build 34). A repaint of the
// water sheet is spread over WATER_SWEEP_BANDS frames, a band of rows a frame, each from the same water (taken when the
// sweep starts); only the box of pixels a band changed is copied, composed and redrawn on screen. Painted and drawn whole
// at once, a repaint every 0.2 s at 10× was the peak of both our work and the browser's (scaling the whole sheet onto the
// screen). When the sweep ends the sheet is exactly what one whole repaint would give. No DOM: tests run it headless.
import * as C from '../config.js';
import { renderWater, renderDepthSheet, changedBox } from '../render/water.js';
import { renderSoilSheet } from '../render/soil.js';
import { renderForestSheet } from '../render/forest.js';
import { renderChangeSheet } from '../render/change.js';

// § sweep. `img` is the water sheet's ImageData and `ctx` its canvas's 2D context (anything with putImageData);
// `compose(x, y, w, h)` repaints that box of the on-screen sheet; `damage(box)` redraws a box of cells on screen;
// `done(water)` hears that a sweep's last band is down.
export function makeSweep({ size: n, img, ctx, compose, damage, done }) {
  const drawn = new Uint32Array(n * n); // the sheet's pixels as last copied to its canvas (32-bit words)
  const sw = {
    job: null, // the sweep under way: { row, sheet, water, soil, look, forest, height, base() }
    box: null, // its last band's box of changed cells (tests)
    shown: null, // the water last swept onto the sheet
    forest: null, // and the trees it was painted with (the sea arrows read their wetlands and dams)
    drawn,
    // Start a sweep from the top. `job`: the sheet, its water, and what that sheet is painted from.
    start(job) { sw.job = { row: 0, ...job }; sw.shown = job.water; sw.forest = job.forest || null; },
    // Paint the whole sheet at once.
    finish() { while (sw.job) sw.band(n); },
    // One band of `rows` rows, its changed box copied to the canvas, composed and redrawn on screen.
    band(rows = Math.ceil(n / C.WATER_SWEEP_BANDS)) {
      const { sheet, water: wt, soil: sl, look } = sw.job, y0 = sw.job.row, y1 = Math.min(n - 1, y0 + rows - 1);
      if (sheet === 'water') renderDepthSheet(img, n, wt.depth, y0, y1);
      else if (sheet === 'soil') renderSoilSheet(img, n, sl.depth, sl.moist, wt.depth, y0, y1);
      else if (sheet === 'forest') renderForestSheet(img, n, sw.job.forest, sl.depth, wt.depth, { x0: 0, y0, x1: n - 1, y1 });
      else if (sheet === 'change') renderChangeSheet(img, n, sw.job.height, sw.job.base(), wt.depth, { x0: 0, y0, x1: n - 1, y1 });
      else renderWater(img, n, wt.depth, wt.flow || new Float32Array(n * n), look, y0, y1);
      sw.job.row = y1 + 1;
      if (sw.job.row >= n) { sw.job = null; done(wt); }
      // On the water sheet a band is redrawn whole even if no pixel changed: its flow arrows follow the new water.
      const b = sheet === 'water' ? (changedBox(img.data, drawn, n, y0, y1), { x0: 0, y0, x1: n - 1, y1 }) : changedBox(img.data, drawn, n, y0, y1);
      sw.box = b;
      if (!b) return;
      const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
      ctx.putImageData(img, 0, 0, b.x0, b.y0, w, h); compose(b.x0, b.y0, w, h);
      damage(b);
    },
    // Copy a box of `img` to the canvas, and note it as drawn (a stroke's repaint between sweeps).
    put(x, y, w, h) {
      ctx.putImageData(img, 0, 0, x, y, w, h);
      const px = new Uint32Array(img.data.buffer);
      for (let r = y; r < y + h; r++) drawn.set(px.subarray(r * n + x, r * n + x + w), r * n + x);
    },
  };
  return sw;
}
