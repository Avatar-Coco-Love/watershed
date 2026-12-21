// A sheet's first-time plate (Build 104, systems/views.md, D-285): the first time the Water, Soil, Forest or Change
// sheet shows, the key's plate says in plain words what the sheet shows and how to get back to the map, for
// VIEW_INTRO_SECONDS or until the sheet changes; then the sheet's key as before. Each sheet once, remembered under its
// own storage key (not the save); "Show the first hints again" brings them back. Shown in the key's plate (ui/key.js),
// so it takes no taps and waits while a first-minute hint shows.
import * as C from '../config.js';
import { loadFlag, saveFlag, dropFlag } from './store.js';

// § wording (Claude-led; change any with one line). Two lines at most at 320 px (tests/views.test.cjs).
export const WHAT = {
  water: 'Water view: dark arrows run to the sea, pale ones to a lake.',
  soil: 'Soil view: brown is deep soil, pale is thin, grey is bare rock.',
  forest: 'Forest view: woods by age, pale young to dark old.',
  change: 'Change view: red is land worn away since Year 1, brown built up.',
};
const NAME = { water: 'Water', soil: 'Soil', forest: 'Forest', change: 'Change' };
const LETTER = { water: 'W', soil: 'S', forest: 'F', change: 'C' };
// The way back: the compact bar's one sheet button steps Map, Water, Soil, Forest, Change, then Map again, and is
// labelled with the sheet shown; the full bar's buttons show a sheet, and a second tap goes back to the map.
export function back(sheet, compact, coarse) {
  if (compact) return sheet === 'change' ? 'Tap Change for the map.' : `Tap ${NAME[sheet]} until it says Map.`;
  return coarse ? `Tap ${NAME[sheet]} again for the map.` : `Tap ${NAME[sheet]} again (or ${LETTER[sheet]}) for the map.`;
}
export const introText = (sheet, compact, coarse) => `${WHAT[sheet]} ${back(sheet, compact, coarse)}`;

// § seen: a space-separated list of sheets under VIEWS_KEY. With no storage each plate shows once per visit.
export function makeViews() {
  const seen = new Set((loadFlag(C.VIEWS_KEY) || '').split(' ').filter(s => s in WHAT));
  return {
    seen: s => seen.has(s),
    mark(s) { seen.add(s); saveFlag(C.VIEWS_KEY, [...seen].join(' ')); },
    again() { seen.clear(); dropFlag(C.VIEWS_KEY); },
  };
}
