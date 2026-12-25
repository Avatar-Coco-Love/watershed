// Water as "virtual pipes" (D-206, spec: docs/systems/water.md). Pure: no DOM, deterministic (wet and dry years come from the seed).
// Water 1 (Build 7): rain and evaporation by season, flow downhill, pools, the open edges; run step by step from the
// season clock (D-203), in the Worker (D-207) or, where a Worker can't start, on the main thread with the same steps.
import * as C from '../config.js';
import { stepErosion } from './erosion.js';
import { stepMeander } from './meander.js';
import { rainShare, evapShare, isDryYear, isWetYear, winterShift } from './weather.js';
import { stepWash } from './soil.js';
import { staySilt } from './silt.js';
import { scourBeds } from './scour.js';
import { stepForest, yearForest, droughtForest } from './forest.js';
import { stepFire, strike, quench, ageScars } from './fire.js';
import { lookWet, yearWet } from './wetland.js';
import { yearBeavers, leakDams } from './beaver.js';
import { yearSalmon } from './salmon.js';
import { meltSnow } from './snow.js';

// § state: depth per cell, four outflows (right, down, left, up) and the season-long average flow across each cell
// (east and south; water sloshing to and fro in a lake cancels out, a river's steady run does not), the same size and
// order as terrain.height. `steps` counts every step taken. `seed` picks the wet and dry years (sim/weather.js; 0: none).
export function makeWater(size, seed = 0) {
  const n = size * size, f = () => new Float32Array(n);
  return { size, seed, depth: f(), out: [f(), f(), f(), f()], fx: f(), fy: f(), steps: 0, rainIn: 0, evaporated: 0, outflow: 0 };
}
// How much water runs across a cell, averaged over a season (what tells a river from a trickle).
export function flowAt(water, i) { return Math.hypot(water.fx[i], water.fy[i]); }
// ... and every cell's, or null where there is none (a valley saved before format 11).
export function flowOf(water) {
  if (!water.fx || !water.fy) return null;
  const flow = new Float32Array(water.fx.length);
  for (let i = 0; i < flow.length; i++) flow[i] = flowAt(water, i);
  return flow;
}

// Total water in the valley (summed in double precision, for the mass-balance check), with what woods hold in the ground
// and what lies as snow (sim/snow.js).
export function waterTotal(water) {
  let s = 0; for (const d of water.depth) s += d;
  if (water.soak) for (const d of water.soak) s += d;
  if (water.snow) for (const d of water.snow) s += d;
  return s;
}

// § woods soak the rain (Links 1, systems/links.md A, D-254): after each step, a wooded cell takes FOREST_SOAK × cover of
// that step's rain off its surface into the ground (`water.soak`, never more than stands there), and the ground lets a
// share 1 / (SOAK_SEASONS × steps a season) of what it holds seep back out each step onto the same cell, where the pipes
// carry it downhill next step (the spec's "to the lowest neighbour"; half the cost of looking for it). So a forest's rain
// reaches the stream over about a season: a smaller spring flood, a longer summer flow. Kept exactly: the water only
// waits. Not saved (the save shape is unchanged): a loaded valley's ground starts empty and fills within a season.
export function soakRain(water, rain, cover) {
  const { depth } = water, n = depth.length;
  const soak = water.soak || (water.soak = new Float32Array(n));
  const take = rain * C.FOREST_SOAK, let_ = 1 / (C.SOAK_SEASONS * C.WATER_STEPS_PER_SEASON);
  for (let i = 0; i < n; i++) {
    const c = cover[i];
    let s = soak[i], d = depth[i];
    if (c > 0) { const t = Math.min(d, take * c); d -= t; s += t; }
    if (s > 0) { const o = s * let_; s -= o; d += o; soak[i] = s; depth[i] = d; }
  }
}

