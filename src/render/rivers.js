// River lines (systems/shores.md, Shores 2, Build 38): every river and brook drawn as a smooth line along its course,
// wider where more water runs, at screen resolution like the contours. Kept in the shore blocks (render/shores.js), so
// a block is retraced only where a river's flow or course changed. Pure (no DOM) so tests can run it.
import * as C from '../config.js';

// § the field. Each cell keeps its season-long flow in steps of RIVER_LINE.step above RIVER_LINE.min (`lev`, 0: no
// river), the way it runs, one of eight (0 east, then clockwise), and its line's width step (`wid`, 0: no river). Only a
// change in the way or the width step queues a retrace, and the width step holds within RIVER_LINE.hold of a step
// either side (and a river stays one until its flow falls under RIVER_LINE.off × `min`): the flow swells and ebbs
// within a season, and retracing at every step of it nearly doubled the blocks retraced at 10× (Build 38). Cells
// inside a lake's shore are no river (they are never drawn, and their flow churns most). The finer `lev`, used to find
// a channel's strongest line, is taken only with those changes: else a block retraced for its shore would find its
// river moved a little, and be redrawn (most of the frames' extra drawing at 10×).
const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
// A cell's flow or course can change pieces this many cells away (§ tracing): a lone line's length and its end's ring
// (Shores 3, Build 49; was 6). Measured on Nos. 3, 14, 21: 19% more blocks queued, ~5% more shore time; marking far only
// where a river cell comes or goes saved almost none of it.
export const REACH = Math.max(6, C.RIVER_LINE.alone + C.RIVER_LINE.join + 3);
export function levelOf(f) { const R = C.RIVER_LINE; return f > R.min ? Math.min(255, 1 + Math.floor((f - R.min) / R.step)) : 0; }
const reachOf = f => { const R = C.RIVER_LINE; return Math.sqrt(Math.max(0, Math.min(1, (f - R.min) / (R.top - R.min)))) * (R.widths - 1); };
// The width step (1 up, 0: no river) for flow f, held near the last one, `old`.
export function widthCode(f, old) {
  const R = C.RIVER_LINE;
  if (!old) return f > R.min ? 1 + Math.round(reachOf(f)) : 0;
  if (f <= R.min * R.off) return 0;
  const p = reachOf(f);
  return Math.abs(p - (old - 1)) <= 0.5 + R.hold ? old : 1 + Math.round(p);
}
const T = Math.tan(Math.PI / 8); // the way, by slopes (as Math.round(atan2 × 4 / π), without the atan2: a take's cost)
export function wayOf(fx, fy) {
  const ax = Math.abs(fx), ay = Math.abs(fy);
  if (ay <= ax * T) return fx >= 0 ? 0 : 4;
  if (ax <= ay * T) return fy >= 0 ? 2 : 6;
  return fx >= 0 ? (fy >= 0 ? 1 : 7) : (fy >= 0 ? 3 : 5);
}

// Rows y0..y1 of a new water's flow (`flow` may be null: it is then found from fx, fy). Cells whose width step or way
// changed mark the blocks whose pieces they reach (`markAround`); blocks with a river count as wet (finishWater queues them).
export function takeRivers(sh, depth, flow, fx, fy, y0, y1, markAround) {
  const { size, lev, way, wid, wet, chunk, n } = sh, min = C.RIVER_LINE.min * C.RIVER_LINE.off, show = C.WATER_SHOW;
  const O = (x, y) => x >= 0 && y >= 0 && x < size && y < size && depth[y * size + x] > show;
  const lake = (x, y) => { // as in § tracing, on the water being taken
    for (let j = y - 1; j <= y; j++) for (let i = x - 1; i <= x; i++) if (O(i, j) && O(i + 1, j) && O(i, j + 1) && O(i + 1, j + 1)) return true;
    return false;
  };
  for (let y = y0; y <= y1; y++) {
    const cy = Math.min(n - 1, Math.floor(y / chunk));
    for (let x = 0, i = y * size; x < size; x++, i++) {
      const f = flow ? flow[i] : Math.hypot(fx[i], fy[i]);
      if (f <= min && !wid[i]) continue; // dry, and was
      const c = depth[i] > show && lake(x, y) ? 0 : widthCode(f, wid[i]), w = c ? wayOf(fx[i], fy[i]) : 0;
      if (c) wet[cy * n + Math.min(n - 1, Math.floor(x / chunk))] = 1;
      if (c === wid[i] && w === way[i]) continue;
      wid[i] = c; way[i] = w; lev[i] = c ? Math.max(1, levelOf(f)) : 0;
      markAround(x, y, REACH);
    }
  }
}

