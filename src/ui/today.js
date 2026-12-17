// Today's valley (Build 102, systems/today.md, D-282): one survey sheet a day that everyone shares. The day is the UTC
// date, so every player on Earth has the same valley at the same moment, and it changes at 00:00 UTC (Q-046). Pure:
// no DOM and no clock of its own; the caller passes the time (`Date.now()`), so tests can pass any day.
import * as C from '../config.js';
import { hash32 } from '../sim/rng.js';
const SALT_TODAY = 1201; // its own salt (CLAUDE.md), so the day's sheet shares no draw with anything else

// § day: whole days since 1970-01-01 00:00 UTC. A time in milliseconds is already UTC, so no time zone enters here.
export const dayNumber = ms => Math.floor(ms / 86400000);
// § seed: a survey sheet from 1 to NEW_SEED_MAX for a day, from its own salt (the same day gives the same sheet, always).
export const daySeed = day => hash32(SALT_TODAY, day) % C.NEW_SEED_MAX + 1;
export const todaySeed = ms => daySeed(dayNumber(ms));
// The day's date as the plate writes it: "17 December" (English month names, the UTC date).
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function dayLabel(ms) { const d = new Date(dayNumber(ms) * 86400000); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()]; }
