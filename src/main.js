// Boots the game: makes a valley, draws it, runs the season clock, and lets the player shape the land.
import * as C from './config.js';
import { makeTerrain, applyBrush } from './sim/terrain.js';
import { makeClock, tickClock } from './sim/clock.js';
import { renderMapImage, renderMapRegion } from './render/map.js';
import { makeContours, invalidate } from './render/contours.js';
import { makeShores, setWater, takeWater, finishWater, stepShores, staleRiver } from './render/shores.js';
import { makeCamera, viewOf, setFit, keepInView, fitIn, startView } from './ui/camera.js';
import { makeInput } from './ui/input.js';
import { makeHud } from './ui/hud.js';
import { makeHint } from './ui/hint.js';
import { makeSave, saveSteps, readSave } from './sim/save.js';
import { loadText, saveText } from './ui/store.js';
import { makeWaterLink } from './ui/waterlink.js';
import { renderWater, renderDepthSheet, changedBox } from './render/water.js';
import { seasonLook } from './render/seasons.js';
import { findArrows, drawArrows } from './render/arrows.js';
import { changedBoxes } from './sim/erosion.js';
import { makeSoil } from './sim/soil.js';
import { renderSoilSheet } from './render/soil.js';
import { makeMenu } from './ui/menu.js';
import { makeForest, plantDab, canTake } from './sim/forest.js';
import { renderForestSheet, findAllMarks } from './render/forest.js';
import { makeFrame, union } from './render/frame.js';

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
const shores = makeShores(terrain.size); // lake shores as lines (render/shores.js), from the water last swept on
let shoreWater = null, shoreTake = null, shoreTurn = 0, shoreTakenAt = -1e9; // that water, waiting; the one being taken; whose turn (§ loop)
const shoreWork = () => !!(shoreWater || shoreTake || shores.queue.length || shores.stale.length);
let riverTurn = 0; // a block whose river alone changed is relined every RIVER_RELINE_EVERY shore turns (§ shores)
let sharpQueue = []; // drafted lines to stroke sharp, a block a frame (§ loop)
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
// A plain loop: `Uint8Array.from(cover, markStep)` took ~23 ms on a 4× throttled phone, once a season (Audit 30).
const marksOf = cover => { const m = new Uint8Array(cover.length); for (let i = 0; i < m.length; i++) m[i] = markStep(cover[i]); return m; };
let drawnMarks = marksOf(forest.cover), treeQueue = [], dabs = [];
const link = makeWaterLink({ size: terrain.size, seed, height: terrain.height, depth: water && water.depth, steps: water ? water.steps : waterTarget(), soil: soil.depth, forest },
  r => { water = r; waterFresh = true; if (r.soil) { soil.depth = r.soil; soil.moist = r.moist; } if (r.height) wornLand(r); if (r.cover) grownTrees(r); if (r.burn) burnt(r.burn); });
