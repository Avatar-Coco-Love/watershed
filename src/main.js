// Boots the game: makes a valley, draws it, runs the season clock, and lets the player shape the land.
import * as C from './config.js';
import { makeTerrain, applyBrush } from './sim/terrain.js';
import { makeClock, tickClock } from './sim/clock.js';
import { renderMapImage, renderMapRegion } from './render/map.js';
import { makeContours, invalidate, drawContours } from './render/contours.js';
import { makeCamera, viewOf, setFit, keepInView } from './ui/camera.js';
import { makeInput } from './ui/input.js';
import { makeHud } from './ui/hud.js';
import { makeHint } from './ui/hint.js';
import { makeSave, readSave } from './sim/save.js';
import { loadText, saveText } from './ui/store.js';
import { makeWaterLink } from './ui/waterlink.js';
import { renderWater, renderDepthSheet } from './render/water.js';
import { findArrows, drawArrows } from './render/arrows.js';
import { changedBoxes } from './sim/erosion.js';
import { makeSoil } from './sim/soil.js';
import { renderSoilSheet } from './render/soil.js';
import { makeMenu } from './ui/menu.js';
import { makeForest, plantDab, canTake } from './sim/forest.js';
import { drawTrees, drawPlantRing, renderForestSheet } from './render/forest.js';

// § setup
const params = new URLSearchParams(location.search);
// The saved valley comes back on start (D-205). `?seed=N&new=1` is New valley (systems/menu.md): it starts N and
// replaces the save. A plain `?seed=N` link for another valley resumes the save and asks first (§ link, below).
const saved = readSave(loadText() || '');
const asked = Math.floor(Number(params.get('seed'))) || 0, startNew = asked > 0 && params.get('new') === '1';
const resume = !saved.error && saved.size === C.MAP_SIZE && !startNew ? saved : null;
const linkSeed = resume && asked > 0 && asked !== resume.seed ? asked : 0;
const seed = resume ? resume.seed : asked || 1;
const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
const terrain = makeTerrain(seed);
if (resume) terrain.height.set(resume.height);
// The sheet drawn on screen (one pixel per cell) is the land's tints and shading with the water painted over it, so a
// frame scales one image, not two (D-207). The land image is kept apart, to repaint the sheet where either changes.
const sheet = document.createElement('canvas'), land = document.createElement('canvas');
sheet.width = sheet.height = land.width = land.height = terrain.size;
const sheetCtx = sheet.getContext('2d'), landCtx = land.getContext('2d');
const image = renderMapImage(terrain);
landCtx.putImageData(image, 0, 0);
sheetCtx.drawImage(land, 0, 0);
const contours = makeContours(terrain);
// Contours are stroked once into a screen-sized layer, then only where the land changes or when the view moves.
const layer = document.createElement('canvas'), layerCtx = layer.getContext('2d');
let layerView = null, layerBox = null, viewMovedAt = -1e9, fullStrokes = 0, linesAt = -1e9, drafted = null, drafts = 0, sharpQueue = [];
// A box of cells cut into CONTOUR_CHUNK blocks (all of a stroke's draft lines at once cost 100 ms on a slow phone).
function blocksOf(b, c = C.CONTOUR_CHUNK) {
  const out = [];
  for (let y = b.y0; y <= b.y1; y += c) for (let x = b.x0; x <= b.x1; x += c) out.push({ x0: x, y0: y, x1: Math.min(b.x1, x + c - 1), y1: Math.min(b.y1, y + c - 1) });
  return out;
}
document.getElementById('version').textContent = C.VERSION;
document.getElementById('seed').textContent = 'No. ' + seed;

const game = { seed, clock: resume ? Object.assign(makeClock(), resume.clock) : makeClock(), tool: 'raise', sheet: 'map', resumed: !!resume };

