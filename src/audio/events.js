// Sound 2 (docs/systems/sound.md, D-128): the valley's event sounds, chosen from what happens on the map. Pure: no DOM,
// no audio, so tests can check which sound each happening makes and how often, without hearing it. It reads the valley
// and never changes it. The Web Audio side is audio/shots.js; audio/sound.js joins them once a real second.
import * as C from '../config.js';

// § looking: what the event sounds need of the valley, taken once a real second. `fire`: anything burns (the bar's own
// flag); `burn`: the burn map (1 = burning), sampled for the fire's middle cell (by reading order) and its size; `flood`: the river voice's
// flood level (audio/levels.js); `dams`: the colonies' dam cells; `run`: this year's salmon run and `gravel` its gravel
// ([cell, way, ...]); `seasons`: the clock.
export function look({ size, fire = false, burn = null, flood = 0, beavers = null, salmon = null, gravel = null, seasons = 0 }, step = C.SOUND_SAMPLE) {
  const lit = []; let n = 0;
  if (fire && burn) for (let y = 0; y < size; y += step) for (let x = 0, i = y * size; x < size; x += step, i += step) { n++; if (burn[i] === 1) lit.push(i); }
  const fireAt = lit.length ? lit[lit.length >> 1] : -1, burning = lit.length;
  const dams = []; if (beavers) for (let q = 0; q < beavers.length; q += 3) dams.push(beavers[q]);
  return { size, fire: !!fire, fireAt, fireShare: n ? burning / n : 0, flood, dams, run: salmon ? salmon[4] || 0 : 0, gravel: gravel || [], seasons };
}

// § noticing: what is new since the last look, in order of how rare it is (a flood's surge first, a crackle last). The
// first look only learns the valley: a loaded valley's dams are not news. `rand` gives 0 to 1 (Math.random in play).
// A flood surges once as its level rises past SOUND_SURGE_FROM, then not again until it has fallen under SOUND_SURGE_RESET.
const pick = (list, rand, every = 1) => list.length ? list[Math.floor(rand() * list.length / every) * every] : -1;
export function notice(was, now, rand = Math.random) {
  const season = Math.floor(now.seasons + 1e-9) % 4, out = [];
  now.armed = now.flood < C.SOUND_SURGE_RESET ? true : now.flood >= C.SOUND_SURGE_FROM ? false : was ? was.armed : true;
  if (!was) { now.armed = now.flood < C.SOUND_SURGE_FROM; return out; }
  if (was.armed && now.flood >= C.SOUND_SURGE_FROM) out.push({ kind: 'surge', at: -1, level: now.flood });
  const had = new Set(was.dams);
  for (const c of now.dams) if (!had.has(c)) out.push({ kind: 'dam', at: c, level: 1 });
  if (season === 2 && now.run > 0 && now.gravel.length && rand() < C.SOUND_SALMON_CHANCE) out.push({ kind: 'salmon', at: pick(now.gravel, rand, 2), level: 1 });
  if (season !== 3 && now.dams.length && rand() < C.SOUND_GNAW_CHANCE) out.push({ kind: 'gnaw', at: pick(now.dams, rand), level: 1 });
  if (now.fire && rand() < C.SOUND_CRACKLE_CHANCE) out.push({ kind: 'crackle', at: now.fireAt, level: Math.min(1, now.fireShare / C.SOUND_FIRE_FULL) });
  return out;
}

// § rate limits, in real seconds (`t`): two of a kind at least SOUND_SHOT_GAP apart, and at most SOUND_SHOT_MAX of any
// kind in SOUND_SHOT_WINDOW. A sound refused is dropped, never stored up for later.
export const makeLimiter = () => ({ last: {}, recent: [] });
export function allow(lim, kind, t) {
  const gap = C.SOUND_SHOT_GAP[kind];
  if (gap === undefined || t - (kind in lim.last ? lim.last[kind] : -Infinity) < gap) return false;
  lim.recent = lim.recent.filter(x => t - x < C.SOUND_SHOT_WINDOW);
  if (lim.recent.length >= C.SOUND_SHOT_MAX) return false;
  lim.last[kind] = t; lim.recent.push(t);
  return true;
}
// § the pool: SOUND_SHOT_POOL players, each busy until its sound ends (`busy`: end times on the audio clock). Returns a
// free player's index and marks it busy for `dur` seconds, or −1 (the sound is dropped).
export function takeSlot(busy, now, dur) {
  for (let k = 0; k < busy.length; k++) if (busy[k] <= now) { busy[k] = now + dur; return k; }
  return -1;
}

// § what each happening sounds like (`buf`, one of the sounds audio/shots.js makes once), through one filter, at a gain
// (0 to 1, under SOUND_SHOT_BUS and the master), a playback rate (pitch), and panned by where on the map it happens
// (the valley's west edge left, east edge right; −1 = the middle).
export const SHOT_KINDS = ['surge', 'dam', 'salmon', 'gnaw', 'crackle'];
export function shotOf(ev, size, rand = Math.random) {
  const pan = ev.at >= 0 && size > 1 ? ((ev.at % size) / (size - 1) * 2 - 1) * C.SOUND_PAN : 0, wobble = 0.92 + 0.16 * rand();
  switch (ev.kind) {
    case 'surge': return { buf: 'surge', filter: ['lowpass', 650, 0.7], gain: 0.55 + 0.35 * Math.min(1, ev.level), rate: 1, pan }; // the river rising, a slow swell
    case 'dam': return { buf: 'slap', filter: ['bandpass', 900, 0.9], gain: 0.7, rate: wobble, pan };   // a tail slap on new water
    case 'salmon': return { buf: 'splash', filter: ['bandpass', 1500, 0.8], gain: 0.45, rate: wobble * 1.05, pan }; // a fish breaks the surface
    case 'gnaw': return { buf: 'gnaw', filter: ['bandpass', 2600, 2], gain: 0.3, rate: wobble, pan };     // teeth on wood, far off
    case 'crackle': return { buf: 'crackle', filter: ['highpass', 1600, 0.6], gain: 0.25 + 0.45 * Math.min(1, ev.level), rate: wobble, pan };
    default: return null;
  }
}
