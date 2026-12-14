// Draws the soil sheet (systems/soil.md § the soil sheet): over pale land, soil depth in three steps (bare rock, thin,
// deep), darker where the ground is moist; open water stays blue so the player can find the rivers. One pixel per cell.
import * as C from '../config.js';
import { soilStep } from '../sim/soil.js';

// § palette. Claude-led look picks; change any with one line. [r, g, b, alpha] for bare rock, thin soil, deep soil.
export const STEPS = [[136, 132, 124, 0.7], [196, 160, 108, 0.6], [128, 88, 52, 0.75]];
const WATER = [86, 132, 178, 0.85];
const MOIST_DARKEN = 0.35; // soaked ground is this much darker than dry (moisture 1)

export function renderSoilSheet(img, size, soil, moist, water, y0 = 0, y1 = size - 1) { // rows y0..y1 (all by default)
  const px = img.data;
  for (let i = y0 * size; i < (y1 + 1) * size; i++) {
    const o = i * 4;
    let c, k = 1;
    if (water && water[i] > C.WATER_SHOW) c = WATER;
    else { const s = soilStep(soil[i]); c = STEPS[s]; if (s && moist) k = 1 - MOIST_DARKEN * moist[i]; }
    px[o] = c[0] * k; px[o + 1] = c[1] * k; px[o + 2] = c[2] * k; px[o + 3] = Math.round(c[3] * 255);
  }
  return img;
}