// § water (systems/water.md): the clock owes WATER_STEPS_PER_SEASON steps a season; the Worker runs them (ui/waterlink.js)
// and sends back depth and flow, painted into a one-pixel-per-cell layer over the map. A valley saved before water
// existed starts dry from today, not from year 1.
const waterTarget = () => Math.floor(game.clock.seasons * C.WATER_STEPS_PER_SEASON + 1e-9);
let water = resume && resume.water ? { steps: resume.water.steps, depth: resume.water.depth, flow: null, fx: null, fy: null } : null;
let waterFresh = !!water, waterDrawnAt = -1e9, waterDrawnSteps = -1e9;
const waterSheet = document.createElement('canvas');
waterSheet.width = waterSheet.height = terrain.size;
const waterCtx = waterSheet.getContext('2d'), waterImg = waterCtx.createImageData(terrain.size, terrain.size);
// § soil (systems/soil.md): the Worker owns it with the land; once a season its reply carries the soil depth and moisture.
// A valley saved before soil existed has it laid on its land as a new valley does (sim/soil.js).
const soil = makeSoil(terrain.height, terrain.size, resume && resume.soil, water && water.depth);
// § forest (systems/forest.md): the Worker owns the trees with the soil; a Plant stroke plants here at once (for the
// marks) and its dabs go to the Worker on release, as a land stroke does. Once a season its trees come back, taken on
// the same terms as the worn land; tree marks are redrawn by block where some cell's cover crossed a FOREST_MARK_STEP.
const forest = makeForest(terrain.size, resume && resume.forest);
const markStep = c => Math.floor(c / C.FOREST_MARK_STEP);
let drawnMarks = Uint8Array.from(forest.cover, markStep), treeQueue = [], dabs = [];
const link = makeWaterLink({ size: terrain.size, seed, height: terrain.height, depth: water && water.depth, steps: water ? water.steps : waterTarget(), soil: soil.depth, forest },
  r => { water = r; waterFresh = true; if (r.soil) { soil.depth = r.soil; soil.moist = r.moist; } if (r.height) wornLand(r); if (r.cover) grownTrees(r); });
