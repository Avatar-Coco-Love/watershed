// Draws the woods on the map (systems/forest.md § drawing): small tree marks as on a survey sheet, a short stem and a
// round head in ink green-grey, vector at screen size like the contours (they are stroked into the same layer). The
// marks sit on a fixed pattern: a grid of squares about FOREST_MARK_PX apart on screen (the nearest power-of-two number of
// cells, so the pattern holds still while the view pans). Build 113 (D-294): every square with trees shows one, on a
// cell that has them, so a wood shows where it was planted, to the cell; the mark grows with the cover. None below
// FOREST_MARK_MIN, none on open water. Zoomed in past a square a cell, a sapling cell shows one and a full one all.
import * as C from '../config.js';
import { hash32 } from '../sim/rng.js';
import { isWet } from '../sim/wetland.js';
import { damCells, belowDam } from '../sim/beaver.js';
import { drawChevrons, drawFishRings, drawStocks } from './salmon.js';

const SALT_X = 701, SALT_Y = 702, SALT_KEEP = 703, SALT_TUFT = 704;
const HEAD_PX = 2.3, STEM_PX = 2.6; // Claude-led look picks

// Cells between candidate spots at this zoom (`k` CSS px a cell): a power of two, never under a quarter cell.
export function markSpacing(k) {
  return Math.max(0.25, 2 ** Math.round(Math.log2(C.FOREST_MARK_PX / k)));
}
// A mark's size at cover `c`: a sapling's, a young tree's, a grown one's (Claude-led look).
export const markSize = c => c < 0.35 ? 0.7 : c < 0.65 ? 0.85 : 1;
// Zoomed in, a cell holds `per` squares: how many of them carry a mark at cover `c`, one at least.
export const marksInCell = (c, per) => Math.max(1, Math.round(per * (c - C.FOREST_SAPLING) / (1 - C.FOREST_SAPLING)));

