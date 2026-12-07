// Boots the game: makes a valley, draws it, runs the season clock, and lets the player shape the land.
import * as C from './config.js';
import { makeTerrain, applyBrush } from './sim/terrain.js';
import { makeClock, tickClock } from './sim/clock.js';
import { renderMapImage, renderMapRegion } from './render/map.js';
import { makeContours, invalidate, drawContours } from './render/contours.js';
import { makeCamera, viewOf, setFit, keepInView } from './ui/camera.js';
import { makeInput } from './ui/input.js';
import { makeHud } from './ui/hud.js';
import { makeSave, readSave } from './sim/save.js';
import { loadText, saveText } from './ui/store.js';

// § setup
const params = new URLSearchParams(location.search);
// The saved valley comes back on start (D-205), unless the address asks for a different seed.
const saved = readSave(loadText() || '');
const asked = Number(params.get('seed')) || 0;
const resume = !saved.error && saved.size === C.MAP_SIZE && (!asked || asked === saved.seed) ? saved : null;
const seed = resume ? resume.seed : asked || 1;
const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
const terrain = makeTerrain(seed);
if (resume) terrain.height.set(resume.height);
const sheet = document.createElement('canvas');
sheet.width = sheet.height = terrain.size;
const sheetCtx = sheet.getContext('2d');
const image = renderMapImage(terrain);
sheetCtx.putImageData(image, 0, 0);
const contours = makeContours(terrain);
// Contours are stroked once into a screen-sized layer, then only where the land changes or when the view moves.
const layer = document.createElement('canvas'), layerCtx = layer.getContext('2d');
let layerView = null, layerBox = null;
document.getElementById('version').textContent = C.VERSION;
document.getElementById('seed').textContent = 'No. ' + seed;

const game = { clock: resume ? Object.assign(makeClock(), resume.clock) : makeClock(), tool: 'raise', resumed: !!resume };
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
  layerView = null;
  const barTop = document.getElementById('bar').getBoundingClientRect().top || h;
  const side = Math.max(32, Math.min(w - 24, barTop - 24));
  setFit(cam, { x: (w - side) / 2, y: Math.max(12, (barTop - side) / 2), side });
  view = viewOf(cam); dirty = true;
}

// § draw
function draw() {
  const w = window.innerWidth, h = window.innerHeight, { x, y, side } = view;
  ctx.fillStyle = '#e9e2cf'; ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(sheet, x, y, side, side);
  drawLayer(w, h);
  ctx.drawImage(layer, 0, 0, w, h);
  ctx.strokeStyle = '#3b3428'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 0.5, y - 0.5, side + 1, side + 1);
  if (brush.visible) {
    const k = side / terrain.size, cx = x + brush.x * k, cy = y + brush.y * k, r = C.BRUSH_RADIUS * k;
    const lowering = (game.tool === 'lower') !== brush.invert;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, side, side); ctx.clip();
    ctx.strokeStyle = 'rgba(59, 52, 40, 0.8)'; ctx.lineWidth = 1.5; ctx.setLineDash(lowering ? [4, 4] : []);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]); ctx.beginPath();
    ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy); if (!lowering) { ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5); }
    ctx.stroke(); ctx.restore();
  }
  dirty = false;
}

// The contour layer: all of it when the view moved, else just the screen box where the land changed.
function drawLayer(w, h) {
  const same = layerView && layerView.x === view.x && layerView.y === view.y && layerView.side === view.side;
  if (same && !layerBox) return;
  // Lines over a changed cell run from the centre of the cell before it to the centre of the cell after it.
  const k = view.side / terrain.size, pad = 2, b = layerBox;
  const r = same ? { x0: view.x + (b.x0 - 1) * k - pad, y0: view.y + (b.y0 - 1) * k - pad,
    x1: view.x + (b.x1 + 2) * k + pad, y1: view.y + (b.y1 + 2) * k + pad } : { x0: 0, y0: 0, x1: w, y1: h };
  // Snap the box to whole device pixels, so a partial redraw leaves no faint seam at its edge.
  const d = layer.width / w, lo = v => Math.floor(v * d) / d, hi = v => Math.ceil(v * d) / d;
  r.x0 = lo(r.x0); r.y0 = lo(r.y0); r.x1 = hi(r.x1); r.y1 = hi(r.y1);
  layerCtx.save();
  layerCtx.beginPath(); layerCtx.rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); layerCtx.clip();
  layerCtx.clearRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
  drawContours(layerCtx, contours, view, r.x0, r.y0, r.x1, r.y1);
  layerCtx.restore();
  layerView = { ...view }; layerBox = null;
}

