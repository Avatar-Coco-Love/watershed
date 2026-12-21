// The sheets (moved from main.js § sheets, Build 97, nothing changed in play; systems/upkeep.md § Build 97).
import * as C from '../config.js';
import { renderMapRegion } from '../render/map.js';
import { findArrows, drawArrows } from '../render/arrows.js';
import { seaWay } from '../sim/salmon.js';

// § sea mask (Build 106, systems/views.md § the sea arrows, D-286): which water reaches the mouth, worked out once per
// swept water (its step count changes with each new water from the Worker, a stroke's too); a pan, a zoom or a resize
// reuses it. `made` counts the times it was worked out (tests). No DOM: tests run it headless.
export function makeSea(size, height) {
  let steps = null, mask = null;
  const sea = {
    made: 0,
    of(wt, forest) {
      if (!mask || wt.steps !== steps) { mask = seaWay(wt, height, forest, size); steps = wt.steps; sea.made++; }
      return mask;
    },
  };
  return sea;
}

// § sheets: the map, the water overlay (systems/water.md § the water overlay: the land fades to pale paper, depth
// shows in four blue steps and arrows run along the rivers), the soil overlay (systems/soil.md) or the forest overlay
// (systems/forest.md § drawing) or the Change sheet (systems/sheets.md: land lost and gained since Year 1, against the
// start land the Worker makes again from the seed, asked for when first shown). The brush works on each.
// `paintWater(now)` repaints the water sheet (main.js § water sweep). `water`, `sweeper`, `fr` and `gotBase` are read
// when used (they are made after the sheets); `gotBase(h)` hands the start land on to the time-lapse.
export function makeSheets({ terrain, image, land, landCtx, sheetCtx, waterSheet, ctx, link, shores, game, paintWater, water, sweeper, fr, gotBase }) {
  let shown = 'map', arrows = [], arrowsKey = '', baseHeight = null;
  const sea = makeSea(terrain.size, terrain.height);
  const landFade = () => shown === 'map' ? 0 : C.OVERLAY_FADE;
  // Repaint a box of the on-screen sheet (cells x, y, w, h): the land, then the water over it.
  function compose(x, y, w, h) {
    sheetCtx.drawImage(land, x, y, w, h, x, y, w, h);
    sheetCtx.drawImage(waterSheet, x, y, w, h, x, y, w, h);
  }
  function show() {
    shown = game.sheet;
    shores.showHigh = shown === 'water'; // the year's high water, dashed on the Water sheet only (render/highwater.js)
    if (shown === 'change' && !baseHeight) link.base();
    renderMapRegion(terrain, image, 0, 0, terrain.size - 1, terrain.size - 1, landFade());
    landCtx.putImageData(image, 0, 0);
    if (water()) paintWater(true); // the whole sheet at once; only the water that changed is copied, but the land changed everywhere:
    compose(0, 0, terrain.size, terrain.size);
    arrowsKey = ''; const f = fr(); f.full = f.dirty = true;
  }
  function drawFlowArrows(view) {
    const sw = sweeper(), wt = sw.shown; // the water last swept onto the sheet (§ water sweep), so the arrows match the depths
    if (shown !== 'water' || !wt) return;
    const w = window.innerWidth, h = window.innerHeight, { x, y, side } = view, key = [wt.steps, x, y, side, w, h].join();
    if (key !== arrowsKey) { const m = sea.of(wt, sw.forest); arrows = findArrows(terrain.size, wt.flow, wt.fx, wt.fy, view, w, h, undefined, m); arrows.sea = m; arrowsKey = key; }
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, side, side); ctx.clip();
    drawArrows(ctx, arrows, view, terrain.size);
    ctx.restore();
  }
  link.onBase = h => { baseHeight = h; gotBase(h); if (shown === 'change' && water()) paintWater(); };
  return { show, drawArrows: drawFlowArrows, compose, landFade,
    get shown() { return shown; }, get arrows() { return arrows; }, sea, get baseHeight() { return baseHeight; } };
}
