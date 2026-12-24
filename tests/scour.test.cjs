// Links 2 (Build 79, systems/links.md B, D-255): floods scour the beds. In a wet year a fast river's bed soil travels on
// down to where the water slows, or out at the mouth; rock never moves, soil is kept exactly, an ordinary year and a slow
// stream change nothing, and any batching gives the same valley. Each fails on 0.3.78 (no scourBeds).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const S = await import('../src/sim/soil.js');
  const { scourBeds } = await import('../src/sim/scour.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const SS = C.WATER_STEPS_PER_SEASON, F = C.SCOUR_FLOW * C.RIVER_FLOW;

  // § a straight river down a 16² valley: columns 6 to 9 run fast south, a slack pool at rows 10 to 11
  const n = 16, N = n * n;
  const valley = () => {
    const w = W.makeWater(n), height = new Float32Array(N).fill(0.5), soil = { depth: new Float32Array(N).fill(0.01) };
    for (let i = 0; i < N; i++) { const x = i % n; if (x >= 6 && x <= 9) w.fy[i] = 2 * F; }
    return { w, height, soil };
  };
  const sum = a => a.reduce((s, v) => s + v, 0);
  {
    const v = valley(), h0 = v.height.slice(), s0 = sum(v.soil.depth);
    const moved = scourBeds(v.soil, v.height, v.w, 2, SS);
    check('a wet spring moves bed soil down a fast river', moved > 0 && v.soil.depth[6] < 0.01, `moved ${moved.toExponential(2)}`);
    check('... out at the open mouth (none settles on the fast beds)', v.w.scourOut > 0 && Math.abs(v.w.scourOut - moved) < 1e-9);
    check('soil is kept exactly: what the beds lose is what left at the mouth', Math.abs(s0 - sum(v.soil.depth) - v.w.scourOut) < 1e-6);
    check('the land falls by exactly the soil it lost (rock untouched)', v.height.every((h, i) => Math.abs((h0[i] - h) - (0.01 - v.soil.depth[i])) < 1e-7));
    check('banks beside the river keep their soil', [0, 5, 10, 15].every(x => v.soil.depth[3 * n + x] === Math.fround(0.01)));
  }
  {
    const v = valley(); for (let y = 10; y <= 11; y++) for (let x = 6; x <= 9; x++) { const i = y * n + x; v.w.fy[i] = 0.5 * C.RIVER_FLOW; v.w.depth[i] = 0.04; v.height[i] = 0.48; } // a slack pool across the river, room in it (Build 124)
    const above = 9 * n + 7, pool = 10 * n + 7;
    scourBeds(v.soil, v.height, v.w, 2, SS);
    check('the soil settles where the water slows (the pool gains, the reach above loses)', v.soil.depth[pool] > 0.01 + 0.005 && v.soil.depth[above] < 0.01);
    check('... and nothing below the pool comes from above it', v.soil.depth[12 * n + 7] < 0.01);
    const d = valley(); for (let i = 0; i < N; i++) { d.w.fy[i] = 0; const x = i % n, y = (i - x) / n; if (x === y || x === y + 1) { d.w.fx[i] = 1.4 * F; d.w.fy[i] = 1.4 * F; } }
    const s0 = sum(d.soil.depth); scourBeds(d.soil, d.height, d.w, 2, SS);
    check('a diagonal river carries its soil down its channel, not onto its banks', d.w.scourOut > 0 && Math.abs(s0 - sum(d.soil.depth) - d.w.scourOut) < 1e-6 && d.soil.depth.every((v, i) => { const x = i % n, y = (i - x) / n; return x === y || x === y + 1 || v === Math.fround(0.01); }));
  }
  {
    const v = valley(), d0 = v.soil.depth.slice();
    check('an ordinary year (no extra rain) scours nothing', scourBeds(v.soil, v.height, v.w, 0, SS) === 0 && v.soil.depth.every((d, i) => d === d0[i]));
    const s = valley(); for (let i = 0; i < N; i++) s.w.fy[i] *= 0.4; // a stream under SCOUR_FLOW
    check('a slow stream keeps its bed', scourBeds(s.soil, s.height, s.w, 2, SS) === 0);
    const r = valley(); r.soil.depth.fill(0);
    check('a bare rock bed loses nothing', scourBeds(r.soil, r.height, r.w, 2, SS) === 0 && r.height.every(h => h === 0.5));
  }
  {
    const v = valley(); for (let i = 0; i < N; i++) if (v.w.fy[i]) { v.w.fx[i] = 2 * F; v.w.fy[i] = 0; } // runs east into the closed wall
    const s0 = sum(v.soil.depth); scourBeds(v.soil, v.height, v.w, 2, SS);
    check('against a closed edge the soil stays in the valley', Math.abs(sum(v.soil.depth) - s0) < 1e-6 && !(v.w.scourOut > 0));
    const l = valley(); for (let i = 0; i < N; i++) l.w.fy[i] = 0;
    l.w.fx[5 * n + 5] = 2 * F; l.w.fy[5 * n + 6] = 2 * F; l.w.fx[6 * n + 6] = -2 * F; l.w.fy[6 * n + 5] = -2 * F; // a loop
    const t0 = sum(l.soil.depth); scourBeds(l.soil, l.height, l.w, 2, SS);
    check('a loop in the flow ends, and keeps its soil', Math.abs(sum(l.soil.depth) - t0) < 1e-6);
  }
  // § in the valley: a wet year lowers the fast beds, any batching gives the same land, and SCOUR_RATE 0 is as before
  {
    const seed = 3, sz = 48, Y = 4 * SS;
    let wet = -1; const { isWetYear } = await import('../src/sim/weather.js');
    for (let y = C.FLOOD_FIRST_YEAR; y < 60 && wet < 0; y++) if (isWetYear(seed, y)) wet = y;
    const ta = makeTerrain(seed, sz), wa = W.makeWater(sz, seed), sa = S.makeSoil(ta.height, sz);
    W.advanceWater(wa, ta.height, (wet + 1) * Y + 7, true, sa, null);
    check('a real valley\'s wet year scours its fast beds', wa.scoured > 0, `Year ${wet + 1}, moved ${(wa.scoured || 0).toExponential(2)}`);
    const tb = makeTerrain(seed, sz), wb = W.makeWater(sz, seed), sb = S.makeSoil(tb.height, sz);
    for (let i = 0; wb.steps < wa.steps; i++) W.advanceWater(wb, tb.height, Math.min(wa.steps - wb.steps, 1 + (i * 13) % 41), true, sb, null);
    check('the same steps in any batches give the same land and soil (every speed alike)', tb.height.every((h, i) => h === ta.height[i]) && sb.depth.every((d, i) => d === sa.depth[i]));
    check('SCOUR_RATE and SCOUR_FLOW are in config (a share; fast rivers only)', C.SCOUR_RATE > 0 && C.SCOUR_RATE <= 1 && C.SCOUR_FLOW >= 1);
  }
  return out;
}
module.exports = { run };
