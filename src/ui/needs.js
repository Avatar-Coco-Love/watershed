// Salmon "what's missing" notes (Build 108, systems/salmon-notes.md, D-287). Pure, no DOM: the key (ui/key.js) asks
// each frame whether to tell a need now. The Worker names the need at each autumn with no run (sim/salmon.js
// salmonNeed). The note shows from Year SALMON_NEED_FROM while the valley has had no fish for SALMON_RETURN autumns
// (before its first run, or after the run has died out), at most once every SALMON_NEED_GAP years, the same need
// again only after SALMON_NEED_AGAIN. It waits (not counted as told) while anything else holds the plate. The last
// need told and its year are kept per visit only.
import * as C from '../config.js';

// § wording (Claude-led; change any with one line). Two lines at most at 320 px, under 80 letters (tests/needs.test.cjs).
export const NEEDS = {
  way: 'Salmon need a river that runs to the sea. Lower a way out of a lake',
  shade: 'Salmon need shade: plant woods along a river that runs to the sea',
  mud: 'Salmon need clean gravel: plant the bare slopes upstream to stop the mud',
  soon: 'The river is ready: salmon should find it within a few years',
};

// § the teller. pick({ year, season, need, salmon, busy }) gives the NEEDS key to tell now, or null. `season` is
// 0 spring to 3 winter (a need is named at autumn, so it is told in autumn or, having waited, winter); `salmon` the
// run's five numbers (forest.salmon); `busy` that a hint, a first-time plate or another note holds the plate.
export function makeNeeds() {
  let told = '', at = -Infinity;
  return {
    pick({ year, season, need, salmon, busy }) {
      if (busy || !NEEDS[need] || year < C.SALMON_NEED_FROM || season < 2) return null;
      if (salmon && salmon.some(v => v > 0)) return null; // a run now, or within the last SALMON_RETURN autumns
      if (year - at < C.SALMON_NEED_GAP || (need === told && year - at < C.SALMON_NEED_AGAIN)) return null;
      told = need; at = year;
      return need;
    },
    get told() { return told; },
  };
}
