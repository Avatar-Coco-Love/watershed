// The terrain is pure and seeded (D-202): same seed, same valley; different seeds differ; values stay in range.
async function run() {
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const a = makeTerrain(7, 64), b = makeTerrain(7, 64), c = makeTerrain(8, 64);
  check('same seed gives the same heightmap', a.height.every((v, i) => v === b.height[i]));
  check('different seeds give different heightmaps', a.height.some((v, i) => v !== c.height[i]));
  let lo = 1, hi = 0; for (const v of a.height) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  check('heights stay within 0..1 and use the range', lo >= 0 && hi <= 1 && hi - lo > 0.3, `min ${lo.toFixed(2)} max ${hi.toFixed(2)}`);
  // The valley: the middle third of each row should sit lower than its edges, on average, over many seeds.
  let lower = 0;
  for (let s = 1; s <= 20; s++) {
    const t = makeTerrain(s, 64), n = 64; let mid = 0, edge = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = t.height[y * n + x];
      if (x > n * 0.4 && x < n * 0.6) mid += v; else if (x < n * 0.1 || x > n * 0.9) edge += v;
    }
    if (mid / (n * n * 0.2) < edge / (n * n * 0.2)) lower++;
  }
  check('a valley runs down the middle (20 seeds)', lower >= 18, `${lower}/20 seeds`);
  return out;
}
module.exports = { run };
