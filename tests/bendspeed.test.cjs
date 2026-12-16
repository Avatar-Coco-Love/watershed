// Build 93 (D-273): why bends "slowed" after Year 100. The bend speed counted the cells a river moved onto since ONE
// old course (Year 20 or 100); once the river lies a full width off it, that count stops growing, so a river moving at
// a steady speed read as slowing over a long window. Counted per 25-year window it reads steady. A synthetic river
// 3 cells wide moving 1 cell a window shows both (the windowed count fails on Build 92: tools/bend-speed.cjs is new).
const { movedCells } = require('../tools/bend-speed.cjs');
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const W = 40, H = 10, n = W * H, wide = 3;
  const mask = off => { const m = new Uint8Array(n); for (let y = 0; y < H; y++) for (let x = off; x < off + wide; x++) m[y * W + x] = 1; return m; };
  const steps = 8, start = mask(5);
  let windowed = 0;
  for (let k = 1; k <= steps; k++) { const now = mask(5 + k); windowed += movedCells(n, i => now[i] === 1, mask(5 + k - 1)); }
  const last = mask(5 + steps), fixed = movedCells(n, i => last[i] === 1, start);
  check('a river moving a cell a window: the per-window count grows with every window', windowed === steps * H, `${windowed}`);
  check('... while the count since one fixed old course stops at the river\'s width (it reads as slowing)', fixed === wide * H, `${fixed}`);
  const grow = mask(5).map((v, i) => v || (i % W === 8 ? 1 : 0));
  check('a river that only widens has not moved', movedCells(n, i => grow[i] === 1, start) === 0);
  check('only cells where ok(i) count (gentle ground)', movedCells(n, i => last[i] === 1, start, i => i % W < 9) === 0);
  return out;
}
module.exports = { run };
