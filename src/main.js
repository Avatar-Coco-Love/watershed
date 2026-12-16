// Boots the game: makes a valley, draws it, runs the season clock, and lets the player shape the land.
import * as C from './config.js';
import { makeTerrain, applyBrush } from './sim/terrain.js';
import { makeClock, tickClock } from './sim/clock.js';
import { renderMapImage, renderMapRegion } from './render/map.js';
import { makeContours, invalidate } from './render/contours.js';
import { makeShores } from './render/shores.js';
import { makeShoreWork } from './ui/shorework.js';
import { makeCamera, viewOf, setFit, keepInView, fitIn, startView } from './ui/camera.js';
import { makeInput } from './ui/input.js';
import { makeHud } from './ui/hud.js';
import { makeHint } from './ui/hint.js';
import { makeKey } from './ui/key.js';
import { readSave } from './sim/save.js';
import { loadText } from './ui/store.js';
import { makeSaver } from './ui/saver.js';
import { makeWaterLink } from './ui/waterlink.js';
import { makeSweep } from './ui/sweep.js';
import { makeWornWork } from './ui/wornwork.js';
import { makeFireWork } from './ui/firework.js';
import { makeTreeWork } from './ui/treework.js';
import { makeInvite } from './ui/invite.js';
import { seasonLook } from './render/seasons.js';
import { findArrows, drawArrows } from './render/arrows.js';
import { makeSoil } from './sim/soil.js';
import { makeMenu, tidyAddress } from './ui/menu.js';
import { makeForest, plantDab, canTake } from './sim/forest.js';
import { renderForestSheet, findAllMarks, marksKey } from './render/forest.js';
import { renderChangeSheet } from './render/change.js';
import { makeFrame, union } from './render/frame.js';
import { makeSound } from './audio/sound.js';
import { makeLapse } from './ui/lapse.js';
import { drawCard } from './render/lapse.js';
import { forestShares } from './sim/forest.js';
import { countWet } from './sim/wetland.js';
import { runOf } from './sim/salmon.js';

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
let sharpQueue = []; // drafted lines to stroke sharp, a block a frame (§ loop)
document.getElementById('version').textContent = C.VERSION;
document.getElementById('seed').textContent = 'No. ' + seed;

const game = { seed, clock: resume ? Object.assign(makeClock(), resume.clock) : makeClock(), tool: 'raise', sheet: 'map', resumed: !!resume };

// § water (systems/water.md): the clock owes WATER_STEPS_PER_SEASON steps a season; the Worker runs them (ui/waterlink.js)
// and sends back depth and flow, painted into a one-pixel-per-cell layer over the map. A valley saved before water
// existed starts dry from today, not from year 1.
const waterTarget = () => Math.floor(game.clock.seasons * C.WATER_STEPS_PER_SEASON + 1e-9);
let water = resume && resume.water ? { steps: resume.water.steps, depth: resume.water.depth, flow: null, fx: resume.water.fx || null, fy: resume.water.fy || null, snow: resume.water.snow || null } : null;
let waterFresh = !!water, waterDrawnAt = -1e9, waterDrawnSteps = -1e9;
const waterSheet = document.createElement('canvas');
waterSheet.width = waterSheet.height = terrain.size;
const waterCtx = waterSheet.getContext('2d'), waterImg = waterCtx.createImageData(terrain.size, terrain.size);
// § soil (systems/soil.md): the Worker owns it with the land; once a season its reply carries the soil depth and moisture.
// A valley saved before soil existed has it laid on its land as a new valley does (sim/soil.js).
const soil = makeSoil(terrain.height, terrain.size, resume && resume.soil, water && water.depth);
// § forest (systems/forest.md): the Worker owns the trees with the soil; a Plant stroke plants here at once (for the
// marks) and its dabs go to the Worker on release, as a land stroke does. Once a season its trees come back, taken on
// the same terms as the worn land; tree marks are redrawn by block (ui/treework.js).
const forest = makeForest(terrain.size, resume && resume.forest);
let dabs = [];
const link = makeWaterLink({ size: terrain.size, seed, height: terrain.height, depth: water && water.depth, fx: water && water.fx, fy: water && water.fy, snow: water && water.snow, steps: water ? water.steps : waterTarget(), soil: soil.depth, forest },
  r => { water = r; waterFresh = true; if (r.soil) { soil.depth = r.soil; soil.moist = r.moist; } if (r.height) wornLand(r); if (r.cover) grownTrees(r); if (r.burn) burnt(r.burn); });
