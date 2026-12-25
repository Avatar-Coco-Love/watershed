// Salmon notes (Build 108, 128; systems/salmon-notes.md, D-287, D-314). Pure, no DOM: the key (ui/key.js) asks each
// frame whether to tell one now. The Worker names the need at each autumn with no run (sim/salmon.js salmonNeed) and
// marks the red rings. One teller for needs and rings, so they never argue: from Year SALMON_NEED_FROM, at most one every
// SALMON_NEED_GAP years, the same one again only after SALMON_NEED_AGAIN. A ring to invite at goes before the need: it
// says where. While salmon run (fish within SALMON_RETURN autumns) no need is told, and a ring once a visit. A run that
// died out is news: told that autumn whatever the gap, with why. Everything waits (not counted as told) while anything
// else holds the plate. All of it is kept per visit only.
import * as C from '../config.js';

// § wording (Claude-led; change any with one line). Two lines at most at 320 px, under 80 letters (tests/needs.test.cjs).
export const NEEDS = {
  way: 'Salmon need a river that runs to the sea. Lower a way out of a lake',
  shade: 'Salmon need shade: plant woods along a river that runs to the sea',
  mud: 'Salmon need clean gravel: plant the bare slopes upstream to stop the mud',
  soon: 'The river is ready: salmon should find it within a few years',
};
// Build 128: the end of a run, by the need that autumn.
export const ENDS = {
  wayEnd: 'The salmon run died out: fish can no longer climb in from the sea',
  shadeEnd: 'The salmon run died out: too little shade. Plant woods along its river',
  mudEnd: 'The salmon run died out: mud on its gravel. Plant the slopes upstream',
  soonEnd: 'The salmon run died out. Its river is clean again: more should come',
};

// § the teller. pick({ year, season, need, salmon, ring, busy }) gives the note to tell now (a key of NEEDS or ENDS, or
// 'fishRing'), or null. `season` is 0 spring to 3 winter (needs and rings are worked out at autumn, so they are told in
// autumn or, having waited, winter); `salmon` the run's five numbers (forest.salmon); `ring` that a red ring waits for an
// invite; `busy` that a hint, a first-time plate or another note holds the plate.
export function makeNeeds() {
  const at = new Map(); // the year each was last told
  let told = '', last = -Infinity, had = false, ended = false, due = false; // had: fish seen; due: an end not told yet
  const since = (k, year) => year - (at.has(k) ? at.get(k) : -Infinity);
  const tell = (k, year, says = k) => { at.set(k, year); told = says; last = year; return says; };
  return {
    pick({ year, season, need, salmon, ring = false, busy }) {
      const fish = !!salmon && salmon.some(v => v > 0); // a run now, or within the last SALMON_RETURN autumns
      if (fish) { had = true; due = false; } else if (had) { had = false; ended = due = true; }
      if (busy || year < C.SALMON_NEED_FROM || season < 2) return null;
      if (due && NEEDS[need]) { due = false; return tell(need, year, need + 'End'); }
      if (year - last < C.SALMON_NEED_GAP) return null;
      if (ring && (fish ? !at.has('fishRing') : since('fishRing', year) >= C.SALMON_NEED_AGAIN)) return tell('fishRing', year);
      return !fish && NEEDS[need] && since(need, year) >= C.SALMON_NEED_AGAIN ? tell(need, year) : null;
    },
    // A run in a valley that had none: the note for it, 'back' after an end seen this visit.
    ran() { const back = ended; ended = false; return back ? 'back' : 'salmon'; },
    get told() { return told; },
  };
}