function grownTrees(r) {
  if (r.seq !== link.seq || stroke || brush.key) return;
  forest.cover = r.cover; forest.age = r.age; forest.dead = r.dead;
  const now = marksOf(forest.cover);
  queueTrees(changedBoxes(drawnMarks, now, terrain.size, C.CONTOUR_CHUNK, 0.5)); drawnMarks = now;
}
// Blocks of marks to redraw, one a frame, each block queued once.
function queueTrees(boxes) {
  const have = new Set(treeQueue.map(b => b.x0 + ',' + b.y0));
  for (const b of boxes) if (!have.has(b.x0 + ',' + b.y0)) treeQueue.push(b);
}
// § fire (systems/fire.md): a reply whose steps changed a fire or a scar brings `burn`. Embers and stumps are redrawn by
// block; a cell just lit or burned loses its tree marks at once (its cover comes back with the season's trees).
const fireMark = b => b === 1 ? 1 : b >= 2 && b < 2 + C.FIRE_SCAR_YEARS ? 2 : 0;
let drawnFire = Uint8Array.from(forest.burn, fireMark);
function burnt(now) {
  const was = forest.burn, n = terrain.size, ch = C.CONTOUR_CHUNK, per = Math.ceil(n / ch), hit = new Uint8Array(per * per);
  let fire = false;
  for (let i = 0; i < now.length; i++) { // one pass: only changed cells are looked at again (a 256² scan, no copies)
    const b = now[i];
    if (b === 1) fire = true;
    if (b === was[i]) continue;
    if (!stroke && b > 0 && b <= 2) { forest.cover[i] = 0; drawnMarks[i] = 0; }
    const m = fireMark(b);
    if (m !== drawnFire[i]) { drawnFire[i] = m; hit[Math.floor(i / n / ch) * per + Math.floor((i % n) / ch)] = 1; }
  }
  forest.burn = now;
  const boxes = [];
  for (let k = 0; k < hit.length; k++) if (hit[k]) { const x0 = (k % per) * ch, y0 = Math.floor(k / per) * ch; boxes.push({ x0, y0, x1: Math.min(n - 1, x0 + ch - 1), y1: Math.min(n - 1, y0 + ch - 1) }); }
  queueTrees(boxes); hud.setFire(fire);
}
// Does a box of cells show on screen? (A view change redraws every line and mark it brings on screen.)
const onScreen = b => { const k = view.side / terrain.size; return view.x + (b.x1 + 2) * k >= 0 && view.y + (b.y1 + 2) * k >= 0 && view.x + (b.x0 - 1) * k <= window.innerWidth && view.y + (b.y0 - 1) * k <= window.innerHeight; };
// Redraw only the lines and marks over a box of cells (the land under it is unchanged).
const relines = box => fr.relines(box);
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
// § water sweep (Build 34): a repaint of the water sheet is spread over WATER_SWEEP_BANDS frames, a band of rows a
// frame, each from the same water (taken when the sweep starts); only the box of pixels a band changed is copied,
// composed and redrawn on screen. Painted and drawn whole at once, a repaint every 0.2 s at 10× was the peak of both
// our work and the browser's (scaling the whole sheet onto the screen). When the sweep ends the sheet is exactly what
// one whole repaint would give.
let sweep = null, sweepBox = null, shownWater = null; // the sweep under way, its last band's box (tests), its water
function paintWater(now = false, wt = water) {
  const n = terrain.size;
  sweep = { row: 0, sheet: shownSheet, water: wt, soil: { ...soil },
    look: shownSheet === 'map' && { ...seasonLook(wt.steps / C.WATER_STEPS_PER_SEASON), height: terrain.height, cover: forest.cover } }; // seasons: render/seasons.js
  shownWater = wt;
  waterFresh = false; waterDrawnAt = performance.now(); waterDrawnSteps = wt.steps;
  if (now) { while (sweep) sweepBand(n); shoreWater = shoreTake = null; setWater(shores, wt, true); fr.full = fr.dirty = true; }
}
function sweepBand(rows = Math.ceil(terrain.size / C.WATER_SWEEP_BANDS)) {
  const n = terrain.size, { sheet, water: wt, soil: sl, look } = sweep, y0 = sweep.row, y1 = Math.min(n - 1, y0 + rows - 1);
  if (sheet === 'water') renderDepthSheet(waterImg, n, wt.depth, y0, y1);
  else if (sheet === 'soil') renderSoilSheet(waterImg, n, sl.depth, sl.moist, wt.depth, y0, y1);
  else if (sheet === 'forest') renderForestSheet(waterImg, n, forest, sl.depth, wt.depth, { x0: 0, y0, x1: n - 1, y1 });
  else renderWater(waterImg, n, wt.depth, wt.flow || new Float32Array(n * n), look, y0, y1);
  sweep.row = y1 + 1;
  if (sweep.row >= n) { sweep = null; shoreWater = wt; }
  // On the water sheet a band is redrawn whole even if no pixel changed: its flow arrows follow the new water.
  const b = sheet === 'water' ? (changedBox(waterImg.data, drawnWater, n, y0, y1), { x0: 0, y0, x1: n - 1, y1 }) : changedBox(waterImg.data, drawnWater, n, y0, y1);
  sweepBox = b;
  if (!b) return;
  const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
  waterCtx.putImageData(waterImg, 0, 0, b.x0, b.y0, w, h); compose(b.x0, b.y0, w, h);
  const k = view.side / n; // the smoothing reaches a cell past the box
  fr.damageScreen({ x0: view.x + (b.x0 - 1) * k - 2, y0: view.y + (b.y0 - 1) * k - 2, x1: view.x + (b.x1 + 2) * k + 2, y1: view.y + (b.y1 + 2) * k + 2 });
}
// The water sheet's pixels as last copied to its canvas (32-bit words).
const drawnWater = new Uint32Array(terrain.size * terrain.size);
// Copy a box of waterImg to the water canvas, and note it as drawn.
function putWater(x, y, w, h) {
  waterCtx.putImageData(waterImg, 0, 0, x, y, w, h);
  const px = new Uint32Array(waterImg.data.buffer), n = terrain.size;
  for (let r = y; r < y + h; r++) drawnWater.set(px.subarray(r * n + x, r * n + x + w), r * n + x);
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
  if (water) paintWater(true); // the whole sheet at once; only the water that changed is copied, but the land changed everywhere:
  compose(0, 0, terrain.size, terrain.size);
  arrowsKey = ''; fr.full = fr.dirty = true;
}
function drawFlowArrows() {
  const wt = shownWater; // the water last swept onto the sheet (§ water sweep), so the arrows match the depths
  if (shownSheet !== 'water' || !wt) return;
  const w = window.innerWidth, h = window.innerHeight, { x, y, side } = view, key = [wt.steps, x, y, side, w, h].join();
  if (key !== arrowsKey) { arrows = findArrows(terrain.size, wt.flow, wt.fx, wt.fy, view, w, h); arrowsKey = key; }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, side, side); ctx.clip();
  drawArrows(ctx, arrows, view, terrain.size);
  ctx.restore();
}
// Repaint a box of the on-screen sheet (cells x, y, w, h): the land, then the water over it.
function compose(x, y, w, h) {
  sheetCtx.drawImage(land, x, y, w, h, x, y, w, h);
  sheetCtx.drawImage(waterSheet, x, y, w, h, x, y, w, h);
}
const hint = makeHint(game); // first-minute hints (ui/hint.js)
// The brush: where it is (in cells), whether it shows, and what is pressing it.
const brush = { x: terrain.size / 2, y: terrain.size / 2, visible: false, pointer: null, key: false, invert: false };
const cam = makeCamera();
let changed = false, sinceSave = 0; // save state (§ save)
let viewMoved = false; // the player has pinched, panned or zoomed: a resize then keeps their view
let view = viewOf(cam);
// § draw (render/frame.js): the frame on screen, redrawn only where something changed (D-207).
const fr = makeFrame({ canvas, ctx, sheet, terrain, contours, shores, forest, brush, game, view: () => view, water: () => water,
  brushRadius, takesAt, overlay: drawFlowArrows });

