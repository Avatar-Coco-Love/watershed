// The season clock (D-103): pure, no DOM. Time is counted in seasons; 4 seasons make a year.
import * as C from '../config.js';

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

// § state
export function makeClock() { return { seasons: 0, speed: 1, paused: false }; }

// § tick: advance by real seconds at the current speed; returns the seasons that passed.
export function tickClock(clock, seconds, secondsPerSeason = C.SEASON_SECONDS) {
  if (clock.paused || !(seconds > 0)) return 0;
  const step = seconds * clock.speed / secondsPerSeason;
  clock.seasons += step;
  return step;
}

// § controls: only the allowed speeds; choosing one also unpauses.
export function setSpeed(clock, speed) {
  if (!C.SPEEDS.includes(speed)) return false;
  clock.speed = speed; clock.paused = false;
  return true;
}

// § label: { season, year } with year 1 in the first spring.
export function clockLabel(clock) {
  const whole = Math.floor(clock.seasons + 1e-9);
  return { season: SEASONS[whole % 4], year: Math.floor(whole / 4) + 1 };
}
