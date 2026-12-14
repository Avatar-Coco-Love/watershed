// Draws the Change sheet (systems/sheets.md § the Change sheet, D-115): where the land has been lost and gained since
// the valley began. Over pale land, ground that is lower than at the start is washed rust red, ground that is higher
// umber brown, each in three steps (CHANGE_STEPS); strokes count, as they are change. Open water stays blue so the
// player can find the rivers. Until the start land is known (`base` null) the sheet is plain paper. One pixel per cell.
import * as C from '../config.js';

// § palette. Claude-led look picks; change any with one line. [r, g, b, alpha] for steps 1, 2, 3.
export const LOST = [[204, 96, 72, 0.32], [190, 70, 46, 0.58], [158, 44, 26, 0.85]];
export const GAINED = [[176, 138, 92, 0.32], [146, 104, 58, 0.58], [104, 70, 34, 0.85]];
const WATER = [86, 132, 178, 0.85];

// The step of a height change: 0 none, 1 to 3 (CHANGE_STEPS), negative when lost.
export function changeStep(d) {
  const a = Math.abs(d), s = C.CHANGE_STEPS;
  const k = a >= s[2] ? 3 : a >= s[1] ? 2 : a >= s[0] ? 1 : 0;
  return d < 0 ? -k : k;
}

// `box`: { x0, y0, x1, y1 } of cells (all by default).
export function renderChangeSheet(img, size, height, base, water, box = { x0: 0, y0: 0, x1: size - 1, y1: size - 1 }) {
  const px = img.data;
  for (let y = box.y0; y <= box.y1; y++) {
    for (let x = box.x0, i = y * size + x; x <= box.x1; x++, i++) {
      const o = i * 4;
      let c = null;
      if (water && water[i] > C.WATER_SHOW) c = WATER;
      else if (base) { const s = changeStep(height[i] - base[i]); if (s) c = s < 0 ? LOST[-s - 1] : GAINED[s - 1]; }
      if (!c) { px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0; continue; }
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = Math.round(c[3] * 255);
    }
  }
  return img;
}
