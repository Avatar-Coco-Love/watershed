// A valley reloaded reads as it did (Audit 70, D-246; B-018, B-019). The season-long flow (fx, fy) was not saved, so a
// reload started every river at no flow: a load late in summer found no gravel at the autumn run and lost that year's
// spawners (seed 1, Year 24, 3 steps before autumn: 540 → 0), beavers' sites and an invite read as streams no more for
// a season, and the red rings and fed banks were gone until the next run. And the main thread relined the fed banks
// every season though they had not changed. Each check here but the format-10 upgrade fails on 0.3.69.
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js');
  const Sv = await import('../src/sim/save.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { makeTreeWork } = await import('../src/ui/treework.js');

  // § a small valley falling south to the mouth, its water run for a season so its rivers have a season-long flow
  const N = 32, seed = 3, height = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.5 - 0.006 * y + 0.01 * Math.abs(x - N / 2);
  const water = W.makeWater(N, seed);
  W.advanceWater(water, height, 2 * C.WATER_STEPS_PER_SEASON);
  let most = 0; for (let i = 0; i < N * N; i++) most = Math.max(most, W.flowAt(water, i));
  const terrain = { seed, size: N, height }, clock = { seasons: 2, speed: 1, paused: false };
  const fo = Fo.makeForest(N); fo.fishRings = [5 * N + 16, 20 * N + 9]; fo.fed = [3, 40, 41, 200, N * N - 1];

  // § the save keeps the flow, the rings and the fed banks
  {
    check(`the save format is 11 or later (SAVE_FORMAT ${C.SAVE_FORMAT})`, C.SAVE_FORMAT >= 11);
    const back = Sv.readSave(Sv.makeSave(terrain, clock, water, null, fo));
    let worst = 0;
    if (back.water && back.water.fx) for (let i = 0; i < N * N; i++) for (const [a, b] of [[water.fx[i], back.water.fx[i]], [water.fy[i], back.water.fy[i]]]) {
      if (Math.abs(a) > C.RIVER_FLOW / 10) worst = Math.max(worst, Math.abs(b - a) / Math.abs(a));
    }
    check(`a save keeps the season-long flow (within 1% where over a tenth of RIVER_FLOW; strongest here ${most.toFixed(4)})`,
      !back.error && !!back.water && !!back.water.fx && most > C.RIVER_FLOW && worst < 0.01, back.error || `worst ${worst}`);
    check('a save keeps the red rings and the fed banks', !!back.forest && (back.forest.fishRings || []).join() === fo.fishRings.join() && (back.forest.fed || []).join() === fo.fed.join(),
      back.forest && JSON.stringify([back.forest.fishRings, back.forest.fed]));
    const again = Fo.makeForest(N, back.forest);
    check('trees made from the save show the rings and fed banks at once', again.fishRings.length === 2 && again.fed.length === 5);
    const old = JSON.parse(Sv.makeSave(terrain, clock, water, null, fo)); old.format = 10;
    delete old.water.fx; delete old.water.fy; delete old.forest.fishRings; delete old.forest.fed;
    const up = Sv.readSave(JSON.stringify(old));
    check('a format-10 save loads with no flow, rings or fed banks, its water kept', !up.error && up.water && !up.water.fx && up.water.depth.length === N * N &&
      (up.forest.fishRings || []).length === 0 && (up.forest.fed || []).length === 0, up.error || '');
    const bad = { ...JSON.parse(Sv.makeSave(terrain, clock, water, null, fo)) }; bad.water.fx = 'AAAA'; bad.forest.fed = 'AAAA'; bad.forest.fishRings = [-1, 'x', N * N, 7];
    const b2 = Sv.readSave(JSON.stringify(bad));
    check('a broken flow, fed list or ring is dropped, never the water or trees', !b2.error && b2.water && !b2.water.fx && (b2.forest.fed || []).length === 0 && (b2.forest.fishRings || []).join() === '7', b2.error || '');
  }
  // § the Worker starts from the saved flow
  {
    const back = Sv.readSave(Sv.makeSave(terrain, clock, water, null, fo)), host = makeWaterHost();
    host({ type: 'init', size: N, seed, height, depth: back.water.depth, fx: back.water.fx || water.fx, fy: back.water.fy || water.fy, steps: back.water.steps });
    const r = host({ type: 'steps', n: 1 });
    let a = 0, b = 0; for (let i = 0; i < N * N; i++) { a += Math.hypot(water.fx[i], water.fy[i]); b += Math.hypot(r.fx[i], r.fy[i]); }
    check('after a load the Worker\'s rivers run as before it (summed flow within 5% after one step)', Math.abs(b - a) / a < 0.05, `${a.toFixed(4)} → ${b.toFixed(4)}`);
    // An old save (no flow): the flow is the plain mean of the steps since the load, so a river reads as one at once.
    const h2 = makeWaterHost();
    h2({ type: 'init', size: N, seed, height, depth: back.water.depth, steps: back.water.steps });
    const r2 = h2({ type: 'steps', n: 1 });
    let c = 0; for (let i = 0; i < N * N; i++) c += Math.hypot(r2.fx[i], r2.fy[i]);
    check('after loading a save with no flow, the rivers read at over a third of their flow from the first step', c > a / 3, `${a.toFixed(4)} → ${c.toFixed(4)}`);
  }
  // § the main thread relines the stocked fish only when they change (as B-019)
  {
    const f = Fo.makeForest(N), lines = []; let told = 0;
    const tw = makeTreeWork(f, N, { onScreen: () => true, relines: b => lines.push(b), fedBanks: () => told++ });
    tw.salmon([0, 0, 0, 0, 20], [], 1, [5 * N + 4, 5 * N + 5]);
    check('fed banks are not drawn, so they queue no relines (Build 114)', tw.queue.length === 0 && told === 1);
    tw.stocks([5 * N + 4, 20], [5 * N + 4]); const first = tw.queue.length; tw.queue.length = 0;
    tw.stocks([5 * N + 4, 30], [5 * N + 4]);
    check('the same fish sent again (every season) queue no relines', first > 0 && tw.queue.length === 0, `${first} then ${tw.queue.length}`);
    const g = Fo.makeForest(N, { fed: [5 * N + 4] }), tw2 = makeTreeWork(g, N, { onScreen: () => true, relines: () => {}, fedBanks: () => told++ });
    told = 0; tw2.salmon([0, 0, 0, 0, 0], [], 0, [5 * N + 4]);
    check('fed banks kept from a save are not told again on the first season after the load', told === 0);
  }
  return out;
}
module.exports = { run };
