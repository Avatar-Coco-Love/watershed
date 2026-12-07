// Wet years (Floods, spec docs/systems/floods.md). Pure: no DOM, deterministic from the seed, its own salt (CLAUDE.md).
// A year is wet or not from (seed, year) alone, so every speed, batch size, reload and thread sees the same weather,
// and nothing new is saved: the seed already is.
import * as C from '../config.js';
import { rand01 } from './rng.js';

const SALT_WET_YEAR = 303;

// § which years: year index 0 is "Year 1" on the clock plate. The first FLOOD_FIRST_YEAR years are never wet, so a new
// valley's rivers form first. `seed` 0 or missing (tests, bare water) means no wet years at all.
export function isWetYear(seed, year) {
  if (!seed || year < C.FLOOD_FIRST_YEAR) return false;
  return rand01(seed, SALT_WET_YEAR, year) < C.WET_YEAR_CHANCE;
}
// § how much: the share of a season's usual rain that falls in `season` of `year` (1 in an ordinary year).
export function rainShare(seed, year, season) {
  return isWetYear(seed, year) ? C.WET_YEAR_RAIN[season] : 1;
}