// § seasons: step k of the valley's life falls in season floor(k / WATER_STEPS_PER_SEASON) % 4 (0 = spring).
export function seasonOfStep(k) { return Math.floor(k / C.WATER_STEPS_PER_SEASON) % 4; }
export function yearOfStep(k) { return Math.floor(k / (4 * C.WATER_STEPS_PER_SEASON)); }
export function weatherOfStep(k, seed = 0) {
  const s = seasonOfStep(k), y = yearOfStep(k);
  return { rain: C.RAIN[s] * C.RAIN_SCALE * rainShare(seed, y, s), evaporation: C.EVAPORATION[s] * C.RAIN_SCALE * evapShare(seed, y), film: C.FILM_EVAPORATION };
}
// Advance n steps with the weather of each step's own season, so batching never changes the valley. With `erode`, the
// running water wears the land every EROSION_EVERY steps (sim/erosion.js, by that step's flow), so `height` changes too.
// With `soil` (sim/soil.js) too, rivers cut its soil first, and every SOIL_WASH_EVERY steps rain washes it down slopes;
// in a wet year the floods lay silt beside the rivers and (with `erode`) scour the beds (sim/scour.js, Links 2).
// With `forest` (sim/forest.js) and soil, roots hold the washing soil, at the end of every season the trees grow, and at
// the end of every year woods spread, old stands thin and deadwood rots into soil; in dry summers fires burn (sim/fire.js).
// At each wash every cell is looked at for soaked ground, and at each year's end wetlands form or fade (sim/wetland.js),
// then (with `erode`: the land can change) beavers come to ready streams and top up their dams (sim/beaver.js); after
// every step each kept dam leaks a little of its pond to the stream below.
// At the start of each autumn the salmon run (sim/salmon.js); its chevrons go at the start of winter.
// With a seed (a real valley, not a bare test), winter's rain on high ground lies as snow and melts through spring
// into the streams, low ground first, later under woods, all at once in a wet spring (sim/snow.js, Snowmelt 1 to 3).
export function advanceWater(water, height, n, erode = false, soil = null, forest = null) {
  if (soil && forest && !soil.siltYear) soil.siltYear = new Float32Array(water.size * water.size); // silt laid this year (sim/silt.js)
  for (let i = 0; i < n; i++) {
    const { rain, evaporation, film } = weatherOfStep(water.steps, water.seed), season = seasonOfStep(water.steps);
    if (water.seed && season === 0 && water.snow) meltSnow(water, height, water.steps % C.WATER_STEPS_PER_SEASON, forest && forest.cover, isWetYear(water.seed, yearOfStep(water.steps)) ? C.SNOW_RAIN_EARLY : 1); // the thaw (Snowmelt 1), later under woods (2), early in a wet spring (3)
    stepWater(water, height, rain, evaporation, film, C.OPEN_EDGES, forest && forest.wet, !!water.seed && season === 3 && winterShift(water.seed, yearOfStep(water.steps))); // a wetland holds its water (D-121); winter snows, the line lower or higher by the winter (Snowmelt 4)
    if (forest && forest.cover) soakRain(water, rain, forest.cover); // woods soak the rain, let it go slowly (Links 1)
    if (forest && forest.beavers && forest.beavers.length) leakDams(water, forest.beavers); // a dam seeps a little (Q-038 a)
    if (erode && water.steps % C.EROSION_EVERY === 0) stepErosion(water, height, C.EROSION_RATE * C.EROSION_EVERY, undefined, undefined, soil);
    if (erode && water.steps % C.MEANDER_EVERY === 0) stepMeander(water, height, C.MEANDER_RATE * C.MEANDER_EVERY, soil, forest && forest.cover); // bends wander (D-122)
    if (soil && water.steps % C.SOIL_WASH_EVERY === 0) {
      stepWash(soil, height, water.depth, rain / C.RAIN_SCALE, C.SOIL_WASH_EVERY, undefined, forest && forest.cover);
      // A wet year's floods lay silt where they stand slow beside a river (sim/silt.js); `rain` is that step's season's.
      const extra = rain / (C.RAIN[seasonOfStep(water.steps - 1)] * C.RAIN_SCALE) - 1;
      staySilt(soil, height, water, extra, C.SOIL_WASH_EVERY, C.OPEN_EDGES, forest && forest.wet);
      if (erode) scourBeds(soil, height, water, extra, C.SOIL_WASH_EVERY); // ... and scour the fast beds (Links 2)
      if (forest) lookWet(forest, soil.moist, water.depth, water.fx, water.fy); // is each cell soaked now? (sim/wetland.js)
    }
    // A second dry year in a row thins young woods on dry ground as its summer starts, before the lightning (Links 3).
    if (soil && forest && water.steps % (4 * C.WATER_STEPS_PER_SEASON) === C.WATER_STEPS_PER_SEASON && longDrought(water.seed, yearOfStep(water.steps))) droughtForest(forest, soil, water.seed, yearOfStep(water.steps));
    if (soil && forest) fireOfStep(water, height, soil, forest, water.steps - 1);
    if (soil && forest && water.steps % C.WATER_STEPS_PER_SEASON === 0) stepForest(forest, soil, water.depth);
    if (soil && forest && water.steps % (4 * C.WATER_STEPS_PER_SEASON) === 0) {
      yearForest(forest, soil, height, water.depth, water.seed, yearOfStep(water.steps) - 1);
      ageScars(forest);
      yearWet(forest); // three soaked years make a wetland, three dry ones undo it
      if (erode) yearBeavers(forest, soil, height, water, water.seed, yearOfStep(water.steps) - 1); // colonies come and keep their dams (sim/beaver.js)
      soil.siltYear.fill(0); forest.need = ''; // last autumn's salmon need is over: the next autumn names its own (B-023)
    }
    if (soil && forest && water.steps % (4 * C.WATER_STEPS_PER_SEASON) === 2 * C.WATER_STEPS_PER_SEASON) yearSalmon(forest, soil, height, water, water.seed, yearOfStep(water.steps));
    if (forest && water.steps % (4 * C.WATER_STEPS_PER_SEASON) === 3 * C.WATER_STEPS_PER_SEASON && forest.gravel && forest.gravel.length) forest.gravel = [];
  }
  return water;
}