// The tree marks (ui/treework.js, Build 59): taken on the worn land's terms, redrawn a block a frame.
const treeWork = makeTreeWork(forest, terrain.size, { onScreen: b => onScreen(b), relines: b => relines(b), marks: b => marksKey(forest, water && water.depth, view, b), arrived: () => key.tell('beavers'), left: () => key.tell('left'),
  ran: () => key.tell('salmon'), // Salmon 1: a valley's first run
  fedBanks: () => key.tell('fed'), ringed: () => key.tell('fishRing') }); // Salmon 2: the banks fed; red rings
// § invite (ui/invite.js, Beavers 2): a tap on a site's ring brings beavers the next spring.
const invite = makeInvite(forest, terrain.size, { link, tell: w => key.tell(w), relines: b => relines(b), box: treeWork.box });
const grownTrees = r => treeWork.take(r, link.seq, !!(stroke || brush.key));
// § fire (ui/firework.js, systems/fire.md): a reply whose steps changed a fire or a scar brings `burn`; embers and
// stumps are redrawn by block, and a cell just lit or burned loses its tree marks at once, mid-stroke too (Build 43).
const fireWork = makeFireWork(forest, terrain.size, { clear: i => { treeWork.clear(i); if (stroke) stroke.cover[i] = 0; },
  queue: treeWork.add, setFire: on => hud.setFire(on) });
const burnt = now => { fireWork.take(now); };
// Does a box of cells show on screen? (A view change redraws every line and mark it brings on screen.)
const onScreen = b => { const k = view.side / terrain.size; return view.x + (b.x1 + 2) * k >= 0 && view.y + (b.y1 + 2) * k >= 0 && view.x + (b.x0 - 1) * k <= window.innerWidth && view.y + (b.y0 - 1) * k <= window.innerHeight; };
// Redraw only the lines and marks over a box of cells (the land under it is unchanged).
const relines = box => fr.relines(box);
// § shores (ui/shorework.js, systems/shores.md): the water last swept on is taken a few rows a frame, then its moved
// shores retraced a few blocks a frame and relined where they show.
const shoreWork = makeShoreWork(shores, { onScreen, relines, full: () => { fr.full = fr.dirty = true; } });
// § worn land (ui/wornwork.js, systems/water.md § erosion, D-211): once a season the Worker sends back the land its
// rivers have worn; it waits while a stroke is in hand, and only blocks that moved are redrawn, a few a frame.
const wornWork = makeWornWork(terrain, { redraw });
const wornLand = r => wornWork.take(r, link.seq, !!(stroke || brush.key));
// § water sweep (ui/sweep.js, Build 34): a repaint of the water sheet is spread over WATER_SWEEP_BANDS frames, a band of
// rows a frame, each from the same water; only the box a band changed is copied, composed and redrawn on screen.
const sweeper = makeSweep({ size: terrain.size, img: waterImg, ctx: waterCtx, compose, done: wt => shoreWork.give(wt),
  damage: b => { const k = view.side / terrain.size; // the smoothing reaches a cell past the box
    fr.damageScreen({ x0: view.x + (b.x0 - 1) * k - 2, y0: view.y + (b.y0 - 1) * k - 2, x1: view.x + (b.x1 + 2) * k + 2, y1: view.y + (b.y1 + 2) * k + 2 }); } });