function grownTrees(r) {
  if (r.seq !== link.seq || stroke || brush.key) return;
  forest.cover = r.cover; forest.age = r.age; forest.dead = r.dead;
  const now = Uint8Array.from(forest.cover, markStep);
  treeQueue = changedBoxes(drawnMarks, now, terrain.size, C.CONTOUR_CHUNK, 0.5); drawnMarks = now;
}
// Redraw only the lines and marks over a box of cells (the land under it is unchanged).
function relines(box) { layerBox = union(layerBox, box); damage = join(damage, screenBox(box)); dirty = true; }
// § worn land (systems/water.md § erosion, D-211): once a season the Worker sends back the land its rivers have worn.
// It is taken only when no stroke is in hand or still on its way to the Worker (seq); then only the blocks whose land
// has moved LAND_REDRAW_DELTA since they were last drawn are queued, and LAND_REDRAW_BLOCKS of them redrawn a frame (all
// at once restroked most of the screen's lines in one frame: measured, the water sheet at 10× fell from 52 to 40 fps;
// two scattered blocks still joined into one wide box of lines).
const drawnHeight = terrain.height.slice();
let worn = 0, wornQueue = [];
function wornLand(r) {
  if (r.seq !== link.seq || stroke || brush.key) return;
  terrain.height.set(r.height); worn++;
  wornQueue = changedBoxes(drawnHeight, terrain.height, terrain.size, C.CONTOUR_CHUNK, C.LAND_REDRAW_DELTA);
}
function paintWater() {
  const n = terrain.size * terrain.size;
  if (shownSheet === 'water') renderDepthSheet(waterImg, terrain.size, water.depth);
  else if (shownSheet === 'soil') renderSoilSheet(waterImg, terrain.size, soil.depth, soil.moist, water.depth);
  else if (shownSheet === 'forest') renderForestSheet(waterImg, terrain.size, forest, soil.depth, water.depth);
  else renderWater(waterImg, terrain.size, water.depth, water.flow || new Float32Array(n));
  waterCtx.putImageData(waterImg, 0, 0);
  compose(0, 0, terrain.size, terrain.size);
  waterFresh = false; waterDrawnAt = performance.now(); waterDrawnSteps = water.steps;
  damage = join(damage, { x0: view.x - 2, y0: view.y - 2, x1: view.x + view.side + 2, y1: view.y + view.side + 2 }); dirty = true;
}
// § sheets: the map, the water overlay (systems/water.md § the water overlay: the land fades to pale paper, depth
// shows in four blue steps and arrows run along the rivers), the soil overlay (systems/soil.md) or the forest overlay
// (systems/forest.md § drawing). The brush works on each.
let shownSheet = 'map', arrows = [], arrowsKey = '';
const landFade = () => shownSheet === 'map' ? 0 : C.OVERLAY_FADE;
function showSheet() {
  shownSheet = game.sheet;
  renderMapRegion(terrain, image, 0, 0, terrain.size - 1, terrain.size - 1, landFade());
  landCtx.putImageData(image, 0, 0);
  if (water) paintWater(); else compose(0, 0, terrain.size, terrain.size);
  arrowsKey = ''; full = dirty = true;
}
function drawFlowArrows() {
  if (shownSheet !== 'water' || !water) return;
  const w = window.innerWidth, h = window.innerHeight, { x, y, side } = view, key = [water.steps, x, y, side, w, h].join();
  if (key !== arrowsKey) { arrows = findArrows(terrain.size, water.flow, water.fx, water.fy, view, w, h); arrowsKey = key; }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, side, side); ctx.clip();
  drawArrows(ctx, arrows, view, terrain.size);
  ctx.restore();
}
// Repaint a box of the on-screen sheet (cells x, y, w, h): the land, then the water over it.
function compose(x, y, w, h) {
  sheetCtx.drawImage(land, x, y, w, h, x, y, w, h);
  sheetCtx.drawImage(waterSheet, x, y, w, h, x, y, w, h);
}
const hint = makeHint(); // first-minute hints (ui/hint.js)
// The brush: where it is (in cells), whether it shows, and what is pressing it.
const brush = { x: terrain.size / 2, y: terrain.size / 2, visible: false, pointer: null, key: false, invert: false };
const cam = makeCamera();
let changed = false, sinceSave = 0; // save state (§ save)
let view = viewOf(cam), dirty = true;

// § layout: at zoom 1 the whole valley fits the space above the tool bar, on survey-paper margins (ui/camera.js)
function layout() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = layer.width = Math.round(w * dpr); canvas.height = layer.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layerView = null; full = true;
  // The Menu button goes by the title plate or at the end of the bar, whichever leaves the bigger map (ties: the top).
  let best = null;
  for (const where of ['top', 'bar']) {
    if (!menu.place(where)) continue;
    const barTop = document.getElementById('bar').getBoundingClientRect().top || h;
    const side = Math.max(32, Math.min(w - 24, barTop - 24));
    const fit = clearOfPlates({ x: (w - side) / 2, y: Math.max(12, (barTop - side) / 2), side }, w, barTop);
    if (!best || fit.side > best.fit.side + 0.5) best = { where, fit, barTop };
  }
  if (best.where !== 'bar') menu.place(best.where);
  const barTop = best.barTop;
  setFit(cam, best.fit);
  view = viewOf(cam); dirty = true;
  hint.place(viewOf(cam), barTop);
}

