// Wet and dry years (Floods: docs/systems/floods.md; Drought: docs/systems/drought.md). Pure: no DOM, deterministic from
// the seed, a salt per draw (CLAUDE.md). A year is wet, dry or ordinary from (seed, year) alone, so every speed, batch
// size, reload and thread sees the same weather, and nothing new is saved: the seed already is.
import * as C from '../config.js';
import { rand01 } from './rng.js';

const SALT_WET_YEAR = 303, SALT_DRY_START = 304, SALT_DRY_ON = 305, SALT_WINTER = 306;

// § which years: year index 0 is "Year 1" on the clock plate. The first FLOOD_FIRST_YEAR years are never wet, so a new
// valley's rivers form first. `seed` 0 or missing (tests, bare water) means no wet years at all.
export function isWetYear(seed, year) {
  if (!seed || year < C.FLOOD_FIRST_YEAR) return false;
  return rand01(seed, SALT_WET_YEAR, year) < C.WET_YEAR_CHANCE;
}
// § dry years: dry(y) = not wet(y) and (a spell starts in y, or y − 1 was dry and the spell goes on). A year is settled
// without its past when it is early, wet, starts a spell, or neither starts nor goes on one; look back to the nearest such
// year (a loop, a year or two on average: no recursion), then walk forward. Same rules for no seed as wet years.
export function isDryYear(seed, year) {
  if (!seed || year < C.FLOOD_FIRST_YEAR) return false;
  const start = y => rand01(seed, SALT_DRY_START, y) < C.DRY_START, on = y => rand01(seed, SALT_DRY_ON, y) < C.DRY_ON;
  let y = year, dry = false;
  for (;; y--) {
    if (y < C.FLOOD_FIRST_YEAR || isWetYear(seed, y)) { dry = false; break; }
    if (start(y)) { dry = true; break; }
    if (!on(y)) { dry = false; break; }
  }
  for (y++; y <= year; y++) dry = !isWetYear(seed, y) && (start(y) || (dry && on(y)));
  return dry;
}
// § how much: the share of a season's usual rain that falls in `season` of `year` (1 in an ordinary year), and the share
// of the usual evaporation.
export function rainShare(seed, year, season) {
  if (isWetYear(seed, year)) return C.WET_YEAR_RAIN[season];
  return isDryYear(seed, year) ? C.DRY_YEAR_RAIN[season] : 1;
}
export function evapShare(seed, year) {
  return isDryYear(seed, year) ? C.DRY_YEAR_EVAP : 1;
}
// § winters (Snowmelt 4, systems/snowmelt.md, D-271): the winter of `year` is snowy (1), thin (−1) or usual (0), from the
// seed with its own salt, whatever the year's rain: SNOWY_WINTER_CHANCE of winters are snowy, THIN_WINTER_CHANCE thin.
// None before FLOOD_FIRST_YEAR, and no seed none at all, as wet years.
export function winterKind(seed, year) {
  if (!seed || year < C.FLOOD_FIRST_YEAR) return 0;
  const r = rand01(seed, SALT_WINTER, year);
  return r < C.SNOWY_WINTER_CHANCE ? 1 : r >= 1 - C.THIN_WINTER_CHANCE ? -1 : 0;
}
// How far that winter's snow line moves, as a share of the land's height: down in a snowy winter, up in a thin one.
export const winterShift = (seed, year) => -winterKind(seed, year) * C.SNOW_WINTER_SHIFT;
