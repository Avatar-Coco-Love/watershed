// Beavers 1 (Build 66, systems/beavers.md; D-123, D-241, Q-034 a as Proposed): colonies come to gentle streams with
// woods near and keep a dam of land; none without woods, on a steep stream, a big river or in a lake; spacing and the
// cap hold; the same seed gives the same colonies; the dam stands BEAVER_DAM over the bed and is topped up each year;
// water stands deeper behind it; a fire that takes every tree in reach ends the colony; the save keeps them (6 → 7);
// the dam and lodge are drawn. Each fails on Build 65 (no sim/beaver.js).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const B = await import('../src/sim/beaver.js');
  const W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js');
  const Sv = await import('../src/sim/save.js');
  const R = await import('../src/render/forest.js');

  // § a synthetic valley: N × M cells falling `fall` a cell to the south, its sides rising `side` a cell from the
  // stream down column `cx`; the stream's season-long flow `flow` × RIVER_FLOW, water `deep` on it.
  const valley = ({ N = 40, M = 40, fall = 0.002, side = 0.004, cx = 20, flow = 2, deep = 0.005 } = {}) => {
    const height = new Float32Array(N * M), water = W.makeWater(N);
    for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - fall * y + side * Math.abs(x - cx);
    for (let y = 0; y < M; y++) { water.fy[y * N + cx] = C.RIVER_FLOW * flow; water.depth[y * N + cx] = deep; }
    const forest = Fo.makeForest(N), soil = { depth: new Float32Array(N * M).fill(0.01) };
    return { N, height, water, forest, soil };
  };
  const years = (v, seed, from, to) => { let first = -1; for (let y = from; y < to; y++) { const c = B.yearBeavers(v.forest, v.soil, v.height, v.water, seed, y); if (c >= 0 && first < 0) first = y; } return first; };
  const wood = v => v.forest.cover.fill(1);

  // § where they come, and where not
  {
    const v = valley();
    check('a gentle stream cell is fit for a dam', B.streamFit(v.water, v.height, 20 * 40 + 20));
    check('no colony without woods (60 years)', years(v, 1, 0, 60) < 0 && B.colonies(v.forest) === 0);
    const firsts = [1, 2, 3, 4, 5, 6].map(s => { const w = valley(); wood(w); return years(w, s, 0, 20); });
    check('with woods by it, a ready site gets a colony within 20 years on most seeds (6 seeds)', firsts.filter(y => y >= 0).length >= 5, firsts.join(' '));
    const steep = valley({ fall: 0.01 }); wood(steep);
    check('none on a steep stream', years(steep, 1, 0, 60) < 0);
    const big = valley({ flow: C.BEAVER_FLOW * 1.5 }); wood(big);
    check(`none on a river over BEAVER_FLOW (${C.BEAVER_FLOW}× RIVER_FLOW)`, years(big, 1, 0, 60) < 0);
    const lake = valley({ deep: C.BEAVER_DEEP * 2 }); wood(lake);
    check('none in a lake', years(lake, 1, 0, 60) < 0);
    const half = valley(); half.forest.cover.fill(C.BEAVER_WOOD / 81 * 0.9);
    check('none where the wood near is just short of BEAVER_WOOD', years(half, 1, 0, 60) < 0 && B.findSites(half.water, half.height, half.forest.cover).close > 0);
  }
  // § spacing, the cap, the same seed
  {
    const many = () => { const v = valley({ N: 64, M: 64, cx: 32 }); for (const cx of [10, 54]) for (let y = 0; y < 64; y++) { v.water.fy[y * 64 + cx] = C.RIVER_FLOW * 2; v.water.depth[y * 64 + cx] = 0.005; } wood(v); return v; };
    // Every year (Beavers 2: they eat and leave, so the cap is checked as the years go, not only at the end).
    const a = many(); let most = 0, over = false, apart = true;
    for (let y = 0; y < 300; y++) {
      B.yearBeavers(a.forest, a.soil, a.height, a.water, 7, y);
      const b = a.forest.beavers, n = B.colonies(a.forest); most = Math.max(most, n); if (n > C.BEAVER_MAX) over = true;
      for (let p = 0; p < b.length; p += 3) for (let q = p + 3; q < b.length; q += 3) { const dx = b[p] % 64 - b[q] % 64, dy = Math.floor(b[p] / 64) - Math.floor(b[q] / 64); if (dx * dx + dy * dy < C.BEAVER_APART ** 2) apart = false; }
    }
    const b = a.forest.beavers;
    check(`at most BEAVER_MAX (${C.BEAVER_MAX}) colonies, each ${C.BEAVER_APART}+ cells from the others, every year`, most === C.BEAVER_MAX && !over && apart, `${most} at most: ${b.join(' ')}`);
    const c = many(); years(c, 7, 0, 300);
    check('the same seed gives the same colonies', c.forest.beavers.join() === b.join(), c.forest.beavers.join());
  }
  // § the dam: its height, the tally, topped up after a stroke, ended by fire
  {
    const v = valley(); wood(v);
    const h0 = v.height.slice(), y = years(v, 1, 0, 40), b = v.forest.beavers;
    const cells = b.length ? B.damCells(40, b[0], b[2]) : [], bed = b.length ? v.height[B.belowDam(40, b[0], b[2])] : 0;
    check('the dam runs across the stream (along the row, the stream runs south)', cells.length >= 3 && cells.every(c => Math.floor(c / 40) === Math.floor(b[0] / 40)), cells.join(' '));
    check(`the site stands BEAVER_DAM (${C.BEAVER_DAM}) over the bed below it`, Math.abs(v.height[b[0]] - bed - C.BEAVER_DAM) < 1e-6, `${(v.height[b[0]] - bed).toFixed(5)} (year ${y})`);
    let added = 0; for (let i = 0; i < h0.length; i++) added += v.height[i] - h0[i];
    check('the land a dam adds is tallied in forest.built, and laid as soil', Math.abs(added - v.forest.built) < 1e-6 && v.soil.depth[b[0]] > 0.01, `${added} vs ${v.forest.built}`);
    v.height[b[0]] -= 0.015; // a Lower stroke through the dam
    B.yearBeavers(v.forest, v.soil, v.height, v.water, 1, 100);
    check('a dam lowered by a stroke is back the next year', Math.abs(v.height[b[0]] - bed - C.BEAVER_DAM) < 1e-6);
    v.forest.cover.fill(0); // a fire took every tree in reach
    B.yearBeavers(v.forest, v.soil, v.height, v.water, 1, 101);
    check('a fire that takes every tree in reach ends the colony', B.colonies(v.forest) === 0);
  }
  // § water stands deeper behind a dam within a year (the water's own rule, rained on)
  {
    const N = 40, run = dam => {
      const v = valley({ N, flow: 0, deep: 0 }), w = W.makeWater(N);
      for (let k = 0; k < 600; k++) W.stepWater(w, v.height, 0.000005, 0, 0);
      if (dam) { v.water = w; const site = 20 * N + 20; v.forest.beavers = [site, 0, B.layDam(w, v.height, site)]; v.forest.cover.fill(1); B.yearBeavers(v.forest, v.soil, v.height, w, 1, 9999); }
      for (let k = 0; k < 4 * C.WATER_STEPS_PER_SEASON; k++) W.stepWater(w, v.height, 0.000005, 0, 0);
      return w.depth[18 * N + 20];
    };
    const plain = run(false), dammed = run(true);
    check('water stands deeper above the dam within a year', dammed > plain + C.BEAVER_DAM / 2, `${dammed.toFixed(4)} against ${plain.toFixed(4)}`);
  }
  // § the Worker's year runs it (sim/water.js): a wooded valley's stream gets a colony
  {
    const v = valley(); wood(v); v.water.seed = 3;
    const soil = { depth: new Float32Array(1600).fill(0.01), moist: new Float32Array(1600) };
    let y = 0; for (; y < 40 && !B.colonies(v.forest); y++) W.advanceWater(v.water, v.height, 4 * C.WATER_STEPS_PER_SEASON, true, soil, v.forest);
    check('a year of the valley (advanceWater) brings beavers to a ready stream', B.colonies(v.forest) > 0, `year ${y}`);
  }
  // § saved: round trip, format 6 → 7, a broken list
  {
    const N = 8, terrain = { seed: 5, size: N, height: new Float32Array(N * N).fill(0.3) }, clock = { seasons: 9, speed: 1, paused: false };
    const fo = Fo.makeForest(N); fo.beavers = [10, 4, 37, 50, 9, 2];
    const back = Sv.readSave(Sv.makeSave(terrain, clock, null, null, fo));
    check('the colonies come back from a save', back.forest && back.forest.beavers.join() === '10,4,37,50,9,2', back.forest && back.forest.beavers.join());
    check(`the save format is 7 or later (SAVE_FORMAT ${C.SAVE_FORMAT})`, C.SAVE_FORMAT >= 7 && JSON.parse(Sv.makeSave(terrain, clock, null, null, fo)).format === C.SAVE_FORMAT);
    const old = JSON.parse(Sv.makeSave(terrain, clock, null, null, fo)); old.format = 6; delete old.forest.beavers;
    const up = Sv.readSave(JSON.stringify(old));
    check('a format-6 save loads with no colonies and its trees kept', !up.error && up.forest.beavers.length === 0 && up.forest.cover.length === N * N, up.error || '');
    const bad = JSON.parse(Sv.makeSave(terrain, clock, null, null, fo)); bad.forest.beavers = [10, 4, 37, 'x', 1, 2, 999, 1, 1];
    check('a broken colony is dropped, the rest kept', Sv.readSave(JSON.stringify(bad)).forest.beavers.join() === '10,4,37');
    check('a new valley has no beavers', Fo.makeForest(N).beavers.length === 0);
  }
  // § marks: a dam of two logs and its sticks across the stream, and a lodge upstream (Build 132: render/beaver.js)
  {
    const R = await import('../src/render/beaver.js');
    const v = valley(), site = 20 * 40 + 20; v.forest.beavers = [site, 0, B.layDam(v.water, v.height, site)];
    const view = { x: 0, y: 0, side: 400 }, m = R.damMarks(v.forest, view);
    check('one dam mark per colony', m.length === 1);
    const d = m[0], len = Math.hypot(d.ex - d.ax, d.ey - d.ay);
    check('the dam bar lies across the flow (a row, the stream runs south)', Math.abs(d.ay - d.ey) < 1e-9 && len >= 8, JSON.stringify(d));
    check('the lodge sits upstream of the dam', d.ly < d.ay && d.uy > 0);
    const calls = []; const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : (...a) => calls.push(k), set: (t, k, val) => { t[k] = val; return true; } });
    const n = R.drawDams(ctx, v.forest, view, 0, 0, 400, 400);
    const sticks = Math.max(3, Math.round(len / (5 * d.z))) + 1;
    check('drawn: two logs, their sticks, one lodge with three lines, in the dam ink', n === 1 && calls.filter(c => c === 'lineTo').length === 2 + sticks + 3 && calls.includes('arc') && ctx.fillStyle === C.BEAVER_INK, calls.join(' '));
    check('nothing drawn off its box', R.drawDams(ctx, v.forest, view, 0, 0, 20, 20) === 0);
  }
  return out;
}
module.exports = { run };
