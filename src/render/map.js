// Draws the valley as a survey map: elevation tints, hill shading and contour lines (D-101, D-202).
import * as C from '../config.js';

// § palette: low green → ochre → pale summit, like a printed relief map
const STOPS = [[0, [126, 156, 112]], [0.35, [173, 182, 128]], [0.6, [201, 180, 132]], [0.85, [222, 210, 182]], [1, [246, 242, 230]]];
function tint(h) {
  for (let i = 1; i < STOPS.length; i++) {
    if (h <= STOPS[i][0]) {
      const [h0, c0] = STOPS[i - 1], [h1, c1] = STOPS[i], f = (h - h0) / (h1 - h0);
      return [c0[0] + (c1[0] - c0[0]) * f, c0[1] + (c1[1] - c0[1]) * f, c0[2] + (c1[2] - c0[2]) * f];
    }
  }
  return STOPS[STOPS.length - 1][1];
}

// § draw one image of the whole map (one pixel per cell); the canvas scales it up
export function renderMapImage(terrain) {
  const { size, height } = terrain;
  const img = new ImageData(size, size), px = img.data;
  const band = h => Math.floor(h / C.CONTOUR_STEP);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, h = height[i];
      const hl = height[y * size + Math.max(0, x - 1)], hu = height[Math.max(0, y - 1) * size + x];
      const shade = 1 + ((h - hl) + (h - hu)) * C.SHADE_STRENGTH * 4;
      let [r, g, b] = tint(h).map(v => v * shade);
      // A contour line where this cell's band differs from its right or lower neighbour.
      const hr = height[y * size + Math.min(size - 1, x + 1)], hd = height[Math.min(size - 1, y + 1) * size + x];
      const bh = band(h);
      if (bh !== band(hr) || bh !== band(hd)) {
        const index = Math.max(bh, band(hr), band(hd)) % C.INDEX_EVERY === 0;
        const k = index ? 0.45 : 0.68;
        r = r * k + 70 * (1 - k); g = g * k + 52 * (1 - k); b = b * k + 30 * (1 - k);
      }
      const o = i * 4;
      px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255;
    }
  }
  return img;
}
