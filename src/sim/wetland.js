// Wetlands (spec: docs/systems/wetlands.md, Wetlands 1; owner's pick Q-030 a, D-121). Pure: no DOM, deterministic, no
// randomness. Where water stands shallow and slow on soaked ground year after year, the land turns to marsh.
// Wetlands 1 only finds and counts them (the map draws them); what a wetland does comes in Wetlands 2.
import * as C from '../config.js';

// § state: `forest.wet`, one signed byte a cell (it lives with the trees, which the Worker owns with the soil):
//   0 dry land; 1 to WETLAND_YEARS − 1 soaked years in a row, not yet wetland; WETLAND_YEARS and up (to 127) wetland,
//   that many soaked years in a row; −1 to −(WETLAND_YEARS − 1) a wetland drying, that many dry years in a row.
// `forest.wetLooks` counts this year's soaked looks per cell, `forest.wetSeen` the looks taken (neither is saved:
// a valley loaded mid-year judges that year on the looks after the load).
export const isWet = v => v >= C.WETLAND_YEARS || v < 0;
export function makeWet(n, saved = null) {
  return saved && saved.length === n ? Int8Array.from(saved) : new Int8Array(n);
}

// § look: is each cell soaked right now? Wet ground, shallow water, slow flow. Taken at every soil wash.
export function lookWet(forest, moist, depth, fx, fy) {
  const n = moist.length, looks = forest.wetLooks || (forest.wetLooks = new Uint8Array(n));
  const m = C.WETLAND_MOIST, deep = C.WETLAND_DEEP, r2 = C.RIVER_FLOW * C.RIVER_FLOW;
  for (let i = 0; i < n; i++) if (moist[i] >= m && depth[i] < deep && fx[i] * fx[i] + fy[i] * fy[i] < r2 && looks[i] < 255) looks[i]++;
  forest.wetSeen = (forest.wetSeen || 0) + 1;
}

// § year: each cell's year counts as soaked if it was soaked at WETLAND_SHARE of the year's looks or more.
// Returns how many cells are wetland after the year.
export function yearWet(forest) {
  const wet = forest.wet, n = wet.length, Y = C.WETLAND_YEARS, seen = forest.wetSeen || 0, looks = forest.wetLooks;
  if (!seen || !looks) return countWet(wet);
  const need = seen * C.WETLAND_SHARE;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const v = wet[i];
    if (looks[i] >= need) wet[i] = v < 0 ? Y : Math.min(127, v + 1); // a drying wetland soaked again is whole again
    else wet[i] = v >= Y ? -1 : v < 0 ? (v - 1 <= -Y ? 0 : v - 1) : 0;
    if (isWet(wet[i])) k++;
  }
  looks.fill(0); forest.wetSeen = 0;
  return k;
}
export function countWet(wet) { let k = 0; for (let i = 0; i < wet.length; i++) if (isWet(wet[i])) k++; return k; }
