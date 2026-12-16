// Draws the time-lapse (systems/timelapse.md, Build 87): a frame as the map is drawn, and the share picture. A frame
// (sim/lapse.js) is drawn one pixel a block, then scaled up smoothly: the map's height tints and hill shade, woods as a
// green wash by their step, open water and rivers in the map's blues, wetland a darker green, bare rock pale. No
// contours in frames (64² lines jitter). Claude-led look picks; change any with one line.
import * as C from '../config.js';
import { tint, renderMapImage } from './map.js';
import { renderWater } from './water.js';
import { drawContours } from './contours.js';
import { drawShores } from './shores.js';
import { drawTrees } from './forest.js';
import { readFrame } from '../sim/lapse.js';

// § palette: [r, g, b, alpha]
const WOODS = [[84, 128, 70, 0.2], [62, 108, 60, 0.38], [44, 82, 52, 0.55]]; // the three woods steps
const LAKE = [86, 132, 178, 0.8], RIVER = [36, 74, 128, 0.32], MARSH = [58, 104, 84, 0.5], ROCK = [228, 224, 214, 0.55];
const SERIF = 'Georgia, "Times New Roman", serif', INK = '#3b3428', PAPER = '#e9e2cf';
// Build 89, the sheet switch: the frame's own bits as the Forest and Water sheets draw them, over the land paled toward
// paper as under an overlay sheet (OVERLAY_FADE). Forest: the woods steps strong (the Forest sheet's greens), bare rock
// and open water as that sheet's, wetland a soft green. Water: open water and rivers strong (the Water sheet's blues),
// wetland the damp step; woods and rock not drawn.
const F_WOODS = [[150, 178, 104, 0.6], [84, 128, 70, 0.8], [44, 82, 52, 0.92]], F_ROCK = [136, 132, 124, 0.55], F_WATER = [86, 132, 178, 0.85], F_MARSH = [58, 104, 84, 0.35];
const W_LAKE = [86, 132, 178, 0.88], W_RIVER = [36, 74, 128, 0.85], W_MARSH = [150, 178, 196, 0.6], PALE = [240, 236, 224];
export const SHEETS = ['map', 'forest', 'water'];
const mix = (px, o, c) => { const a = c[3]; px[o] += (c[0] - px[o]) * a; px[o + 1] += (c[1] - px[o + 1]) * a; px[o + 2] += (c[2] - px[o + 2]) * a; };

// § a frame: its bytes as an n×n image (one pixel a block)
export function frameImage(bytes, sheet = 'map') {
  const f = readFrame(bytes), n = f.n, img = new ImageData(n, n), px = img.data, s = C.SHADE_STRENGTH;
  const fade = sheet === 'map' ? 0 : C.OVERLAY_FADE;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, o = i * 4, h = f.height[i];
    const shade = 1 + ((h - f.height[y * n + Math.max(0, x - 1)]) + (h - f.height[Math.max(0, y - 1) * n + x])) * s; // the map's × 4, ÷ 4 for the 4-cell blocks
    const t = tint(h), keep = shade * (1 - fade);
    px[o] = t[0] * keep + PALE[0] * fade; px[o + 1] = t[1] * keep + PALE[1] * fade; px[o + 2] = t[2] * keep + PALE[2] * fade; px[o + 3] = 255;
    if (sheet === 'forest') {
      if (f.water[i]) mix(px, o, F_WATER);
      else if (f.woods[i]) mix(px, o, F_WOODS[f.woods[i] - 1]);
      else if (f.rock[i]) mix(px, o, F_ROCK);
      if (f.wet[i] && !f.water[i]) mix(px, o, F_MARSH);
      continue;
    }
    if (sheet === 'water') {
      if (f.wet[i]) mix(px, o, W_MARSH);
      if (f.water[i]) mix(px, o, W_LAKE); else if (f.river[i]) mix(px, o, W_RIVER);
      continue;
    }
    if (f.rock[i]) mix(px, o, ROCK);
    if (f.woods[i]) mix(px, o, WOODS[f.woods[i] - 1]);
    if (f.wet[i]) mix(px, o, MARSH);
    if (f.water[i]) mix(px, o, LAKE); else if (f.river[i]) mix(px, o, RIVER);
  }
  return img;
}
// The image on a canvas of its own, to be scaled (drawImage takes a canvas, not ImageData).
export function frameCanvas(bytes, sheet = 'map') {
  const img = frameImage(bytes, sheet), c = document.createElement('canvas');
  c.width = c.height = img.width; c.getContext('2d').putImageData(img, 0, 0);
  return c;
}
// A frame canvas scaled into a square, smoothly; `alpha` for the cross-fade.
export function drawFrame(ctx, fc, x, y, side, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(fc, x, y, side, side); ctx.restore();
}

// § the share picture (LAPSE_CARD px): the valley now at full detail in a 1000 px square (the Map sheet's own drawing:
// tints and shade, water, contours, shores and rivers, the woods' marks), a strip of earlier years under it, each
// labelled, and a footer: the sheet, the year, and the valley's facts. `o`: terrain, contours, shores, forest, water,
// strip [{ year, bytes }], seed, year, facts (a line of text). Drawn at each tap, never kept as a file.
export function drawCard(canvas, o) {
  const [W, H] = C.LAPSE_CARD, ctx = canvas.getContext('2d'), n = o.terrain.size, M = 40, T = 28, S = W - 2 * M;
  canvas.width = W; canvas.height = H;
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = n;
  const sc = sheet.getContext('2d'), land = document.createElement('canvas'); land.width = land.height = n;
  land.getContext('2d').putImageData(renderMapImage(o.terrain), 0, 0);
  sc.drawImage(land, 0, 0);
  if (o.water && o.water.depth) {
    const wimg = renderWater(new ImageData(n, n), n, o.water.depth, o.water.flow || new Float32Array(n * n), { spring: 0, autumn: 0, frost: 0, wet: o.forest.wet });
    const wc = document.createElement('canvas'); wc.width = wc.height = n; wc.getContext('2d').putImageData(wimg, 0, 0);
    sc.drawImage(wc, 0, 0);
  }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sheet, M, T, S, S);
  const view = { x: M, y: T, side: S };
  ctx.save(); ctx.beginPath(); ctx.rect(M, T, S, S); ctx.clip();
  drawContours(ctx, o.contours, view, M, T, M + S, T + S);
  if (o.shores) drawShores(ctx, o.shores, view, M, T, M + S, T + S);
  drawTrees(ctx, o.forest, o.water && o.water.depth, view, M, T, M + S, T + S);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(M - 1, T - 1, S + 2, S + 2);
  // the strip: five frames, Year 1 first
  const k = Math.max(1, o.strip.length), side = 170, gap = (S - 5 * side) / 4, top = T + S + 16;
  ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = `22px ${SERIF}`;
  const off = (S - k * side - (k - 1) * gap) / 2; // fewer than five frames sit centred
  o.strip.forEach((f, j) => {
    const x = M + off + j * (side + gap);
    drawFrame(ctx, frameCanvas(f.bytes), x, top, side);
    ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, top - 0.5, side + 1, side + 1);
    ctx.fillText('Year ' + f.year, x + side / 2, top + side + 24);
  });
  ctx.font = `italic 26px ${SERIF}`;
  ctx.fillText(`Watershed · Survey sheet No. ${o.seed} · Year ${o.year}`, W / 2, H - 58);
  ctx.font = `22px ${SERIF}`;
  ctx.fillText(o.facts, W / 2, H - 24);
  return canvas;
}
