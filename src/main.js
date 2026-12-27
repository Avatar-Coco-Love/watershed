// Boots the game: makes a valley, draws it, runs the season clock, and lets the player shape the land.
import * as C from './config.js';
import { makeTerrain, applyBrush } from './sim/terrain.js';
import { makeClock, tickClock } from './sim/clock.js';
import { renderMapImage, renderMapRegion } from './render/map.js';
import { makeContours, invalidate } from './render/contours.js';
import { makeShores } from './render/shores.js';
import { makeShoreWork } from './ui/shorework.js';
import { makeCamera, viewOf, keepInView } from './ui/camera.js';
import { makeLayout } from './ui/layout.js';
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
import { makeThinWork } from './ui/thinwork.js';
import { makeFireWork } from './ui/firework.js';
import { makeTreeWork } from './ui/treework.js';
import { makeSwim } from './ui/swim.js';
import { gravelSpot } from './ui/points.js';
import { makeInvite, ringWaits } from './ui/invite.js';
import { seasonLook } from './render/seasons.js';
import { makeSheets } from './ui/sheets.js';
import { flowOf } from './sim/water.js';
import { makeSoil } from './sim/soil.js';
import { makeMenu, tidyAddress } from './ui/menu.js';
import { makeForest } from './sim/forest.js';
import { makeBrushPlate, makeStroke } from './ui/brush.js';
import { makePlant } from './ui/plant.js';
import { renderForestSheet, findAllMarks, marksKey } from './render/forest.js';
import { renderChangeSheet } from './render/change.js';
import { makeFrame, union } from './render/frame.js';
import { makeSound } from './audio/sound.js';
import { wireSound } from './ui/soundmenu.js';
import { makeLapse } from './ui/lapse.js';
import { drawCard } from './render/lapse.js';
import { facts } from './ui/facts.js';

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
const terrain = makeTerrain(seed, C.MAP_SIZE, resume ? resume.land : C.LAND); // a saved valley keeps its land (D-289)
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
document.getElementById('version').textContent = C.VERSION;
document.getElementById('seed').textContent = 'No. ' + seed;

const game = { seed, clock: resume ? Object.assign(makeClock(), resume.clock) : makeClock(), tool: 'raise', animal: 'salmon', sheet: 'map', resumed: !!resume };

// § water (systems/water.md): the clock owes WATER_STEPS_PER_SEASON steps a season; the Worker runs them (ui/waterlink.js)
// and sends back depth and flow, painted into a one-pixel-per-cell layer over the map. A valley saved before water
// existed starts dry from today, not from year 1.
const waterTarget = () => Math.floor(game.clock.seasons * C.WATER_STEPS_PER_SEASON + 1e-9);
let water = resume && resume.water ? { steps: resume.water.steps, depth: resume.water.depth, flow: flowOf(resume.water), fx: resume.water.fx || null, fy: resume.water.fy || null, snow: resume.water.snow || null } : null;
let waterFresh = !!water, waterDrawnAt = -1e9, waterDrawnSteps = -1e9;
const waterSheet = document.createElement('canvas'); waterSheet.width = waterSheet.height = terrain.size;
const waterCtx = waterSheet.getContext('2d'), waterImg = waterCtx.createImageData(terrain.size, terrain.size);
// § soil (systems/soil.md): the Worker owns it with the land; once a season its reply carries the soil depth and moisture.
// A valley saved before soil existed has it laid on its land as a new valley does (sim/soil.js).
const soil = makeSoil(terrain.height, terrain.size, resume && resume.soil, water && water.depth);
// § forest (systems/forest.md): the Worker owns the trees with the soil; a Plant stroke plants here at once (for the
// marks) and its dabs go to the Worker on release, as a land stroke does. Once a season its trees come back, taken on
// the same terms as the worn land; tree marks are redrawn by block (ui/treework.js). The Plant dab: ui/plant.js.
const forest = makeForest(terrain.size, resume && resume.forest);
const link = makeWaterLink({ size: terrain.size, seed, land: terrain.land, height: terrain.height, depth: water && water.depth, fx: water && water.fx, fy: water && water.fy, snow: water && water.snow, steps: water ? water.steps : waterTarget(), soil: soil.depth, forest },
  r => { water = r; waterFresh = true; if (r.soil) { soil.depth = r.soil; soil.moist = r.moist; } if (r.height) wornLand(r); if (r.cover) grownTrees(r); if (r.burn) burnt(r.burn); });