// § marks: the spots to draw inside the screen box (x0, y0)-(x1, y1), as [x, y, x, y, ...] in CSS px.
export function findMarks(forest, water, view, x0, y0, x1, y1) { return findAllMarks(forest, water, view, x0, y0, x1, y1).trees; }
// Trees, and fire's marks (systems/fire.md § on the map): embers where a fire burns now (a spot shows one if any cell of
// its grid square is burning, so a one-cell front shows at every zoom), stumps on fresh scars that have no trees yet.
// Marsh tufts (Wetlands 1) on wetland spots with no tree: set in rows (each spot on its grid row's middle, jittered only
// along the row), MARSH_DENSITY of them, as the survey's marsh symbol.
const scarred = b => b >= 2 && b < 2 + C.FIRE_SCAR_YEARS;
export function findAllMarks(forest, water, view, x0, y0, x1, y1) {
  const { size, cover } = forest, burn = forest.burn, k = view.side / size, S = markSpacing(k), level = Math.round(Math.log2(S) * 4), pad = 6;
  const g0 = v => Math.floor(v / k / S) - 1, g1 = v => Math.ceil(v / k / S) + 1;
  const gx0 = Math.max(0, g0(Math.max(view.x, x0 - pad) - view.x)), gx1 = Math.min(Math.ceil(size / S) - 1, g1(Math.min(view.x + view.side, x1 + pad) - view.x));
  const gy0 = Math.max(0, g0(Math.max(view.y, y0 - pad) - view.y)), gy1 = Math.min(Math.ceil(size / S) - 1, g1(Math.min(view.y + view.side, y1 + pad) - view.y));
  const wet = forest.wet, out = { trees: [], sizes: [], embers: [], stumps: [], tufts: [] };
  // Most of a valley (all of a new one) has no trees: a plain scan of the box's cells is far cheaper than its spots.
  const cx0 = Math.floor(gx0 * S), cx1 = Math.min(size - 1, Math.ceil((gx1 + 1) * S)), cy0 = Math.floor(gy0 * S), cy1 = Math.min(size - 1, Math.ceil((gy1 + 1) * S));
  let any = false, fire = false;
  for (let y = cy0; y <= cy1 && !any; y++) {
    for (let i = y * size + cx0, e = y * size + cx1; i <= e; i++) {
      if (cover[i] >= C.FOREST_MARK_MIN || wet && isWet(wet[i])) { any = true; break; }
      if (burn && (burn[i] === 1 || scarred(burn[i]))) fire = true;
    }
  }
  if (!any && !fire) return out;
  const dry = i => !(water && water[i] > C.WATER_SHOW), m = Math.round(1 / S), min = C.FOREST_MARK_MIN;
  const tree = (px, py, c) => { out.trees.push(px, py); out.sizes.push(markSize(c)); };
  // The most wooded dry cell of a square of S cells a side whose own spot is bare, or −1.
  const woodIn = (gx, gy) => {
    let best = -1;
    for (let y = gy * S; y < Math.min(size, gy * S + S); y++) for (let i = y * size + gx * S, e = y * size + Math.min(size, gx * S + S); i < e; i++)
      if (cover[i] >= min && (best < 0 || cover[i] > cover[best]) && dry(i)) best = i;
    return best;
  };
  for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const cx = (gx + 0.15 + 0.7 * hash32(SALT_X, level, gx, gy) / 4294967296) * S;
      const cy = (gy + 0.15 + 0.7 * hash32(SALT_Y, level, gx, gy) / 4294967296) * S;
      const i = Math.min(size - 1, Math.floor(cy)) * size + Math.min(size - 1, Math.floor(cx)), keep = hash32(SALT_KEEP, level, gx, gy) / 4294967296;
      const px = view.x + cx * k, py = view.y + cy * k;
      if (burn && burningIn(burn, size, gx, gy, S)) { out.embers.push(px, py); continue; }
      if (cover[i] >= min) {
        if (dry(i) && (S >= 1 || ((gy % m) * m + gx % m + hash32(SALT_KEEP, i)) % (m * m) < marksInCell(cover[i], m * m))) tree(px, py, cover[i]);
        if (S <= 1 || dry(i)) continue;
      }
      if (S > 1 && any) { const j = woodIn(gx, gy); if (j >= 0) { tree(view.x + (j % size + 0.5) * k, view.y + (Math.floor(j / size) + 0.5) * k, cover[j]); continue; } }
      if (cover[i] >= min) continue;
      if (burn && scarred(burn[i]) && keep < C.FIRE_STUMP_DENSITY) { out.stumps.push(px, py); continue; }
      if (wet) {
        const tx = (gx + 0.1 + 0.8 * hash32(SALT_TUFT, level, gx, gy) / 4294967296) * S, ty = (gy + 0.5) * S;
        const j = Math.min(size - 1, Math.floor(ty)) * size + Math.min(size - 1, Math.floor(tx));
        if (isWet(wet[j]) && keep < C.MARSH_DENSITY && cover[j] < C.FOREST_MARK_MIN) out.tufts.push(view.x + tx * k, view.y + ty * k);
      }
    }
  }
  return out;
}
// § key: one number for the marks a box of cells shows at this view (Build 77), so a block whose cover crossed a step
// but whose marks came out the same need not be relined (ui/treework.js).
export function marksKey(forest, water, view, box) {
  const k = view.side / forest.size, m = findAllMarks(forest, water, view, view.x + box.x0 * k, view.y + box.y0 * k, view.x + (box.x1 + 1) * k, view.y + (box.y1 + 1) * k);
  let h = 2166136261;
  for (const [t, a] of [[1, m.trees], [2, m.embers], [3, m.stumps], [4, m.tufts]]) { h = Math.imul(h ^ t, 16777619); for (const v of a) h = Math.imul(h ^ Math.round(v * 8), 16777619); }
  for (const s of m.sizes) h = Math.imul(h ^ Math.round(s * 20), 16777619);
  return h >>> 0;
}
// Is any cell of the spot's grid square (S cells a side; under a cell, the cell under it) burning now?
function burningIn(burn, size, gx, gy, S) {
  const s = Math.max(1, S), x0 = Math.floor(gx * S), y0 = Math.floor(gy * S);
  for (let y = y0; y < Math.min(size, y0 + s); y++) for (let i = y * size + x0, e = y * size + Math.min(size, x0 + s); i < e; i++) if (burn[i] === 1) return true;
  return false;
}
// § drawing: the marks in the screen box, all in a few paths (tufts; stems, heads; stumps; embers). Returns the trees drawn.
// A tuft: three short strokes rising from a short ground line, the middle upright, the outer two leaning out (Claude-led look).
export function drawTrees(ctx, forest, water, view, x0, y0, x1, y1) {
  const { trees: m, sizes, embers, stumps, tufts } = findAllMarks(forest, water, view, x0, y0, x1, y1);
  if (tufts.length) {
    ctx.strokeStyle = C.MARSH_INK; ctx.lineWidth = 0.9; ctx.beginPath();
    for (let i = 0; i < tufts.length; i += 2) {
      const x = tufts[i], y = tufts[i + 1] + 1.2;
      ctx.moveTo(x - 1, y); ctx.lineTo(x - 2.6, y - 2.2); ctx.moveTo(x, y); ctx.lineTo(x, y - 3.2);
      ctx.moveTo(x + 1, y); ctx.lineTo(x + 2.6, y - 2.2); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y);
    }
    ctx.stroke();
  }
  if (stumps.length) {
    ctx.strokeStyle = C.FIRE_STUMP; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < stumps.length; i += 2) { ctx.moveTo(stumps[i], stumps[i + 1] + STEM_PX); ctx.lineTo(stumps[i], stumps[i + 1] - 0.6); }
    ctx.stroke();
  }
  if (embers.length) { // a short flame: a curved stroke rising from a dot
    ctx.strokeStyle = C.FIRE_EMBER; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < embers.length; i += 2) {
      const x = embers[i], y = embers[i + 1];
      ctx.moveTo(x - 1, y + 2); ctx.quadraticCurveTo(x + 2, y - 0.5, x - 0.3, y - 3.5);
    }
    ctx.stroke(); ctx.lineCap = 'butt';
  }
  if (m.length) drawMarks(ctx, m, sizes);
  drawDams(ctx, forest, view, x0, y0, x1, y1); // over the trees, so a lodge in a wood still shows
  drawRings(ctx, forest, view, x0, y0, x1, y1); // sites one could invite beavers to (Beavers 2)
  drawStocks(ctx, forest, view, x0, y0, x1, y1); // salmon put in by hand (Build 114)
  drawChevrons(ctx, forest, view, x0, y0, x1, y1); // the salmon run on its gravel, in autumn (render/salmon.js)
  drawFishRings(ctx, forest, view, x0, y0, x1, y1); // where the run nearly reaches gravel (Salmon 2)
  return m.length / 2;
}
function drawMarks(ctx, m, sizes) {
  ctx.fillStyle = C.FOREST_INK; ctx.strokeStyle = C.FOREST_INK; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < m.length; i += 2) { ctx.moveTo(m[i], m[i + 1] + STEM_PX * sizes[i / 2]); ctx.lineTo(m[i], m[i + 1]); }
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < m.length; i += 2) { const r = HEAD_PX * sizes[i / 2]; ctx.moveTo(m[i] + r, m[i + 1] - r); ctx.arc(m[i], m[i + 1] - r, r, 0, Math.PI * 2); }
  ctx.fill();
}
// § dams (systems/beavers.md § look, Claude-led): each colony's dam as a short bar across the stream in the land's dark
// brown ink, 2 CSS px, with three small ticks on its downstream side (the survey sign for a weir), and its lodge, a
// small filled half-disc (6 CSS px across) in the pond just upstream. On every sheet; never under DAM_MIN_PX long.
const DAM_MIN_PX = 8, TICK_PX = 3, LODGE_PX = 3;
export function damMarks(forest, view, size = forest.size) {
  const b = forest.beavers, k = view.side / size, out = [];
  if (!b || !b.length) return out;
  const at = c => [view.x + (c % size + 0.5) * k, view.y + (Math.floor(c / size) + 0.5) * k];
  for (let q = 0; q < b.length; q += 3) {
    const cells = damCells(size, b[q], b[q + 2]), [sx, sy] = at(b[q]), [bx, by] = at(belowDam(size, b[q], b[q + 2]));
    let [ax, ay] = at(cells[0]), [ex, ey] = at(cells[cells.length - 1]);
    const dx = bx - sx, dy = by - sy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; // downstream, unit
    const px = -uy, py = ux, half = Math.max(DAM_MIN_PX, Math.hypot(ex - ax, ey - ay) + k) / 2;
    const mx = (ax + ex) / 2, my = (ay + ey) / 2;
    ax = mx - px * half; ay = my - py * half; ex = mx + px * half; ey = my + py * half;
    const up = Math.max(k, LODGE_PX * 2 + 1);
    out.push({ ax, ay, ex, ey, ux, uy, lx: sx - ux * up, ly: sy - uy * up });
  }
  return out;
}
export function drawDams(ctx, forest, view, x0, y0, x1, y1) {
  const pad = 12, marks = damMarks(forest, view).filter(m => Math.max(m.ax, m.ex, m.lx) >= x0 - pad && Math.min(m.ax, m.ex, m.lx) <= x1 + pad &&
    Math.max(m.ay, m.ey, m.ly) >= y0 - pad && Math.min(m.ay, m.ey, m.ly) <= y1 + pad);
  if (!marks.length) return 0;
  ctx.strokeStyle = C.BEAVER_INK; ctx.fillStyle = C.BEAVER_INK; ctx.lineWidth = 2; ctx.lineCap = 'butt';
  ctx.beginPath();
  for (const m of marks) { ctx.moveTo(m.ax, m.ay); ctx.lineTo(m.ex, m.ey); }
  ctx.stroke();
  ctx.lineWidth = 1; ctx.beginPath();
  for (const m of marks) for (const t of [0.2, 0.5, 0.8]) {
    const x = m.ax + (m.ex - m.ax) * t + m.ux, y = m.ay + (m.ey - m.ay) * t + m.uy;
    ctx.moveTo(x, y); ctx.lineTo(x + m.ux * TICK_PX, y + m.uy * TICK_PX);
  }
  ctx.stroke();
  ctx.beginPath(); // the lodge: flat side down, the dome up the page
  for (const m of marks) { ctx.moveTo(m.lx + LODGE_PX, m.ly); ctx.arc(m.lx, m.ly, LODGE_PX, 0, Math.PI, true); ctx.closePath(); }
  ctx.fill();
  return marks.length;
}
// § rings (Beavers 2, Claude-led look): a site a colony could be invited to, a dotted circle BEAVER_RING_PX round its
// stream cell in the dam ink; the site invited, a solid circle with the lodge's half-disc inside. On every sheet.
export function ringMarks(forest, view, size = forest.size) {
  const k = view.side / size, out = [];
  for (const c of forest.rings || []) out.push({ cell: c, x: view.x + (c % size + 0.5) * k, y: view.y + (Math.floor(c / size) + 0.5) * k, invited: c === forest.invite });
  return out;
}
export function drawRings(ctx, forest, view, x0, y0, x1, y1) {
  const R = C.BEAVER_RING_PX, marks = ringMarks(forest, view).filter(m => m.x + R + 2 >= x0 && m.x - R - 2 <= x1 && m.y + R + 2 >= y0 && m.y - R - 2 <= y1);
  if (!marks.length) return 0;
  ctx.strokeStyle = C.BEAVER_INK; ctx.fillStyle = C.BEAVER_INK; ctx.lineWidth = 1.5;
  for (const m of marks) {
    ctx.setLineDash(m.invited ? [] : [2, 3]);
    ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, Math.PI * 2); ctx.stroke();
    if (m.invited) { ctx.beginPath(); ctx.moveTo(m.x + LODGE_PX, m.y + 1); ctx.arc(m.x, m.y + 1, LODGE_PX, 0, Math.PI, true); ctx.closePath(); ctx.fill(); }
  }
  ctx.setLineDash([]);
  return marks.length;
}
// § smoke: a thin grey wash over each burning cell in the screen box, drawn before (under) the contours.
export function drawSmoke(ctx, forest, view, x0, y0, x1, y1) {
  const { size } = forest, burn = forest.burn, k = view.side / size;
  if (!burn) return 0;
  const cx0 = Math.max(0, Math.floor((x0 - view.x) / k)), cx1 = Math.min(size - 1, Math.ceil((x1 - view.x) / k));
  const cy0 = Math.max(0, Math.floor((y0 - view.y) / k)), cy1 = Math.min(size - 1, Math.ceil((y1 - view.y) / k));
  let n = 0;
  ctx.fillStyle = C.FIRE_SMOKE; ctx.beginPath();
  for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) if (burn[y * size + x] === 1) { ctx.rect(view.x + (x - 0.5) * k, view.y + (y - 0.5) * k, 2 * k, 2 * k); n++; }
  if (n) ctx.fill();
  return n;
}
// § the Plant brush's ring: solid where saplings will take, dashed where they won't (rock, open water); a small tree
// head at the centre instead of the land brush's cross. `takes(x, y)` answers for a screen point.
export function drawPlantRing(ctx, cx, cy, r, takes) {
  const parts = 48;
  ctx.beginPath();
  for (let p = 0; p < parts; p++) {
    const a0 = p / parts * Math.PI * 2, a1 = (p + 1) / parts * Math.PI * 2, am = (a0 + a1) / 2;
    if (!takes(cx + Math.cos(am) * r, cy + Math.sin(am) * r) && p % 2) continue;
    ctx.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r); ctx.arc(cx, cy, r, a0, a1);
  }
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 5); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - 2.5, 2.5, 0, Math.PI * 2); ctx.stroke();
}

