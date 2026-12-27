// The Animals plate (Build 133, D-318, systems/animals.md): with the bar's Animals button chosen (the tool `invite` in the
// code), two buttons stand over the bar in the brush plate's place, Salmon | Beavers, and over them one line that says what
// a tap does. The line takes no taps: they reach the map under it. The choice (game.animal) is kept for the visit and starts
// on Salmon; what a tap does is ui/invite.js. Made and placed by the brush plate (ui/brush.js); G turns between the two.
import * as C from '../config.js';
import { placesLeft } from '../sim/beaver.js';

// § wording. The first two lines are the owner's (D-318); the other two Claude-led. One row each at 320 px (tests/animals.test.cjs).
export const LINES = {
  salmon: 'Tap a lake or river to add salmon',
  beavers: 'Tap a brown dotted circle: beavers come next spring',
  none: 'No brown circle yet: beavers need woods by a stream',
  full: `All ${C.BEAVER_MAX} of your beaver families live here`, // the player's own (D-322); more may still come by themselves
};
// What the line says: with no brown circle on the map, why there is none.
export function lineFor(animal, forest) {
  if (animal !== 'beavers' || (forest.rings || []).length) return animal;
  return placesLeft(forest) ? 'none' : 'full';
}

// `hint`: the hint and the sheet key stand clear above the line while it shows over the bar (ui/hint.js under).
export function makeAnimals(game, { forest, hint }) {
  const el = document.getElementById('animals'), line = document.getElementById('animals-line'), buttons = [...el.querySelectorAll('[data-animal]')];
  let shown = '', beside = false;
  const a = {
    get on() { return game.tool === 'invite'; },
    choose(name) { game.animal = name; a.sync(); },
    turn() { a.choose(game.animal === 'beavers' ? 'salmon' : 'beavers'); },
    // Every frame: the page is touched only when something changed.
    sync(moved = false) {
      const says = a.on ? lineFor(game.animal, forest) : '';
      if (says === shown && !moved) return;
      shown = says; el.hidden = !says;
      if (says) { line.textContent = LINES[says]; for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.animal === game.animal)); }
      hint.under(says && !beside ? el.getBoundingClientRect().top : null);
    },
    place(right, bottom) {
      beside = right; el.classList.toggle('beside', right); el.style.bottom = bottom;
      a.sync(true);
    },
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    a.choose(b.dataset.animal);
    if (e.detail) b.blur(); // a tap or click never leaves Space or Enter on this button (B-025)
  });
  return a;
}
