// Draws the valley's water on the survey sheet (systems/water.md § drawing): lakes as a flat blue wash with a darker
// shore, rivers as darker ink that deepens with flow. One pixel per cell, drawn over the map and scaled with it.
import * as C from '../config.js';

// § palette. Claude-led look picks; change any with one line.
const LAKE = [86, 132, 178], SHORE = [52, 92, 140], RIVER = [36, 74, 128];

// Fill `img` (ImageData, size²) from depth and flow. Transparent where the land is dry.
export function renderWater(img, size, depth, flow) {
  const px = img.data, show = C.WATER_SHOW, deep = C.WATER_DEEP, rf = C.RIVER_FLOW, full = C.RIVER_FULL;
  const wet = i => depth[i] > show;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, o = i * 4, d = depth[i], f = flow[i];
      let a = 0, c = LAKE;
      if (d > show) {
        // A lake cell beside dry land is shore: a fine darker edge, as a surveyor inks a waterline.
        const edge = (x > 0 && !wet(i - 1)) || (x < size - 1 && !wet(i + 1)) || (y > 0 && !wet(i - size)) || (y < size - 1 && !wet(i + size));
        a = 0.55 + 0.3 * Math.min(1, (d - show) / (deep - show));
        if (edge) { c = SHORE; a = Math.max(a, 0.8); }
      }
      if (f > rf) {
        const k = Math.min(1, (f - rf) / (full - rf)), ra = 0.55 + 0.4 * k;
        if (ra > a || d <= show) { c = RIVER; a = Math.max(a, ra); }
      }
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = Math.round(a * 255);
    }
  }
  return img;
}

// § the water overlay sheet (systems/water.md § the water overlay): depth as a flat wash in four steps over pale land.
// Claude-led look picks; change any with one line. [r, g, b, alpha] for damp, pooled, deep (dry stays clear).
const STEPS = [[150, 178, 196, 0.5], [86, 132, 178, 0.82], [36, 74, 128, 0.92]];
export function depthStep(d) { return d > C.OVERLAY_DEEP ? 3 : d > C.WATER_SHOW ? 2 : d > C.OVERLAY_DAMP ? 1 : 0; }
export function renderDepthSheet(img, size, depth) {
  const px = img.data;
  for (let i = 0; i < size * size; i++) {
    const s = depthStep(depth[i]), o = i * 4;
    if (!s) { px[o + 3] = 0; continue; }
    const c = STEPS[s - 1];
    px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = Math.round(c[3] * 255);
  }
  return img;
}