// The tree marks (ui/treework.js, Build 59): taken on the worn land's terms, redrawn a block a frame.
const treeWork = makeTreeWork(forest, terrain.size, { onScreen: b => onScreen(b), relines: b => relines(b), marks: b => marksKey(forest, water && water.depth, view, b), arrived: c => swim.news(c, 'beavers'), left: c => swim.news(c, 'left'),
  ran: () => swim.point(gravelSpot(forest.gravel, terrain.size), key.ran(), 'salmon'), // Salmon 1: a valley's first run; Build 128: or its return; Build 136: and where
  fedBanks: () => key.tell('fed'), news: w => key.news(w), lost: () => key.tell('inviteLost') }); // Salmon 2: the banks fed
// § animals (ui/invite.js; the tool `invite`): a tap adds salmon, or on a site's ring brings beavers the next spring.
const invite = makeInvite(forest, terrain.size, { link, animal: () => game.animal, tell: (w, text) => key.tell(w, text), relines: b => relines(b), box: treeWork.box,
  water: () => water, height: terrain.height, stocked: (list, spots, pale) => treeWork.stocks(list, spots, pale) });
invite.show(); // a loaded valley shows its fish at once
const planter = makePlant(forest, terrain.size, { soil, water: () => water, planted: b => treeWork.planted(b), relines: b => relines(b),
  forestShown: () => sheets.shown === 'forest', paintForest: b => { const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
    renderForestSheet(waterImg, terrain.size, forest, soil.depth, water.depth, b); putWater(b.x0, b.y0, w, h); compose(b.x0, b.y0, w, h); } });
const takesAt = (px, py) => planter.takesAt(view, px, py); // the Plant ring is dashed where saplings won't take
const grownTrees = r => treeWork.take(r, link.seq, !!(stroke || brush.key));
// § fire (ui/firework.js, systems/fire.md): a reply whose steps changed a fire or a scar brings `burn`; embers and
// stumps are redrawn by block, and a cell just lit or burned loses its tree marks at once, mid-stroke too (Build 43).
const fireWork = makeFireWork(forest, terrain.size, { clear: i => { treeWork.clear(i); if (stroke) stroke.cover[i] = 0; },
  queue: treeWork.add, setFire: on => hud.setFire(on),
  lit: c => swim.point(c, 'fire', 'fire'), marked: () => swim.marked('fire'), year: () => Math.floor(game.clock.seasons / 4 + 1e-9) }); // a new fire's spot (systems/news.md, Build 136)
const burnt = now => { fireWork.take(now); };
// Does a box of cells show on screen? (A view change redraws every line and mark it brings on screen.)
// The screen's edges in cells are kept for each view (a resize makes a new one): asked of the page for every block, they cost 1% of a slow phone (Audit 140).
let edge = null;
function onScreen(b) {
  if (!edge || edge.view !== view) { const k = view.side / terrain.size; edge = { view, x0: -view.x / k - 2, y0: -view.y / k - 2, x1: (window.innerWidth - view.x) / k + 1, y1: (window.innerHeight - view.y) / k + 1 }; }
  return b.x1 >= edge.x0 && b.y1 >= edge.y0 && b.x0 <= edge.x1 && b.y0 <= edge.y1;
}
// Redraw only the lines and marks over a box of cells (the land under it is unchanged).
const relines = box => fr.relines(box);
const thinWork = makeThinWork(terrain.size, { onScreen, relines, near: () => brush }); // lines a held brush left thin (ui/thinwork.js)
// § shores (ui/shorework.js, systems/shores.md): the water last swept on is taken a few rows a frame, then its moved
// shores retraced a few blocks a frame and relined where they show.
const shoreWork = makeShoreWork(shores, { onScreen, relines, full: () => fr.restroke(), still: () => game.clock.paused });
// § worn land (ui/wornwork.js, systems/water.md § erosion, D-211): once a season the Worker sends back the land its
// rivers have worn; it waits while a stroke is in hand, and only blocks that moved are redrawn, a few a frame.
const wornWork = makeWornWork(terrain, { redraw, onScreen });
const wornLand = r => wornWork.take(r, link.seq, !!(stroke || brush.key));
// § water sweep (ui/sweep.js, Build 34): a repaint of the water sheet is spread over WATER_SWEEP_BANDS frames, a band of
// rows a frame, each from the same water; only the box a band changed is copied, composed and redrawn on screen.
const sweeper = makeSweep({ size: terrain.size, img: waterImg, ctx: waterCtx, compose: (x, y, w, h) => sheets.compose(x, y, w, h), done: wt => shoreWork.give(wt),
  damage: b => { const k = view.side / terrain.size; // the smoothing reaches a cell past the box
    fr.damageScreen({ x0: view.x + (b.x0 - 1) * k - 2, y0: view.y + (b.y0 - 1) * k - 2, x1: view.x + (b.x1 + 2) * k + 2, y1: view.y + (b.y1 + 2) * k + 2 }); } });
