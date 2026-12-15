// Meanders 1 (Build 64, systems/meanders.md; owner's pick Q-029 a, D-122): on gentle ground a river bend's outer bank is
// worn and the same land settles by its inner bank; soil kept exactly; steep streams and straight reaches stay put; roots
// slow the loss and undercut trees fall in; a real valley's bends move it a little and keep its land. Each fails on Build 63.
// Meanders 2 (Build 71, D-247): the river's outer edge is scoured to a pool the soil wash cannot fill (fails on Build 70).
// Build 76 (D-250): the beach cap is a trial, off by default: on, it carries soil downstream and keeps it (fails on Build 75).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const M = await import('../src/sim/meander.js');
  const W = await import('../src/sim/water.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const S = await import('../src/sim/soil.js');
  const sum = a => { let s = 0; for (const v of a) s += v; return s; };

  // § a ring of river round (16, 16), 9 cells out, 2 wide, running anticlockwise on screen: every reach is a bend whose
  // centre is the ring's middle. `lift(θ)` tilts the land along the ring (0: flat).
  const n = 32, ring = (lift = () => 0) => {
    const height = new Float64Array(n * n), fx = new Float64Array(n * n), fy = new Float64Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, dx = x - 16, dy = y - 16, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      const onRing = r >= 8 && r <= 10;
      height[i] = 0.5 + lift(th) - (onRing ? 0.005 : 0);
      if (onRing) { fx[i] = 0.004 * dy / r; fy[i] = -0.004 * dx / r; }
    }
    return { height, water: { size: n, fx, fy } };
  };
  const band = (a, lo, hi) => { let s = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - 16, y - 16); if (r > lo && r <= hi) s += a[y * n + x]; } return s; };
  const flat = ring(), h0 = flat.height.slice(), moved = M.stepMeander(flat.water, flat.height, 0.05), bank = moved - flat.water.meanderScoured;
  const d = flat.height.map((h, i) => h - h0[i]);
  check('a bend wears its outer bank (outside the ring)', band(d, 10, 12) < -0.5 * bank && bank > 0, `outer ${band(d, 10, 12).toExponential(2)}, bank ${bank.toExponential(2)}`);
  check('... and the land settles on the river by its inner bank (the ring\'s inside edge)', band(d, 7.5, 9) > 0.9 * moved, `inner ${band(d, 7.5, 9).toExponential(2)}`);
  check('... and the inner bank and the land beyond stay as they were', band(d, 0, 7.5) === 0 && band(d, 12, 99) === 0);
  check('soil is kept exactly: the bends make and lose no land', Math.abs(sum(flat.height) - sum(h0)) < 1e-12 && Math.abs(flat.water.meanderNet) < 1e-12);
  const cut = Math.min(...d);
  check('a pass never cuts a bank below the pool under the river bed', h0.every((h, i) => flat.height[i] >= 0.495 - C.MEANDER_POOL - 1e-12), `deepest cut ${cut.toExponential(2)}`);

  // § steep streams and straight reaches stay put; nothing moves without rivers or with no rate
  const steep = ring(th => 0.06 * th), s0 = steep.height.slice(); M.stepMeander(steep.water, steep.height, 0.05);
  let same = true; for (let i = 0; i < n * n; i++) { const th = Math.atan2(Math.floor(i / n) - 16, (i % n) - 16); if (Math.abs(th) < 2 && steep.height[i] !== s0[i]) same = false; }
  check('a river falling MEANDER_SLOPE a cell or more (a mountain stream) keeps its cut', same);
  const straight = { size: n, fx: new Float64Array(n * n).fill(0.004), fy: new Float64Array(n * n) }, sh = new Float64Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) sh[y * n + x] = Math.abs(y - 16) <= 1 ? 0.495 : 0.5;
  for (let i = 0; i < n * n; i++) if (sh[i] > 0.495) straight.fx[i] = 0;
  const sh0 = sh.slice(); M.stepMeander(straight, sh, 0.05);
  check('a straight reach wears no bank', sh.every((h, i) => h === sh0[i]));
  const none = ring(), n0 = none.height.slice(); M.stepMeander(none.water, none.height, 0);
  check('with no rate nothing moves', none.height.every((h, i) => h === n0[i]));

  // § roots slow the loss, and undercut trees fall in; soil goes first, rock beneath at ROCK_WEAR
  const bare = ring(), wood = ring(), cover = new Float32Array(n * n).fill(1);
  const soilOf = r => S.makeSoil(Float32Array.from(r.height), n);
  const sb = soilOf(bare), sw = soilOf(wood);
  const mb = M.stepMeander(bare.water, bare.height, 0.05, sb, null, C.MEANDER_SLOPE, 0), mw = M.stepMeander(wood.water, wood.height, 0.05, sw, cover, C.MEANDER_SLOPE, 0);
  check('a closed wood on the bank loses about a tenth as much (FOREST_HOLD)', mw > 0 && Math.abs(mw / mb - (1 - C.FOREST_HOLD)) < 0.02, `${(mw / mb).toFixed(3)}`);
  check('... and loses cover as its soil goes', cover.some(c => c < 1) && cover.every(c => c >= 0 && c <= 1));
  const thin = ring(), st = soilOf(thin); st.depth.fill(0); const mt = M.stepMeander(thin.water, thin.height, 0.05, st, null, C.MEANDER_SLOPE, 0);
  check('bare rock on the bank wears at ROCK_WEAR of soil\'s pace', Math.abs(mt / mb - C.ROCK_WEAR) < 0.02, `${(mt / mb).toFixed(3)}`);
  check('the land the bank loses arrives as soil by the inner bank', Math.abs(sum(st.depth) - mt) < 1e-9, `${sum(st.depth).toExponential(3)} of ${mt.toExponential(3)}`);

  // § Meanders 2 (D-247): the river's outer edge is scoured to a pool, and the soil wash cannot fill it back in
  const pool = ring(); M.stepMeander(pool.water, pool.height, 0.05);
  check('Meanders 2: the river\'s outer edge is scoured below its bed (the pool at a bend), at most MEANDER_POOL', Math.min(...pool.height) < 0.495 - 0.5 * C.MEANDER_POOL, `deepest ${(0.495 - Math.min(...pool.height)).toExponential(2)} below`);
  const edge = (x, y) => { const r = Math.hypot(x - 16, y - 16); return r > 9.3 && r <= 10; };
  const slumped = sc => { const r = ring(); for (let i = 0; i < n * n; i++) if (edge(i % n, Math.floor(i / n))) r.height[i] += 0.003; // the bank slumped in
    M.stepMeander(r.water, r.height, 0.05, null, null, C.MEANDER_SLOPE, sc); let s = 0, k = 0;
    for (let i = 0; i < n * n; i++) if (edge(i % n, Math.floor(i / n))) { s += r.height[i]; k++; } return s / k; };
  const kept = slumped(1), filled = slumped(0);
  check('... so what slumps into the river there goes to the beach in the next pass (the wash can\'t fill the bend back in)', kept < filled - 0.001 && filled >= 0.497, `outer edge ${kept.toFixed(4)} with the scour, ${filled.toFixed(4)} without`);

  // § Build 76 (D-250): with MEANDER_BEACH on, a beach over its cap (inner bank 0.0015 above the river) sends soil on
  const low = (b) => { const r = ring(); for (let i = 0; i < n * n; i++) { const x = i % n, y = (i - x) / n; if (Math.hypot(x - 16, y - 16) < 8) r.height[i] = 0.4965; }
    const h = r.height.slice(); M.stepMeander(r.water, r.height, 0.05, null, null, C.MEANDER_SLOPE, 1, b); return [r, sum(r.height) - sum(h)]; };
  const [on, dOn] = low(1), [off] = low(0);
  check('Build 76: the beach cap (on) carries surplus soil down the river, and keeps it exactly', on.water.meanderCarried > 0 && Math.abs(dOn) < 1e-12, `carried ${(on.water.meanderCarried || 0).toExponential(2)}`);
  check('... and it ships off (D-250; Build 83 retried it, D-261): no soil carried, the bends as in Build 75', C.MEANDER_BEACH === 0 && C.MEANDER_ALONG === 0 && !off.water.meanderCarried);

  // § a real valley: rivers run, bends move soil, the land is kept and stays in 0..1; batches never change it
  const SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(2, 64), w = W.makeWater(64, 2), so = S.makeSoil(t.height, 64);
  W.advanceWater(w, t.height, 4 * SS * 15, true, so);
  check('in a valley at 64², fifteen years: the bends move soil', w.meandered > 0, `${(w.meandered || 0).toExponential(2)}`);
  check('... and make or lose no land (rounding only)', Math.abs(w.meanderNet) < 1e-6 * Math.max(1, w.meandered), `${(w.meanderNet || 0).toExponential(2)}`);
  check('... and the land stays in 0..1, never NaN', t.height.every(h => h >= 0 && h <= 1 && Number.isFinite(h)));
  return out;
}
module.exports = { run };