// Is there a river within one cell (a change in the water there can move its pieces)?
export function nearRiver(sh, x, y) {
  const { size, lev } = sh;
  for (let j = Math.max(0, y - 1); j <= Math.min(size - 1, y + 1); j++)
    for (let i = Math.max(0, x - 1); i <= Math.min(size - 1, x + 1); i++) if (lev[j * size + i]) return true;
  return false;
}

// § tracing. A river cell is drawn where its flow is the strongest across its course (the deepest line of a wide
// channel, so a river three cells wide gets one line, not three) and it is not inside a lake's shore (the shore is inked
// instead). Each drawn cell runs to the strongest drawn cell of the three ahead of it. A piece is the curve from
// the middle of (upstream, cell) through the cell to the middle of (cell, downstream): the cells' points (§ smoothing)
// joined, rounded at the joins. A line of three cells or fewer is dropped: a flicker of flow, not a brook (they read as dashes). A lone
// line (Shores 3, Build 49) is dropped under RIVER_LINE.alone cells: one whose end has no open water, map edge or
// stronger drawn river within RIVER_LINE.join cells (a squiggle on a flat reads as a stray pen mark, not water).
// Pieces of block (cx, cy) are those through its cells: [x0, y0, qx, qy, x1, y1, width step] (qx NaN: straight).
export function traceRivers(sh, cx, cy, open) {
  const { size, lev, way, wid, chunk, n } = sh, sx = cx * chunk, sy = cy * chunk;
  const ex = cx === n - 1 ? size : Math.min(size, sx + chunk), ey = cy === n - 1 ? size : Math.min(size, sy + chunk);
  let any = false;
  for (let y = sy; y < ey && !any; y++) for (let i = y * size + sx, e = y * size + ex; i < e; i++) if (lev[i]) { any = true; break; }
  if (!any) return EMPTY;
  const L = (x, y) => x < 0 || y < 0 || x >= size || y >= size ? 0 : lev[y * size + x];
  const O = (x, y) => x >= 0 && y >= 0 && x < size && y < size && open(y * size + x);
  const lake = (x, y) => { // inside a lake's shore: some 2×2 block holding the cell is all open water (render/shores.js)
    if (!O(x, y)) return false;
    for (let j = y - 1; j <= y; j++) for (let i = x - 1; i <= x; i++) if (O(i, j) && O(i + 1, j) && O(i, j + 1) && O(i + 1, j + 1)) return true;
    return false;
  };
  // `drawn` and `down` are kept for the cells within REACH of the block: a lone line's walks ask them again and again
  const mx0 = sx - REACH, my0 = sy - REACH, mw = ex - sx + 2 * REACH, mh = ey - sy + 2 * REACH;
  const memo = new Int8Array(mw * mh), drew = new Int8Array(mw * mh), ups = new Int8Array(mw * mh), into = new Uint8Array(mw * mh);
  const at = (x, y) => { const i = x - mx0, j = y - my0; return i >= 0 && j >= 0 && i < mw && j < mh ? j * mw + i : -1; };
  const drawn = (x, y) => {
    const l = L(x, y); if (!l) return false;
    const m = at(x, y); if (m >= 0 && drew[m]) return drew[m] === 2;
    const r = way[y * size + x], a = (r + 2) & 7, c = (r + 6) & 7;
    const is = l >= L(x + DX[a], y + DY[a]) && l > L(x + DX[c], y + DY[c]) && !lake(x, y);
    if (m >= 0) drew[m] = is ? 2 : 1;
    return is;
  };
  const down = (x, y) => { // the way to the strongest drawn cell ahead, or -1
    const m = at(x, y);
    if (m >= 0 && memo[m]) return memo[m] - 2;
    const r = way[y * size + x]; let best = -1, bl = 0;
    for (const t of [r, (r + 1) & 7, (r + 7) & 7]) { const X = x + DX[t], Y = y + DY[t], l = L(X, Y); if (l > bl && drawn(X, Y)) { bl = l; best = t; } }
    if (m >= 0) memo[m] = best + 2;
    return best;
  };
  const runsTo = (ax, ay, bx, by) => { const t = down(ax, ay); return t >= 0 && ax + DX[t] === bx && ay + DY[t] === by; };
  // The drawn cells that run into each cell of the block and the ring round it: `into`, a bit for each way they lie, and
  // `ups`, the way (+ 1) to the strongest (the first in reading order on a tie). Found from the cells two out, once.
  for (let y = Math.max(0, sy - 2); y < Math.min(size, ey + 2); y++) for (let x = Math.max(0, sx - 2); x < Math.min(size, ex + 2); x++) {
    const l = lev[y * size + x]; if (!l || !drawn(x, y)) continue;
    const t = down(x, y); if (t < 0) continue;
    const X = x + DX[t], Y = y + DY[t], m = at(X, Y), back = (t + 4) & 7, u = ups[m] - 1;
    into[m] |= 1 << back;
    if (u < 0 || l > lev[(Y + DY[u]) * size + X + DX[u]]) ups[m] = back + 1;
  }
  // § smoothing (Build 127, systems/river-lines.md). The line goes through half a cell's centre, a quarter the strongest
  // drawn cell above it and a quarter the one below, so a wide river's strongest cell flipping from side to side is no
  // sawtooth; a line's ends keep their centre. Every piece asks the same point of a cell, so joins and block edges meet.
  let px = 0, py = 0;
  const point = (x, y) => {
    px = x + 0.5; py = y + 0.5;
    const d = down(x, y); if (d < 0) return;
    const u = ups[at(x, y)] - 1; if (u < 0) return;
    px += (DX[u] + DX[d]) / 4; py += (DY[u] + DY[d]) / 4;
  };
  const upTo = (x, y, most) => { // the longest run of drawn cells into (x, y), counted up to `most`
    let best = 0;
    if (x >= sx - 1 && y >= sy - 1 && x <= ex && y <= ey) { // `into` is whole here
      const from = into[at(x, y)];
      if (most <= 1) return from ? most : 0;
      for (let t = 0; from >> t && best < most; t++) if (from >> t & 1) best = Math.max(best, 1 + upTo(x + DX[t], y + DY[t], most - 1));
      return best;
    }
    for (let t = 0; t < 8 && best < most; t++) { const X = x + DX[t], Y = y + DY[t]; if (drawn(X, Y) && runsTo(X, Y, x, y)) best = Math.max(best, 1 + (most > 1 ? upTo(X, Y, most - 1) : 0)); }
    return best;
  };
  let endX = 0, endY = 0; // where the last downTo walk stopped
  const downTo = (x, y, most) => { let k = 0; for (let t = down(x, y); t >= 0 && k < most; k++) { x += DX[t]; y += DY[t]; if (k + 1 < most) t = down(x, y); } endX = x; endY = y; return k; };
  const J = C.RIVER_LINE.join, alone = C.RIVER_LINE.alone;
  const joined = (x, y) => { // a line ending at (x, y) meets a lake, the map's edge or a stronger river
    if (x < J || y < J || x >= size - J || y >= size - J) return true;
    const l = L(x, y);
    for (let j = y - J; j <= y + J; j++) for (let i = x - J; i <= x + J; i++) if (O(i, j) || L(i, j) > l && drawn(i, j)) return true;
    return false;
  };
  const out = [];
  for (let by = sy; by < ey; by++) for (let bx = sx; bx < ex; bx++) {
    const from = into[at(bx, by)]; if (!from) continue; // no drawn cell runs into it
    const t = down(bx, by); point(bx, by);
    const hx = px, hy = py; let nx = hx, ny = hy; // the middle toward downstream
    if (t >= 0) { point(bx + DX[t], by + DY[t]); nx = (hx + px) / 2; ny = (hy + py) / 2; }
    for (let s = 0; s < 8; s++) {
      if (!(from >> s & 1)) continue;
      const ax = bx + DX[s], ay = by + DY[s];
      const d = downTo(bx, by, alone), long = d >= alone - 2, u = upTo(ax, ay, long ? 2 : alone - 2 - d);
      if (2 + u + d < 4) continue; // a line three cells long or less
      if (2 + u + d < alone && !joined(endX, endY)) continue; // a lone squiggle (d < alone: the walk found its end)
      point(ax, ay);
      const w = wid[ay * size + ax] - 1, mx = (px + hx) / 2, my = (py + hy) / 2;
      if (!u) out.push(px, py, NaN, 0, mx, my, w); // a source: its first half-cell
      if (t >= 0) out.push(mx, my, hx, hy, nx, ny, w); else out.push(mx, my, NaN, 0, hx, hy, w);
    }
  }
  return out.length ? Float32Array.from(out) : EMPTY;
}
const EMPTY = new Float32Array(0);