function paintWater(now = false, wt = water) {
  sweeper.start({ sheet: sheets.shown, water: wt, soil: { ...soil }, forest, height: terrain.height, base: () => sheets.baseHeight,
    look: sheets.shown === 'map' && { ...seasonLook(wt.steps / C.WATER_STEPS_PER_SEASON), height: terrain.height, cover: forest.cover, wet: forest.wet, snow: wt.snow } }); // seasons: render/seasons.js; marsh: sim/wetland.js; snow: sim/snow.js
  waterFresh = false; waterDrawnAt = performance.now(); waterDrawnSteps = wt.steps;
  if (now) { sweeper.finish(); shoreWork.setNow(wt); }
}
const putWater = sweeper.put; // copy a box of the water sheet to its canvas (a stroke's repaint)
// § sheets (ui/sheets.js, Build 97): which sheet shows, its flow arrows, the box repaint of the on-screen sheet.
const sheets = makeSheets({ terrain, image, land, landCtx, sheetCtx, waterSheet, ctx, link, shores, game, paintWater,
  water: () => water, sweeper: () => sweeper, fr: () => fr, gotBase: h => lapse.gotBase(h) }), { compose, landFade } = sheets;
const hint = makeHint(game); // first-minute hints (ui/hint.js)
const key = makeKey(game, hint, () => (forest.gravel && forest.gravel.length ? forest.salmon[4] : 0), () => ({ need: forest.need, salmon: forest.salmon, ring: ringWaits(forest) }), () => ({ signs: { ...hud.signs, fire: hud.signs.fire || swim.marked('fire') }, water: sweeper.shown, forest, covered: menu.open || lapse.isOpen })); // the shown sheet's key, in the hint's place (ui/key.js); the run in autumn
// The brush: where it is (in cells), whether it shows, and what is pressing it.
const brush = { x: terrain.size / 2, y: terrain.size / 2, visible: false, pointer: null, key: false, invert: false };
const brushes = makeBrushPlate(game, () => { fr.dirty = true; }, { forest, hint }); // its size and speed (ui/brush.js), and
const strokeWay = makeStroke(); // the way it was dragged
const cam = makeCamera();
const saver = makeSaver(() => [terrain, game.clock, water, soil.depth, forest]); // when the valley is kept (§ save)
let viewMoved = false; // the player has pinched, panned or zoomed: a resize then keeps their view
let view = viewOf(cam);
// § draw (render/frame.js): the frame on screen, redrawn only where something changed (D-207).
const fr = makeFrame({ canvas, ctx, sheet, terrain, contours, shores, forest, brush, game, view: () => view, water: () => water,
  brushRadius, takesAt, clearing: () => brushes.clearing !== brush.invert, overlay: () => sheets.drawArrows(view), restored, stroked: (box, draft) => { treeWork.stroked(box); thinWork.stroked(box, draft); } });
