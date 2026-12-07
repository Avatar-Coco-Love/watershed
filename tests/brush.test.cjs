// The terrain brush (terrain toy, M0): soft, local, clamped, and pure.
async function run() {
  const { makeTerrain, applyBrush } = await import('../src/sim/terrain.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const t = makeTerrain(5, 64), before = Float32Array.from(t.height);
  const at = (x, y) => y * 64 + x;
  const rect = applyBrush(t, 32, 32, 8, 0.1);
  const dc = t.height[at(32, 32)] - before[at(32, 32)], de = t.height[at(37, 32)] - before[at(37, 32)];
  check('raising lifts the centre by the full amount', Math.abs(dc - 0.1) < 1e-4 || t.height[at(32, 32)] === 1, dc.toFixed(4));
  check('the brush is soft: the edge rises less than the centre', de > 0 && de < dc, `centre ${dc.toFixed(3)} edge ${de.toFixed(3)}`);
  let outside = 0;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++)
    if (Math.hypot(x - 32, y - 32) >= 8 && t.height[at(x, y)] !== before[at(x, y)]) outside++;
  check('cells outside the radius are untouched', outside === 0, `${outside} changed`);
  check('it reports the changed area', rect && rect.x0 <= 25 && rect.x1 >= 39 && rect.y0 <= 25 && rect.y1 >= 39, JSON.stringify(rect));
  applyBrush(t, 32, 32, 8, -0.1);
  check('lowering by the same amount undoes it', t.height.every((v, i) => Math.abs(v - before[i]) < 1e-5 || v === 0 || v === 1));
  for (let k = 0; k < 40; k++) applyBrush(t, 10, 10, 6, 0.2), applyBrush(t, 50, 50, 6, -0.2);
  let lo = 1, hi = 0; for (const v of t.height) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  check('heights stay within 0..1 however hard you push', lo >= 0 && hi <= 1 && hi === 1 && lo === 0, `${lo} ${hi}`);
  check('a brush off the map changes nothing', applyBrush(t, -50, -50, 6, 0.2) === null);
  check('a brush at the map edge does not wrap', (() => {
    const u = makeTerrain(5, 64), b = Float32Array.from(u.height); applyBrush(u, 0, 32, 6, 0.1);
    return u.height[at(63, 32)] === b[at(63, 32)] && u.height[at(0, 32)] > b[at(0, 32)];
  })());
  return out;
}
module.exports = { run };
