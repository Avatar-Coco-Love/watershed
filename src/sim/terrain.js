// Pure terrain generation: no DOM, deterministic from the seed (D-202).
import { rand01 } from './rng.js';
import * as C from '../config.js';

const SALT_NOISE = 101, SALT_VALLEY = 202, SALT_BED = 303; // (noise takes 101 + octave)

// § value noise
function smooth(t) { return t * t * (3 - 2 * t); }
function valueNoise(seed, salt, x, y, cell) {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
  const fx = smooth(x / cell - gx), fy = smooth(y / cell - gy);
  const v = (i, j) => rand01(seed, salt, gx + i, gy + j);
  const a = v(0, 0) + (v(1, 0) - v(0, 0)) * fx;
  const b = v(0, 1) + (v(1, 1) - v(0, 1)) * fx;
  return a + (b - a) * fy;
}

// § heightmap
// Returns { size, seed, land, height: Float32Array (0..1), row-major }. `land` says how the start land is made (D-289,
// systems/sea.md): 1 as up to 0.3.108, 2 the same with the lakes on the valley's way to the mouth filled (§ fill), 3 as 2
// with beds that fall round and unevenly (§ round beds, systems/meadows.md). Any other number reads as 1.
// A saved valley keeps its land number, so its Change sheet and time-lapse make its own Year 1 again.
export const landNumber = v => (v === 2 || v === 3 ? v : 1);
export function makeTerrain(seed, size = C.MAP_SIZE, land = C.LAND) {
  const height = new Float32Array(size * size);
  // The valley line wanders down the map from top to bottom.
  for (let y = 0; y < size; y++) {
    const t = y / size, centre = valleyCentre(seed, t);
    for (let x = 0; x < size; x++) {
      let h = 0, amp = 1, total = 0, cell = C.NOISE_BASE_CELLS;
      for (let o = 0; o < C.NOISE_OCTAVES; o++) {
        h += valueNoise(seed, SALT_NOISE + o, x, y, cell) * amp;
        total += amp; amp *= 0.5; cell = Math.max(2, cell / 2);
      }
      h /= total;
      const d = Math.abs(x / size - centre) / C.VALLEY_WIDTH; // 0 on the valley line
      const carve = d < 1 ? (1 - smooth(d)) * C.VALLEY_DEPTH : 0;
      // The whole valley tilts gently downhill toward the bottom edge, so water will have somewhere to go.
      height[y * size + x] = Math.min(1, Math.max(0, h * 0.85 + 0.25 - carve - t * 0.15));
    }
  }
  land = landNumber(land);
  if (land > 1) fillWay(height, size, seed, land);
  return { size, seed, land, height };
}
// The valley line's x at t (0 the top row, 1 the bottom), as a share of the map.
export function valleyCentre(seed, t) {
  const p1 = rand01(seed, SALT_VALLEY, 1) * Math.PI * 2, p2 = rand01(seed, SALT_VALLEY, 2) * Math.PI * 2;
  return 0.5 + C.VALLEY_WANDER * (Math.sin(t * 5 + p1) * 0.7 + Math.sin(t * 11 + p2) * 0.3);
}

