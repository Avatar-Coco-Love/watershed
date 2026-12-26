// The map's signs (systems/happenings.md § Build 134, D-314): a key to the Map sheet for How to play. Each sign is a patch of
// made-up land SIDE cells wide, drawn by the map's own code in the map's order (land, water, lines, marks), so a changed
// mark changes here too. Nothing is drawn before the page first opens (ui/help.js). Which signs, their order and words are
// Claude-led; change any with one line.
import * as C from '../config.js';
import { renderMapImage } from './map.js';
import { renderWater } from './water.js';
import { makeContours, drawContours } from './contours.js';
import { makeShores, setWater, drawShores } from './shores.js';
import { drawSmoke, drawTrees } from './forest.js';
import { BEAVER_BOX, drawBeaver, markZ } from './beaver.js';

export const SIGN_W = 44, SIGN_H = 30; // CSS px: a salmon ring just fits
const SIDE = 26, K = 2;               // cells a patch side, CSS px a cell: a little closer than the whole valley on a phone
const VIEW = { x: (SIGN_W - SIDE * K) / 2, y: (SIGN_H - SIDE * K) / 2, side: SIDE * K }, MID = SIDE / 2; // it runs past the sign's edges

// § patches. `p` is flat low land, dry and bare, until a sign fills it in; `each(f)` calls f(cell, x, y).
const cell = (x, y) => y * SIDE + x;
const each = f => { for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) f(cell(x, y), x, y); };
function patch() {
  const n = SIDE * SIDE, a = () => new Float32Array(n);
  return { height: a().fill(0.15), depth: a(), flow: a(), fx: a(), fy: a(), snow: null,
    forest: { size: SIDE, cover: a(), burn: new Uint8Array(n), wet: new Int8Array(n), beavers: [], rings: [], fishRings: [], fishSpots: [], fishPale: [] } };
}
// A stream from the left edge to the right, `flow(x)` through its cells, `bend` cells up and down; or straight down the page at column `at`.
function brook(p, at) { for (let y = 0; y < SIDE; y++) { const i = cell(at, y); p.flow[i] = p.fy[i] = 0.003; } }
function stream(p, flow, bend = 0) {
  const row = x => Math.round(MID + bend * Math.sin(x / SIDE * Math.PI * 2));
  for (let x = 0; x < SIDE; x++) {
    const i = cell(x, row(x)), dy = row(x + 1) - row(x), d = Math.hypot(1, dy);
    p.flow[i] = flow(x); p.fx[i] = flow(x) / d; p.fy[i] = flow(x) * dy / d;
  }
}
function lake(p, rx, ry) { each((i, x, y) => { p.depth[i] = Math.max(0, 0.06 * (1 - ((x - MID + 0.5) / rx) ** 2 - ((y - MID + 0.5) / ry) ** 2)); }); }

// § the signs: [id, words (under 40 letters), what lies on the patch, what is drawn over it].
export const SIGNS = [
  ['contour', 'Contour line; every fifth is darker', p => each((i, x, y) => { p.height[i] = 0.72 - 0.0125 * Math.hypot(x, (y - 20) * 1.3); })],
  ['river', 'River, wider with more water', p => stream(p, x => C.RIVER_LINE.min * 1.1 + (C.RIVER_LINE.top - C.RIVER_LINE.min) * x / SIDE, 3)],
  ['lake', 'Lake or pond', p => lake(p, 9, 5.5)],
  ['marsh', 'Marsh: soaked ground', p => p.forest.wet.fill(C.WETLAND_YEARS)],
  ['snow', 'Snow: it melts in spring', p => { p.snow = new Float32Array(SIDE * SIDE).fill(C.SNOW_FULL); }],
  ['trees', 'Trees: small when young', p => each((i, x) => { p.forest.cover[i] = x < MID ? 0.2 : 1; })],
  ['fire', 'Fire', p => each((i, x, y) => { if (Math.hypot(x - MID, y - MID) < 6) p.forest.burn[i] = 1; })],
  ['stumps', 'Burnt stumps, where a fire went', p => p.forest.burn.fill(2)],
  ['dam', 'Beaver dam and lodge', p => { brook(p, 16); p.forest.beavers = [cell(16, 15), 1, 1 | 1 << 2 | 1 << 5]; }],
  ['beaver', 'Beaver: it stays near its dam', p => lake(p, 40, 40), beaver],
  ['salmon', 'Salmon, paler in poor water', p => { lake(p, 40, 40); p.forest.fishSpots = [cell(7, 10), cell(18, 14)]; p.forest.fishPale = [cell(18, 14)]; }],
  ['brown', 'Beavers can come here: tap Animals', p => { stream(p, () => 0.003); p.forest.rings = [cell(MID, MID)]; }],
  ['red', 'Salmon can climb here: tap Animals', p => { stream(p, () => 0.003); p.forest.fishRings = [cell(MID, MID)]; }],
];
// The beaver swims on a layer of its own (ui/swim.js): the same picture, at the same size.
function beaver(ctx) {
  const u = 1.25 * markZ(K);
  ctx.translate(SIGN_W / 2 + (BEAVER_BOX.w / 2 - 12) * u / 2, SIGN_H / 2); ctx.scale(u, u); drawBeaver(ctx, true);
}

// § drawing, as ui/sheets.js and render/frame.js draw the map: the land and its water, a pixel a cell, scaled up; then
// smoke, contours, rivers and shores, trees and marks. Returns how many signs were drawn.
export function drawSign(canvas, [, , fill, over]) {
  const p = patch(), sheet = document.createElement('canvas'), land = document.createElement('canvas'), d = Math.min(window.devicePixelRatio || 1, 2);
  fill(p);
  sheet.width = sheet.height = land.width = land.height = SIDE;
  const terrain = { size: SIDE, height: p.height }, sheetCtx = sheet.getContext('2d');
  land.getContext('2d').putImageData(renderMapImage(terrain), 0, 0); sheetCtx.drawImage(land, 0, 0);
  land.getContext('2d').putImageData(renderWater(new ImageData(SIDE, SIDE), SIDE, p.depth, p.flow, { spring: 0, autumn: 0, frost: 0, wet: p.forest.wet, snow: p.snow }), 0, 0);
  sheetCtx.drawImage(land, 0, 0);
  canvas.width = Math.round(SIGN_W * d); canvas.height = Math.round(SIGN_H * d);
  const ctx = canvas.getContext('2d'), box = [0, 0, SIGN_W, SIGN_H];
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.drawImage(sheet, VIEW.x, VIEW.y, VIEW.side, VIEW.side);
  drawSmoke(ctx, p.forest, VIEW, ...box);
  drawContours(ctx, makeContours(terrain), VIEW, ...box);
  const shores = makeShores(SIDE); setWater(shores, p); drawShores(ctx, shores, VIEW, ...box);
  drawTrees(ctx, p.forest, p.depth, VIEW, ...box);
  if (over) over(ctx);
}