function paintWater(now = false, wt = water) {
  sweeper.start({ sheet: shownSheet, water: wt, soil: { ...soil }, forest, height: terrain.height, base: () => baseHeight,
    look: shownSheet === 'map' && { ...seasonLook(wt.steps / C.WATER_STEPS_PER_SEASON), height: terrain.height, cover: forest.cover, wet: forest.wet, snow: wt.snow } }); // seasons: render/seasons.js; marsh: sim/wetland.js; snow: sim/snow.js
  waterFresh = false; waterDrawnAt = performance.now(); waterDrawnSteps = wt.steps;
  if (now) { sweeper.finish(); shoreWork.setNow(wt); }
}
const putWater = sweeper.put; // copy a box of the water sheet to its canvas (a stroke's repaint)
// § sheets: the map, the water overlay (systems/water.md § the water overlay: the land fades to pale paper, depth
// shows in four blue steps and arrows run along the rivers), the soil overlay (systems/soil.md) or the forest overlay
// (systems/forest.md § drawing) or the Change sheet (systems/sheets.md: land lost and gained since Year 1, against the
// start land the Worker makes again from the seed, asked for when first shown). The brush works on each.
let shownSheet = 'map', arrows = [], arrowsKey = '', baseHeight = null;
link.onBase = h => { baseHeight = h; lapse.gotBase(h); if (shownSheet === 'change' && water) paintWater(); };
const landFade = () => shownSheet === 'map' ? 0 : C.OVERLAY_FADE;
function showSheet() {
  shownSheet = game.sheet;
  shores.showHigh = shownSheet === 'water'; // the year's high water, dashed on the Water sheet only (render/highwater.js)
  if (shownSheet === 'change' && !baseHeight) link.base();
  renderMapRegion(terrain, image, 0, 0, terrain.size - 1, terrain.size - 1, landFade());
  landCtx.putImageData(image, 0, 0);
  if (water) paintWater(true); // the whole sheet at once; only the water that changed is copied, but the land changed everywhere:
  compose(0, 0, terrain.size, terrain.size);
  arrowsKey = ''; fr.full = fr.dirty = true;
}
function drawFlowArrows() {
  const wt = sweeper.shown; // the water last swept onto the sheet (§ water sweep), so the arrows match the depths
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
const key = makeKey(game, hint, () => (forest.gravel && forest.gravel.length ? forest.salmon[4] : 0)); // the shown sheet's key, in the hint's place (ui/key.js); the run in autumn
// The brush: where it is (in cells), whether it shows, and what is pressing it.
const brush = { x: terrain.size / 2, y: terrain.size / 2, visible: false, pointer: null, key: false, invert: false };
const cam = makeCamera();
const saver = makeSaver(() => [terrain, game.clock, water, soil.depth, forest]); // when the valley is kept (§ save)
let viewMoved = false; // the player has pinched, panned or zoomed: a resize then keeps their view
let view = viewOf(cam);
// § draw (render/frame.js): the frame on screen, redrawn only where something changed (D-207).
const fr = makeFrame({ canvas, ctx, sheet, terrain, contours, shores, forest, brush, game, view: () => view, water: () => water,
  brushRadius, takesAt, overlay: drawFlowArrows, restored, stroked: box => treeWork.stroked(box) });
// A canvas handed back blank by the phone (B-013): the sheets are painted again from the images kept in memory, the
// screen canvases sized and scaled again, and the lines restroked whole.
function restored() { showSheet(); layout(); }
for (const c of [sheet, land, waterSheet]) c.addEventListener('contextrestored', restored);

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
  hint.place(view, barTop); key.sync();
}
// § start view (D-107): on a tall screen the map's box is the whole free space between the plates and the bar (less
// room under it for the first-minute hint or, once the hints end, the sheet key), so the game can open zoomed to fill it (ui/camera.js).
function tallBox(fit, w, barTop) {
  const plates = ['title', 'clock'].map(id => document.getElementById(id).getBoundingClientRect().bottom);
  const m = menu.placed(); if (m) plates.push(m.bottom);
  const top = Math.max(...plates) + 12, bottom = barTop - 12 - C.HINT_MIN_HEIGHT - 8;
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
  if (game.tool === 'invite') { const k = view.side / terrain.size; if (dt === null && invite.tap(view, view.x + brush.x * k, view.y + brush.y * k) >= 0) saver.changed = true; return; }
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
  treeWork.planted(box);
  if (shownSheet === 'forest' && water) { // the Forest sheet shows the saplings at once, even paused
    const w = box.x1 - box.x0 + 1, h = box.y1 - box.y0 + 1;
    renderForestSheet(waterImg, terrain.size, forest, soil.depth, water.depth, box);
    putWater(box.x0, box.y0, w, h); compose(box.x0, box.y0, w, h);
  }
  relines(box);
}
// Will saplings take under this screen point? (The Plant ring is dashed where they won't: rock, open water, wetland.)
function takesAt(px, py) {
  const k = terrain.size / view.side, x = Math.floor((px - view.x) * k), y = Math.floor((py - view.y) * k);
  return x >= 0 && y >= 0 && x < terrain.size && y < terrain.size && canTake(soil.depth, water && water.depth, y * terrain.size + x, forest.wet);
}
// A stroke is over: the Worker gets the new land, or the stroke's dabs to plant.
function sendStroke() {
  if (landMoved) link.land(terrain.height);
  if (dabs.length) link.plant(dabs.splice(0));
  landMoved = false;
}
// Redraw a changed box of cells: the tint and shading image, and the contour chunks over it.
function redraw(box) {
  wornWork.mark(box);
  const r = renderMapRegion(terrain, image, box.x0, box.y0, box.x1, box.y1, landFade());
  landCtx.putImageData(image, 0, 0, r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  compose(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  invalidate(contours, box.x0, box.y0, box.x1, box.y1);
  // Off screen, the lines wait for the view to move there (it then strokes them all). Relined anyway, worn blocks off
  // screen joined the next one on screen into a box as wide as the valley: the top cost at 10× after the water (Build 34).
  if (onScreen(box)) fr.relines(box);
  if (shownSheet === 'change' && baseHeight && water) { // a stroke is change: it shows at once, even paused
    renderChangeSheet(waterImg, terrain.size, terrain.height, baseHeight, water.depth, r);
    putWater(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1); compose(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  }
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
    if (stroke && stroke.box) { saver.changed = true; sendStroke(); hint.shaped(); }
    brush.pointer = null; brush.invert = false; stroke = null;
    if (!e || e.pointerType !== 'mouse') brush.visible = false;
    fr.dirty = true;
  },
  cancel() {
    if (stroke && stroke.box) {
      saver.changed = true;
      terrain.height.set(stroke.before); forest.cover.set(stroke.cover); forest.age.set(stroke.age);
      treeWork.reset();
      if (shownSheet === 'forest' && water) paintWater();
      redraw(stroke.box);
      if (landMoved) link.land(terrain.height);
    }
    dabs = []; landMoved = false;
    stroke = null; brush.pointer = null; brush.invert = false; brush.visible = false; fr.dirty = true;
  },
  hover(e) { if (e) toCells(e); brush.visible = !!e && onMap(e); fr.dirty = true; },
  view() { viewMoved = true; view = viewOf(cam); fr.viewMoved(); },
  pinch(on) { fr.glide(on); }, // moved by a CSS transform while two fingers, a pan or the wheel move it, drawn when they stop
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
hud.setFire(fireWork.burning()); // a valley saved mid-fire says so at once
// I (after the bar's own key listener has chosen Invite) steps the keyboard brush to the next ring (ui/invite.js).
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'i' && e.key !== 'I')) return;
  const at = invite.next(); if (!at) return;
  brush.x = at.x; brush.y = at.y; brush.visible = true;
  keepInView(cam, at.x / terrain.size, at.y / terrain.size, C.BEAVER_HIT_PX + 8); view = viewOf(cam); fr.dirty = true;
});
// A held Enter or E ends when its key lifts, or when the page loses focus or is hidden, since that key-up never comes (B-002).
function endKeyHold() { hint.shaped(); brush.key = false; saver.changed = true; sendStroke(); fr.dirty = true; }
window.addEventListener('blur', () => { if (brush.key) endKeyHold(); });
// A tool change redraws the brush ring (solid to raise, dashed to lower). The Menu button can sit in the bar: its click
// (it opens the menu, which saves) is not a change to save again (B-012: a late save once broke "Keep this one").
document.getElementById('bar').addEventListener('click', e => { if (e.target.closest('#menu-btn')) return; fr.dirty = true; saver.changed = true; });
window.addEventListener('keydown', () => { fr.dirty = true; saver.changed = true; });

