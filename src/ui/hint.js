// First-minute hints (Learn 13): one short line that tells a new player what to do next, then gets out of the way.
// 1) how to shape the land, until the first stroke; 2) how to pass the years and see the water, until the water sheet
// is opened or HINT_TIME_SECONDS pass. Once both are done the game remembers it (its own key, not the save).
import * as C from '../config.js';
import { loadFlag, saveFlag } from './store.js';

// § wording (Claude-led; change any with one line)
const coarse = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
const TEXT = {
  shape: () => coarse() ? 'Hold a finger on the map to raise land' : 'Hold the mouse on the map to raise land (right button lowers)',
  time: () => coarse() ? 'Tap 10× to pass the years, then Water to see where it runs' : 'Tap 10× (or 3) to pass the years, then Water (or W) to see where it runs',
};

// § wiring. place(view, barTop) is called from layout(); tick(dt, game) every frame; shaped() after a stroke.
export function makeHint() {
  const el = document.getElementById('hint');
  let step = loadFlag(C.HINT_KEY) === 'done' ? 'done' : 'shape', shownFor = 0, spot = null;
  function show() {
    const on = step !== 'done' && spot !== null;
    el.hidden = !on;
    if (!on) return;
    el.firstElementChild.textContent = TEXT[step]();
    Object.assign(el.style, { left: spot.x + 'px', top: spot.y + 'px', width: spot.w + 'px' });
  }
  function next(to) { step = to; shownFor = 0; if (to === 'done') saveFlag(C.HINT_KEY, 'done'); show(); }
  return {
    get step() { return step; },
    // Below the map if there is room above the tool bar, else left of the map under the title plate, else nowhere.
    place(view, barTop) {
      const t = document.getElementById('title').getBoundingClientRect(), w = window.innerWidth;
      const belowY = view.y + view.side + 8, leftW = view.x - t.left - 12;
      if (barTop - 8 - belowY >= C.HINT_MIN_HEIGHT) spot = { x: 12, y: belowY + (barTop - 8 - belowY - C.HINT_MIN_HEIGHT) / 2, w: w - 24 };
      else if (leftW >= 120 && view.y + view.side - t.bottom - 12 >= C.HINT_MIN_HEIGHT * 2) spot = { x: t.left, y: t.bottom + 12, w: leftW };
      else spot = null;
      show();
    },
    shaped() { if (step === 'shape') next('time'); },
    tick(dt, game) {
      if (step !== 'time') return;
      shownFor += dt;
      if (game.sheet === 'water' || shownFor >= C.HINT_TIME_SECONDS) next('done');
    },
  };
}