// § layout: at zoom 1 the whole valley fits the space above the tool bar, on survey-paper margins (ui/camera.js)
function layout() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  fr.resize(w, h, dpr);
  // The Menu button goes by the title plate or at the end of the bar, whichever leaves the bigger map (ties: the top).
  let best = null;
  for (const where of ['top', 'bar']) {
    if (!menu.place(where)) continue;
    hud.fitBar(); // one row, or the compact bar where it would wrap (D-113)
    const barTop = document.getElementById('bar').getBoundingClientRect().top || h;
    const side = Math.max(32, Math.min(w - 24, barTop - 24));
    const fit = clearOfPlates({ x: (w - side) / 2, y: Math.max(12, (barTop - side) / 2), side }, w, barTop);
    if (!best || fit.side > best.fit.side + 0.5) best = { where, fit, barTop };
  }
  if (best.where !== 'bar') { menu.place(best.where); hud.fitBar(); }
  const barTop = best.barTop, box = tallBox(best.fit, w, barTop);
  setFit(cam, box ? fitIn(box) : best.fit, box || undefined);
  if (!viewMoved) startView(cam); // first load, New valley (a fresh page), or a resize before any pinch or pan
  view = viewOf(cam); fr.dirty = true;
  hint.place(view, barTop);
}
// § start view (D-107): on a tall screen the map's box is the whole free space between the plates and the bar (less
// room for the first-minute hint under it while one shows), so the game can open zoomed to fill it (ui/camera.js).
function tallBox(fit, w, barTop) {
  const plates = ['title', 'clock'].map(id => document.getElementById(id).getBoundingClientRect().bottom);
  const m = menu.placed(); if (m) plates.push(m.bottom);
  const top = Math.max(...plates) + 12, bottom = barTop - 12 - (hint.step !== 'done' ? C.HINT_MIN_HEIGHT + 8 : 0);
  const box = { x: 12, y: top, w: w - 24, h: bottom - top };
  return box.h > box.w && box.w >= fit.side - 0.5 ? box : null;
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
    putWater(box.x0, box.y0, w, h); compose(box.x0, box.y0, w, h);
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
// Redraw a changed box of cells: the tint and shading image, and the contour chunks over it.
function redraw(box) {
  for (let y = box.y0; y <= box.y1; y++) drawnHeight.set(terrain.height.subarray(y * terrain.size + box.x0, y * terrain.size + box.x1 + 1), y * terrain.size + box.x0);
  const r = renderMapRegion(terrain, image, box.x0, box.y0, box.x1, box.y1, landFade());
  landCtx.putImageData(image, 0, 0, r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  compose(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  invalidate(contours, box.x0, box.y0, box.x1, box.y1);
  // Off screen, the lines wait for the view to move there (it then strokes them all). Relined anyway, worn blocks off
  // screen joined the next one on screen into a box as wide as the valley: the top cost at 10× after the water (Build 34).
  if (onScreen(box)) fr.relines(box);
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
  move(e) { toCells(e); fr.dirty = true; },
  release(e) {
    if (stroke && stroke.box) { changed = true; sendStroke(); hint.shaped(); }
    brush.pointer = null; brush.invert = false; stroke = null;
    if (!e || e.pointerType !== 'mouse') brush.visible = false;
    fr.dirty = true;
  },
  cancel() {
    if (stroke && stroke.box) {
      changed = true;
      terrain.height.set(stroke.before); forest.cover.set(stroke.cover); forest.age.set(stroke.age);
      drawnMarks = marksOf(forest.cover);
      if (shownSheet === 'forest' && water) paintWater();
      redraw(stroke.box);
      if (landMoved) link.land(terrain.height);
    }
    dabs = []; landMoved = false;
    stroke = null; brush.pointer = null; brush.invert = false; brush.visible = false; fr.dirty = true;
  },
  hover(e) { if (e) toCells(e); brush.visible = !!e && onMap(e); fr.dirty = true; },
  view() { viewMoved = true; view = viewOf(cam); fr.viewMoved(); },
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
  fr.dirty = true;
});
hud.setFire(drawnFire.includes(1)); // a valley saved mid-fire says so at once
// A held Enter or E ends when its key lifts, or when the page loses focus or is hidden, since that key-up never comes (B-002).
function endKeyHold() { hint.shaped(); brush.key = false; changed = true; sendStroke(); fr.dirty = true; }
window.addEventListener('blur', () => { if (brush.key) endKeyHold(); });
// A tool change redraws the brush ring (solid to raise, dashed to lower). The Menu button can sit in the bar: its click
// (it opens the menu, which saves) is not a change to save again (B-012: a late save once broke "Keep this one").
document.getElementById('bar').addEventListener('click', e => { if (e.target.closest('#menu-btn')) return; fr.dirty = true; changed = true; });
window.addEventListener('keydown', () => { fr.dirty = true; changed = true; });

// § save: soon after a stroke is lifted or a button or key is pressed (at most once per SAVE_MIN_GAP), every
// AUTOSAVE_SECONDS while the clock runs, and when the page is hidden or closed. Storage may be missing (private mode,
// a sandboxed frame): then the valley just isn't kept.
// The autosave runs in slices, one a frame (sim/save.js `saveSteps`, Audit 30); save() writes at once and drops one under way.
let saving = null;
function save() {
  changed = false; sinceSave = 0; saving = null;
  return saveText(makeSave(terrain, game.clock, water, soil.depth, forest));
}
function saveSlice() {
  if (!saving) { changed = false; sinceSave = 0; saving = saveSteps(terrain, game.clock, water, soil.depth, forest); }
  const r = saving.next();
  if (r.done) { saving = null; saveText(r.value); }
}

// § menu (systems/menu.md): opening it pauses (ui/menu.js) and saves; a held brush or stroke ends first.
const menu = makeMenu(game, {
  hud,
  opened() {
    if (brush.key) endKeyHold();
    if (brush.pointer !== null) { if (stroke && stroke.box) { sendStroke(); hint.shaped(); } brush.pointer = null; stroke = null; }
    brush.visible = false; fr.dirty = true; save();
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

// § shores (systems/shores.md): the water last swept on is taken SHORE_TAKE_ROWS rows a frame, in frames free of a
// band or a save slice; then its blocks whose shore may have moved are retraced, SHORE_BLOCKS a frame, and those that
// changed on screen relined. The first water of a visit is taken and traced whole, at the next full redraw.
function moveShores() {
  // A new water waits while blocks are queued, up to SHORE_TAKE_GAP_MS: taking every repaint at 10× left no turns to
  // retrace in (measured: the queue stuck at 220 blocks).
  const now = performance.now();
  if (!shoreTake && shoreWater && (!shores.queue.length || now - shoreTakenAt >= C.SHORE_TAKE_GAP_MS)) {
    shoreTake = { water: shoreWater, row: 0 }; shoreWater = null; shoreTakenAt = now;
  }
  if (shoreTake) {
    const n = terrain.size, t = shoreTake;
    if (!shores.filled) { setWater(shores, t.water, true); shoreTake = null; fr.full = fr.dirty = true; return; }
    const y1 = Math.min(n - 1, t.row + C.SHORE_TAKE_ROWS - 1);
    takeWater(shores, t.water, t.row, y1); t.row = y1 + 1;
    if (t.row >= n) { finishWater(shores); shoreTake = null; }
    return;
  }
  const b = stepShores(shores, C.SHORE_BLOCKS, onScreen) || ++riverTurn % C.RIVER_RELINE_EVERY === 0 && staleRiver(shores, onScreen);
  if (b) relines(b);
}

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
  if (!sweep && waterFresh && now - waterDrawnAt >= C.WATER_REDRAW_SECONDS * 1000 && (water.steps - waterDrawnSteps >= C.WATER_REDRAW_STEPS || !water.flow)) paintWater();
  const paint = !!sweep; // a band of the water sheet a frame (§ water sweep)
  if (paint) sweepBand();
  if (brush.pointer !== null || brush.key) shape(dt);
  else if (fr.drafting) sharpQueue = fr.takeDrafts(); // the brush lifted: its drafts go sharp, a block a frame
  sinceSave = Math.min(sinceSave + dt, 1e6);
  // A save slice (§ save) never shares a frame with a band of water or a block of worn land (Build 34: those frames
  // made the 10× p95).
  const saveNow = !paint && (saving || brush.pointer === null && !brush.key && (changed && sinceSave >= C.SAVE_MIN_GAP || !game.clock.paused && sinceSave >= C.AUTOSAVE_SECONDS));
  // Shores take every other free frame when they have work, so worn land or trees never hold them back (nor they those).
  // Not while a pinch or pan moves the view: a relined box would restroke every line each frame instead of scaling them.
  const shoreNow = !paint && !saveNow && !fr.moving && shoreWork() && (++shoreTurn & 1);
  const landNow = !paint && !saveNow && !shoreNow && wornQueue.length > 0; // one kind of block a frame: two far apart join into one wide box
  if (landNow) for (let k = 0; k < C.LAND_REDRAW_BLOCKS && wornQueue.length; k++) redraw(wornQueue.shift()); // not on top of a water repaint
  while (treeQueue.length && !onScreen(treeQueue[0])) treeQueue.shift(); // off screen: drawn whole when the view moves there
  if (shoreNow) moveShores(); // lake shores: a few blocks a frame
  else if (landNow) { /* marks and sharp lines wait a frame */ } else if (treeQueue.length && !saveNow) relines(treeQueue.shift()); // tree marks and fire: one block a frame
  else if (!paint && !saveNow && !fr.moving && shoreWork()) moveShores();
  else if (sharpQueue.length) relines(sharpQueue.shift());
  if (saveNow) saveSlice();
  fr.settle(now); // the view rested: sharpen the lines
  if (fr.dirty) fr.draw();
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { last = performance.now(); if (document.hidden) { if (brush.key) endKeyHold(); save(); } });
window.addEventListener('pagehide', save);
window.addEventListener('resize', layout);
layout(); fr.draw();
requestAnimationFrame(frame);

// Debug handle (CLAUDE.md): tests read the game from here.
window.__ws = { VERSION: C.VERSION, seed, terrain, game, brush, brushRadius, hud, cam, input, contours, shores, get shoresDue() { return shoreWork(); }, save, link, get water() { return water; }, soil, forest, get view() { return view; }, get arrows() { return arrows; }, get sheet() { return shownSheet; }, get fullStrokes() { return fr.fullStrokes; }, get drafts() { return fr.drafts; }, get sharpQueue() { return sharpQueue.length; }, get worn() { return worn; }, get sweep() { return sweep && sweep.row; }, get sweepBox() { return sweepBox; }, repaintWater: () => shownWater && paintWater(true, shownWater), sheets: { land, water: waterSheet, map: sheet }, hint, menu, get saving() { return !!saving; }, get wornQueue() { return wornQueue.length; }, get treeQueue() { return treeQueue.length; }, get drawnFire() { return drawnFire; }, burnt, marks: { findAllMarks }, draw: () => { fr.dirty = fr.full = true; }, relines: () => relines({ x0: 0, y0: 0, x1: terrain.size - 1, y1: terrain.size - 1 }) };
