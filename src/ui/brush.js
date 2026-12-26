// The brush's size and speed (Build 113, D-294, systems/terrain.md § brush): a small plate by the tool bar. Size: five
// steps, kept apart for the land tools and for Plant, whose first step is one tree. Speed: three steps, for the land
// only. All three choices are remembered beside the save (ui/store.js). Keys: [ and ] size, G speed.
import * as C from '../config.js';
import { loadFlag, saveFlag } from './store.js';
import { makeAnimals } from './animals.js';

const clampInt = (v, n, d) => Number.isInteger(v) && v >= 0 && v < n ? v : d;
// § what was remembered, read safely: anything unreadable falls back to the defaults.
export function readBrush(text) {
  let o = null; try { o = JSON.parse(text || 'null'); } catch (_) { /* unreadable: the defaults */ }
  const s = o && typeof o === 'object' ? o : {}, n = C.BRUSH_SIZES.length;
  return { land: clampInt(s.land, n, C.BRUSH_SIZE_START), plant: clampInt(s.plant, n, C.BRUSH_SIZE_START), speed: clampInt(s.speed, C.BRUSH_SPEEDS.length, 0) };
}
// § radius in cells, `k` CSS px a cell: the step's size on screen at any zoom (B-001), held between BRUSH_MIN_CELLS and
// BRUSH_MAX_CELLS. Plant's first step is one cell, one tree, at any zoom.
export function radiusCells(tool, step, k) {
  if (tool === 'plant' && step === 0) return C.TREE_CELLS;
  return Math.min(C.BRUSH_MAX_CELLS, Math.max(C.BRUSH_MIN_CELLS, C.BRUSH_SIZES[step] / k));
}
// § path: the points to shape on the way from (x0, y0) to (x1, y1), half a radius apart, so a fast drag leaves no gaps.
// The last is always (x1, y1); at most BRUSH_PATH_MAX.
export function pathPoints(x0, y0, x1, y1, radius) {
  const n = Math.min(C.BRUSH_PATH_MAX, Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(0.5, radius / 2)))), out = [];
  for (let i = 1; i <= n; i++) out.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
  return out;
}

// § stroke. A press starts as a tap; it is a hold once BRUSH_HOLD_MS have passed or it has moved BRUSH_DRAG_PX on
// screen, so a quick tap never adds more than a tap. A held brush shapes all along the way it moved since the last frame.
// `way(brush, press, r, k)`: the points to shape now ([] while still a tap); `press` on the press itself.
export function makeStroke(now = () => performance.now()) {
  let at = 0, held = false, x = 0, y = 0;
  return { way(brush, press, r, k) {
    if (press) { at = now(); held = false; x = brush.x; y = brush.y; return [[x, y]]; }
    if (!held && now() - at < C.BRUSH_HOLD_MS && Math.hypot(brush.x - x, brush.y - y) * k < C.BRUSH_DRAG_PX) return [];
    held = true;
    const out = pathPoints(x, y, brush.x, brush.y, r); x = brush.x; y = brush.y;
    return out;
  } };
}

// § plate. `changed()` redraws the brush ring; `parts` ({ forest, hint }) go to the Animals plate that takes its place.
export function makeBrushPlate(game, changed, parts) {
  const el = document.getElementById('brush'), label = document.getElementById('brush-size'), speed = document.getElementById('brush-speed');
  const less = document.getElementById('brush-less'), more = document.getElementById('brush-more');
  const now = readBrush(loadFlag(C.BRUSH_KEY));
  const slot = () => game.tool === 'plant' ? 'plant' : 'land';
  const animals = makeAnimals(game, parts);
  let shown = '';
  // game.clearing: Plant's second button, planting or clearing trees (Build 114). Never remembered; choosing any tool,
  // Plant too, turns it off (ui/hud.js, Build 117).
  const p = {
    get step() { return now[slot()]; },
    get clearing() { return !!game.clearing; },
    get speed() { return C.BRUSH_SPEEDS[now.speed]; },
    radius: k => radiusCells(game.tool, now[slot()], k),
    set(what, v) {
      if (what === 'clear') game.clearing = v;
      else if (what === 'speed') now.speed = v % C.BRUSH_SPEEDS.length;
      else now[slot()] = Math.min(C.BRUSH_SIZES.length - 1, Math.max(0, v));
      saveFlag(C.BRUSH_KEY, JSON.stringify(now)); p.sync(); changed();
    },
    // Every frame: written only when something changed. Animals has no brush: its own plate stands here.
    sync() {
      animals.sync();
      const s = now[slot()], clear = p.clearing, key = game.tool + s + now.speed + clear, plant = slot() === 'plant';
      if (key === shown) return;
      shown = key;
      el.classList.toggle('off', game.tool === 'invite');
      label.textContent = plant && s === 0 && !clear ? '1 tree' : 'Size ' + (s + 1);
      less.disabled = s === 0; more.disabled = s === C.BRUSH_SIZES.length - 1;
      speed.textContent = plant ? (clear ? 'Clearing' : 'Planting') : p.speed.name; speed.classList.toggle('ink', plant && clear);
      speed.title = plant ? 'Plant trees or clear them away (G)' : 'How fast land rises or falls (G)';
    },
    // ui/layout.js: beside the map, two rows at the right; or one row over the tool bar, whose top is `barTop`.
    place(beside, barTop) {
      el.classList.toggle('beside', beside);
      el.style.bottom = window.innerHeight - barTop + (beside ? 12 : 0) + 'px';
      animals.place(beside, el.style.bottom);
    },
  };
  const second = () => slot() === 'plant' ? p.set('clear', !p.clearing) : p.set('speed', now.speed + 1);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b === speed) second(); else p.set('size', p.step + (b === more ? 1 : -1));
    if (e.detail) b.blur(); // a tap or click never leaves Space or Enter on this button
  });
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (animals.on) { if ((e.key === 'g' || e.key === 'G') && !e.repeat) animals.turn(); return; }
    if (e.key === '[' || e.key === ']') p.set('size', p.step + (e.key === ']' ? 1 : -1));
    else if (e.key === 'g' || e.key === 'G') { if (!e.repeat) second(); }
    else return;
    e.preventDefault();
  });
  p.sync();
  return p;
}
