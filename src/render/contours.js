// Contour lines as vectors (D-204): traced from the heightmap with marching squares, cached in square chunks, and
// stroked at screen resolution, so they stay sharp at any zoom. The tracing is pure (no DOM) so tests can run it.
import * as C from '../config.js';

// § tracing. Squares join four cell centres; square (x, y) has corners a=(x,y) b=(x+1,y) c=(x+1,y+1) d=(x,y+1).
// Edges: 0 top (a-b), 1 right (b-c), 2 bottom (d-c), 3 left (a-d). Case bits: a=1 b=2 c=4 d=8 (corner at or above the level).
const CASES = [[], [3, 0], [0, 1], [3, 1], [1, 2], null, [0, 2], [3, 2], [2, 3], [0, 2], null, [1, 2], [3, 1], [0, 1], [3, 0], []];

export function makeContours(terrain, chunk = C.CONTOUR_CHUNK) {
  const n = Math.ceil((terrain.size - 1) / chunk);
  return { terrain, chunk, n, cache: new Array(n * n).fill(null) };
}

// The land changed in this cell box (inclusive): forget the chunks whose squares touch it.
export function invalidate(ct, x0, y0, x1, y1) {
  const { chunk, n } = ct, last = ct.terrain.size - 2;
  const cx0 = Math.floor(Math.max(0, x0 - 1) / chunk), cx1 = Math.floor(Math.min(last, x1) / chunk);
  const cy0 = Math.floor(Math.max(0, y0 - 1) / chunk), cy1 = Math.floor(Math.min(last, y1) / chunk);
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) ct.cache[cy * n + cx] = null;
}

// Segments of one chunk, in cell coordinates (a cell's centre is at +0.5): { minor, index } as flat [x0,y0,x1,y1,...].
export function chunkSegments(ct, cx, cy) {
  const i = cy * ct.n + cx;
  if (!ct.cache[i]) ct.cache[i] = trace(ct.terrain, cx * ct.chunk, cy * ct.chunk, ct.chunk);
  return ct.cache[i];
}

function trace(terrain, sx, sy, chunk) {
  const { size, height } = terrain, step = C.CONTOUR_STEP, minor = [], index = [];
  const ex = Math.min(size - 1, sx + chunk), ey = Math.min(size - 1, sy + chunk);
  for (let y = sy; y < ey; y++) {
    for (let x = sx; x < ex; x++) {
      const ha = height[y * size + x], hb = height[y * size + x + 1];
      const hc = height[(y + 1) * size + x + 1], hd = height[(y + 1) * size + x];
      const lo = Math.min(ha, hb, hc, hd), hi = Math.max(ha, hb, hc, hd);
      for (let k = Math.floor(lo / step) + 1; k <= Math.floor(hi / step); k++) {
        square(ha, hb, hc, hd, k * step, x, y, k % C.INDEX_EVERY === 0 ? index : minor);
      }
    }
  }
  return { minor: Float32Array.from(minor), index: Float32Array.from(index) };
}

// One square's crossings of level L (corner values a, b, c, d; at least one on each side of L), pushed onto `out` as
// segments in cell coordinates (a cell's centre at +0.5), the crossing placed by the values either side. Shared by the
// contours and the shore lines (render/shores.js, Build 37).
export function square(ha, hb, hc, hd, L, x, y, out) {
  const c = (ha >= L ? 1 : 0) | (hb >= L ? 2 : 0) | (hc >= L ? 4 : 0) | (hd >= L ? 8 : 0);
  let edges = CASES[c];
  if (edges === null) { // a saddle: the centre decides which corners join
    const up = (ha + hb + hc + hd) / 4 >= L;
    edges = (c === 5) === up ? [0, 1, 2, 3] : [3, 0, 1, 2];
  }
  for (const e of edges) {
    let px, py;
    if (e === 0) { px = x + (L - ha) / (hb - ha); py = y; }
    else if (e === 1) { px = x + 1; py = y + (L - hb) / (hc - hb); }
    else if (e === 2) { px = x + (L - hd) / (hc - hd); py = y + 1; }
    else { px = x; py = y + (L - ha) / (hd - ha); }
    out.push(px + 0.5, py + 0.5);
  }
}

// § drawing: only the chunks that touch the screen box (x0, y0)-(x1, y1), and in them only the segments that reach it
// (a chunk is wider than a brush's box). Widths in CSS pixels whatever the zoom; `hair` (CSS px) draws every line that
// wide instead: one device pixel is a hairline, which the canvas strokes several times faster (the held brush's draft).
export function drawContours(ctx, ct, view, x0, y0, x1, y1, hair = 0) {
  const { size } = ct.terrain, k = view.side / size, n = ct.n, ch = ct.chunk;
  const chunkOf = s => Math.floor((s / k - 0.5) / ch); // cell centres sit at +0.5
  const cx0 = Math.max(0, chunkOf(x0 - view.x - k)), cx1 = Math.min(n - 1, chunkOf(x1 - view.x + k));
  const cy0 = Math.max(0, chunkOf(y0 - view.y - k)), cy1 = Math.min(n - 1, chunkOf(y1 - view.y + k));
  const lx = x0 - 2, ly = y0 - 2, hx = x1 + 2, hy = y1 + 2; // the box, with room for a line's width
  for (const kind of ['minor', 'index']) {
    ctx.beginPath();
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const s = chunkSegments(ct, cx, cy)[kind];
      for (let i = 0; i < s.length; i += 4) {
        const ax = view.x + s[i] * k, ay = view.y + s[i + 1] * k, bx = view.x + s[i + 2] * k, by = view.y + s[i + 3] * k;
        if (ax < lx && bx < lx || ax > hx && bx > hx || ay < ly && by < ly || ay > hy && by > hy) continue;
        ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      }
    }
    const style = kind === 'index' ? C.CONTOUR_INDEX : C.CONTOUR_MINOR;
    ctx.strokeStyle = style.color; ctx.lineWidth = hair || style.width; ctx.stroke();
  }
}
