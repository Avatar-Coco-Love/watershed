// Draws the valley's water on the survey sheet (systems/water.md § drawing): lakes as a flat blue wash with a darker
// shore, rivers as darker ink that deepens with flow. One pixel per cell, drawn over the map and scaled with it.
import * as C from '../config.js';

// § palette. Claude-led look picks; change any with one line.
const LAKE = [86, 132, 178], SHORE = [52, 92, 140], RIVER = [36, 74, 128];

// Seasons (systems/seasons.md): spring green on damp ground, autumn colour under the woods, frost on the land, ice on still lakes. Claude-led look
// picks; change any with one line. Two autumn tints, dappled cell by cell so a wood reads as many trees.
const AMBER = [212, 146, 56], RUST = [176, 86, 42], FROST = [246, 248, 250], ICE = [206, 222, 234];
const SPRING = [136, 190, 48];

// The season's wash over dry land, one RGBA pixel a cell, as 32-bit words to copy. Rebuilt only when the look moves a
// step (ninths) or the trees come back (a new cover array, once a season), so land reshaped in winter frosts by its new
// height within a season. Built in full every repaint, the wash cost ~3 ms a repaint at 4× throttle (Build 32).
export const WASH_STEPS = 9;
const LITTLE = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
const word = (c, a) => LITTLE ? ((a << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0 : ((c[0] << 24) | (c[1] << 16) | (c[2] << 8) | a) >>> 0;
const [AW, RW, FW, GW] = [AMBER, RUST, FROST, SPRING].map(c => Uint32Array.from({ length: 256 }, (_, a) => word(c, a)));
let dapple = null, washCache = null;
// Which autumn tint each cell takes (1 rust, 0 amber): a fixed dapple, so a wood reads as many trees.
function dappleOf(size) {
  if (dapple && dapple.length === size * size) return dapple;
  dapple = new Uint8Array(size * size);
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) dapple[i] = (((x * 7 + y * 13) ^ (x * y)) & 7) % 3 ? 0 : 1;
  return dapple;
}
function seasonWash(look, size) {
  const n = size * size, ak = Math.round(look.autumn * WASH_STEPS), fk = Math.round(look.frost * WASH_STEPS), { height, cover } = look;
  const w = washCache;
  if (w && w.n === n && w.height === height && w.cover === cover && w.ak === ak && w.fk === fk) return w.u32;
  const u32 = w && w.n === n ? w.u32 : new Uint32Array(n), pt = dappleOf(size), f0 = C.FROST_LINE[0], hk = 1 / (C.FROST_LINE[1] - f0);
  const lo = 255 * C.FROST_LOW * fk / WASH_STEPS, span = 255 * (C.FROST_HIGH - C.FROST_LOW) * fk / WASH_STEPS;
  const autumn = 255 * C.AUTUMN_ALPHA * ak / WASH_STEPS, under = C.FROST_UNDER_WOOD, min = C.FOREST_MARK_MIN;
  for (let i = 0; i < n; i++) {
    const cv = cover ? cover[i] : 0, h = (height[i] - f0) * hk, aa = cv >= min ? autumn * cv : 0;
    const fa = (lo + span * (h < 0 ? 0 : h > 1 ? 1 : h)) * (1 - under * cv);
    u32[i] = aa > fa ? (pt[i] ? RW : AW)[(aa + 0.5) | 0] : FW[(fa + 0.5) | 0];
  }
  washCache = { n, height, cover, ak, fk, u32 };
  return u32;
}

// Fill `img` (ImageData, size²) from depth and flow. Transparent where the land is dry, unless `look` ({ spring, autumn,
// frost } from render/seasons.js, with the land's `height` and the woods' `cover`) puts a season's wash there. Spring's
// green follows the water shown, so it is worked out here each repaint (one test a dry cell), not cached with the wash.
export function renderWater(img, size, depth, flow, look = null) {
  const px = img.data, show = C.WATER_SHOW, deep = C.WATER_DEEP, rf = C.RIVER_FLOW, full = C.RIVER_FULL;
  const frost = look ? look.frost : 0, ice = frost * C.ICE_MIX;
  const wash = look && look.height && (look.autumn > 0 || frost > 0) ? seasonWash(look, size) : null;
  const spring = look && look.spring > 0 ? look.spring : 0, damp = C.OVERLAY_DAMP, gk = 1 / (show - damp);
  const g0 = 255 * C.SPRING_LOW * spring, gs = 255 * (C.SPRING_HIGH - C.SPRING_LOW) * spring;
  const out = (wash || spring) && new Uint32Array(px.buffer, px.byteOffset, size * size);
  const wet = i => depth[i] > show;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, o = i * 4, d = depth[i], f = flow[i];
      let a = 0, c = LAKE, lake = false;
      if (d > show) {
        // A lake cell beside dry land is shore: a fine darker edge, as a surveyor inks a waterline.
        const edge = (x > 0 && !wet(i - 1)) || (x < size - 1 && !wet(i + 1)) || (y > 0 && !wet(i - size)) || (y < size - 1 && !wet(i + size));
        a = 0.55 + 0.3 * Math.min(1, (d - show) / (deep - show));
        if (edge) { c = SHORE; a = Math.max(a, 0.8); } else lake = true;
      }
      if (f > rf) {
        const k = Math.min(1, (f - rf) / (full - rf)), ra = 0.55 + 0.4 * k;
        if (ra > a || d <= show) { c = RIVER; a = Math.max(a, ra); lake = false; }
      }
      if (a === 0) { // dry land: spring green where it is damp, else the season's wash, if any
        if (spring && d > damp) { out[i] = GW[(g0 + gs * (d - damp) * gk + 0.5) | 0]; continue; }
        if (wash) { out[i] = wash[i]; continue; }
      }
      if (lake && ice) { // a still lake freezes over, paler toward ice
        px[o] = c[0] + (ICE[0] - c[0]) * ice; px[o + 1] = c[1] + (ICE[1] - c[1]) * ice; px[o + 2] = c[2] + (ICE[2] - c[2]) * ice;
      } else { px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; }
      px[o + 3] = Math.round(a * 255);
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
