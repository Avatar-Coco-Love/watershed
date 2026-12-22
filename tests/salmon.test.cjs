// Salmon 1 (Build 68, systems/salmon.md; D-123, D-241, Q-036 a and Q-037 a as Proposed): the run climbs from the mouth
// up water that runs down to it; a step over SALMON_LEAP stops it, a beaver dam does not; gravel needs shade, little
// silt and a stony bed; no run without gravel or a way; strays start one; the young come back SALMON_RETURN years on,
// halved by a wet spring, capped by the gravel; the same seed gives the same run; the valley's autumn runs it and winter
// clears its chevrons; the Worker sends it; the save keeps it (8 → 9); chevrons point upstream, thinned on screen.
// Each fails on Build 67 (no sim/salmon.js).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const Sa = await import('../src/sim/salmon.js');
  const B = await import('../src/sim/beaver.js');
  const W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js');
  const Sv = await import('../src/sim/save.js');
  const Wx = await import('../src/sim/weather.js');
  const R = await import('../src/render/salmon.js');
  const { makeTreeWork } = await import('../src/ui/treework.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');

  // § a synthetic valley: N × N cells falling `fall` a cell to the south (the mouth, the open bottom edge), its sides
  // rising from a stream down column 20 with season-long flow `flow` × RIVER_FLOW, water `deep` on it, from row `top` down.
  const N = 40, cx = 20;
  const valley = ({ fall = 0.002, flow = 2, deep = 0.005, top = 0, bottom = N - 1, wood = true } = {}) => {
    const height = new Float32Array(N * N), water = W.makeWater(N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - fall * y + 0.004 * Math.abs(x - cx);
    for (let y = top; y <= bottom; y++) { water.fy[y * N + cx] = C.RIVER_FLOW * flow; water.depth[y * N + cx] = deep; }
    const forest = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01), siltYear: new Float32Array(N * N) };
    if (wood) forest.cover.fill(1);
    return { height, water, forest, soil };
  };
  const count = a => a.reduce((s, v) => s + (v ? 1 : 0), 0);
  const gravel = v => Sa.findGravel(v.water, v.height, v.soil, v.forest, Sa.salmonWay(v.water, v.height, v.forest)).cells.length / 2;
  const years = (v, seed, from, to) => { const runs = []; for (let y = from; y < to; y++) runs.push(Sa.yearSalmon(v.forest, v.soil, v.height, v.water, seed, y)); return runs; };

  // § the way up
  {
    const v = valley();
    check('the way climbs the whole stream from the mouth', count(Sa.salmonWay(v.water, v.height, v.forest)) === N);
    const cliff = valley(); for (let y = 0; y <= 20; y++) for (let x = 0; x < N; x++) cliff.height[y * N + x] += C.SALMON_LEAP + 0.01;
    const c = count(Sa.salmonWay(cliff.water, cliff.height, cliff.forest));
    check(`a step of water surface over SALMON_LEAP (${C.SALMON_LEAP}) stops the way`, c === N - 21, `${c} cells`);
    const site = 20 * N + cx; cliff.forest.beavers = [site, 0, B.layDam(cliff.water, cliff.height, site)];
    check('a beaver dam at the step is leapt (Q-036 a)', count(Sa.salmonWay(cliff.water, cliff.height, cliff.forest)) === N);
    const cut = valley({ bottom: 30 });
    check('no way where the stream ends before the mouth', count(Sa.salmonWay(cut.water, cut.height, cut.forest)) === 0);
    const lake = valley(); for (let y = 25; y < N; y++) lake.height[y * N + cx] += 0.01 * (y - 24); // the stream runs into a hollow
    check('no way up into water lying below its outlet (a lake with no way out)', !Sa.salmonWay(lake.water, lake.height, lake.forest)[10 * N + cx]);
  }
  // § gravel
  {
    check('a shaded, clean, stony stream on the way is gravel', gravel(valley()) === N);
    check('no gravel without shade', gravel(valley({ wood: false })) === 0);
    const sparse = valley({ wood: false }); sparse.forest.cover.fill(C.SALMON_SHADE_WOOD / 81 * 0.9);
    const enough = valley({ wood: false }); enough.forest.cover.fill(C.SALMON_SHADE_WOOD / 81 * 1.1);
    check(`shade needs wood within SALMON_SHADE (${C.SALMON_SHADE}) summing SALMON_SHADE_WOOD (${C.SALMON_SHADE_WOOD})`, gravel(sparse) === 0 && gravel(enough) > 20, `${gravel(sparse)} ${gravel(enough)}`);
    const silted = valley(); silted.soil.siltYear.fill(C.SALMON_SILT * 2);
    check('silt laid this year buries the gravel', gravel(silted) === 0);
    const soiled = valley(); soiled.soil.depth.fill(C.SALMON_SOIL * 1.5);
    check('a soil bed is no gravel', gravel(soiled) === 0);
    check(`a river over BEAVER_FLOW (${C.BEAVER_FLOW}) × RIVER_FLOW is no gravel`, gravel(valley({ flow: C.BEAVER_FLOW + 1 })) === 0);
    const g = Sa.findGravel(valley().water, valley().height, valley().soil, valley().forest, Sa.salmonWay(valley().water, valley().height, valley().forest)).cells;
    check('each gravel cell carries its upstream way (north, the stream runs south)', g.length === 2 * N && g.every((v, k) => k % 2 === 0 || v === 6));
  }
  // § the run
  {
    check('no run without gravel (no shade, 60 years)', years(valley({ wood: false }), 1, 0, 60).every(r => r === 0));
    check('no run without a way to the mouth (60 years)', years(valley({ bottom: 30 }), 1, 0, 60).every(r => r === 0));
    const firsts = [1, 2, 3, 4, 5, 6].map(s => years(valley(), s, 0, 20).findIndex(r => r > 0));
    check('strays start a run within 20 years of the gravel on most seeds (6 seeds)', firsts.filter(y => y >= 0).length >= 5, firsts.join(' '));
    check(`a stray run is SALMON_STRAY (${C.SALMON_STRAY}) fish`, firsts[0] >= 0 && years(valley(), 1, 0, 20)[firsts[0]] === C.SALMON_STRAY);
    const back = valley(); back.forest.salmon = [10, 0, 0, 0, 0];
    const r4 = Sa.yearSalmon(back.forest, back.soil, back.height, back.water, 0, 4);
    check(`the young come back SALMON_RETURN (${C.SALMON_RETURN}) years on, SALMON_GROW (${C.SALMON_GROW}) a spawner`, r4 === 10 * C.SALMON_GROW && back.forest.salmon[0] === r4 && back.forest.salmon[4] === r4, back.forest.salmon.join());
    const cap = valley(); cap.forest.salmon = [1000, 0, 0, 0, 0];
    Sa.yearSalmon(cap.forest, cap.soil, cap.height, cap.water, 0, 4);
    check(`spawners are capped at SALMON_PER_CELL (${C.SALMON_PER_CELL}) a gravel cell`, cap.forest.salmon[0] === C.SALMON_PER_CELL * N && cap.forest.salmon[4] === 3000 && Math.abs(cap.forest.share - 1) < 1e-9, cap.forest.salmon.join());
    // A wet spring the year after the eggs were laid scours SALMON_FLOOD of them.
    let seed = 0, year = 0;
    for (let s = 1; s < 50 && !seed; s++) for (let y = 8; y < 200; y++) if (Wx.isWetYear(s, y - C.SALMON_RETURN + 1) && !Wx.isWetYear(s, y + 4 - C.SALMON_RETURN + 1)) { seed = s; year = y; break; }
    const wet = valley(); wet.forest.salmon = [0, 0, 0, 0, 0]; wet.forest.salmon[year % 4] = 10;
    const rw = Sa.yearSalmon(wet.forest, wet.soil, wet.height, wet.water, seed, year);
    const dry = valley(); dry.forest.salmon = [0, 0, 0, 0, 0]; dry.forest.salmon[(year + 4) % 4] = 10;
    const rd = Sa.yearSalmon(dry.forest, dry.soil, dry.height, dry.water, seed, year + 4);
    check(`a wet spring after the spawning takes SALMON_FLOOD (${C.SALMON_FLOOD}) of the young`, rw === Math.round(30 * (1 - C.SALMON_FLOOD)) && rd === 30, `seed ${seed} year ${year}: ${rw} vs ${rd}`);
    const a = valley(), b = valley(), ra = years(a, 7, 0, 80), rb = years(b, 7, 0, 80);
    check('the same seed gives the same run', ra.join() === rb.join() && a.forest.salmon.join() === b.forest.salmon.join() && ra.some(r => r > 0), ra.slice(-8).join(' '));
    check('the run never runs away (80 years, at most GROW × PER_CELL × gravel)', ra.every(r => r >= 0 && r <= C.SALMON_GROW * C.SALMON_PER_CELL * N));
    const pond = valley(); const site = 20 * N + cx; pond.forest.beavers = [site, 0, B.layDam(pond.water, pond.height, site)];
    const p = Sa.findGravel(pond.water, pond.height, pond.soil, pond.forest, Sa.salmonWay(pond.water, pond.height, pond.forest));
    check(`a beaver pond on the run counts (SALMON_POND ${C.SALMON_POND} gravel cells)`, p.ponds === 1);
  }
  // § the valley's year runs it: in autumn only; winter clears the chevrons
  {
    const v = valley(); v.water.seed = 3; v.forest.salmon = [5, 5, 5, 5, 0];
    const SS = C.WATER_STEPS_PER_SEASON, soil = { depth: new Float32Array(N * N).fill(0.01), moist: new Float32Array(N * N) };
    // Keep the stream running while the valley's water steps (it has no rain to feed it here).
    const hold = () => { for (let y = 0; y < N; y++) { v.water.fy[y * N + cx] = C.RIVER_FLOW * 2; v.water.fx[y * N + cx] = 0; v.water.depth[y * N + cx] = 0.005; } };
    hold(); W.advanceWater(v.water, v.height, 2 * SS - 1, false, soil, v.forest); hold();
    const before = v.forest.salmon[4];
    W.advanceWater(v.water, v.height, 1, false, soil, v.forest);
    check('the run comes at the start of autumn, its chevrons with it', before === 0 && v.forest.salmon[4] === 5 * C.SALMON_GROW && v.forest.gravel.length > 0, `${before} → ${v.forest.salmon[4]}, ${v.forest.gravel.length / 2} gravel`);
    W.advanceWater(v.water, v.height, SS, false, soil, v.forest);
    check('winter clears the chevrons; the run is kept', v.forest.gravel.length === 0 && v.forest.salmon[4] === 5 * C.SALMON_GROW);
    // Audit 110 (B-023): a need named last autumn was told again on the next autumn's first frame, before its own came.
    v.forest.need = 'shade'; W.advanceWater(v.water, v.height, SS - 1, false, soil, v.forest);
    const winter = v.forest.need; W.advanceWater(v.water, v.height, 1, false, soil, v.forest);
    check('a salmon need lasts to the end of winter; spring clears it', winter === 'shade' && v.forest.need === '', `${winter} → "${v.forest.need}"`);
    check('the year\'s silt is counted for the gravel (soil.siltYear)', soil.siltYear instanceof Float32Array && soil.siltYear.length === N * N);
  }
  // § the Worker sends the run with the trees, each season
  {
    const host = makeWaterHost(), v = valley();
    host({ type: 'init', size: N, seed: 3, height: v.height, forest: { cover: v.forest.cover, age: v.forest.age, dead: v.forest.dead, salmon: [1, 2, 3, 4, 50] } });
    const r = host({ type: 'steps', n: C.LAND_SYNC_STEPS });
    check('the Worker\'s reply carries the run, its gravel and share', r.salmon && r.salmon.join() === '1,2,3,4,50' && Array.isArray(r.gravel) && typeof r.share === 'number', JSON.stringify(r.salmon));
  }
  // § saved: round trip, format 8 → 9, a broken run
  {
    const n = 8, terrain = { seed: 5, size: n, height: new Float32Array(n * n).fill(0.3) }, clock = { seasons: 9, speed: 1, paused: false };
    const fo = Fo.makeForest(n); fo.salmon = [10, 20, 30, 40, 99];
    const back = Sv.readSave(Sv.makeSave(terrain, clock, null, null, fo));
    check('the run comes back from a save', back.forest && back.forest.salmon.join() === '10,20,30,40,99', back.forest && back.forest.salmon.join());
    check(`the save format is 9 or later (SAVE_FORMAT ${C.SAVE_FORMAT})`, C.SAVE_FORMAT >= 9 && JSON.parse(Sv.makeSave(terrain, clock, null, null, fo)).format === C.SAVE_FORMAT);
    const old = JSON.parse(Sv.makeSave(terrain, clock, null, null, fo)); old.format = 8; delete old.forest.salmon;
    const up = Sv.readSave(JSON.stringify(old));
    check('a format-8 save loads with no run, its trees and beavers kept', !up.error && up.forest.salmon.join() === '0,0,0,0,0' && up.forest.cover.length === n * n && Array.isArray(up.forest.beavers), up.error || '');
    const bad = JSON.parse(Sv.makeSave(terrain, clock, null, null, fo)); bad.forest.salmon = [1, 'x', -3, 2.5];
    check('a broken run reads as none where broken', Sv.readSave(JSON.stringify(bad)).forest.salmon.join() === '1,0,0,0,0');
    check('a new valley has no run', Fo.makeForest(n).salmon.join() === '0,0,0,0,0' && Fo.makeForest(n).gravel.length === 0);
  }
  // § chevrons: none without gravel (winter), one a screen square, pointing upstream; a part run draws fewer
  {
    const v = valley(), view = { x: 0, y: 0, side: 400 };
    check('no chevrons when there is no gravel (winter)', R.chevronMarks(v.forest, view).length === 0);
    years(v, 1, 0, 1); v.forest.gravel = Sa.findGravel(v.water, v.height, v.soil, v.forest, Sa.salmonWay(v.water, v.height, v.forest)).cells; v.forest.share = 1;
    const m = R.chevronMarks(v.forest, view), k = view.side / N;
    check('a chevron points upstream (north)', m.length > 0 && m.every(c => Math.abs(c.uy + 1) < 1e-9 && Math.abs(c.ux) < 1e-9));
    check(`at most one chevron in each SALMON_SPOT_PX (${C.SALMON_SPOT_PX}) square on screen`, m.length === Math.ceil(N / Math.max(1, C.SALMON_SPOT_PX / k)) || m.length === Math.floor(N * k / C.SALMON_SPOT_PX) + 1, `${m.length} at ${k} px a cell`);
    const small = R.chevronMarks(v.forest, { x: 0, y: 0, side: 60 });
    check('zoomed out, chevrons thin out (none crowd)', small.length < m.length && small.every((c, i) => i === 0 || Math.abs(c.y - small[i - 1].y) >= C.SALMON_SPOT_PX - 1.6), small.map(c => c.y.toFixed(1)).join(' '));
    v.forest.share = 0.3;
    check('a run short of its gravel draws fewer', R.chevronMarks(v.forest, view).length < m.length);
    v.forest.share = 1;
    const calls = []; const ctx = new Proxy({}, { get: (t, q) => q in t ? t[q] : (...a) => calls.push(q), set: (t, q, val) => { t[q] = val; return true; } });
    const drawn = R.drawChevrons(ctx, v.forest, view, 0, 0, 400, 400);
    check('drawn in the salmon ink, two arms each', drawn === m.length && ctx.strokeStyle === C.SALMON_INK && calls.filter(c => c === 'lineTo').length === 2 * m.length);
  }
  // § the main thread: chevrons that came are relined; the first run in a valley is told once
  {
    const fo = Fo.makeForest(N), lines = []; let told = 0;
    const tw = makeTreeWork(fo, N, { onScreen: () => true, relines: b => lines.push(b), ran: () => told++ });
    tw.salmon([0, 0, 0, 0, 20], [5 * N + 3, 6], 1);
    check('a first run is told, and the blocks under its chevrons queued', told === 1 && tw.queue.length > 0 && tw.queue.some(b => b.x0 <= 3 && b.y0 <= 5 && b.x1 >= 3 && b.y1 >= 5));
    tw.queue.length = 0; tw.salmon([20, 0, 0, 0, 0], [], 0);
    tw.salmon([20, 0, 0, 0, 60], [5 * N + 3, 6], 1);
    check('a later run is not told again; winter\'s clearing relines', told === 1 && tw.queue.length > 0);
  }
  return out;
}
module.exports = { run };
