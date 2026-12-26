// First-minute hints (Learn 13, Build 39): one short line that tells a new player what to do next, then gets out of the
// way. 1) how to shape the land, until the first stroke; 2) how to pass the years and see the water, until the water
// sheet is opened or HINT_TIME_SECONDS pass; 3) how to plant a wood, until saplings take or HINT_PLANT_SECONDS pass
// (D-113: testers who never plant never see woods, seasons in the woods or fire). The game remembers how far it got
// under its own key, not the save: 'done' (steps 1 and 2, before Build 39) still shows step 3 once.
import * as C from '../config.js';
import { loadFlag, saveFlag, dropFlag } from './store.js';

// § wording (Claude-led; change any with one line). The compact bar (D-113) has one speed button and one sheet button.
const coarse = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
const compact = () => document.getElementById('bar').classList.contains('compact');
const TEXT = {
  shape: () => coarse() ? 'Hold a finger on the map to raise land' : 'Hold the mouse on the map to raise land (right button lowers)',
  time: () => compact() ? 'Tap 1× for faster years, then Map to see where the water runs'
    : coarse() ? 'Tap 10× to pass the years, then Water to see where it runs' : 'Tap 10× (or 3) to pass the years, then Water (or W) to see where it runs',
  // Once the speed is over 1×, only its second half (Build 117).
  sheet: () => compact() ? 'Now tap Map to see where the water runs' : coarse() ? 'Now tap Water to see where it runs' : 'Now tap Water (or W) to see where it runs',
  plant: () => coarse() ? 'Tap Plant, then hold a finger on the map to grow a wood' : 'Tap Plant (or P), then hold the mouse on the map to grow a wood',
};

// § wiring. place(view, barTop) is called from layout(); tick(dt) every frame; shaped() after a stroke (a Plant stroke
// that took counts as planting); again() starts the steps over (Build 58, How to play's "Show the first hints again").
export function makeHint(game) {
  const el = document.getElementById('hint'), flag = loadFlag(C.HINT_KEY);
  let step = flag === C.HINT_ALL_DONE ? 'done' : flag === 'done' ? 'plant' : 'shape', shownFor = 0, spot = null, planted = false;
  let roof = null; // Build 133: the top of the Animals line under it, which it stands clear of
  const where = () => spot && roof !== null && spot.y + C.HINT_MIN_HEIGHT > roof ? { ...spot, y: Math.max(0, roof - C.HINT_MIN_HEIGHT) } : spot;
  let covered = false; // Build 117 (systems/replies.md): a reply or a due note stands in the hint's place; its time stands still
  const fast = () => !!game && game.clock.speed > 1;
  let wasFast = fast();
  function show() {
    const on = step !== 'done' && spot !== null && !covered;
    el.hidden = !on;
    if (!on) return;
    el.firstElementChild.textContent = TEXT[step === 'time' && fast() ? 'sheet' : step]();
    const at = where(); Object.assign(el.style, { left: at.x + 'px', top: at.y + 'px', width: at.w + 'px' });
  }
  function next(to) {
    if (to === 'plant' && planted) to = 'done'; // planted already: nothing to teach
    step = to; shownFor = 0;
    if (to === 'plant') saveFlag(C.HINT_KEY, 'done');
    if (to === 'done') saveFlag(C.HINT_KEY, C.HINT_ALL_DONE);
    show();
  }
  return {
    get step() { return step; },
    get spot() { return where(); }, // where the hint goes, shared with the sheet key (ui/key.js)
    get showing() { return step !== 'done' && spot !== null; }, // it holds the place, covered or not
    // News may take its place: it has been up NOTE_SECONDS, and the first stroke is made (ui/key.js).
    get givesWay() { return step !== 'shape' && shownFor >= C.NOTE_SECONDS; },
    cover(on) { if (on !== covered) { covered = on; show(); } },
    under(top) { if (top !== roof) { roof = top; show(); } }, // ui/animals.js
    // Below the map if there is room above the tool bar, else left of the map under the title plate, else nowhere.
    place(view, barTop) {
      const t = document.getElementById('title').getBoundingClientRect(), w = window.innerWidth;
      const belowY = view.y + view.side + 8, leftW = view.x - t.left - 12;
      if (barTop - 8 - belowY >= C.HINT_MIN_HEIGHT) spot = { x: 12, y: belowY + (barTop - 8 - belowY - C.HINT_MIN_HEIGHT) / 2, w: w - 24 };
      else if (leftW >= 120 && view.y + view.side - t.bottom - 12 >= C.HINT_MIN_HEIGHT * 2) spot = { x: t.left, y: t.bottom + 12, w: leftW };
      else spot = null;
      show();
    },
    // Clears the flag (the only storage it touches; the save is untouched) and starts over from "shape" on this visit.
    // With no storage it still works until the page is closed.
    again() { dropFlag(C.HINT_KEY); step = 'shape'; shownFor = 0; planted = false; show(); },
    shaped() {
      if (game && game.tool === 'plant') planted = true;
      if (step === 'shape') next('time');
      else if (step === 'plant' && planted) next('done');
    },
    tick(dt) {
      if (step !== 'time' && step !== 'plant') return;
      if (fast() !== wasFast) { wasFast = fast(); show(); }
      if (!covered) shownFor += dt;
      if (step === 'time' && (game.sheet === 'water' || shownFor >= C.HINT_TIME_SECONDS)) next('plant');
      else if (step === 'plant' && shownFor >= C.HINT_PLANT_SECONDS) next('done');
    },
  };
}