// § the Invite brush (Beavers 2): a thin circle as wide as a tap's reach (BEAVER_HIT_PX), the lodge's half-disc inside.
export function drawInviteRing(ctx, cx, cy) {
  ctx.beginPath(); ctx.arc(cx, cy, C.BEAVER_HIT_PX, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + LODGE_PX + 1, cy + 2); ctx.arc(cx, cy + 2, LODGE_PX + 1, 0, Math.PI, true); ctx.closePath(); ctx.stroke();
}
// § the Forest sheet (systems/forest.md § drawing, Forest 2): over pale land, cover in three greens by the stand's age
// (young, grown, old), stronger the higher the cover; deadwood as brown hatching (every third diagonal of cells); bare
// rock grey, open water blue, the rest left pale. Fire scars (Fire 2): charcoal hatching the other way (every third
// anti-diagonal) across the greens, dark for FIRE_SCAR_YEARS, faint until FIRE_SCAR_FAINT, so a wood's history reads
// at a glance. One pixel per cell; with a box (cells), only that part is painted.
// Palette: Claude-led look picks; change any with one line. [r, g, b, alpha at full cover].
export const GREENS = [[150, 178, 104, 0.85], [84, 128, 70, 0.9], [44, 82, 52, 0.95]];
const SCAR = [36, 32, 30, 0.8], SCAR_FAINT = [36, 32, 30, 0.35];
const SHEET_FIRE = [194, 73, 27, 0.95], DEADWOOD = [122, 84, 50, 0.85], ROCK = [136, 132, 124, 0.55], SHEET_WATER = [86, 132, 178, 0.85];
export const ageStep = a => a < C.FOREST_YOUNG ? 0 : a < C.FOREST_OLD ? 1 : 2;
// The scar hatch for a cell's `burn` at (x, y): null, or its colour.
export function scarHatch(b, x, y, size) {
  if (b < 2 || (x + size - y) % 3 !== 0) return null;
  return b < 2 + C.FIRE_SCAR_YEARS ? SCAR : b < 2 + C.FIRE_SCAR_FAINT ? SCAR_FAINT : null;
}
export function renderForestSheet(img, size, forest, soil, water, box = null) {
  const px = img.data, { cover, age, dead } = forest, burn = forest.burn;
  const x0 = box ? box.x0 : 0, x1 = box ? box.x1 : size - 1, y0 = box ? box.y0 : 0, y1 = box ? box.y1 : size - 1;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * size + x, o = i * 4, c = cover[i];
      let col = null, a = 0;
      const scar = burn ? scarHatch(burn[i], x, y, size) : null;
      if (burn && burn[i] === 1) { col = SHEET_FIRE; a = col[3]; }
      else if (water && water[i] > C.WATER_SHOW) { col = SHEET_WATER; a = col[3]; }
      else if (scar) { col = scar; a = col[3]; }
      else if (dead[i] >= C.FOREST_DEAD_SHOW && (x + y) % 3 === 0) { col = DEADWOOD; a = col[3]; }
      else if (c >= C.FOREST_MARK_MIN) { col = GREENS[ageStep(age[i])]; a = col[3] * (0.35 + 0.65 * c); }
      else if (soil[i] < C.SOIL_BARE) { col = ROCK; a = col[3]; }
      if (col) { px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = Math.round(a * 255); }
      else px[o + 3] = 0;
    }
  }
  return img;
}