// § shaping the land: a soft brush, the full amount at the centre (sim/terrain.js), redrawn only where it changed
function shape(amount) {
  const sign = (game.tool === 'lower') !== brush.invert ? -1 : 1;
  const box = applyBrush(terrain, brush.x, brush.y, C.BRUSH_RADIUS, sign * amount);
  if (!box) return;
  if (stroke) {
    stroke.box = union(stroke.box, box);
  }
  redraw(box);
}
const union = (a, b) => a ? { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) } : { ...b };
// Redraw a changed box of cells: the tint and shading image, and the contour chunks over it.
function redraw(box) {
  const r = renderMapRegion(terrain, image, box.x0, box.y0, box.x1, box.y1);
  sheetCtx.putImageData(image, 0, 0, r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  invalidate(contours, box.x0, box.y0, box.x1, box.y1);
  layerBox = union(layerBox, box);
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
    stroke = { before: terrain.height.slice(), box: null };
    toCells(e); brush.visible = true; shape(C.BRUSH_TAP);
  },
  move(e) { toCells(e); dirty = true; },
  release(e) {
    if (stroke && stroke.box) changed = true;
    brush.pointer = null; brush.invert = false; stroke = null;
    if (!e || e.pointerType !== 'mouse') brush.visible = false;
    dirty = true;
  },
  cancel() {
    if (stroke && stroke.box) {
      changed = true;
      terrain.height.set(stroke.before);
      redraw(stroke.box);
    }
    stroke = null; brush.pointer = null; brush.invert = false; brush.visible = false; dirty = true;
  },
  hover(e) { if (e) toCells(e); brush.visible = !!e && onMap(e); dirty = true; },
  view() { view = viewOf(cam); dirty = true; },
});

// § keyboard brush: arrows move it, Enter or E holds it down
const hud = makeHud(game, (dx, dy, held) => {
  const n = terrain.size - 1;
  brush.x = Math.min(n, Math.max(0, brush.x + dx * C.CURSOR_STEP));
  brush.y = Math.min(n, Math.max(0, brush.y + dy * C.CURSOR_STEP));
  brush.visible = true;
  keepInView(cam, brush.x / terrain.size, brush.y / terrain.size, C.BRUSH_RADIUS * view.side / terrain.size + 8);
  view = viewOf(cam);
  if (held === true && !brush.key) { brush.key = true; shape(C.BRUSH_TAP); }
  if (held === false) { brush.key = false; changed = true; }
  dirty = true;
});
// A tool change redraws the brush ring (solid to raise, dashed to lower).
document.getElementById('bar').addEventListener('click', () => { dirty = true; changed = true; });
window.addEventListener('keydown', () => { dirty = true; changed = true; });

// § save: soon after a stroke is lifted or a button or key is pressed (at most once per SAVE_MIN_GAP), every
// AUTOSAVE_SECONDS while the clock runs, and when the page is hidden or closed. Storage may be missing (private mode,
// a sandboxed frame): then the valley just isn't kept.
function save() {
  changed = false; sinceSave = 0;
  return saveText(makeSave(terrain, game.clock));
}

// § loop: real seconds drive both the clock (scaled by speed, stopped by pause) and the brush (always real time,
// so shaping works while paused). A long gap (tab hidden) counts as one short frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(C.MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000));
  last = now;
  if (tickClock(game.clock, dt)) hud.updateClock();
  if (brush.pointer !== null || brush.key) shape(C.BRUSH_RATE * dt);
  sinceSave = Math.min(sinceSave + dt, 1e6);
  if (brush.pointer === null && !brush.key && (changed && sinceSave >= C.SAVE_MIN_GAP || !game.clock.paused && sinceSave >= C.AUTOSAVE_SECONDS)) save();
  if (dirty) draw();
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { last = performance.now(); if (document.hidden) save(); });
window.addEventListener('pagehide', save);
window.addEventListener('resize', layout);
layout(); draw();
requestAnimationFrame(frame);

// Debug handle (CLAUDE.md): tests read the game from here.
window.__ws = { VERSION: C.VERSION, seed, terrain, game, brush, hud, cam, input, contours, save, get view() { return view; }, draw: () => { dirty = true; } };
