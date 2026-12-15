// Draws the valley's water on the survey sheet (systems/water.md § drawing): lakes as a flat blue wash (their shore is
// inked as a line, render/shores.js), rivers as darker ink that deepens with flow. One pixel per cell, drawn over the map and scaled with it.
import * as C from '../config.js';
import { isWet } from '../sim/wetland.js';

// § palette. Claude-led look picks; change any with one line.
const LAKE = [86, 132, 178], RIVER = [36, 74, 128];
const RIVER_BED = [0.35, 0.3]; // river ink alpha: base, and more with flow (0.55, 0.4 until Build 37, before river lines)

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
let dapple = null, washCache = null, marshWord = 0;
// Which autumn tint each cell takes (1 rust, 0 amber): a fixed dapple, so a wood reads as many trees.
function dappleOf(size) {
  if (dapple && dapple.length === size * size) return dapple;
  dapple = new Uint8Array(size * size);
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) dapple[i] = (((x * 7 + y * 13) ^ (x * y)) & 7) % 3 ? 0 : 1;
  return dapple;
}
// Rows y0..y1 of the wash are built when first asked for since the look last moved, so a repaint in bands (main.js
// § water sweep) builds a band's worth a frame (Build 34).
function seasonWash(look, size, y0 = 0, y1 = size - 1) {
  const n = size * size, ak = Math.round(look.autumn * WASH_STEPS), fk = Math.round(look.frost * WASH_STEPS), { height, cover } = look;
  let w = washCache;
  if (!(w && w.n === n && w.height === height && w.cover === cover && w.ak === ak && w.fk === fk)) {
    w = washCache = { n, height, cover, ak, fk, u32: w && w.n === n ? w.u32 : new Uint32Array(n), built: new Uint8Array(size) };
  }
  const u32 = w.u32, built = w.built, pt = dappleOf(size), f0 = C.FROST_LINE[0], hk = 1 / (C.FROST_LINE[1] - f0);
  const lo = 255 * C.FROST_LOW * fk / WASH_STEPS, span = 255 * (C.FROST_HIGH - C.FROST_LOW) * fk / WASH_STEPS;
  const autumn = 255 * C.AUTUMN_ALPHA * ak / WASH_STEPS, under = C.FROST_UNDER_WOOD, min = C.FOREST_MARK_MIN;
  for (let y = y0; y <= y1; y++) {
    if (built[y]) continue;
    built[y] = 1;
    for (let i = y * size, e = i + size; i < e; i++) {
      const cv = cover ? cover[i] : 0, h = (height[i] - f0) * hk, aa = cv >= min ? autumn * cv : 0;
      const fa = (lo + span * (h < 0 ? 0 : h > 1 ? 1 : h)) * (1 - under * cv);
      u32[i] = aa > fa ? (pt[i] ? RW : AW)[(aa + 0.5) | 0] : FW[(fa + 0.5) | 0];
    }
  }
  return u32;
}

// § snow (Snowmelt 1): a survey sheet's snowfield, paper white from SNOW_ALPHA[0] at the edge to [1] where SNOW_FULL
// deep, with a blue dot every SNOW_DOT_EVERY cells (rows offset by half, so the dots lie in a quincunx).
let snowWhite = null, snowDot = 0;
export function snowWord(s, x, y) {
  if (!snowWhite) { snowWhite = Uint32Array.from({ length: 256 }, (_, a) => word(C.SNOW_WHITE, a)); snowDot = word(C.SNOW_DOT, Math.round(C.SNOW_DOT[3] * 255)); }
  const e = C.SNOW_DOT_EVERY, h = e >> 1;
  if (y % e === 0 && (x + ((y / e) & 1) * h) % e === 0) return snowDot;
  const k = s >= C.SNOW_FULL ? 1 : (s - C.SNOW_SHOW) / (C.SNOW_FULL - C.SNOW_SHOW);
  return snowWhite[(255 * (C.SNOW_ALPHA[0] + (C.SNOW_ALPHA[1] - C.SNOW_ALPHA[0]) * k) + 0.5) | 0];
}

