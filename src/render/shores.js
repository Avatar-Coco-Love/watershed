// Shore lines (systems/shores.md, Build 37): every lake and pond inked as a thin, smooth line at screen resolution,
// like the contours; and since Build 38 the rivers as lines that widen with flow (render/rivers.js), in the same blocks. Traced with the contours' marching squares (render/contours.js `square`) on the shown water depth
// at WATER_SHOW, cached in CONTOUR_CHUNK blocks and retraced a few blocks a frame where the water changed.
// Pure (no DOM) so tests can run it.
import * as C from '../config.js';
import { square } from './contours.js';
import { REACH, takeRivers, nearRiver, traceRivers, drawRivers } from './rivers.js';
import { chain, drawHighWater } from './highwater.js';

// § the field. Depth is kept as one byte a cell, in steps of SHORE_STEP × WATER_SHOW either side of WATER_SHOW (128 and
// up is open water; water three times WATER_SHOW deep or more is all one step), so the shore is traced at LEVEL and a
// block is retraced only when a step near a shore changed. The water repaint's changed box is not used: a lake's wash
// barely changes colour while its edge moves, so the box misses shores that moved (Claude-led, Build 37).
const LEVEL = 127.5; // a cell's step can move a shore up to 3 cells away (§ tracing)
// A depth's step (written out in `takeWater`, its only user): deeper than WATER_SHOW,
// min(top, 128 + floor((d − show) / (show × SHORE_STEP))); shallower, max(0, 127 − floor((show − d) / (show × SHORE_STEP))).

export function makeShores(size, chunk = C.CONTOUR_CHUNK) {
  const n = Math.ceil((size - 1) / chunk);
  return { size, chunk, n, field: new Uint8Array(size * size), cache: new Array(n * n).fill(null), due: new Uint8Array(n * n),
    queue: [], stale: [], staleAt: new Uint8Array(n * n), filled: false, traced: 0, mark: new Uint8Array(n * n), wet: new Uint8Array(n * n),
    lev: new Uint8Array(size * size), way: new Uint8Array(size * size), wid: new Uint8Array(size * size), rcache: new Array(n * n).fill(null), // rivers (render/rivers.js)
    // the year's high water (systems/sheets.md, Build 48): each cell's highest step this year, its lines (§ high water)
    high: new Uint8Array(size * size), hcache: new Array(n * n).fill(null), hmark: new Uint8Array(n * n), hwet: new Uint8Array(n * n),
    highYear: -1, highCleared: false, showHigh: false, htraced: 0 };
}

// Take a new water, rows y0..y1 of it (ui/shorework.js takes a few rows a frame: the whole valley cost ~2 ms at 4×): its
// depth, or { depth, flow, fx, fy } for the rivers too (flow null, a save from before format 11: the rivers wait for the next).
// Cells whose step changed mark the blocks whose shore they can move; `finishWater` then queues them.
export function takeWater(sh, water, y0 = 0, y1 = sh.size - 1) {
  const { size, chunk, n, field, mark, wet, high, hmark, hwet } = sh, depth = water.depth || water;
  if (water.steps !== undefined) { // a new year (from spring) starts the high water again
    const year = Math.floor(water.steps / (4 * C.WATER_STEPS_PER_SEASON) + 1e-9);
    if (year !== sh.highYear) { if (sh.highYear !== -1) sh.highCleared = true; sh.highYear = year; high.fill(0); sh.hcache.fill(null); }
  }
  const markAround = (x, y, r) => {
    const x0 = Math.max(0, Math.floor((x - r) / chunk)), x1 = Math.min(n - 1, Math.floor((x + r) / chunk));
    const a = Math.max(0, Math.floor((y - r) / chunk)), b = Math.min(n - 1, Math.floor((y + r) / chunk));
    for (let c = a; c <= b; c++) for (let cx = x0; cx <= x1; cx++) mark[c * n + cx] = 1;
  };
  if (water.fx && water.flow) takeRivers(sh, depth, water.flow, water.fx, water.fy, y0, y1, markAround);
  const show = C.WATER_SHOW, inv = 1 / (show * C.SHORE_STEP), top = 128 + Math.round(2 / C.SHORE_STEP);
  for (let y = y0; y <= y1; y++) {
    const cy = Math.floor(y / chunk), cyA = Math.max(0, Math.floor((y - 2) / chunk)), cyB = Math.min(n - 1, Math.floor((y + 1) / chunk));
    for (let x = 0, i = y * size; x < size; x++, i++) {
      const d = depth[i]; // the step (§ the field)
      let q = d > show ? 128 + Math.floor((d - show) * inv) : 127 - Math.floor((show - d) * inv);
      q = q > top ? top : q < 0 ? 0 : q;
      if (q > LEVEL) wet[cy * n + Math.min(n - 1, Math.floor(x / chunk))] = 1;
      if (q > high[i]) { // the year's high water rose here: the blocks it reaches retrace their dashes (§ high water)
        high[i] = q;
        const cx0 = Math.max(0, Math.floor((x - 2) / chunk)), cx1 = Math.min(n - 1, Math.floor((x + 1) / chunk));
        for (let c = cyA; c <= cyB; c++) for (let cx = cx0; cx <= cx1; cx++) hmark[c * n + cx] = 1;
      }
      if (high[i] > LEVEL) hwet[cy * n + Math.min(n - 1, Math.floor(x / chunk))] = 1;
      if (q === field[i]) continue;
      field[i] = q;
      // A cell's step reaches the opened value of the cells beside it (§ tracing), and those the squares one more out.
      const cx0 = Math.max(0, Math.floor((x - 2) / chunk)), cx1 = Math.min(n - 1, Math.floor((x + 1) / chunk));
      for (let c = cyA; c <= cyB; c++) for (let cx = cx0; cx <= cx1; cx++) mark[c * n + cx] = 1;
      if (nearRiver(sh, x, y)) markAround(x, y, REACH); // open water there can end a river's line (render/rivers.js § tracing)
    }
  }
}

