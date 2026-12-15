// Draws the valley as a survey map: elevation tints and hill shading, one pixel per cell (D-101, D-202).
// Contour lines are drawn separately as sharp vector lines at screen resolution (render/contours.js, D-204).
import * as C from '../config.js';

// § palette: low green → ochre → pale summit, like a printed relief map
const STOPS = [[0, [126, 156, 112]], [0.35, [173, 182, 128]], [0.6, [201, 180, 132]], [0.85, [222, 210, 182]], [1, [246, 242, 230]]];
// The tint at height h, written into `out` (no new arrays: this runs for every cell under a held brush, each frame).
const TINT = [0, 0, 0];
export function tint(h, out = TINT) {
  let i = 1;
  while (i < STOPS.length - 1 && h > STOPS[i][0]) i++;
  const [h0, c0] = STOPS[i - 1], [h1, c1] = STOPS[i], f = h <= h1 ? (h - h0) / (h1 - h0) : 1;
  out[0] = c0[0] + (c1[0] - c0[0]) * f; out[1] = c0[1] + (c1[1] - c0[1]) * f; out[2] = c0[2] + (c1[2] - c0[2]) * f;
  return out;
}

// § draw one image of the whole map (one pixel per cell); the canvas scales it up
export function renderMapImage(terrain, fade = 0) {
  const img = new ImageData(terrain.size, terrain.size);
  renderMapRegion(terrain, img, 0, 0, terrain.size - 1, terrain.size - 1, fade);
  return img;
}

// § redraw part of the map after the land changes (a box of cells, inclusive). Shading reads the left and upper
// neighbours, so the box grows by one cell each way. `fade` (0..1) pales the land toward paper, as under an overlay sheet.
const PAPER = [240, 236, 224];
export function renderMapRegion(terrain, img, x0, y0, x1, y1, fade = 0) {
  const { size, height } = terrain, px = img.data;
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(size - 1, x1 + 1); y1 = Math.min(size - 1, y1 + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * size + x, h = height[i];
      const hl = height[y * size + Math.max(0, x - 1)], hu = height[Math.max(0, y - 1) * size + x];
      const shade = 1 + ((h - hl) + (h - hu)) * C.SHADE_STRENGTH * 4;
      const t = tint(h), o = i * 4, keep = shade * (1 - fade);
      px[o] = t[0] * keep + PAPER[0] * fade; px[o + 1] = t[1] * keep + PAPER[1] * fade; px[o + 2] = t[2] * keep + PAPER[2] * fade; px[o + 3] = 255;
    }
  }
  return { x0, y0, x1, y1 };
}
