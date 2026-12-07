// Boots the game: makes a valley, draws it, runs the season clock, and lets the player shape the land.
import * as C from './config.js';
import { makeTerrain, applyBrush } from './sim/terrain.js';
import { makeClock, tickClock } from './sim/clock.js';
import { renderMapImage, renderMapRegion } from './render/map.js';
import { makeHud } from './ui/hud.js';

// § setup
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
const terrain = makeTerrain(seed);
const sheet = document.createElement('canvas');
sheet.width = sheet.height = terrain.size;
const sheetCtx = sheet.getContext('2d');
const image = renderMapImage(terrain);
sheetCtx.putImageData(image, 0, 0);
document.getElementById('version').textContent = C.VERSION;
document.getElementById('seed').textContent = 'No. ' + seed;

const game = { clock: makeClock(), tool: 'raise' };
// The brush: where it is (in cells), whether it shows, and what is pressing it.
const brush = { x: terrain.size / 2, y: terrain.size / 2, visible: false, pointer: null, key: false, invert: false };
let view = { x: 0, y: 0, side: 1 }, dirty = true;

// § layout: fit the whole valley in the space above the tool bar, on survey-paper margins
function layout() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const barTop = document.getElementById('bar').getBoundingClientRect().top || h;
  const side = Math.max(32, Math.min(w - 24, barTop - 24));
  view = { x: (w - side) / 2, y: Math.max(12, (barTop - side) / 2), side };
  dirty = true;
}

// § draw
function draw() {
  const w = window.innerWidth, h = window.innerHeight, { x, y, side } = view;
  ctx.fillStyle = '#e9e2cf'; ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(sheet, x, y, side, side);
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

// § shaping the land: a soft brush, the full amount at the centre (sim/terrain.js), redrawn only where it changed
function shape(amount) {
  const sign = (game.tool === 'lower') !== brush.invert ? -1 : 1;
  const box = applyBrush(terrain, brush.x, brush.y, C.BRUSH_RADIUS, sign * amount);
  if (!box) return;
  const r = renderMapRegion(terrain, image, box.x0, box.y0, box.x1, box.y1);
  sheetCtx.putImageData(image, 0, 0, r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1);
  dirty = true;
}
function toCells(e) {
  const k = terrain.size / view.side;
  brush.x = (e.clientX - view.x) * k; brush.y = (e.clientY - view.y) * k;
}
const onMap = e => e.clientX >= view.x && e.clientX <= view.x + view.side && e.clientY >= view.y && e.clientY <= view.y + view.side;

// § pointer: touch, pen and mouse. Hold to keep shaping; right button or Shift does the opposite tool.
canvas.addEventListener('pointerdown', e => {
  if (brush.pointer !== null || !onMap(e)) return;
  brush.pointer = e.pointerId; brush.invert = e.button === 2 || e.shiftKey;
  canvas.setPointerCapture(e.pointerId);
  toCells(e); brush.visible = true; shape(C.BRUSH_TAP);
  e.preventDefault();
});
canvas.addEventListener('pointermove', e => {
  if (brush.pointer !== null && e.pointerId !== brush.pointer) return;
  if (brush.pointer === null && e.pointerType !== 'mouse') return;
  toCells(e); brush.visible = brush.pointer !== null || onMap(e); dirty = true;
});
const release = e => {
  if (e.pointerId !== brush.pointer) return;
  brush.pointer = null; brush.invert = false;
  if (e.pointerType !== 'mouse') brush.visible = false;
  dirty = true;
};
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerleave', e => { if (brush.pointer === null && e.pointerType === 'mouse') { brush.visible = false; dirty = true; } });
canvas.addEventListener('contextmenu', e => e.preventDefault());

// § keyboard brush: arrows move it, Enter or E holds it down
const hud = makeHud(game, (dx, dy, held) => {
  const n = terrain.size - 1;
  brush.x = Math.min(n, Math.max(0, brush.x + dx * C.CURSOR_STEP));
  brush.y = Math.min(n, Math.max(0, brush.y + dy * C.CURSOR_STEP));
  brush.visible = true;
  if (held === true && !brush.key) { brush.key = true; shape(C.BRUSH_TAP); }
  if (held === false) brush.key = false;
  dirty = true;
});
// A tool change redraws the brush ring (solid to raise, dashed to lower).
document.getElementById('bar').addEventListener('click', () => { dirty = true; });
window.addEventListener('keydown', () => { dirty = true; });

// § loop: real seconds drive both the clock (scaled by speed, stopped by pause) and the brush (always real time,
// so shaping works while paused). A long gap (tab hidden) counts as one short frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(C.MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000));
  last = now;
  if (tickClock(game.clock, dt)) hud.updateClock();
  if (brush.pointer !== null || brush.key) shape(C.BRUSH_RATE * dt);
  if (dirty) draw();
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { last = performance.now(); });
window.addEventListener('resize', layout);
layout(); draw();
requestAnimationFrame(frame);

// Debug handle (CLAUDE.md): tests read the game from here.
window.__ws = { VERSION: C.VERSION, seed, terrain, game, brush, hud, get view() { return view; }, draw: () => { dirty = true; } };
