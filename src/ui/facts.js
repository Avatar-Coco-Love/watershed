// How the valley fares, in one line (Build 138, systems/valley-now.md, D-319): "Woods 14% · Wetlands 6% · Salmon run 12 ·
// Beavers 3". The Menu and the time-lapse's share picture both write it, so they never differ. Pure, no DOM. It looks at
// every cell (1 to 2 ms), so it is worked out when a plate opens, never each frame. Wording Claude-led; change any with one line.
import { forestShares } from '../sim/forest.js';
import { countWet } from '../sim/wetland.js';
import { runOf } from '../sim/salmon.js';
import { colonies } from '../sim/beaver.js';

// A share of the map: whole percent; a little is not nothing.
export const pct = v => v > 0 && v < 0.01 ? 'under 1%' : Math.round(v * 100) + '%';
// "No salmon run", not "no salmon yet": a run can have died out, and salmon put in a lake by hand make no run.
export function facts(forest) {
  const run = runOf(forest), dens = colonies(forest);
  return [`Woods ${pct(forestShares(forest).wooded)}`, `Wetlands ${pct(countWet(forest.wet) / forest.wet.length)}`,
    run ? `Salmon run ${run}` : 'No salmon run', dens ? `Beavers ${dens}` : 'No beavers'].join(' · ');
}
