// Fire (spec: docs/systems/fire.md, Fire 1). Pure: no DOM, deterministic and seeded (strikes and spread draw with their
// own salts). In a dry summer lightning strikes the valley; a strike that hits fuel lights it, and a front crawls cell
// by cell through summer and autumn until it runs out of fuel or the winter rain puts it out. A burned cell loses its
// trees and deadwood (some of it left as ash in the soil) and its roots' hold, so the next rains wash its soil.
// The Worker owns the fire with the forest (sim/water.js calls it each water step); the map reads `burn`.
import * as C from '../config.js';
import { hashStart, hashMore, rand01 } from './rng.js';
import { isWet } from './wetland.js';

const SALT_STRIKE = 901, SALT_SPREAD = 902;

// § state: forest.burn, one byte a cell: 0 never burned (or long ago), 1 burning now, 2 to 255 years since it burned + 1
// (held at 255). The list of burning cells is kept beside it and rebuilt from `burn` when missing (after a load).
export function burning(forest) {
  if (!forest.fire) { const b = forest.burn, l = []; for (let i = 0; i < b.length; i++) if (b[i] === 1) l.push(i); forest.fire = l; }
  return forest.fire;
}
// § fuel: cover plus deadwood (an old wood that has dropped trees burns hotter), at most FIRE_FUEL_MAX.
export function fuelAt(forest, i) {
  return Math.min(C.FIRE_FUEL_MAX, forest.cover[i] + C.FIRE_DEAD_FUEL * forest.dead[i] / C.FOREST_WOOD);
}
// Open water, soaked ground, bare rock and a wetland (D-121: a firebreak, trees on it or not) never light.
const canLight = (forest, soil, water, i) => soil.depth[i] >= C.SOIL_BARE && !(water && water[i] >= C.SOIL_WET_DEPTH) && !(forest.wet && isWet(forest.wet[i]));

// § lightning: FIRE_STRIKES strikes at cells drawn from (seed, year, strike); each lights a cell with fuel ≥ FIRE_LIGHT.
// The caller strikes only at the start of a dry summer. Returns the cells lit.
export function strike(forest, soil, water, seed, year) {
  const n = forest.cover.length, list = burning(forest);
  let lit = 0;
  for (let s = 0; s < C.FIRE_STRIKES; s++) {
    const i = Math.floor(rand01(seed, SALT_STRIKE, year, s) * n);
    if (forest.burn[i] === 1 || !canLight(forest, soil, water, i) || fuelAt(forest, i) < C.FIRE_LIGHT) continue;
    forest.burn[i] = 1; list.push(i); lit++;
  }
  if (lit) forest.burnTick = (forest.burnTick || 0) + 1;
  return lit;
}

// § a cell burns out: its trees and deadwood are gone, FIRE_ASH of their wood joins the soil (and the land, as rot does).
function burnOut(forest, soil, height, i) {
  const ash = C.FIRE_ASH * (forest.cover[i] * C.FOREST_WOOD + forest.dead[i]);
  forest.cover[i] = 0; forest.age[i] = 0; forest.dead[i] = 0; forest.burn[i] = 2;
  soil.depth[i] += ash; if (height) height[i] += ash;
  forest.ash = (forest.ash || 0) + ash;
}

// § spread (one fire step, `step` the water step's index): each burning cell tries its 4 neighbours; one that can light
// catches with chance FIRE_SPREAD × fuel × (1 − moisture)², drawn from (seed, step, cell, direction). Then the cells that
// were burning burn out. A neighbour already burning is not lit twice, so the order of cells never matters.
export function stepFire(forest, soil, height, water, seed, step) {
  const list = burning(forest);
  if (!list.length) return 0;
  const { size, burn } = forest, moist = soil.moist, last = size - 1, hs = hashStart(seed, SALT_SPREAD, step), next = [];
  const tryLight = (j, h) => {
    if (burn[j] === 1 || !canLight(forest, soil, water, j)) return;
    const f = fuelAt(forest, j);
    if (!(f > 0)) return;
    const dry = 1 - Math.min(1, moist[j]);
    if ((hashMore(h, j) >>> 0) / 4294967296 < C.FIRE_SPREAD * f * dry * dry) { burn[j] = 1; next.push(j); }
  };
  for (const i of list) {
    const x = i % size, h = hashMore(hs, i);
    if (x < last) tryLight(i + 1, hashMore(h, 0));
    if (x > 0) tryLight(i - 1, hashMore(h, 1));
    if (i + size < burn.length) tryLight(i + size, hashMore(h, 2));
    if (i >= size) tryLight(i - size, hashMore(h, 3));
  }
  for (const i of list) burnOut(forest, soil, height, i);
  forest.fire = next; forest.burnt = (forest.burnt || 0) + list.length; forest.burnTick = (forest.burnTick || 0) + 1;
  return list.length;
}
// § winter: the rain puts every fire out; the cells still burning burn out.
export function quench(forest, soil, height) {
  const list = burning(forest);
  if (!list.length) return 0;
  for (const i of list) burnOut(forest, soil, height, i);
  forest.burnt = (forest.burnt || 0) + list.length; forest.fire = []; forest.burnTick = (forest.burnTick || 0) + 1;
  return list.length;
}
// § a year: every scar is a year older (held at 255).
export function ageScars(forest) {
  const b = forest.burn;
  let any = false;
  for (let i = 0; i < b.length; i++) if (b[i] >= 2 && b[i] < 255) { b[i]++; any = true; }
  if (any) forest.burnTick = (forest.burnTick || 0) + 1;
}
// § reading: cells burning now, and fresh scars (burned under FIRE_SCAR_YEARS years ago).
export function fireCounts(burn) {
  let now = 0, scars = 0;
  for (const b of burn) { if (b === 1) now++; else if (b >= 2 && b < 2 + C.FIRE_SCAR_YEARS) scars++; }
  return { burning: now, scars };
}