// § width: from RIVER_LINE.hair to RIVER_LINE.max CSS px, rising with the square root of the flow above RIVER_LINE.min
// (full at RIVER_LINE.top), in RIVER_LINE.widths steps (§ the field) so each step is stroked as one path.
export const widthOf = s => C.RIVER_LINE.hair + (C.RIVER_LINE.max - C.RIVER_LINE.hair) * s / (C.RIVER_LINE.widths - 1);

// § drawing: the pieces of blocks `cx0..cx1, cy0..cy1` that reach the screen box, one path per width step. `hair`
// (CSS px per CSS px of width) thins them all for the held brush's draft, as for the contours.
export function drawRivers(ctx, piecesOf, view, k, cx0, cx1, cy0, cy1, x0, y0, x1, y1, hair = 0) {
  const pad = C.RIVER_LINE.max + 1, lx = x0 - pad, ly = y0 - pad, hx = x1 + pad, hy = y1 + pad;
  const paths = [];
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
    const p = piecesOf(cx, cy);
    for (let i = 0; i < p.length; i += 7) {
      const ax = view.x + p[i] * k, ay = view.y + p[i + 1] * k, bx = view.x + p[i + 4] * k, by = view.y + p[i + 5] * k;
      if (ax < lx && bx < lx || ax > hx && bx > hx || ay < ly && by < ly || ay > hy && by > hy) continue;
      (paths[p[i + 6]] || (paths[p[i + 6]] = [])).push(i, p);
    }
  }
  ctx.strokeStyle = C.RIVER_LINE.color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let s = 0; s < paths.length; s++) {
    const list = paths[s]; if (!list) continue;
    ctx.beginPath();
    for (let j = 0; j < list.length; j += 2) {
      const i = list[j], p = list[j + 1];
      ctx.moveTo(view.x + p[i] * k, view.y + p[i + 1] * k);
      if (p[i + 2] !== p[i + 2]) ctx.lineTo(view.x + p[i + 4] * k, view.y + p[i + 5] * k);
      else ctx.quadraticCurveTo(view.x + p[i + 2] * k, view.y + p[i + 3] * k, view.x + p[i + 4] * k, view.y + p[i + 5] * k);
    }
    ctx.lineWidth = hair ? hair * Math.max(1, widthOf(s)) : widthOf(s); ctx.stroke();
  }
  ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
}
