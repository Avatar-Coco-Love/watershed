// First-time lines (Build 129, systems/happenings.md, D-314): the first time snow, marsh, a wet year, a dry year or a
// fire is there to be seen, the key's plate says what it is. Each once ever, remembered under its own storage key (not
// the save) once it has been up NOTE_SECONDS; cut short, it may come again. "Show the first hints again" brings them
// back. They give way to every other note, reply, hint and plate, and start at least FIRST_GAP_YEARS apart, but for the
// fire's: a fire is out long before the gap is (Build 136, systems/news.md). No DOM: the
// key (ui/key.js) asks each frame, with `there` made from what the page already has (seen, below), the water as drawn.
import * as C from '../config.js';
import { isWet } from '../sim/wetland.js';
import { loadFlag, saveFlag, dropFlag } from './store.js';

// § wording (Claude-led; change any with one line). Two lines at most at 320 px, under 80 letters (tests/firsts.test.cjs).
// In the order they are told when several are due.
export const FIRSTS = {
  fire: 'Fire! Water, marsh and bare rock stop it. The ash feeds the soil',
  wet: 'A wet year: heavy rain. Rivers spread over flat ground and leave new soil',
  dry: 'A dry year: little rain. Streams shrink, and lightning can start fires',
  circle: 'Beavers could live by your woods: tap Animals, then Beavers', // Build 141: the circles show only there
  marsh: 'Blue tufts are marsh: soaked ground that holds water and never burns',
  snow: 'White with blue dots is snow. It melts into the rivers in spring',
};
export const MAP_ONLY = ['marsh', 'snow']; // drawn on the Map sheet only

// § what is there. `signs` are the clock plate's { wet, dry, fire }. A count stops at enough, is made only when asked, and
// once for each array: the Worker sends new ones (counted every frame, the two cost up to 1 ms).
const counted = new WeakMap();
function enough(list, need, is) {
  if (!list) return false;
  if (!counted.has(list)) { let k = 0; for (let i = 0; i < list.length && k < need; i++) if (is(list[i])) k++; counted.set(list, k >= need); }
  return counted.get(list);
}
export function seen(signs, water, forest) {
  return k => k === 'circle' ? (forest.rings || []).length > 0 && forest.calling !== 'beavers'
    : k === 'marsh' ? enough(forest.wet, C.FIRST_MARSH_CELLS, isWet)
    : k === 'snow' ? !!water && !!water.snow && enough(water.snow, water.snow.length * C.FIRST_SNOW_SHARE, s => s > C.SNOW_SHOW)
    : !!signs[k];
}

// § the teller. pick({ years, sheet, there, busy }) gives the line to start now (a key of FIRSTS), or null: `years` is the
// clock in years (with its fraction), `there(k)` whether k can be seen, `busy` that anything else holds the plate.
export function makeFirsts() {
  const told = new Set((loadFlag(C.FIRSTS_KEY) || '').split(' ').filter(k => k in FIRSTS));
  let last = -Infinity;
  return {
    pick({ years, sheet, there, busy }) {
      if (busy) return null;
      const soon = years - last < C.FIRST_GAP_YEARS;
      for (const k in FIRSTS) if (!told.has(k) && (!soon || k === 'fire') && (sheet === 'map' || !MAP_ONLY.includes(k)) && there(k)) { last = years; return k; }
      return null;
    },
    // k has been up `ms`: told for good once it could be read.
    up(k, ms) { if (ms < C.NOTE_SECONDS * 1000 || told.has(k)) return; told.add(k); saveFlag(C.FIRSTS_KEY, [...told].join(' ')); },
    told: k => told.has(k),
    again() { told.clear(); last = -Infinity; dropFlag(C.FIRSTS_KEY); },
  };
}
