// The time-lapse's frames (systems/timelapse.md, Build 87, D-264). Pure: no DOM, no randomness. Every LAPSE_EVERY years,
// as Autumn begins, the valley is noted as a small frame: LAPSE_SIZE² blocks of the map, two bytes a block.
//   byte 0: the block's mean land height × 255
//   byte 1: bits 0–1 woods (mean cover under 0.1, 0.4, 0.7, or more); bit 2 open water on over half the block (depth >
//           WATER_SHOW); bit 3 a river cell in it (flow past RIVER_LINE.min, as the map's river lines); bit 4 wetland on
//           over half; bit 5 bare rock on over half (soil under SOIL_BARE).
import * as C from '../config.js';
import { isWet } from './wetland.js';

export const WATER = 4, RIVER = 8, MARSH = 16, ROCK = 32;
const WOOD_STEPS = [0.1, 0.4, 0.7];

// § take: `land` { size, height }, `water` { depth, flow } (flow may be null), `forest` { cover, wet }, `soil` the soil depth.
export function takeFrame(land, water, forest, soil, n = C.LAPSE_SIZE) {
  const size = land.size, b = size / n, cells = b * b, half = cells / 2, out = new Uint8Array(2 * n * n);
  const h = land.height, depth = water && water.depth, flow = water && water.flow, cover = forest && forest.cover, wet = forest && forest.wet;
  const show = C.WATER_SHOW, river = C.RIVER_LINE.min, bare = C.SOIL_BARE;
  for (let by = 0; by < n; by++) for (let bx = 0; bx < n; bx++) {
    let sh = 0, sc = 0, kw = 0, km = 0, kr = 0, riv = 0;
    for (let y = by * b; y < (by + 1) * b; y++) for (let x = bx * b, i = y * size + x; x < (bx + 1) * b; x++, i++) {
      sh += h[i];
      if (cover) sc += cover[i];
      if (depth && depth[i] > show) kw++;
      if (flow && flow[i] > river) riv = 1;
      if (wet && isWet(wet[i])) km++;
      if (soil && soil[i] < bare) kr++;
    }
    const mc = sc / cells, o = 2 * (by * n + bx);
    out[o] = Math.max(0, Math.min(255, Math.round(sh / cells * 255)));
    let f = mc < WOOD_STEPS[0] ? 0 : mc < WOOD_STEPS[1] ? 1 : mc < WOOD_STEPS[2] ? 2 : 3;
    if (kw > half) f |= WATER; if (riv) f |= RIVER; if (km > half) f |= MARSH; if (kr > half) f |= ROCK;
    out[o + 1] = f;
  }
  return out;
}

// § read: the frame unpacked, one entry a block.
export function readFrame(bytes) {
  const m = bytes.length / 2, n = Math.round(Math.sqrt(m));
  const f = { n, height: new Float32Array(m), woods: new Uint8Array(m), water: new Uint8Array(m), river: new Uint8Array(m), wet: new Uint8Array(m), rock: new Uint8Array(m) };
  for (let i = 0; i < m; i++) {
    const v = bytes[2 * i + 1];
    f.height[i] = bytes[2 * i] / 255; f.woods[i] = v & 3;
    f.water[i] = v & WATER ? 1 : 0; f.river[i] = v & RIVER ? 1 : 0; f.wet[i] = v & MARSH ? 1 : 0; f.rock[i] = v & ROCK ? 1 : 0;
  }
  return f;
}

// § when: is a frame due as this season begins? Autumn (season 2) of Year 1 and of every year divisible by `every`.
export function frameDue(seasons, every = C.LAPSE_EVERY) {
  const whole = Math.floor(seasons + 1e-9), year = Math.floor(whole / 4) + 1;
  return whole % 4 === 2 && (year === 1 || year % every === 0) ? year : 0;
}

// § thin: past `keep` years, every other one between the first and the last is dropped (an even spread over a long
// valley). Returns the years kept, in order.
export function thinYears(years, keep = C.LAPSE_KEEP) {
  if (years.length <= keep) return years.slice();
  const last = years.length - 1;
  return years.filter((_, i) => i === 0 || i === last || i % 2 === 0);
}

// § strip: the share picture's five years: the first, then four spread evenly to the last (fewer if fewer frames).
export function stripYears(years, k = 5) {
  if (years.length <= k) return years.slice();
  const out = [];
  for (let j = 0; j < k; j++) out.push(years[Math.round(j * (years.length - 1) / (k - 1))]);
  return out;
}
