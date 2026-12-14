// Sound 1 (docs/systems/sound.md, D-127): how loud each ambient voice is, read from the living valley. Pure: no DOM, no
// audio, so tests can check the mapping without hearing it. It reads the land and never changes it. The Web Audio side
// is ui/sound.js; it only turns these levels (0 to 1) into gains.
import * as C from '../config.js';
import { rainShare } from '../sim/weather.js';
import { rand01 } from '../sim/rng.js';

const SALT_SHOWER = 1101; // which stretches of a season it rains in (a sound salt: no sim draw uses it)

// § survey: one pass over every SOUND_SAMPLE-th cell each way (4096 cells on 256²), at most once per
// SOUND_SURVEY_SECONDS. `wood`: cover weighted by age (young woods rustle a little, old ones most); `ridge`: high, open
// land (the top of the valley's height range with little cover); `river`: river cells by their season-long flow, a full
// river counting 1, as a share of the cells read.
export function survey({ size, height, cover = null, age = null, flow = null }, step = C.SOUND_SAMPLE) {
  let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < size; y += step) for (let x = 0, i = y * size; x < size; x += step, i += step) { const h = height[i]; if (h < lo) lo = h; if (h > hi) hi = h; }
  const top = lo + (hi - lo) * C.SOUND_RIDGE_HIGH;
  let n = 0, wood = 0, ridge = 0, river = 0;
  for (let y = 0; y < size; y += step) for (let x = 0, i = y * size; x < size; x += step, i += step) {
    n++;
    const c = cover ? cover[i] : 0;
    if (c > 0) wood += c * (C.SOUND_YOUNG_WOOD + (1 - C.SOUND_YOUNG_WOOD) * Math.min(1, (age ? age[i] : 0) / C.FOREST_OLD));
    if (hi > lo && height[i] >= top && c < C.SOUND_RIDGE_OPEN) ridge++;
    const f = flow ? flow[i] : 0;
    if (f > C.RIVER_FLOW) river += Math.min(1, f / C.RIVER_FULL);
  }
  return { wood: n ? wood / n : 0, ridge: n ? ridge / n : 0, river: n ? river / n : 0 };
}
// § usual river: what this valley's rivers usually carry, a slow mean over SOUND_FLOOD_MEMORY seasons of clock time
// (not saved: a loaded valley starts from what runs now). A flood is the river well above it.
export function followUsual(usual, river, seasonsPassed) {
  if (!(usual > 0)) return river;
  return usual + (river - usual) * (1 - Math.exp(-Math.max(0, seasonsPassed) / C.SOUND_FLOOD_MEMORY));
}

// § levels: each voice 0 to 1 from a survey, the season and the year's weather. `trees`: wind in the woods (none in a bare
// valley, softer in winter with the leaves down); `ridge`: wind over the open heights, always a little; `rain`: the
// season's rain (wet and dry years from sim/weather.js), falling in showers, hushed in winter as snow; `river`: how much
// river there is; `flood`: the river well above its usual (`usual`, from followUsual; none given: no flood), a young
// valley's first rivers not counted (the usual is taken as at least a third of SOUND_RIVER_SCALE).
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
export function soundLevels(s, seed, seasons, usual = 0) {
  const whole = Math.floor(seasons + 1e-9), season = whole % 4, year = Math.floor(whole / 4);
  const wind = C.SOUND_WIND_SEASON[season];
  const trees = clamp(s.wood / C.SOUND_WOOD_FULL) * wind * (season === 3 ? C.SOUND_WINTER_TREES : 1);
  const ridge = clamp(C.SOUND_BREEZE + (1 - C.SOUND_BREEZE) * clamp(s.ridge / C.SOUND_RIDGE_FULL)) * wind;
  const rain = clamp(C.RAIN[season] * rainShare(seed, year, season) / C.SOUND_RAIN_FULL) * shower(seed, seasons) * (season === 3 ? C.SOUND_SNOW : 1);
  const river = clamp(1 - Math.exp(-s.river / C.SOUND_RIVER_SCALE));
  const flood = usual > 0 ? clamp((s.river / Math.max(usual, C.SOUND_RIVER_SCALE / 3) - C.SOUND_FLOOD_FROM) / (C.SOUND_FLOOD_FULL - C.SOUND_FLOOD_FROM)) : 0;
  return { trees: clamp(trees), ridge: clamp(ridge), rain, river, flood };
}

// § showers: a season is cut into SOUND_SHOWERS stretches; each rains or not (seeded), so the rain comes and goes. A
// dry stretch keeps a SOUND_DRIZZLE of it. At 10× the stretches pass faster than the sound's fade: it rains steadily.
export function shower(seed, seasons) {
  const k = Math.floor(seasons * C.SOUND_SHOWERS);
  return rand01(seed || 1, SALT_SHOWER, k) < C.SOUND_SHOWER_CHANCE ? 1 : C.SOUND_DRIZZLE;
}

// § gusts: the wind rises and falls over some seconds of real time (two slow waves), never below SOUND_GUST_LOW.
export function gust(t) {
  const a = 0.5 + 0.5 * Math.sin(t * 0.37), b = 0.5 + 0.5 * Math.sin(t * 0.11 + 1.3);
  return C.SOUND_GUST_LOW + (1 - C.SOUND_GUST_LOW) * a * b;
}

// § gains: what each voice plays at, given whether sound is on (`on`: started, not muted, the clock running and the
// page shown). Off is silence; on, each level times its voice's gain, all under SOUND_MASTER × the menu's `volume`
// (Sound 2: a SOUND_VOLUMES step, 1 at most). A flood adds to the river and opens its filter (`bright`, 0 to 1).
export function soundGains(lv, on, t = 0, volume = 1) {
  if (!on) return { master: 0, trees: 0, ridge: 0, rain: 0, river: 0, bright: 0 };
  const G = C.SOUND_GAIN, g = gust(t);
  return { master: C.SOUND_MASTER * Math.min(1, Math.max(0, volume)), trees: lv.trees * G.trees * g, ridge: lv.ridge * G.ridge * (0.5 + 0.5 * g), rain: lv.rain * G.rain,
    river: Math.min(1, lv.river * G.river + lv.flood * G.flood), bright: lv.flood };
}
// Is sound on? Started by a tap or key, not muted, the clock running (the menu pauses it) and the page shown.
export const soundOn = ({ started, muted, paused, hidden }) => !!started && !muted && !paused && !hidden;
