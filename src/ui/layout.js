// Placing the map among the plates (moved from main.js § layout and § start view, Build 107, nothing changed in play;
// systems/upkeep.md § Build 107). `layout(moved)` sizes the screen canvases, puts the Menu button, fits the camera and
// returns the new view; `moved` is whether the player has pinched, panned or zoomed (then a resize keeps their view).
import * as C from '../config.js';
import { viewOf, setFit, fitIn, startView } from './camera.js';

export function makeLayout({ fr, cam, menu, hud, hint, key, brushes }) {
  // § layout: at zoom 1 the whole valley fits the space above the tool bar, on survey-paper margins (ui/camera.js)
  function layout(moved) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    fr.resize(w, h, dpr);
    // The Menu button goes by the title plate or at the end of the bar, whichever leaves the bigger map (ties: the top).
    let best = null;
    for (const where of ['top', 'bar']) {
      if (!menu.place(where)) continue;
      hud.fitBar(); // one row, or the compact bar where it would wrap (D-113)
      const bar = document.getElementById('bar').getBoundingClientRect().top || h;
      const fitOver = barTop => { const side = Math.max(32, Math.min(w - 24, barTop - 24));
        return clearOfPlates({ x: (w - side) / 2, y: Math.max(12, (barTop - side) / 2), side }, w, barTop); };
      // The brush plate (Build 113): right of the map where there is room, else a row over the bar, the map above both.
      let barTop = bar, fit = fitOver(bar);
      const beside = w - fit.x - fit.side >= C.BRUSH_SIDE_PX;
      if (!beside) { barTop = bar - 46; fit = fitOver(barTop); }
      if (!best || fit.side > best.fit.side + 0.5) best = { where, fit, barTop, bar, beside };
    }
    if (best.where !== 'bar') { menu.place(best.where); hud.fitBar(); }
    brushes.place(best.beside, best.bar);
    const barTop = best.barTop, box = tallBox(best.fit, w, barTop);
    setFit(cam, box ? fitIn(box) : best.fit, box || undefined);
    if (!moved) startView(cam); // first load, New valley (a fresh page), or a resize before any pinch or pan
    const view = viewOf(cam); fr.dirty = true;
    hint.place(view, barTop); key.sync();
    return view;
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

  return layout;
}
