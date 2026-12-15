// The time-lapse's marks (systems/timelapse.md, Build 88, D-265): the years that mattered, as ticks on the scrub bar.
// Pure: no DOM, no randomness of its own. Wet years and dry spells come from the seed (sim/weather.js: nothing stored);
// a fire that burnt over LAPSE_FIRE_SHARE of the valley, the first beaver dam and the first salmon run are noted as they
// happen (ui/lapse.js keeps them in the store's `marks`, [year, kind] pairs). Years here are the clock's ("Year 1" = 1).
import * as C from '../config.js';
import { isWetYear, isDryYear } from './weather.js';

// § kinds, most telling first: a group of ticks shares one target and says its most telling mark.
export const FIRE = 1, DAM = 2, RUN = 3, DRY = 4, WET = 5;
export const WORDS = { [FIRE]: 'fire', [DAM]: 'the first beaver dam', [RUN]: 'the first salmon run', [DRY]: 'a dry spell', [WET]: 'a wet year' };
export const EVENT = k => k === FIRE || k === DAM || k === RUN; // noted as they happen (not from the seed)

// § weather: a mark for each wet year and for the first year of each dry spell, Year `from` to Year `to`.
export function weatherMarks(seed, from, to) {
  const out = [];
  let dryBefore = from > 1 && isDryYear(seed, from - 2);
  for (let y = from; y <= to; y++) {
    const dry = isDryYear(seed, y - 1);
    if (isWetYear(seed, y - 1)) out.push([y, WET]);
    else if (dry && !dryBefore) out.push([y, DRY]);
    dryBefore = dry;
  }
  return out;
}
// § fire: did this year's fire burn over `share` of the valley? `burn` as forest.burn (1 burning, 2 burned this year).
export function bigFire(burn, share = C.LAPSE_FIRE_SHARE) {
  let k = 0;
  for (let i = 0; i < burn.length; i++) if (burn[i] === 1 || burn[i] === 2) k++;
  return k > share * burn.length;
}
// § all: the weather's marks and the noted ones, up to the last frame's year, in year order.
export function allMarks(seed, years, noted) {
  if (!years.length) return [];
  const first = years[0], last = years[years.length - 1];
  const out = weatherMarks(seed, first, last).concat((noted || []).filter(([y]) => y >= first && y <= last));
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
// § where: a year as a place on the scrub bar, in frames (0 = the first; between two frames it sits between them).
export function frameAt(years, y) {
  const n = years.length;
  if (n < 2 || y <= years[0]) return 0;
  if (y >= years[n - 1]) return n - 1;
  let i = 0;
  while (years[i + 1] < y) i++;
  return i + (y - years[i]) / (years[i + 1] - years[i]);
}
// § groups: marks closer than `gap` px on a bar `width` px wide (the knob's 11 px kept clear at each end) share one
// target, at their most telling mark. Returns [{ x0, x1 (the first and last tick, px), at (the frame to jump to: the
// first at or after the mark, which shows what it did), year, kind, marks }].
export function groupMarks(marks, years, width, gap = 44) {
  const n = years.length, span = Math.max(1, width - 22), out = [];
  for (const m of marks) {
    const f = frameAt(years, m[0]), x = 11 + (n > 1 ? f / (n - 1) : 1) * span, g = out[out.length - 1];
    if (g && x - g.x0 < gap) { g.marks.push(m); g.x1 = x; if (m[1] < g.kind) { g.kind = m[1]; g.year = m[0]; g.f = f; } }
    else out.push({ x0: x, x1: x, year: m[0], kind: m[1], f, marks: [m] });
  }
  for (const g of out) g.at = Math.ceil(g.f - 1e-9);
  return out;
}
// The group a tap at `x` px is on: the nearest whose ticks lie within half a finger (22 px), or null.
export function groupAt(groups, x) {
  let best = null, d = 23;
  for (const g of groups) { const e = x < g.x0 ? g.x0 - x : x > g.x1 ? x - g.x1 : 0; if (e < d) { d = e; best = g; } }
  return best;
}
// § words: the year line for a mark, "Year 212 · a wet year".
export const markLine = (year, kind) => `Year ${year} · ${WORDS[kind]}`;
// The events in a frame's span (after the frame before, up to this one), most telling first: the line while it plays.
export function spanEvents(years, i, noted) {
  const lo = i > 0 ? years[i - 1] : 0, hi = years[i];
  return (noted || []).filter(([y, k]) => EVENT(k) && y > lo && y <= hi).sort((a, b) => a[1] - b[1]);
}
// § the share strip, preferring frames at marked years: Year 1 and now stay; each of the three between moves to the
// nearest frame within half a step that shows a fire, a first dam or a first run, if there is one.
export function stripMarked(years, noted, k = 5) {
  if (years.length <= k) return years.slice();
  const marked = new Set();
  for (const [y, kind] of noted || []) if (EVENT(kind)) { const f = Math.ceil(frameAt(years, y) - 1e-9); if (f > 0 && f < years.length - 1) marked.add(f); }
  const step = (years.length - 1) / (k - 1), picks = [0];
  for (let j = 1; j < k - 1; j++) {
    const aim = Math.round(j * step);
    let best = aim, d = Infinity;
    for (const f of marked) if (Math.abs(f - aim) <= step / 2 && Math.abs(f - aim) < d && !picks.includes(f)) { best = f; d = Math.abs(f - aim); }
    picks.push(best);
  }
  picks.push(years.length - 1);
  return [...new Set(picks)].sort((a, b) => a - b).map(f => years[f]);
}