// § fill (lands 2 and 3; systems/sea.md, D-289). A priority flood from the mouth's row (the bottom edge) gives each cell its
// way out (`from`) and its spill level (`fill`: FILL_DROP higher than the cell it drains to). From the valley's head
// (the lowest cell near the valley line in the top rows), and from the lakes most land drains to, down each way out,
// every lake the way runs through is filled to its spill level, so its bed becomes a meadow falling gently toward its
// outlet and the water runs on to the mouth. Land is only ever raised; lakes off these ways stay.
export function flood(h, size, drop = C.FILL_DROP) {
  const n = size * size, from = new Int32Array(n).fill(-1), fill = new Float32Array(n), done = new Uint8Array(n), order = new Int32Array(n);
  const hk = new Float64Array(n), hi = new Int32Array(n); let len = 0, q = 0; // a binary heap of (level, cell)
  const push = (i, k) => { let c = len++; while (c) { const p = (c - 1) >> 1; if (hk[p] <= k) break; hk[c] = hk[p]; hi[c] = hi[p]; c = p; } hk[c] = k; hi[c] = i; };
  const pop = () => {
    const top = hi[0], k = hk[--len], i = hi[len]; let c = 0;
    for (;;) { const l = 2 * c + 1, r = l + 1; let m = l; if (l >= len) break; if (r < len && hk[r] < hk[l]) m = r; if (hk[m] >= k) break; hk[c] = hk[m]; hi[c] = hi[m]; c = m; }
    hk[c] = k; hi[c] = i; return top;
  };
  for (let x = 0; x < size; x++) { const i = (size - 1) * size + x; done[i] = 1; fill[i] = h[i]; push(i, h[i]); }
  while (len) {
    const i = pop(), x = i % size, y = (i - x) / size, k = fill[i]; order[q++] = i;
    for (let d = 0; d < 4; d++) {
      const X = x + (d === 0 ? 1 : d === 1 ? -1 : 0), Y = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
      if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
      const j = Y * size + X; if (done[j]) continue;
      done[j] = 1; from[j] = i; fill[j] = Math.max(h[j], k + drop); push(j, fill[j]);
    }
  }
  return { from, fill, order };
}
// § round beds (land 3; systems/meadows.md): the same flood, but a cell's level comes from its two lowest finished
// neighbours, one a side and one above or below, so a bed falls the same in every direction (counting steps along 4 ways
// drew 45° contour lines), by an uneven fall `f` a cell (FILL_DROP_ROUND). A cell is always above one of its 4 neighbours: no pits.
// A cell is pushed again whenever a neighbour lowers its level; its later, higher copies in the heap are skipped.
export function floodRound(h, size, seed) {
  const n = size * size, from = new Int32Array(n).fill(-1), fill = new Float32Array(n).fill(Infinity), done = new Uint8Array(n), order = new Int32Array(n);
  const hk = new Float64Array(n * 4 + size), hi = new Int32Array(n * 4 + size); let len = 0, q = 0; // each neighbour pushes a cell once at most
  const push = (i, k) => { let c = len++; while (c) { const p = (c - 1) >> 1; if (hk[p] <= k) break; hk[c] = hk[p]; hi[c] = hi[p]; c = p; } hk[c] = k; hi[c] = i; };
  const pop = () => {
    const top = hi[0], k = hk[--len], i = hi[len]; let c = 0;
    for (;;) { const l = 2 * c + 1, r = l + 1; let m = l; if (l >= len) break; if (r < len && hk[r] < hk[l]) m = r; if (hk[m] >= k) break; hk[c] = hk[m]; hi[c] = hi[m]; c = m; }
    hk[c] = k; hi[c] = i; return top;
  };
  const most = C.FILL_DROP_ROUND * (C.FILL_UNEVEN[0] + C.FILL_UNEVEN[1]), level = i => (done[i] ? fill[i] : Infinity);
  for (let x = 0; x < size; x++) { const i = (size - 1) * size + x; fill[i] = h[i]; push(i, h[i]); }
  while (len) {
    const i = pop(); if (done[i]) continue;
    const x = i % size, y = (i - x) / size; done[i] = 1; order[q++] = i;
    for (let d = 0; d < 4; d++) {
      const X = x + (d === 0 ? 1 : d === 1 ? -1 : 0), Y = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
      if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
      const j = Y * size + X; if (done[j] || fill[j] <= h[j]) continue; // its own land already stands above its way out
      const a = Math.min(X > 0 ? level(j - 1) : Infinity, X + 1 < size ? level(j + 1) : Infinity);
      const b = Math.min(Y > 0 ? level(j - size) : Infinity, Y + 1 < size ? level(j + size) : Infinity);
      if (Math.min(a, b) + most <= h[j]) { from[j] = i; fill[j] = h[j]; push(j, h[j]); continue; } // plainly dry: no noise to draw
      const f = C.FILL_DROP_ROUND * (C.FILL_UNEVEN[0] + C.FILL_UNEVEN[1] * valueNoise(seed, SALT_BED, X, Y, C.FILL_UNEVEN_CELLS));
      const to = Math.max(h[j], Math.abs(a - b) < f ? (a + b + Math.sqrt(2 * f * f - (a - b) * (a - b))) / 2 : Math.min(a, b) + f);
      if (to < fill[j]) { if (from[j] < 0) from[j] = i; fill[j] = to; push(j, fill[j]); }
    }
  }
  return { from, fill, order };
}
export function fillWay(h, size, seed, land = 2) {
  const n = size * size, { from, fill, order } = land === 3 ? floodRound(h, size, seed) : flood(h, size), before = h.slice(), seen = new Uint8Array(n), stack = [];
  const low = i => fill[i] > before[i] + 1e-6; // a lake cell: below its spill level
  const way = s => { for (let i = s; i >= 0 && !seen[i]; i = from[i]) { seen[i] = 1; stack.push(i); } };
  let hd = -1; // the valley's head
  for (let y = 0; y < Math.min(size, C.FILL_HEAD_ROWS); y++) {
    const xs = Math.round(size * valleyCentre(seed, y / size)), r = Math.round(size * C.FILL_HEAD_REACH);
    for (let x = Math.max(0, xs - r); x <= Math.min(size - 1, xs + r); x++) { const i = y * size + x; if (hd < 0 || h[i] < h[hd]) hd = i; }
  }
  if (hd >= 0) way(hd);
  // The lakes most land drains to (each cell's water follows its way out): a lake is the cells below one spill
  // level joined side by side; it gathers the most land any of its cells does. Up to FILL_LAKES of them, in the upper
  // FILL_LAKE_ROWS of the map, from their lowest cell.
  if (C.FILL_LAKES > 0) {
    const acc = new Float32Array(n).fill(1);
    for (let q = n - 1; q >= 0; q--) { const i = order[q]; if (from[i] >= 0) acc[from[i]] += acc[i]; }
    const lake = new Int32Array(n).fill(-1), lakes = [];
    for (let s = 0; s < n; s++) {
      if (lake[s] >= 0 || !low(s)) continue;
      const id = lakes.length, cells = [s]; lake[s] = id; let pit = s, gather = 0;
      for (let k = 0; k < cells.length; k++) {
        const i = cells[k], x = i % size, y = (i - x) / size; if (h[i] < h[pit]) pit = i; if (acc[i] > gather) gather = acc[i];
        if (x + 1 < size && lake[i + 1] < 0 && low(i + 1)) { lake[i + 1] = id; cells.push(i + 1); }
        if (x > 0 && lake[i - 1] < 0 && low(i - 1)) { lake[i - 1] = id; cells.push(i - 1); }
        if (y + 1 < size && lake[i + size] < 0 && low(i + size)) { lake[i + size] = id; cells.push(i + size); }
        if (y > 0 && lake[i - size] < 0 && low(i - size)) { lake[i - size] = id; cells.push(i - size); }
      }
      lakes.push({ pit, gather });
    }
    lakes.filter(l => l.pit < size * Math.floor(size * C.FILL_LAKE_ROWS)).sort((a, b) => b.gather - a.gather || a.pit - b.pit)
      .slice(0, C.FILL_LAKES).forEach(l => way(l.pit));
  }
  while (stack.length) { // fill each lake a way runs into, all of it, to its spill level
    const i = stack.pop(), x = i % size, y = (i - x) / size;
    if (fill[i] > h[i]) h[i] = Math.min(1, fill[i]);
    const go = j => { if (!seen[j] && low(j)) { seen[j] = 1; stack.push(j); } };
    if (x + 1 < size) go(i + 1); if (x > 0) go(i - 1); if (y + 1 < size) go(i + size); if (y > 0) go(i - size);
  }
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
