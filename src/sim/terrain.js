// Pure terrain generation: no DOM, deterministic from the seed (D-202).
import { rand01 } from './rng.js';
import * as C from '../config.js';

const SALT_NOISE = 101, SALT_VALLEY = 202;

// § value noise
function smooth(t) { return t * t * (3 - 2 * t); }
function valueNoise(seed, octave, x, y, cell) {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
  const fx = smooth(x / cell - gx), fy = smooth(y / cell - gy);
  const v = (i, j) => rand01(seed, SALT_NOISE + octave, gx + i, gy + j);
  const a = v(0, 0) + (v(1, 0) - v(0, 0)) * fx;
  const b = v(0, 1) + (v(1, 1) - v(0, 1)) * fx;
  return a + (b - a) * fy;
}

// § heightmap
// Returns { size, seed, height: Float32Array (0..1), row-major }.
export function makeTerrain(seed, size = C.MAP_SIZE) {
  const height = new Float32Array(size * size);
  // The valley line wanders down the map from top to bottom.
  const p1 = rand01(seed, SALT_VALLEY, 1) * Math.PI * 2, p2 = rand01(seed, SALT_VALLEY, 2) * Math.PI * 2;
  for (let y = 0; y < size; y++) {
    const t = y / size;
    const centre = 0.5 + C.VALLEY_WANDER * (Math.sin(t * 5 + p1) * 0.7 + Math.sin(t * 11 + p2) * 0.3);
    for (let x = 0; x < size; x++) {
      let h = 0, amp = 1, total = 0, cell = C.NOISE_BASE_CELLS;
      for (let o = 0; o < C.NOISE_OCTAVES; o++) {
        h += valueNoise(seed, o, x, y, cell) * amp;
        total += amp; amp *= 0.5; cell = Math.max(2, cell / 2);
      }
      h /= total;
      const d = Math.abs(x / size - centre) / C.VALLEY_WIDTH; // 0 on the valley line
      const carve = d < 1 ? (1 - smooth(d)) * C.VALLEY_DEPTH : 0;
      // The whole valley tilts gently downhill toward the bottom edge, so water will have somewhere to go.
      height[y * size + x] = Math.min(1, Math.max(0, h * 0.85 + 0.25 - carve - t * 0.15));
    }
  }
  return { size, seed, height };
}

// § brush: a soft round brush that raises (amount > 0) or lowers (amount < 0) the land.
// The full amount at the centre, fading smoothly to nothing at the radius. Returns the changed cell box, or null.
export function applyBrush(terrain, cx, cy, radius, amount) {
  const { size, height } = terrain;
  const x0 = Math.max(0, Math.ceil(cx - radius)), x1 = Math.min(size - 1, Math.floor(cx + radius));
  const y0 = Math.max(0, Math.ceil(cy - radius)), y1 = Math.min(size - 1, Math.floor(cy + radius));
  if (x0 > x1 || y0 > y1 || !amount) return null;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy) / radius;
      if (d >= 1) continue;
      const i = y * size + x;
      height[i] = Math.min(1, Math.max(0, height[i] + amount * (1 - smooth(d))));
    }
  }
  return { x0, y0, x1, y1 };
}
