// Wetlands 1 (sim/wetland.js, systems/wetlands.md; owner's pick Q-030 a, D-121): the soaked-years count, the looks
// that feed it, the valley finding its own wetlands, the same wetlands for any batching and in the Worker, the save
// (format 6, a format-5 save loads with none), and the marsh tufts on the map.
async function run() {
  const C = await import('../src/config.js');
  const Wt = await import('../src/sim/wetland.js');
  const W = await import('../src/sim/water.js');
  const S = await import('../src/sim/soil.js');
  const Fo = await import('../src/sim/forest.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { makeSave, readSave, UPGRADES } = await import('../src/sim/save.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const { findAllMarks } = await import('../src/render/forest.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const Y = C.WETLAND_YEARS;

  // § the count: one cell, its years soaked (s) or not (d)
  {
    const fo = { wet: new Int8Array(1) }, year = soaked => { fo.wetLooks = Uint8Array.of(soaked ? 8 : 0); fo.wetSeen = 8; Wt.yearWet(fo); return fo.wet[0]; };
    const path = 'sssddsdddssssss'.split('').map(c => year(c === 's'));
    const wet = path.map(Wt.isWet);
    check(`${Y} soaked years in a row make a wetland, not fewer`, !wet[0] && !wet[1] && wet[2], path.join());
    check('a wetland stays through fewer dry years, and one soaked year makes it whole again', wet[3] && wet[4] && path[5] === Y, path.join());
    check(`${Y} dry years in a row undo it, back to dry land at 0`, wet[6] && wet[7] && !wet[8] && path[8] === 0, path.join());
    check('a dry year resets a cell not yet wetland, and the count stops at 127', (fo.wet[0] = 2, year(false)) === 0 && (fo.wet[0] = 127, year(true)) === 127);
    fo.wet[0] = 0; fo.wetLooks = Uint8Array.of(4); fo.wetSeen = 8;
    Wt.yearWet(fo);
    check(`a year soaked at ${C.WETLAND_SHARE * 100}% of its looks counts; the looks start again`, fo.wet[0] === 1 && fo.wetSeen === 0 && fo.wetLooks[0] === 0);
  }
  // § a look: wet ground, shallow and slow water; dry ground, deep water or a river is not soaked
  {
    const fo = {}, R = C.RIVER_FLOW;
    Wt.lookWet(fo, Float32Array.of(1, 0.5, 1, 1, 1), Float32Array.of(0.004, 0.004, C.WETLAND_DEEP * 2, 0.004, 0.004),
      Float32Array.of(0, 0, 0, R * 2, R * 0.5), Float32Array.of(0, 0, 0, 0, 0));
    check('a look counts soaked ground under shallow, slow water only', fo.wetLooks.join() === '1,0,0,0,1' && fo.wetSeen === 1, fo.wetLooks.join());
  }
  // § a valley finds its own wetlands (128², 12 years, no one playing), on wet flats, not under rivers or deep lakes
  const M = 128, seed = 1, YS = 4 * C.WATER_STEPS_PER_SEASON;
  const valley = () => { const t = makeTerrain(seed, M), w = W.makeWater(M, seed), soil = S.makeSoil(t.height, M), fo = Fo.makeForest(M); return { t, w, soil, fo }; };
  const a = valley(); W.advanceWater(a.w, a.t.height, 12 * YS, true, a.soil, a.fo);
  const k = Wt.countWet(a.fo.wet), share = k / (M * M);
  let rivers = 0; for (let i = 0; i < M * M; i++) if (Wt.isWet(a.fo.wet[i]) && W.flowAt(a.w, i) > C.RIVER_FLOW * 2) rivers++;
  check('a 128² valley has wetland on 0.5 to 8% of its cells by Year 12', share > 0.005 && share < 0.08, `${(share * 100).toFixed(2)}%`);
  check('wetlands do not form down the middle of a river', rivers < k * 0.05, `${rivers} of ${k}`);
  // § the same wetlands for any batching, and from the Worker
  {
    const b = valley(), steps = a.w.steps;
    for (let i = 0; b.w.steps < steps; i++) W.advanceWater(b.w, b.t.height, Math.min(steps - b.w.steps, 1 + (i * 17) % 53), true, b.soil, b.fo);
    check('the same steps in any batches give the same wetlands (every speed alike)', a.fo.wet.every((v, i) => v === b.fo.wet[i]));
    const c = valley(), h = makeWaterHost();
    h({ type: 'init', size: M, seed, height: c.t.height, depth: c.w.depth, steps: 0, soil: c.soil.depth, forest: c.fo });
    let r = null; for (let at = 0; at < steps; at += 120) r = h({ type: 'steps', n: 120 });
    check('the Worker sends the wetlands back once a season, the same as the main thread', !!r.wet && r.wet.every((v, i) => v === a.fo.wet[i]));
    const reply = h({ type: 'steps', n: 5 });
    check('a reply with no season\'s end carries no wetlands', reply.wet === null);
  }
  // § save: format 6 keeps the count (negatives too); a format-5 save loads with none; a broken count is dropped alone
  {
    const ts = makeTerrain(7), so = S.makeSoil(ts.height, ts.size), fo = Fo.makeForest(ts.size), clock = makeClock();
    fo.cover.fill(0.5); for (let i = 0; i < fo.wet.length; i += 7) fo.wet[i] = (i % 5) - 2 + (i % 3 ? 0 : 100);
    const text = makeSave(ts, clock, null, so.depth, fo), back = readSave(text);
    check('a save is format 6 or later and round-trips every cell\'s count', C.SAVE_FORMAT >= 6 && !back.error && back.forest.wet instanceof Int8Array && back.forest.wet.every((v, i) => v === fo.wet[i]), back.error);
    const v5 = JSON.parse(text); v5.format = 5; delete v5.forest.wet;
    const up = readSave(JSON.stringify(v5));
    check('a format-5 save loads with its trees and no wetlands yet', !!UPGRADES[5] && !up.error && up.forest.wet.every(v => v === 0) && Math.abs(up.forest.cover[9] - 0.5) < 0.01, up.error);
    const bad = readSave(JSON.stringify({ ...JSON.parse(text), forest: { ...JSON.parse(text).forest, wet: '!!' } }));
    check('a broken wetland count is dropped (none), the trees still load', !bad.error && bad.forest.wet.every(v => v === 0) && Math.abs(bad.forest.cover[9] - 0.5) < 0.01, bad.error);
    const fresh = Fo.makeForest(ts.size, back.forest);
    check('a loaded valley starts the Worker with its wetlands', fresh.wet.every((v, i) => v === fo.wet[i]));
  }
  // § the map: marsh tufts on wetland with no trees, in rows; none on dry land or under a wood
  {
    const n = 64, fo = Fo.makeForest(n), view = { x: 0, y: 0, side: n * 8 };
    for (let y = 10; y < 30; y++) for (let x = 10; x < 30; x++) fo.wet[y * n + x] = Y;
    const m = findAllMarks(fo, null, view, 0, 0, n * 8, n * 8);
    const inside = m.tufts.every((v, i) => i % 2 || (v >= 9 * 8 && v <= 31 * 8 && m.tufts[i + 1] >= 9 * 8 && m.tufts[i + 1] <= 31 * 8));
    check('wetland cells carry marsh tufts, only over the wetland', m.tufts.length >= 20 && inside && m.trees.length === 0, `${m.tufts.length / 2} tufts`);
    const rows = new Set(m.tufts.filter((v, i) => i % 2).map(v => Math.round(v * 100)));
    check('the tufts sit in rows (few distinct heights)', rows.size * 3 <= m.tufts.length / 2, `${rows.size} rows`);
    for (let y = 10; y < 30; y++) for (let x = 10; x < 30; x++) fo.cover[y * n + x] = 0.8;
    check('a wetland under a wood shows trees, not tufts', findAllMarks(fo, null, view, 0, 0, n * 8, n * 8).tufts.length === 0);
  }
  return out;
}
module.exports = { run };