// § sound (audio/, systems/sound.md, Sound 1): wind, rain and river read from the valley; it starts on the first tap,
// click or key (capture: before the menu's or the bar's own), silent while paused, in the menu or hidden. N or the
// menu's Sound button mutes it, remembered (ui/store.js). Sound 2: event sounds from fire, floods, beavers and salmon,
// and the menu's Quieter and Louder (a volume in five steps, remembered).
const sound = makeSound(() => ({ size: terrain.size, height: terrain.height, cover: forest.cover, age: forest.age, flow: water && water.flow,
  seed, seasons: game.clock.seasons, paused: game.clock.paused,
  fire: fireWork.burning(), burn: forest.burn, beavers: forest.beavers, salmon: forest.salmon, gravel: forest.gravel }));
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, sound.wake, true);
const soundBtn = document.getElementById('menu-sound');
const syncSound = () => { soundBtn.textContent = sound.muted ? 'Sound: off' : 'Sound: on'; soundBtn.setAttribute('aria-pressed', String(!sound.muted)); };
soundBtn.addEventListener('click', () => { sound.toggle(); syncSound(); });
const volumeLine = document.getElementById('menu-volume');
const syncVolume = () => { volumeLine.textContent = `Volume ${sound.volume} of ${C.SOUND_VOLUMES.length}`; };
document.getElementById('menu-quieter').addEventListener('click', () => { sound.setVolume(sound.volume - 1); syncVolume(); });
document.getElementById('menu-louder').addEventListener('click', () => { sound.setVolume(sound.volume + 1); syncVolume(); });
syncVolume();
window.addEventListener('keydown', e => { if ((e.key === 'n' || e.key === 'N') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { sound.toggle(); syncSound(); e.preventDefault(); } });
syncSound();

// A plate opens (the menu, the time-lapse): a held brush or stroke ends first, and the valley is saved.
function handsOff() {
  if (brush.key) endKeyHold();
  if (brush.pointer !== null) { if (stroke && stroke.box) { sendStroke(); hint.shaped(); } brush.pointer = null; stroke = null; }
  brush.visible = false; fr.dirty = true; saver.save();
}
// § time-lapse (ui/lapse.js, systems/timelapse.md, Build 87): a small frame every 10 years, played from the Menu, and
// by itself once at Year 500; Share draws the picture. Made before the menu, so its keys come first while it is open.
const pct = v => Math.round(v * 100) + '%';
const lapse = makeLapse(game, { hud, opened: handsOff, busy: () => menu.open,
  layers: () => water && { land: terrain, water, forest, soil: soil.depth },
  base: () => { if (!baseHeight) link.base(); return baseHeight; },
  card: (canvas, strip, year) => drawCard(canvas, { terrain, contours, shores, forest, water, strip, seed, year,
    facts: `Woods ${pct(forestShares(forest).wooded)} · Wetlands ${pct(countWet(forest.wet) / forest.wet.length)} · Salmon run ${runOf(forest) || 'none yet'}` }) }, !resume);
// § menu (systems/menu.md): opening it pauses (ui/menu.js) and saves; a held brush or stroke ends first.
const menu = makeMenu(game, {
  hud,
  opened() { handsOff(); lapse.sync(); },
  hintsAgain() { hint.again(); key.sync(); fr.dirty = true; },
});
document.getElementById('menu-lapse').addEventListener('click', () => { menu.close(); lapse.open(); });
if (linkSeed) menu.askLink(linkSeed);
else if (asked) tidyAddress(resume || saver.save() ? '' : '?seed=' + seed); // a valley started from a link is kept at once

// § loop: real seconds drive both the clock (scaled by speed, stopped by pause) and the brush (always real time,
// so shaping works while paused). A long gap (tab hidden) counts as one short frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(C.MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000));
  last = now;
  if (tickClock(game.clock, dt)) hud.updateClock();
  hint.tick(dt, game); key.sync();
  if (game.sheet !== shownSheet) showSheet();
  link.tick(waterTarget());
  // Repaint the water once enough has changed: WATER_REDRAW_STEPS new steps, and not more often than WATER_REDRAW_SECONDS.
  if (!sweeper.job && waterFresh && now - waterDrawnAt >= C.WATER_REDRAW_SECONDS * 1000 && (water.steps - waterDrawnSteps >= C.WATER_REDRAW_STEPS || !water.flow)) paintWater();
  const paint = !!sweeper.job; // a band of the water sheet a frame (§ water sweep)
  if (paint) sweeper.band();
  if (brush.pointer !== null || brush.key) shape(dt);
  else if (fr.drafting) sharpQueue = fr.takeDrafts(); // the brush lifted: its drafts go sharp, a block a frame
  saver.tick(dt);
  // A save slice (§ save) never shares a frame with a band of water or a block of worn land (Build 34: those frames
  // made the 10× p95).
  const saveNow = !paint && saver.due(brush.pointer === null && !brush.key, game.clock.paused);
  // Shores take every other free frame when they have work (ui/shorework.js). Not while a pinch or pan moves the view:
  // a relined box would restroke every line each frame instead of scaling them.
  const shoreNow = !paint && !saveNow && !fr.moving && shoreWork.turn();
  const landNow = !paint && !saveNow && !shoreNow && wornWork.queue.length > 0; // one kind of block a frame: two far apart join into one wide box
  if (landNow) wornWork.move(); // not on top of a water repaint
  treeWork.prune(); // off screen: drawn whole when the view moves there
  if (shoreNow) shoreWork.move(); // lake shores: a few blocks a frame
  else if (landNow) { /* marks and sharp lines wait a frame */ } else if (treeWork.queue.length && !saveNow) treeWork.move(); // tree marks and fire: one block a frame
  else if (!paint && !saveNow && !fr.moving && shoreWork.due) shoreWork.move();
  else if (sharpQueue.length) relines(sharpQueue.shift());
  if (saveNow) saver.slice();
  lapse.tick(!paint && !saveNow); // a frame noted as Autumn begins, its write never with a save slice (ui/lapse.js)
  sound.tick(now); // the voices follow the valley (audio/sound.js): a light read once a second
  fr.settle(now); // the view rested: sharpen the lines
  if (fr.dirty) fr.draw();
  requestAnimationFrame(frame);
}
// Shown again: every sheet is repainted once. A 1× canvas handed back blank without `contextrestored` keeps scale 1, so
// the frame's scale check can't see it (Audit 50); a phone most often takes canvases away while the page is hidden.
document.addEventListener('visibilitychange', () => { last = performance.now(); sound.setHidden(document.hidden); if (document.hidden) { if (brush.key) endKeyHold(); saver.save(); } else restored(); });
window.addEventListener('pagehide', saver.save);
window.addEventListener('resize', layout);
layout(); fr.draw();
requestAnimationFrame(frame);