// The title and clock plates sit in the top corners. On a short landscape screen the centred map runs under them
// (B-003): then it goes between the plates or below them, whichever leaves the bigger map.
function clearOfPlates(fit, w, barTop) {
  const c = document.getElementById('clock').getBoundingClientRect(), m = menu.placed();
  let t = document.getElementById('title').getBoundingClientRect(); // with the Menu button beside it, the two as one plate
  if (m) t = { left: t.left, top: t.top, right: m.right, bottom: Math.max(t.bottom, m.bottom) };
  const hits = r => fit.x < r.right && fit.x + fit.side > r.left && fit.y < r.bottom && fit.y + fit.side > r.top;
  if (!hits(t) && !hits(c)) return fit;
  const gap = c.left - t.right - 24, beside = Math.min(gap, barTop - 24);
  const top = Math.max(t.bottom, c.bottom) + 12, below = Math.min(w - 24, barTop - 12 - top);
  if (Math.max(beside, below) < 32) return fit;
  if (beside >= below) return { x: t.right + 12 + (gap - beside) / 2, y: Math.max(12, (barTop - beside) / 2), side: beside };
  return { x: (w - below) / 2, y: top + (barTop - 12 - top - below) / 2, side: below };
}

// § draw. The whole screen when the view moved; otherwise only the damaged box (land that changed, the brush ring
// before and after), since filling every pixel twice over at 2× is most of a slow phone's frame (D-207).
let full = true, damage = null, lastRing = null, drawnView = null;
const join = (a, b) => !a ? b : !b ? a : union(a, b);
function ringBox() {
  if (!brush.visible) return null;
  const k = view.side / terrain.size, cx = view.x + brush.x * k, cy = view.y + brush.y * k, r = brushRadius() * k + 3;
  return { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r };
}
function draw() {
  const w = window.innerWidth, h = window.innerHeight, { x, y, side } = view;
  const moved = !drawnView || drawnView.x !== x || drawnView.y !== y || drawnView.side !== side, ring = ringBox();
  // Lines stroked this frame (a held brush's catch-up) cover land changed in earlier frames too: copy all of them (B-006).
  const box = full || moved ? null : join(join(join(damage, lastRing), ring), linesDue() ? screenBox(layerBox) : null);
  full = false; damage = null; lastRing = ring; drawnView = { ...view }; dirty = false;
  ctx.save();
  if (box) {
    if (box.x1 < 0 || box.y1 < 0 || box.x0 > w || box.y0 > h) return ctx.restore();
    const d = canvas.width / w, lo = v => Math.floor(v * d) / d, hi = v => Math.ceil(v * d) / d;
    ctx.beginPath(); ctx.rect(lo(box.x0), lo(box.y0), hi(box.x1) - lo(box.x0), hi(box.y1) - lo(box.y0)); ctx.clip();
  }
  ctx.fillStyle = '#e9e2cf'; ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  drawSheet(box);
  drawLayer(w, h, box);
  drawFlowArrows();
  ctx.strokeStyle = '#3b3428'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 0.5, y - 0.5, side + 1, side + 1);
  if (brush.visible) {
    const k = side / terrain.size, cx = x + brush.x * k, cy = y + brush.y * k, r = brushRadius() * k;
    const lowering = (game.tool === 'lower') !== brush.invert;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, side, side); ctx.clip();
    ctx.strokeStyle = 'rgba(59, 52, 40, 0.8)'; ctx.lineWidth = 1.5;
    if (game.tool === 'plant') drawPlantRing(ctx, cx, cy, r, takesAt);
    else {
      ctx.setLineDash(lowering ? [4, 4] : []);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.beginPath();
      ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy); if (!lowering) { ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5); }
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// The map sheet (tints, shading, water), scaled up smoothly. With a damaged box, only the cells under it (and two more
// each side, so the smoothing at the copied edge is the same as for the whole sheet) are scaled.
function drawSheet(box) {
  const { x, y, side } = view, n = terrain.size, k = side / n;
  if (!box) return ctx.drawImage(sheet, x, y, side, side);
  const c0 = v => Math.max(0, Math.floor(v) - 2), c1 = v => Math.min(n, Math.ceil(v) + 2);
  const sx0 = c0((box.x0 - x) / k), sy0 = c0((box.y0 - y) / k), sx1 = c1((box.x1 - x) / k), sy1 = c1((box.y1 - y) / k);
  if (sx1 <= sx0 || sy1 <= sy0) return;
  ctx.drawImage(sheet, sx0, sy0, sx1 - sx0, sy1 - sy0, x + sx0 * k, y + sy0 * k, (sx1 - sx0) * k, (sy1 - sy0) * k);
}
// The contour layer: all of it when the view moved, else just the screen box where the land changed. While a pinch,
// pan or wheel is still moving the view, the lines already drawn are scaled instead (re-stroking every line costs far
// more than a frame on a slow phone), and stroked sharp again once the view has rested CONTOUR_SETTLE_MS (D-207).
const linesDue = (now = performance.now()) => !!layerBox && !((brush.pointer !== null || brush.key) && now - linesAt < C.BRUSH_LINES_MS);
const layerStale = () => !layerView || layerView.x !== view.x || layerView.y !== view.y || layerView.side !== view.side;
function drawLayer(w, h, box) {
  const same = !layerStale();
  if (!same && !layerBox && layerView && performance.now() - viewMovedAt < C.CONTOUR_SETTLE_MS) {
    const s = view.side / layerView.side;
    ctx.save(); ctx.beginPath(); ctx.rect(view.x, view.y, view.side, view.side); ctx.clip();
    ctx.drawImage(layer, view.x - layerView.x * s, view.y - layerView.y * s, w * s, h * s);
    return ctx.restore();
  }
  if (!same) fullStrokes++;
  // Under a held brush the lines catch up BRUSH_LINES_MS apart, the shading every frame, and as one-device-pixel
  // drafts: stroking full-width lines over a growing hill was most of a slow phone's frame (B-001, Build 22). The
  // drafted cells are stroked sharp as soon as the brush lifts (§ loop).
  const held = brush.pointer !== null || brush.key, now = performance.now();
  if (same && !linesDue(now)) return blitLayer(w, h, box);
  const draft = same && held;
  if (draft) { drafted = union(drafted, layerBox); drafts++; }
  linesAt = now;
  // Lines over a changed cell run from the centre of the cell before it to the centre of the cell after it.
  const r = same ? screenBox(layerBox) : { x0: 0, y0: 0, x1: w, y1: h };
  // Snap the box to whole device pixels, so a partial redraw leaves no faint seam at its edge.
  const d = layer.width / w, lo = v => Math.floor(v * d) / d, hi = v => Math.ceil(v * d) / d;
  r.x0 = lo(r.x0); r.y0 = lo(r.y0); r.x1 = hi(r.x1); r.y1 = hi(r.y1);
  layerCtx.save();
  layerCtx.beginPath(); layerCtx.rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); layerCtx.clip();
  layerCtx.clearRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
  drawContours(layerCtx, contours, view, r.x0, r.y0, r.x1, r.y1, draft ? 1 / d : 0);
  drawTrees(layerCtx, forest, water && water.depth, view, r.x0, r.y0, r.x1, r.y1);
  layerCtx.restore();
  layerView = { ...view }; layerBox = null;
  blitLayer(w, h, box);
}
// Copy only the part of the layer over the map (lines never leave it), and only the damaged box when there is one:
// every pixel copied costs a slow phone, and a clip alone does not spare the copy (B-001).
function blitLayer(w, h, box) {
  const b = box || { x0: view.x, y0: view.y, x1: view.x + view.side, y1: view.y + view.side };
  const d = layer.width / w, x0 = Math.max(0, Math.floor(Math.max(view.x, b.x0) * d)), y0 = Math.max(0, Math.floor(Math.max(view.y, b.y0) * d));
  const x1 = Math.min(layer.width, Math.ceil(Math.min(view.x + view.side, b.x1) * d)), y1 = Math.min(layer.height, Math.ceil(Math.min(view.y + view.side, b.y1) * d));
  if (x1 > x0 && y1 > y0) ctx.drawImage(layer, x0, y0, x1 - x0, y1 - y0, x0 / d, y0 / d, (x1 - x0) / d, (y1 - y0) / d);
}

