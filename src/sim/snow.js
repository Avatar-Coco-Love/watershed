// Snowmelt 1 (spec: docs/systems/snowmelt.md, D-258). Pure: no DOM, deterministic. Winter's rain on high ground lies as
// snow (sim/water.js stepWater, `snowing`): none below SNOW_LINE[0], all above SNOW_LINE[1], a share between. Through
// spring it melts onto its own cell, where the pipes carry it downhill: low ground first, the heights last. The snow is
// kept exactly (it only waits) and saved with the water (SAVE_FORMAT 12). Snowmelt 2 (D-262): woods shade it, so it
// melts later under cover. Snowmelt 3 (D-263): in a wet spring the rain on the snow pulls the thaw forward (`early`).
import * as C from '../config.js';

// § share: how much of a cell's winter rain lies as snow, from its land height (0 to 1).
export function snowShare(h) {
  const k = (h - C.SNOW_LINE[0]) / (C.SNOW_LINE[1] - C.SNOW_LINE[0]);
  return k <= 0 ? 0 : k >= 1 ? 1 : k;
}
// § thaw: the step of spring (0 to steps a season − 1) by which a cell's snow is all gone: SNOW_GONE[0] of the way
// through spring at the snow line's foot, SNOW_GONE[1] at its top. Woods shade it (Snowmelt 2, D-262): `cover` (0 to
// 1, forest.cover) moves that step SNOW_SHADE × cover of the way on to spring's end, never past it. Rain on snow
// (Snowmelt 3, D-263): `early` (SNOW_RAIN_EARLY in a wet spring, else 1) scales the whole step, shade included.
export function goneBy(h, cover = 0, early = 1) {
  const g = C.SNOW_GONE[0] + (C.SNOW_GONE[1] - C.SNOW_GONE[0]) * snowShare(h), c = cover > 0 ? (cover < 1 ? cover : 1) : 0;
  return C.WATER_STEPS_PER_SEASON * (g + (1 - g) * C.SNOW_SHADE * c) * early;
}
// § melt: at spring step `k`, before that step's rain, each cell lets go an even share of what it still holds over the
// steps left until its `goneBy`, so the snow line climbs the slopes through spring and none lasts into summer. Returns
// the depth melted. `cover` (forest.cover, or none) holds a wood's snow later (Snowmelt 2); `early` < 1 in a wet
// spring lets it all go in the first days (Snowmelt 3).
export function meltSnow(water, height, k, cover = null, early = 1) {
  const { snow, depth } = water, n = snow.length;
  let melted = 0, left = 0;
  for (let i = 0; i < n; i++) {
    const s = snow[i];
    if (s <= 0) continue;
    const steps = goneBy(height[i], cover ? cover[i] : 0, early) - k, m = steps <= 1 ? s : s / steps;
    snow[i] = s - m; depth[i] += m; melted += m; left += s - m;
  }
  if (left <= 0) water.snow = null; // all gone: winter makes it afresh
  return melted;
}
// § reading: how much of the valley lies under snow deeper than SNOW_SHOW.
export function snowCover(snow) {
  if (!snow) return 0;
  let c = 0; for (let i = 0; i < snow.length; i++) if (snow[i] > C.SNOW_SHOW) c++;
  return c / snow.length;
}
