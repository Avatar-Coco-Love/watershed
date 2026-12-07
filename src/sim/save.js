// Save and load one valley (D-205): pure, no DOM. A save is a JSON string; storage lives in src/ui/store.js.
import * as C from '../config.js';

// § shape (SAVE_FORMAT 1)
// { format: 1, version, seed, size, heights: base64 of Uint16 little-endian (height × 65535), clock: { seasons, speed, paused } }

// § upgrades: UPGRADES[n] turns a format-n save into format n+1. Format 1 is the first, so there are none yet.
// When the save shape changes: bump SAVE_FORMAT in config.js, add UPGRADES[old] here, and a test that loads an old save.
export const UPGRADES = {};

// § heights ↔ base64 (Uint16: steps of 1/65535, far finer than any brush stroke)
function encodeHeights(height) {
  const bytes = new Uint8Array(height.length * 2), dv = new DataView(bytes.buffer);
  for (let i = 0; i < height.length; i++) dv.setUint16(i * 2, Math.round(Math.min(1, Math.max(0, height[i])) * 65535), true);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function decodeHeights(b64, n) {
  const s = atob(b64);
  if (s.length !== n * 2) return null;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8)) / 65535;
  return out;
}

// § write
export function makeSave(terrain, clock) {
  return JSON.stringify({
    format: C.SAVE_FORMAT, version: C.VERSION, seed: terrain.seed, size: terrain.size,
    heights: encodeHeights(terrain.height),
    clock: { seasons: clock.seasons, speed: clock.speed, paused: clock.paused },
  });
}

// § read: returns { seed, size, height, clock } or { error } (never throws). Older formats are upgraded step by step;
// a save from a newer game, or a broken one, is refused so the caller starts a fresh valley instead of misreading it.
export function readSave(text, upgrades = UPGRADES, current = C.SAVE_FORMAT) {
  let s;
  try { s = JSON.parse(text); } catch (_) { return { error: 'not JSON' }; }
  if (!s || typeof s !== 'object' || !Number.isInteger(s.format)) return { error: 'no format' };
  if (s.format > current) return { error: `newer format ${s.format}` };
  while (s.format < current) {
    const up = upgrades[s.format];
    if (!up) return { error: `no upgrade from format ${s.format}` };
    try { s = up(s); } catch (_) { return { error: `upgrade from format ${s.format} failed` }; }
  }
  const size = s.size, seed = s.seed;
  if (!Number.isInteger(size) || size < 2 || !Number.isFinite(seed) || typeof s.heights !== 'string') return { error: 'bad fields' };
  let height;
  try { height = decodeHeights(s.heights, size * size); } catch (_) { height = null; }
  if (!height) return { error: 'bad heights' };
  const c = s.clock || {};
  const clock = {
    seasons: Number.isFinite(c.seasons) && c.seasons >= 0 ? c.seasons : 0,
    speed: C.SPEEDS.includes(c.speed) ? c.speed : 1,
    paused: c.paused === true,
  };
  return { seed, size, height, clock };
}