const swim = makeSwim(forest, terrain.size, { water: () => sweeper.shown, view: () => view, key, box: () => cam.box }); // § beavers: their own small layer over the map, and news that points (ui/swim.js, Build 132)
// A canvas handed back blank by the phone (B-013): the sheets are painted again from the images kept in memory, the
// screen canvases sized and scaled again, and the lines restroked whole.
function restored() { sheets.show(); swim.redraw(); layout(); }
for (const c of [sheet, land, waterSheet]) c.addEventListener('contextrestored', restored);

// § layout (ui/layout.js, Build 107): the map placed among the plates; main.js keeps the view.
function layout() { view = placeMap(viewMoved); }

// § shaping the land: a soft brush, the full amount at the centre (sim/terrain.js), redrawn only where it changed.
// Its radius (cells) is the chosen size on screen at the current zoom (ui/brush.js, B-001).
function brushRadius() { return brushes.radius(view.side / terrain.size); }
// `dt`: real seconds the brush was held, or null for a single tap. The Plant tool plants saplings instead (sim/forest.js).
function shape(dt) {
  const k = view.side / terrain.size, r = brushRadius(), way = strokeWay.way(brush, dt === null, r, k);
  if (game.tool === 'plant') { // ui/plant.js. One tree goes on the very cell under the finger; cell i's middle is at i + 0.5.
    const clear = brushes.clearing !== brush.invert, one = r <= C.TREE_CELLS && !clear;
    for (const [x, y] of way) {
      const box = planter.dab(one ? Math.floor(x) : x - 0.5, one ? Math.floor(y) : y - 0.5, clear ? Math.max(r, C.CLEAR_PX / k) : r, clear ? -1 : C.PLANT_FULL);
      if (box && stroke) stroke.box = union(stroke.box, box);
    }
    return;
  }
  if (game.tool === 'invite') { if ((stroke ? stroke.lift : dt === null) && invite.tap(view, view.x + brush.x * k, view.y + brush.y * k) >= 0) saver.changed = true; return; }
  const sign = (game.tool === 'lower') !== brush.invert ? -1 : 1;
  const amount = sign * (dt === null ? brushes.speed.tap : brushes.speed.rate * dt) / way.length;
  let box = null;
  for (const [x, y] of way) { const b = applyBrush(terrain, x - 0.5, y - 0.5, r, amount); if (b) box = union(box, b); }
  if (!box) return;
  if (stroke) stroke.box = union(stroke.box, box);
  landMoved = true;
  redraw(box);
}
const answer = () => { const why = game.tool === 'plant' && planter.miss(); if (why) key.tell(why); return !!why; }; // Plant took nowhere: say why (ui/plant.js)
let landMoved = false;
// A stroke is over: the Worker gets the new land, or the stroke's dabs to plant.
function sendStroke() {
  if (landMoved) link.land(terrain.height);
  planter.send(link);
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
  // screen joined the next one on screen into a box as wide as the valley: the top cost at 30× after the water (Build 34).
  if (onScreen(box)) fr.relines(box);
  if (sheets.shown === 'change' && sheets.baseHeight && water) { // a stroke is change: it shows at once, even paused
    renderChangeSheet(waterImg, terrain.size, terrain.height, sheets.baseHeight, water.depth, r);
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
const input = makeInput(canvas, cam, { onMap,
  press(e, invert) {
    brush.pointer = e.pointerId; brush.invert = invert;
    stroke = { before: terrain.height.slice(), cover: forest.cover.slice(), age: forest.age.slice(), box: null, invite: game.tool === 'invite', lift: false };
    toCells(e); brush.visible = true; shape(null);
  },
  move(e) { toCells(e); fr.dirty = true; },
  release(e) {
    // The rest of a flick that ended between two frames; and Invite acts on the lift, so a pinch's first finger never does (B-029).
    if (e && e.type === 'pointerup' && stroke) { toCells(e); stroke.lift = stroke.invite && onMap(e); shape(0); answer(); }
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
      if (sheets.shown === 'forest' && water) paintWater();
      redraw(stroke.box);
      if (landMoved) link.land(terrain.height);
    }
    planter.clear(); landMoved = false;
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
fireWork.sync(); // a valley saved mid-fire says so at once
// I (after the bar's own key listener has chosen Animals) steps the keyboard brush to the chosen animal's next ring (ui/invite.js).
window.addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'i' && e.key !== 'I')) return;
  const at = invite.next(); if (!at) return;
  brush.x = at.x; brush.y = at.y; brush.visible = true;
  keepInView(cam, at.x / terrain.size, at.y / terrain.size, C.BEAVER_HIT_PX + 8); view = viewOf(cam); fr.dirty = true;
});
// A held Enter or E ends when its key lifts, or when the page loses focus or is hidden, since that key-up never comes (B-002).
function endKeyHold() { if (!answer() && game.tool !== 'invite') hint.shaped(); brush.key = false; saver.changed = true; sendStroke(); fr.dirty = true; }
window.addEventListener('blur', () => { if (brush.key) endKeyHold(); });
// A tool change redraws the brush ring (solid to raise, dashed to lower). The Menu button can sit in the bar: its click
// (it opens the menu, which saves) is not a change to save again (B-012: a late save once broke "Keep this one").
document.getElementById('bar').addEventListener('click', e => { if (e.target.closest('#menu-btn')) return; fr.dirty = true; saver.changed = true; });
window.addEventListener('keydown', () => { fr.dirty = true; saver.changed = true; });