// Fill `img` (ImageData, size²) from depth and flow. Transparent where the land is dry, unless `look` ({ spring, autumn,
// frost } from render/seasons.js, with the land's `height` and the woods' `cover`) puts a season's wash there. Spring's
// green follows the water shown, so it is worked out here each repaint (one test a dry cell), not cached with the wash.
// Only rows y0..y1 are filled (all by default): main.js repaints the sheet in bands, one a frame. With `look.wet`
// (sim/wetland.js), a wetland's dry ground takes the marsh's faint blue-green wash (MARSH_WASH) in every season.
// With `look.snow` (sim/snow.js, Snowmelt 1), dry land under snow is paper white, stippled blue (snowWord).
export function renderWater(img, size, depth, flow, look = null, y0 = 0, y1 = size - 1) {
  const px = img.data, show = C.WATER_SHOW, deep = C.WATER_DEEP, rf = C.RIVER_FLOW, full = C.RIVER_FULL;
  const frost = look ? look.frost : 0, ice = frost * C.ICE_MIX;
  const wash = look && look.height && (look.autumn > 0 || frost > 0) ? seasonWash(look, size, y0, y1) : null;
  const spring = look && look.spring > 0 ? look.spring : 0, damp = C.OVERLAY_DAMP, gk = 1 / (show - damp);
  const g0 = 255 * C.SPRING_LOW * spring, gs = 255 * (C.SPRING_HIGH - C.SPRING_LOW) * spring;
  const wet = look && look.wet, mw = wet && (marshWord || (marshWord = word(C.MARSH_WASH, Math.round(C.MARSH_WASH[3] * 255))));
  const snow = look && look.snow, sShow = C.SNOW_SHOW;
  const out = (wash || spring || wet || snow) && new Uint32Array(px.buffer, px.byteOffset, size * size);
  for (let y = y0; y <= y1; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, o = i * 4, d = depth[i], f = flow[i];
      let a = 0, c = LAKE, lake = false;
      if (d > show) {
        // The shore is inked as a smooth line over the wash (render/shores.js, Build 37), no longer a darker pixel edge.
        a = 0.55 + 0.3 * Math.min(1, (d - show) / (deep - show));
        lake = true;
      }
      if (f > rf) {
        const k = Math.min(1, (f - rf) / (full - rf)), ra = RIVER_BED[0] + RIVER_BED[1] * k; // a soft bed under the river line (render/rivers.js)
        if (ra > a || d <= show) { c = RIVER; a = Math.max(a, ra); lake = false; }
      }
      if (a === 0) { // dry land: snow, the marsh's wash on a wetland, spring green where it is damp, else the season's wash, if any
        if (snow && snow[i] > sShow) { out[i] = snowWord(snow[i], x, y); continue; }
        if (wet && isWet(wet[i])) { out[i] = mw; continue; }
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
export const STEPS = [[150, 178, 196, 0.5], [86, 132, 178, 0.82], [36, 74, 128, 0.92]];
export function depthStep(d) { return d > C.OVERLAY_DEEP ? 3 : d > C.WATER_SHOW ? 2 : d > C.OVERLAY_DAMP ? 1 : 0; }
export function renderDepthSheet(img, size, depth, y0 = 0, y1 = size - 1) {
  const px = img.data;
  for (let i = y0 * size; i < (y1 + 1) * size; i++) {
    const s = depthStep(depth[i]), o = i * 4;
    if (!s) { px[o + 3] = 0; continue; }
    const c = STEPS[s - 1];
    px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = Math.round(c[3] * 255);
  }
  return img;
}

// § damaged box (Build 34): the box of pixels in rows r0..r1 where a freshly painted sheet (RGBA bytes) differs from
// `drawn` (32-bit words, as last copied to the canvas), or null. `drawn` is brought up to date, so the next call compares
// with this one.
export function changedBox(data, drawn, size, r0 = 0, r1 = size - 1) {
  const px = new Uint32Array(data.buffer, data.byteOffset, size * size);
  let x0 = size, y0 = -1, x1 = -1, y1 = -1;
  for (let y = r0, i = r0 * size; y <= r1; y++) {
    let a = -1, b = -1;
    for (let x = 0; x < size; x++, i++) if (px[i] !== drawn[i]) { if (a < 0) a = x; b = x; drawn[i] = px[i]; }
    if (a < 0) continue;
    if (y0 < 0) y0 = y;
    y1 = y; if (a < x0) x0 = a; if (b > x1) x1 = b;
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}