// Debug handle (CLAUDE.md): tests read the game from here.
window.__ws = { VERSION: C.VERSION, seed, lapse, sound, terrain, game, brush, brushRadius, hud, invite, treeWork, cam, input, contours, shores, get shoresDue() { return shoreWork.due; }, save: saver.save, link, get water() { return water; }, soil, forest, get view() { return view; }, get arrows() { return arrows; }, get sheet() { return shownSheet; }, get baseHeight() { return baseHeight; }, get fullStrokes() { return fr.fullStrokes; }, get drawn() { return fr.drawn; }, get drafts() { return fr.drafts; }, get sharpQueue() { return sharpQueue.length; }, get worn() { return wornWork.worn; }, get sweep() { return sweeper.job && sweeper.job.row; }, get sweepBox() { return sweeper.box; }, repaintWater: () => sweeper.shown && paintWater(true, sweeper.shown), sheets: { land, water: waterSheet, map: sheet }, hint, key, menu, get saving() { return !!saver.saving; }, get wornQueue() { return wornWork.queue.length; }, get treeQueue() { return treeWork.queue.length; }, get drawnFire() { return fireWork.drawn; }, burnt, marks: { findAllMarks }, draw: () => { fr.dirty = fr.full = true; }, relines: () => relines({ x0: 0, y0: 0, x1: terrain.size - 1, y1: terrain.size - 1 }) };