// § sound (audio/, systems/sound.md, Sound 1): wind, rain and river read from the valley; it starts on the first tap,
// click or key (capture: before the menu's or the bar's own), silent while paused, in the menu or hidden. Sound 2:
// event sounds from fire, floods, beavers and salmon. The menu's sound buttons and the N key: ui/soundmenu.js.
const sound = makeSound(() => ({ size: terrain.size, height: terrain.height, cover: forest.cover, age: forest.age, flow: water && water.flow,
  seed, seasons: game.clock.seasons, paused: game.clock.paused,
  fire: fireWork.burning(), burn: forest.burn, beavers: forest.beavers, salmon: forest.salmon, gravel: forest.gravel }));
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, sound.wake, true);
wireSound(sound);

// A plate opens (the menu, the time-lapse): a held brush or stroke ends first, and the valley is saved.
function handsOff() {
  if (brush.key) endKeyHold();
  if (brush.pointer !== null) { if (stroke && stroke.box) { sendStroke(); hint.shaped(); } brush.pointer = null; stroke = null; }
  brush.visible = false; fr.dirty = true; saver.save();
}
// § time-lapse (ui/lapse.js, systems/timelapse.md, Build 87): a small frame every 10 years, played from the Menu, and
// by itself once at Year 500; Share draws the picture. Made before the menu, so its keys come first while it is open.
const lapse = makeLapse(game, { hud, opened: handsOff, busy: () => menu.open,
  layers: () => water && { land: terrain, water, forest, soil: soil.depth },
  base: () => { if (!sheets.baseHeight) link.base(); return sheets.baseHeight; },
  card: (canvas, strip, year) => drawCard(canvas, { terrain, contours, shores, forest, water, strip, seed, year, facts: facts(forest) }) }, !resume);
// § menu (systems/menu.md): opening it pauses (ui/menu.js) and saves; a held brush or stroke ends first.
const menu = makeMenu(game, {
  hud, facts: () => facts(forest),
  opened() { handsOff(); lapse.sync(); },
  hintsAgain() { hint.again(); key.again(); fr.dirty = true; },
});
const placeMap = makeLayout({ fr, cam, menu, hud, hint, key, brushes });
document.getElementById('menu-lapse').addEventListener('click', () => { menu.close(); lapse.open(); });
if (linkSeed) menu.askLink(linkSeed);
else if (asked) tidyAddress(resume || saver.save() ? '' : '?seed=' + seed); // a valley started from a link is kept at once