// The take is done: blocks marked are queued to retrace (§ stepping), or with `forget` dropped from the cache, to be
// traced when next drawn (a whole redraw follows: the first water, a sheet change). Returns how many blocks it touched.
export function finishWater(sh, forget = false) {
  const { n, cache, rcache, due, queue, mark, wet } = sh;
  let touched = 0;
  for (let k = 0; k < mark.length; k++) {
    if (!mark[k]) continue;
    // Damp land drying far from any water changes steps but no shore: only blocks with a shore, or water in or beside
    // them (a shore moves at most 3 cells from a changed step, less than a block), retrace.
    const cx = k % n, cy = Math.floor(k / n);
    let near = !!(cache[k] && cache[k].length || rcache[k] && rcache[k].length);
    for (let y = Math.max(0, cy - 1); y <= Math.min(n - 1, cy + 1) && !near; y++)
      for (let x = Math.max(0, cx - 1); x <= Math.min(n - 1, cx + 1); x++) if (wet[y * n + x]) { near = true; break; }
    if (!near) continue;
    touched++;
    if (forget) { cache[k] = rcache[k] = null; if (due[k]) due[k] = 0; } else if (!due[k]) { due[k] = 1; queue.push(k); }
  }
  // The high water's marked blocks near some of it: shown, they retrace with the shores; else they are traced when drawn.
  const { hmark, hwet, hcache } = sh;
  for (let k = 0; k < hmark.length; k++) {
    if (!hmark[k]) continue;
    const cx = k % n, cy = Math.floor(k / n);
    let near = !!(hcache[k] && hcache[k].length);
    for (let y = Math.max(0, cy - 1); y <= Math.min(n - 1, cy + 1) && !near; y++)
      for (let x = Math.max(0, cx - 1); x <= Math.min(n - 1, cx + 1); x++) if (hwet[y * n + x]) { near = true; break; }
    if (!near) continue;
    if (forget || !sh.showHigh) hcache[k] = null; else if (!due[k]) { due[k] = 1; queue.push(k); }
  }
  if (forget) sh.queue = queue.filter(k => due[k]);
  mark.fill(0); wet.fill(0); hmark.fill(0); hwet.fill(0); sh.filled = true;
  return touched;
}

// The whole take at once.
export function setWater(sh, water, forget = false) { takeWater(sh, water); return finishWater(sh, forget); }

// § tracing. A cell counts as open water only where some 2×2 block holding it is all open water (an opening, taken on
// the steps: each cell's value is the best of the four blocks' least), so a river one cell wide gets no shore line
// (it is ink already) and a pond gets one within a fraction of a cell of its true edge.
export function shoreSegments(sh, cx, cy) {
  const k = cy * sh.n + cx;
  if (!sh.cache[k]) sh.cache[k] = traceShore(sh, cx, cy);
  return sh.cache[k];
}