// § long drought (Links 3, D-257): this year and the one before are both dry.
export const longDrought = (seed, year) => isDryYear(seed, year) && isDryYear(seed, year - 1);

// § fire (systems/fire.md): through summer and autumn a fire step follows every water step (step index k, just taken);
// lightning strikes at the first step of a dry summer (after that step's spread, so a strike spreads from the next
// step); the first step of winter puts every fire out. Nothing happens without a seed (no dry years).
function fireOfStep(water, height, soil, forest, k) {
  const SS = C.WATER_STEPS_PER_SEASON, inYear = k % (4 * SS);
  if (inYear >= SS && inYear < 3 * SS) {
    stepFire(forest, soil, height, water.depth, water.seed, k);
    if (inYear === SS && isDryYear(water.seed, yearOfStep(k))) strike(forest, soil, water.depth, water.seed, yearOfStep(k));
  } else if (inYear === 3 * SS) quench(forest, soil, height);
}

// § step: rain on every cell, push water downhill along the drop in water surface, then evaporate.
// `evaporation` is the depth a cell of standing water loses per step; `film` the share of its water any cell loses.
// Open edges (Q-007, OPEN_EDGES in config.js; the placeholder opens only the bottom, the mouth) let water leave:
// beyond them the ground keeps falling at the same slope as the last step down. Closed edges are walls (ridges).
// With `wet` (forest.wet, sim/wetland.js), a wetland is a sponge (D-121, D-239): its water dries WETLAND_HOLD slower
// (evaporation × (1 − WETLAND_HOLD)) and still runs on downhill, so it feeds the streams below into a dry summer.
// With `snowing` (winter, Snowmelt 1), a share of each cell's rain by its height (sim/snow.js snowShare, inlined) lies
// as snow in `water.snow` instead: it neither runs nor dries until the thaw. A number instead of `true` moves the snow
// line by that share of the land's height (Snowmelt 4: a snowy winter's is lower, a thin one's higher; 0 is the usual).
export function stepWater(water, height, rain = 0, evaporation = 0, film = 0, open = C.OPEN_EDGES, wet = null, snowing = false) {
  const { size, depth, out, fx, fy } = water, [oR, oD, oL, oU] = out, n = size * size;
  const keep = C.PIPE_KEEP, rate = C.PIPE_RATE, last = size - 1;
  const eR = !!open.right, eD = !!open.bottom, eL = !!open.left, eU = !!open.top;
  const Y = C.WETLAND_YEARS, slow = 1 - C.WETLAND_HOLD, hasWet = wet !== null;
  // Rain, and the water surface (land + water) each cell's neighbours compare against.
  const surf = water.surf || (water.surf = new Float32Array(n));
  if (snowing !== false && rain > 0) {
    const snow = water.snow || (water.snow = new Float32Array(n)), l0 = C.SNOW_LINE[0] + (snowing === true ? 0 : snowing), hk = 1 / (C.SNOW_LINE[1] - C.SNOW_LINE[0]);
    for (let i = 0; i < n; i++) {
      const k = (height[i] - l0) * hk, t = k <= 0 ? 0 : k >= 1 ? rain : rain * k;
      snow[i] += t; depth[i] += rain - t; surf[i] = height[i] + depth[i];
    }
  } else for (let i = 0; i < n; i++) { depth[i] += rain; surf[i] = height[i] + depth[i]; }
  water.rainIn += rain * n;
  // Outflows: keep part of last step's flow, add more where the neighbour's surface is lower; never more than held.
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, d = depth[i], s = surf[i];
      let r = 0, dn = 0, l = 0, u = 0;
      if (d > 0) {
        r = x < last ? Math.max(0, oR[i] * keep + rate * (s - surf[i + 1])) : eR ? Math.max(0, oR[i] * keep + rate * d) : 0;
        l = x > 0 ? Math.max(0, oL[i] * keep + rate * (s - surf[i - 1])) : eL ? Math.max(0, oL[i] * keep + rate * d) : 0;
        u = y > 0 ? Math.max(0, oU[i] * keep + rate * (s - surf[i - size])) : eU ? Math.max(0, oU[i] * keep + rate * d) : 0;
        dn = y < last ? Math.max(0, oD[i] * keep + rate * (s - surf[i + size])) : eD ? Math.max(0, oD[i] * keep + rate * d) : 0;
        const sum = r + dn + l + u;
        if (sum > d) { const k = d / sum; r *= k; dn *= k; l *= k; u *= k; }
      }
      oR[i] = r; oD[i] = dn; oL[i] = l; oU[i] = u;
    }
  }
  // Apply: each cell loses its outflows and gains its neighbours' outflows toward it; what crosses an edge has left.
  // Then evaporation: standing water loses up to `evaporation` a step (a pond lasts only while its slopes bring in more
  // than its surface loses), water on the move hardly any; every cell also loses `film` of what it holds.
  let left = 0, gone = 0;
  // The season-long flow is a running mean over the last WATER_STEPS_PER_SEASON steps; a valley just made or loaded
  // (fx, fy are not saved) takes the plain mean of the steps since, so a river reads as one from its first step (B-018).
  const avg = 1 / Math.min(C.WATER_STEPS_PER_SEASON, water.flowN = (water.flowN || 0) + 1);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, d0 = depth[i], r = oR[i], dn = oD[i], l = oL[i], u = oU[i], lose = r + dn + l + u;
      // What comes in from each side (east-going from the west, south-going from the north, and so on).
      const fromW = x > 0 ? oR[i - 1] : 0, fromE = x < last ? oL[i + 1] : 0;
      const fromN = y > 0 ? oD[i - size] : 0, fromS = y < last ? oU[i + size] : 0;
      if (x === 0) left += l; if (x === last) left += r; if (y === 0) left += u; if (y === last) left += dn;
      const d = Math.max(0, d0 - lose + fromW + fromE + fromN + fromS);
      const v = hasWet ? wet[i] : 0; // a wetland (sim/wetland.js isWet, inlined: this loop is the hot one) dries slower
      const still = d0 > 0 ? 1 - lose / d0 : 1, e = Math.min(d, (d * film + evaporation * still) * (v >= Y || v < 0 ? slow : 1));
      depth[i] = d - e; gone += e;
      // Net flow across the cell (signed, east and south): the mean of what crosses its two sides each way.
      fx[i] += ((r - l + fromW - fromE) * 0.5 - fx[i]) * avg;
      fy[i] += ((dn - u + fromN - fromS) * 0.5 - fy[i]) * avg;
    }
  }
  water.outflow += left; water.evaporated += gone;
  water.steps++;
  return water;
}

// § reading the water: how much of the valley is open water (deeper than WATER_SHOW), and how much is river.
export function waterShare(water) {
  let open = 0, river = 0;
  for (let i = 0; i < water.depth.length; i++) {
    if (water.depth[i] > C.WATER_SHOW) open++;
    if (flowAt(water, i) > C.RIVER_FLOW) river++;
  }
  const n = water.depth.length;
  return { open: open / n, river: river / n };
}