// § loop: real seconds drive both the clock (scaled by speed, stopped by pause) and the brush (always real time,
// so shaping works while paused). A long gap (tab hidden) counts as one short frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(C.MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000)); last = now;
  if (tickClock(game.clock, dt)) hud.updateClock();
  hint.tick(dt, game); key.sync(); brushes.sync(); treeWork.calling(game.tool === 'invite' ? game.animal : ''); // circles show only for their animal (Build 141)
  if (game.sheet !== sheets.shown) sheets.show();
  link.tick(waterTarget());
  // Repaint the water once enough has changed: WATER_REDRAW_STEPS new steps, or any after WATER_REDRAW_REST_SECONDS (at 1× a
  // step is a second), and not more often than WATER_REDRAW_SECONDS.
  const waterAge = (now - waterDrawnAt) / 1000;
  if (!sweeper.job && waterFresh && waterAge >= C.WATER_REDRAW_SECONDS && (waterAge >= C.WATER_REDRAW_REST_SECONDS || water.steps - waterDrawnSteps >= C.WATER_REDRAW_STEPS || !water.flow || game.clock.paused)) paintWater(); // paused: the last steps too, so the map holds still on the valley as saved (Audit 140)
  const paint = !!sweeper.job; // a band of the water sheet a frame (§ water sweep)
  if (paint) sweeper.band();
  const held = brush.pointer !== null || brush.key;
  if (held) shape(dt);
  saver.tick(dt);
  // A save slice (§ save) never shares a frame with a band of water or a block of worn land (Build 34: those frames
  // made the 30× p95).
  const saveNow = !paint && saver.due(brush.pointer === null && !brush.key, game.clock.paused, game.clock.speed);
  // Shores take every other free frame when they have work (ui/shorework.js). Not while a pinch or pan moves the view:
  // a relined box would restroke every line each frame instead of scaling them.
  const thinNow = !paint && !saveNow && !fr.moving && !held && thinWork.turn(); // some frames are theirs alone (B-035)
  const shoreNow = !paint && !saveNow && !fr.moving && !thinNow && shoreWork.turn();
  const landNow = !paint && !saveNow && !thinNow && !shoreNow && wornWork.queue.length > 0; // one kind of block a frame: two far apart join into one wide box
  if (landNow) wornWork.move(); // not on top of a water repaint
  treeWork.prune(); // off screen: drawn whole when the view moves there
  if (thinNow) thinWork.move();
  else if (shoreNow) shoreWork.move(); // lake shores: a few blocks a frame
  else if (landNow) { /* marks and thin lines wait a frame */ } else if (treeWork.queue.length && !saveNow) treeWork.move(); // tree marks and fire: one block a frame
  else if (!paint && !saveNow && !fr.moving && shoreWork.due) shoreWork.move();
  else if (!fr.moving && !held && thinWork.left) thinWork.move();
  if (saveNow) saver.slice();
  lapse.tick(!paint && !saveNow); // a frame noted as Autumn begins, its write never with a save slice (ui/lapse.js)
  sound.tick(now); // the voices follow the valley (audio/sound.js): a light read once a second
  swim.tick(dt, game.clock.paused); fireWork.sync(); fr.settle(now); // the view rested: sharpen the lines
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
window.__ws = { VERSION: C.VERSION, seed, lapse, sound, terrain, game, brush, brushes, brushRadius, hud, invite, swim, treeWork, cam, input, contours, shores, get shoresDue() { return shoreWork.due; }, save: saver.save, link, get water() { return water; }, soil, forest, get view() { return view; }, get arrows() { return sheets.arrows; }, get sheet() { return sheets.shown; }, get baseHeight() { return sheets.baseHeight; }, get fullStrokes() { return fr.fullStrokes; }, get drawn() { return fr.drawn; }, get drafts() { return fr.drafts; }, get thinLines() { return thinWork.left; }, get worn() { return wornWork.worn; }, get sweep() { return sweeper.job && sweeper.job.row; }, get drawnWater() { return sweeper.shown; }, get sweepBox() { return sweeper.box; }, repaintWater: () => sweeper.shown && paintWater(true, sweeper.shown), sheets: { land, water: waterSheet, map: sheet }, hint, key, menu, get saving() { return !!saver.saving; }, get wornQueue() { return wornWork.queue.length; }, get treeQueue() { return treeWork.queue.length; }, get drawnFire() { return fireWork.drawn; }, burnt, marks: { findAllMarks }, draw: () => { fr.dirty = fr.full = true; }, relines: () => relines({ x0: 0, y0: 0, x1: terrain.size - 1, y1: terrain.size - 1 }) };