function traceShore(sh, cx, cy, field = sh.field) {
  const { size } = sh, sx = cx * sh.chunk, sy = cy * sh.chunk;
  const ex = Math.min(size - 1, sx + sh.chunk), ey = Math.min(size - 1, sy + sh.chunk); // squares sx..ex-1, cells sx..ex
  if (field === sh.field) sh.traced++; else sh.htraced++;
  // Quick out: no open water within a cell of the block.
  const qx0 = Math.max(0, sx - 1), qy0 = Math.max(0, sy - 1), qx1 = Math.min(size - 1, ex + 1), qy1 = Math.min(size - 1, ey + 1);
  let any = false;
  for (let y = qy0; y <= qy1 && !any; y++) for (let i = y * size + qx0, e = y * size + qx1; i <= e; i++) if (field[i] > LEVEL) { any = true; break; }
  if (!any) return EMPTY;
  // Block minima for blocks bx in sx-1..ex, by in sy-1..ey (block (bx, by) holds cells bx..bx+1, by..by+1).
  const bw = ex - sx + 2, bh = ey - sy + 2, bmin = new Int16Array(bw * bh).fill(-1);
  for (let by = sy - 1; by <= ey; by++) {
    if (by < 0 || by > size - 2) continue;
    for (let bx = sx - 1; bx <= ex; bx++) {
      if (bx < 0 || bx > size - 2) continue;
      const i = by * size + bx;
      bmin[(by - sy + 1) * bw + bx - sx + 1] = Math.min(field[i], field[i + 1], field[i + size], field[i + size + 1]);
    }
  }
  // Opened values for cells sx..ex, sy..ey.
  const ow = ex - sx + 1, oh = ey - sy + 1, open = new Float32Array(ow * oh);
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
    const r0 = y * bw + x, r1 = r0 + bw; // blocks (x-1, y-1), (x, y-1), (x-1, y), (x, y) in bmin's frame
    let v = Math.max(bmin[r0], bmin[r0 + 1], bmin[r1], bmin[r1 + 1]);
    if (v < 0) v = field[(sy + y) * size + sx + x]; // no whole block (a 1-cell map): the cell itself
    open[y * ow + x] = v;
  }
  const out = [];
  for (let y = 0; y < oh - 1; y++) for (let x = 0; x < ow - 1; x++) {
    const a = open[y * ow + x], b = open[y * ow + x + 1], c = open[(y + 1) * ow + x + 1], d = open[(y + 1) * ow + x];
    const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
    if (lo < LEVEL && hi > LEVEL) square(a, b, c, d, LEVEL, sx + x, sy + y, out);
  }
  return out.length ? Float32Array.from(out) : EMPTY;
}
const EMPTY = new Float32Array(0);

// § high water (systems/sheets.md, Build 48): the year's highest step traced as the shore is, then joined into lines
// (render/highwater.js) so the dashes run on along them. Only drawn on the Water sheet (`showHigh`, set by main.js).
export function highSegments(sh, cx, cy) {
  const k = cy * sh.n + cx;
  if (!sh.hcache[k]) sh.hcache[k] = chain(traceShore(sh, cx, cy, sh.high));
  return sh.hcache[k];
}

// The river pieces of a block (render/rivers.js), traced when first asked for.
const openAt = sh => sh.openAt || (sh.openAt = i => sh.field[i] > LEVEL);
export function riverPieces(sh, cx, cy) {
  const k = cy * sh.n + cx;
  if (!sh.rcache[k]) sh.rcache[k] = traceRivers(sh, cx, cy, openAt(sh));
  return sh.rcache[k];
}