// § shaping the land: a soft brush, the full amount at the centre (sim/terrain.js), redrawn only where it changed.
// Its radius is a fixed size on screen, turned into cells at the current zoom (B-001).
function brushRadius() {
  const cells = C.BRUSH_SCREEN_PX * terrain.size / view.side;
  return Math.min(C.BRUSH_MAX_CELLS, Math.max(C.BRUSH_MIN_CELLS, cells));
}
// `dt`: real seconds the brush was held, or null for a single tap. The Plant tool plants saplings instead (sim/forest.js).
function shape(dt) {
  if (game.tool === 'plant') return plant(dt === null ? C.PLANT_TAP : C.PLANT_RATE * dt);
  const sign = (game.tool === 'lower') !== brush.invert ? -1 : 1;
  const box = applyBrush(terrain, brush.x, brush.y, brushRadius(), sign * (dt === null ? C.BRUSH_TAP : C.BRUSH_RATE * dt));
  if (!box) return;
  if (stroke) stroke.box = union(stroke.box, box);
  landMoved = true;
  redraw(box);
}
let landMoved = false;
function plant(amount) {
  const r = brushRadius(), box = plantDab(forest, soil.depth, water && water.depth, brush.x, brush.y, r, amount);
  if (!box) return;
  dabs.push([brush.x, brush.y, r, amount]);
  if (stroke) stroke.box = union(stroke.box, box);
  for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) { const i = y * terrain.size + x; drawnMarks[i] = markStep(forest.cover[i]); }
  if (shownSheet === 'forest' && water) { // the Forest sheet shows the saplings at once, even paused
    const w = box.x1 - box.x0 + 1, h = box.y1 - box.y0 + 1;
    renderForestSheet(waterImg, terrain.size, forest, soil.depth, water.depth, box);
    waterCtx.putImageData(waterImg, 0, 0, box.x0, box.y0, w, h); compose(box.x0, box.y0, w, h);
  }
  relines(box);
}
// Will saplings take under this screen point? (The Plant ring is dashed where they won't.)
function takesAt(px, py) {
  const k = terrain.size / view.side, x = Math.floor((px - view.x) * k), y = Math.floor((py - view.y) * k);
  return x >= 0 && y >= 0 && x < terrain.size && y < terrain.size && canTake(soil.depth, water && water.depth, y * terrain.size + x);
}
// A stroke is over: the Worker gets the new land, or the stroke's dabs to plant.
function sendStroke() {
  if (landMoved) link.land(terrain.height);
  if (dabs.length) link.plant(dabs.splice(0));
  landMoved = false;
}
// The screen box a changed cell box can touch: lines over a cell run to the centres of the cells either side.
function screenBox(b, pad = 2) {
  const k = view.side / terrain.size;
  return { x0: view.x + (b.x0 - 1) * k - pad, y0: view.y + (b.y0 - 1) * k - pad, x1: view.x + (b.x1 + 2) * k + pad, y1: view.y + (b.y1 + 2) * k + pad };
}
const union = (a, b) => a ? { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) } : { ...b };
// Redraw a changed box of cells: the tint and shading image, and the contour chunks over it.
function redraw(box) {
  for (let y = box.y0; y <= box.y1; y++) drawnHeight.set(terrain.height.subarray(y * terrain.size + box.x0, y * terrain.size + box.x1 + 1), y * terrain.size + box.x0);
  const r = renderMapRegion(terrain, image, box.x0, box.y0, box.x1, box.y1, landFade());
  landCtx.putImageData(image, 0, 0, r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  compose(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  invalidate(contours, box.x0, box.y0, box.x1, box.y1);
  layerBox = union(layerBox, box);
  damage = join(damage, screenBox(box));
  dirty = true;
}
function toCells(e) {
  const k = terrain.size / view.side;
  brush.x = (e.clientX - view.x) * k; brush.y = (e.clientY - view.y) * k;
}
const onMap = e => e.clientX >= view.x && e.clientX <= view.x + view.side && e.clientY >= view.y && e.clientY <= view.y + view.side;

// § input: touch, pen, mouse and wheel (ui/input.js). Hold to keep shaping; right button or Shift does the opposite
// tool. A stroke remembers the land before it, so a pinch that starts with one finger can take its first touch back.
let stroke = null;
const input = makeInput(canvas, cam, {
  onMap,
  press(e, invert) {
    brush.pointer = e.pointerId; brush.invert = invert;
    stroke = { before: terrain.height.slice(), cover: forest.cover.slice(), age: forest.age.slice(), box: null };
    toCells(e); brush.visible = true; shape(null);
  },
  move(e) { toCells(e); dirty = true; },
  release(e) {
    if (stroke && stroke.box) { changed = true; sendStroke(); hint.shaped(); }
    brush.pointer = null; brush.invert = false; stroke = null;
    if (!e || e.pointerType !== 'mouse') brush.visible = false;
    dirty = true;
  },
  cancel() {
    if (stroke && stroke.box) {
      changed = true;
      terrain.height.set(stroke.before); forest.cover.set(stroke.cover); forest.age.set(stroke.age);
      drawnMarks = Uint8Array.from(forest.cover, markStep);
      if (shownSheet === 'forest' && water) paintWater();
      redraw(stroke.box);
      if (landMoved) link.land(terrain.height);
    }
    dabs = []; landMoved = false;
    stroke = null; brush.pointer = null; brush.invert = false; brush.visible = false; dirty = true;
  },
  hover(e) { if (e) toCells(e); brush.visible = !!e && onMap(e); dirty = true; },
  view() { view = viewOf(cam); viewMovedAt = performance.now(); dirty = true; },
});

// § keyboard brush: arrows move it, Enter or E holds it down
const hud = makeHud(game, (dx, dy, held) => {
  const n = terrain.size - 1;
  brush.x = Math.min(n, Math.max(0, brush.x + dx * C.CURSOR_STEP));
  brush.y = Math.min(n, Math.max(0, brush.y + dy * C.CURSOR_STEP));
  brush.visible = true;
  keepInView(cam, brush.x / terrain.size, brush.y / terrain.size, brushRadius() * view.side / terrain.size + 8);
  view = viewOf(cam);
  if (held === true && !brush.key) { brush.key = true; shape(null); }
  if (held === false && brush.key) endKeyHold(); // a key-up with no hold (Enter on a button) is not a stroke (B-004)
  dirty = true;
});
// A held Enter or E ends when its key lifts, or when the page loses focus or is hidden, since that key-up never comes (B-002).
function endKeyHold() { hint.shaped(); brush.key = false; changed = true; sendStroke(); dirty = true; }
window.addEventListener('blur', () => { if (brush.key) endKeyHold(); });
// A tool change redraws the brush ring (solid to raise, dashed to lower).
document.getElementById('bar').addEventListener('click', () => { dirty = true; changed = true; });
window.addEventListener('keydown', () => { dirty = true; changed = true; });

// § save: soon after a stroke is lifted or a button or key is pressed (at most once per SAVE_MIN_GAP), every
// AUTOSAVE_SECONDS while the clock runs, and when the page is hidden or closed. Storage may be missing (private mode,
// a sandboxed frame): then the valley just isn't kept.
function save() {
  changed = false; sinceSave = 0;
  return saveText(makeSave(terrain, game.clock, water, soil.depth, forest));
}

// § menu (systems/menu.md): opening it pauses (ui/menu.js) and saves; a held brush or stroke ends first.
const menu = makeMenu(game, {
  hud,
  opened() {
    if (brush.key) endKeyHold();
    if (brush.pointer !== null) { if (stroke && stroke.box) { sendStroke(); hint.shaped(); } brush.pointer = null; stroke = null; }
    brush.visible = false; dirty = true; save();
  },
  // New valley: load the page again on the new seed. Until it starts, the old save stays (a failed load keeps it).
  start(n) { try { location.replace(location.pathname + '?seed=' + n + '&new=1'); } catch (_) { /* nothing to do */ } },
  kept: () => tidyAddress(''),
});
// After a start the address goes back to the plain page, so a reload resumes the save, not the link. With no storage
// the seed stays in the address, so a reload still finds the same valley.
function tidyAddress(query) {
  try { if (location.search !== query) history.replaceState(null, '', location.pathname + query + location.hash); } catch (_) { /* no history */ }
}
if (linkSeed) menu.askLink(linkSeed);
else if (asked) tidyAddress(resume || save() ? '' : '?seed=' + seed); // a valley started from a link is kept at once

// § loop: real seconds drive both the clock (scaled by speed, stopped by pause) and the brush (always real time,
// so shaping works while paused). A long gap (tab hidden) counts as one short frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(C.MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000));
  last = now;
  if (tickClock(game.clock, dt)) hud.updateClock();
  hint.tick(dt, game);
  if (game.sheet !== shownSheet) showSheet();
  link.tick(waterTarget());
  // Repaint the water once enough has changed: WATER_REDRAW_STEPS new steps, and not more often than WATER_REDRAW_SECONDS.
  const paint = waterFresh && now - waterDrawnAt >= C.WATER_REDRAW_SECONDS * 1000 && (water.steps - waterDrawnSteps >= C.WATER_REDRAW_STEPS || !water.flow);
  if (paint) paintWater();
  if (brush.pointer !== null || brush.key) shape(dt);
  else if (drafted) { sharpQueue = blocksOf(drafted); drafted = null; } // the brush lifted: its drafts go sharp, a block a frame
  if (!paint) for (let k = 0; k < C.LAND_REDRAW_BLOCKS && wornQueue.length; k++) redraw(wornQueue.shift()); // not on top of a water repaint
  if (treeQueue.length) relines(treeQueue.shift()); // tree marks: lines and marks only, one block a frame
  else if (sharpQueue.length) relines(sharpQueue.shift());
  sinceSave = Math.min(sinceSave + dt, 1e6);
  if (brush.pointer === null && !brush.key && (changed && sinceSave >= C.SAVE_MIN_GAP || !game.clock.paused && sinceSave >= C.AUTOSAVE_SECONDS)) save();
  if (!dirty && layerStale() && now - viewMovedAt >= C.CONTOUR_SETTLE_MS) dirty = full = true; // the view rested: sharpen the lines
  if (dirty) draw();
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { last = performance.now(); if (document.hidden) { if (brush.key) endKeyHold(); save(); } });
window.addEventListener('pagehide', save);
window.addEventListener('resize', layout);
layout(); draw();
requestAnimationFrame(frame);

// Debug handle (CLAUDE.md): tests read the game from here.
window.__ws = { VERSION: C.VERSION, seed, terrain, game, brush, brushRadius, hud, cam, input, contours, save, link, get water() { return water; }, soil, forest, get view() { return view; }, get arrows() { return arrows; }, get sheet() { return shownSheet; }, get fullStrokes() { return fullStrokes; }, get drafts() { return drafts; }, get sharpQueue() { return sharpQueue.length; }, get worn() { return worn; }, hint, menu, get wornQueue() { return wornQueue.length; }, get treeQueue() { return treeQueue.length; }, draw: () => { dirty = full = true; }, relines: () => relines({ x0: 0, y0: 0, x1: terrain.size - 1, y1: terrain.size - 1 }) };
