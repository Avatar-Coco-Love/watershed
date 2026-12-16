// The plain `fishRings` and `salmonWay`, word for word as Build 95 left them (before Build 96 cut their whole-map loops,
// systems/upkeep.md § Build 96): every try climbs from the whole way and counts its gain over the whole map. Kept as the
// reference the fast one must match list for list (tests/ringspeed.test.cjs) and timed against (tools/ring-time.cjs).
// Not used by the game.
async function load() {
  const C = await import('../src/config.js');
  const { isWet } = await import('../src/sim/wetland.js');
  const { damCells, belowDam } = await import('../src/sim/beaver.js');
  const { gravelBed } = await import('../src/sim/salmon.js');
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], FLAT = 1e-4;
  function salmonWay(water, height, forest = null, open = C.OPEN_EDGES, leap = C.SALMON_LEAP, from = null, root = null) {
    const { size, depth, fx, fy } = water, n = size * size, way = new Uint8Array(n), wet = forest && forest.wet;
    const inv = forest && forest.fishInvite >= 0 && forest.fishInvite < n ? forest.fishInvite : -1;
    const r2 = C.RIVER_FLOW * C.RIVER_FLOW;
    const holds = i => depth[i] > C.WATER_SHOW || fx[i] * fx[i] + fy[i] * fy[i] > r2 || (wet && isWet(wet[i]));
    const dam = new Uint8Array(n), b = (forest && forest.beavers) || [];
    for (let q = 0; q < b.length; q += 3) { for (const c of damCells(size, b[q], b[q + 2])) dam[c] = 1; dam[belowDam(size, b[q], b[q + 2])] = 1; }
    const stack = [];
    const seed = i => { if (!way[i] && holds(i)) { way[i] = 1; stack.push(i); } };
    if (from) for (let i = 0; i < n; i++) { if (from[i]) { way[i] = 1; stack.push(i); if (root) root[i] = i; } }
    else for (let k = 0; k < size; k++) {
      if (open.bottom) seed((size - 1) * size + k);
      if (open.top) seed(k);
      if (open.left) seed(k * size);
      if (open.right) seed(k * size + size - 1);
    }
    while (stack.length) {
      const i = stack.pop(), x = i % size, y = (i - x) / size, s = height[i] + depth[i];
      if (i === inv) { const R = C.SALMON_NEAR; // the invited ring: the water near it joins the way
        for (let Y = Math.max(0, y - R); Y <= Math.min(size - 1, y + R); Y++) for (let X = Math.max(0, x - R); X <= Math.min(size - 1, x + R); X++) {
          const j = Y * size + X; if (!way[j] && holds(j)) { way[j] = 1; stack.push(j); if (root) root[j] = root[i]; } } }
      for (let d = 0; d < 4; d++) {
        const X = x + DX[d], Y = y + DY[d];
        if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
        const j = Y * size + X;
        if (way[j] || !holds(j)) continue;
        const up = height[j] + depth[j] - s;
        if (up < -FLAT || up > leap + (dam[i] || dam[j] ? C.BEAVER_DAM : 0)) continue;
        way[j] = 1; stack.push(j); if (root) root[j] = root[i];
      }
    }
    return way;
  }

  function fishRings(forest, soil, height, water) {
    const { size, depth, fx, fy } = water, n = size * size, bare = { ...forest, fishInvite: -1 }, way = salmonWay(water, height, bare);
    const r2 = C.RIVER_FLOW * C.RIVER_FLOW, wet = forest.wet;
    const holds = i => depth[i] > C.WATER_SHOW || fx[i] * fx[i] + fy[i] * fy[i] > r2 || (wet && isWet(wet[i]));
    const prio = new Map(), bump = (c, v) => prio.set(c, Math.max(prio.get(c) || 0, v));
    const root = new Int32Array(n).fill(-1), wide = salmonWay(water, height, bare, C.OPEN_EDGES, C.SALMON_STEP, way, root);
    const above = new Map();
    for (let i = 0; i < n; i++) if (wide[i] && !way[i] && gravelBed(water, soil, forest, i)) above.set(root[i], (above.get(root[i]) || 0) + 1);
    for (const [c, k] of above) bump(c, k);
    // (b) patches of water off the way: label them, then each way cell looks SALMON_NEAR round it for one.
    const patch = new Int32Array(n).fill(-1), sizes = [], stack = [];
    for (let i = 0; i < n; i++) {
      if (way[i] || patch[i] >= 0 || !holds(i)) continue;
      const id = sizes.length; let k = 0; patch[i] = id; stack.push(i);
      while (stack.length) {
        const c = stack.pop(), x = c % size, y = (c - x) / size; k++;
        for (let d = 0; d < 4; d++) {
          const X = x + DX[d], Y = y + DY[d], j = Y * size + X;
          if (X >= 0 && Y >= 0 && X < size && Y < size && patch[j] < 0 && !way[j] && holds(j)) { patch[j] = id; stack.push(j); }
        }
      }
      sizes.push(k);
    }
    if (sizes.length) {
      const site = new Int32Array(sizes.length).fill(-1), best = new Float64Array(sizes.length).fill(Infinity), R = C.SALMON_NEAR;
      for (let i = 0; i < n; i++) {
        if (!way[i]) continue;
        const x = i % size, y = (i - x) / size;
        for (let Y = Math.max(0, y - R); Y <= Math.min(size - 1, y + R); Y++) for (let X = Math.max(0, x - R); X <= Math.min(size - 1, x + R); X++) {
          const p = patch[Y * size + X], d = (X - x) * (X - x) + (Y - y) * (Y - y);
          if (p >= 0 && d < best[p]) { best[p] = d; site[p] = i; }
        }
      }
      for (let p = 0; p < sizes.length; p++) if (site[p] >= 0) bump(site[p], sizes[p]);
    }
    const tried = [...prio.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, C.SALMON_RING_TRY), gains = [];
    for (const [c] of tried) {
      const more = salmonWay(water, height, { ...bare, fishInvite: c }, C.OPEN_EDGES, C.SALMON_LEAP, way);
      let gain = 0;
      for (let i = 0; i < n; i++) if (more[i] && !way[i] && gravelBed(water, soil, forest, i)) gain++;
      if (gain >= C.SALMON_RING_GAIN) gains.push([c, gain]);
    }
    gains.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    const out = [], A2 = C.SALMON_RING_APART ** 2, inv = forest.fishInvite;
    if (inv >= 0 && gains.some(([c]) => c === inv)) out.push(inv);
    for (const [c] of gains) {
      if (out.length >= C.SALMON_RINGS) break;
      const x = c % size, y = (c - x) / size;
      if (out.every(o => (o % size - x) ** 2 + (Math.floor(o / size) - y) ** 2 >= A2)) out.push(c);
    }
    return out;
  }
  return { salmonWay, fishRings };
}
module.exports = { load };
// A valley run headless to each autumn, for the test and the timing tool: the `streamside` bot of tools/salmon-run.cjs
// (5 dabs a year on stream cells in the first 30 years) that invites salmon to the first red ring every 7th year (to
// the next ring along on each try, so the invite moves). `at(state, year)` is called just before the autumn step
// (the one that works out the run and the rings), `after(state, year)` just after it. Each year's autumn step, the
// ordinary step after it and the step that starts winter (an ordinary season's end) are timed, in `ms`.
async function autumns(seed, size, years, at, after) {
  const C = await import('../src/config.js'), W = await import('../src/sim/water.js'), S = await import('../src/sim/soil.js');
  const Fo = await import('../src/sim/forest.js'), { rand01 } = await import('../src/sim/rng.js'), { makeTerrain } = await import('../src/sim/terrain.js');
  const n = size * size, SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const st = { height: t.height, water: w, soil, forest: fo };
  const plant = k => { for (let a = 0; a < 200; a++) { const i = Math.floor(rand01(seed, 990, k, a) * n);
    if (W.flowAt(w, i) > C.RIVER_FLOW) { Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16 * size / 256, C.PLANT_RATE); return; } } };
  const ms = { plain: [], winter: [], autumn: [] }, timed = (k, f) => { const t = process.hrtime.bigint(); f(); ms[k].push(Number(process.hrtime.bigint() - t) / 1e6); };
  const go = k => W.advanceWater(w, st.height, k, true, soil, fo);
  for (let y = 0; y < years; y++) {
    if (y < 30) for (let s = 0; s < 5; s++) plant(y * 5 + s);
    if (y % 7 === 6) fo.fishInvite = fo.fishRings.length ? fo.fishRings[(y / 7 | 0) % fo.fishRings.length] : -1;
    go(2 * SS - 1);
    if (at) at(st, y);
    timed('autumn', () => go(1));
    if (after) after(st, y);
    timed('plain', () => go(1)); go(SS - 2); timed('winter', () => go(1)); go(SS);
  }
  return { ...st, ms }; // ms: each year's step that starts autumn, the one after it, and the one that starts winter
}
module.exports.autumns = autumns;