// § stepping: retrace queued blocks, at most `max` a frame. The first whose shore changed and that `shows(box)` (on
// screen) is redrawn, and with it any others within SHORE_JOIN blocks of it that changed: a lake's blocks change
// together, and one block a frame fell behind at 10×; blocks far apart wait (two far apart join into one wide box of
// lines, as the worn land found). Returns the box of cells to redraw, or null. A changed block off screen is drawn
// whole when the view moves there. A block where only a river changed joins a box being redrawn if near, else waits in
// `stale` for `staleRiver` (Build 38): relining each as it changed cost 35% more copying at 10× early in a valley.
export function stepShores(sh, max = C.SHORE_BLOCKS, shows = () => true) {
  const { n, chunk, size, queue } = sh, near = C.SHORE_JOIN;
  let box = null, ax = 0, ay = 0;
  const until = performance.now() + C.SHORE_BUDGET_MS; // and stop once this frame's share is spent (Build 38)
  for (let j = 0, t = 0; j < queue.length && t < max && (t === 0 || performance.now() < until);) {
    const k = queue[j], cx = k % n, cy = Math.floor(k / n);
    if (box && (Math.abs(cx - ax) > near || Math.abs(cy - ay) > near)) { j++; continue; } // far from the first: later
    queue.splice(j, 1); sh.due[k] = 0; t++;
    const old = sh.cache[k], s = traceShore(sh, cx, cy), oldR = sh.rcache[k], r = traceRivers(sh, cx, cy, openAt(sh));
    sh.cache[k] = s; sh.rcache[k] = r;
    let high = false; // the high water's dashes, retraced here only while shown (else traced when next drawn)
    if (sh.showHigh) { const oldH = sh.hcache[k], h = chain(traceShore(sh, cx, cy, sh.high)); sh.hcache[k] = h; high = !oldH || !sameSegs(oldH, h); }
    else sh.hcache[k] = null;
    const shore = !old || !sameSegs(old, s) || high;
    if (!shore && oldR && sameSegs(oldR, r)) continue;
    // A river piece reaches up to a cell past its block (a source's first half): the redraw takes a cell more each side.
    const b = { x0: cx * chunk, y0: cy * chunk, x1: Math.min(size - 1, cx * chunk + chunk), y1: Math.min(size - 1, cy * chunk + chunk) };
    if (!shows(b)) continue;
    if (!shore && !box) { if (!sh.staleAt[k]) { sh.staleAt[k] = 1; sh.stale.push(k); } continue; }
    if (!box) { box = b; ax = cx; ay = cy; } else box = { x0: Math.min(box.x0, b.x0), y0: Math.min(box.y0, b.y0), x1: Math.max(box.x1, b.x1), y1: Math.max(box.y1, b.y1) };
  }
  return box;
}
// One block whose river changed, on screen, to redraw (others off screen are dropped: drawn whole when the view moves
// there), or null.
export function staleRiver(sh, shows = () => true) {
  const { n, chunk, size } = sh;
  while (sh.stale.length) {
    const k = sh.stale.shift(), cx = k % n, cy = Math.floor(k / n);
    sh.staleAt[k] = 0;
    const b = { x0: cx * chunk, y0: cy * chunk, x1: Math.min(size - 1, cx * chunk + chunk), y1: Math.min(size - 1, cy * chunk + chunk) };
    if (shows(b)) return b;
  }
  return null;
}
const sameSegs = (a, b) => a.length === b.length && a.every((v, i) => v === b[i] || v !== v && b[i] !== b[i]); // NaN: a straight river piece

// § drawing: the rivers (render/rivers.js), then the shores: the blocks that touch the screen box, stroked in one path, SHORE_LINE wide (CSS px) whatever the zoom;
// `hair` draws them that wide instead (the held brush's draft, as for the contours).
export function drawShores(ctx, sh, view, x0, y0, x1, y1, hair = 0) {
  if (!sh.filled) return;
  const k = view.side / sh.size, n = sh.n, ch = sh.chunk;
  const chunkOf = s => Math.floor((s / k - 0.5) / ch);
  const cx0 = Math.max(0, chunkOf(x0 - view.x - k)), cx1 = Math.min(n - 1, chunkOf(x1 - view.x + k));
  const cy0 = Math.max(0, chunkOf(y0 - view.y - k)), cy1 = Math.min(n - 1, chunkOf(y1 - view.y + k));
  const lx = x0 - 2, ly = y0 - 2, hx = x1 + 2, hy = y1 + 2;
  drawRivers(ctx, (cx, cy) => riverPieces(sh, cx, cy), view, k, cx0, cx1, cy0, cy1, x0, y0, x1, y1, hair); // under the shores
  if (sh.showHigh) drawHighWater(ctx, (cx, cy) => highSegments(sh, cx, cy), view, k, cx0, cx1, cy0, cy1, hair); // and the high water
  ctx.beginPath();
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
    const s = shoreSegments(sh, cx, cy);
    for (let i = 0; i < s.length; i += 4) {
      const ax = view.x + s[i] * k, ay = view.y + s[i + 1] * k, bx = view.x + s[i + 2] * k, by = view.y + s[i + 3] * k;
      if (ax < lx && bx < lx || ax > hx && bx > hx || ay < ly && by < ly || ay > hy && by > hy) continue;
      ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
    }
  }
  ctx.strokeStyle = C.SHORE_LINE.color; ctx.lineWidth = hair || C.SHORE_LINE.width; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineCap = 'butt';
}
