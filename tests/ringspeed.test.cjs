// Build 96 (systems/upkeep.md § Build 96): the red rings cost less and are the same. The plain `fishRings` (Build 95's,
// tests/rings-plain.cjs) and the game's give the same list, in the same order with the invited ring first, every
// autumn of 6 valleys at 128² over 50 years, a stream-side bot inviting salmon every 7th year (so rings, invites and
// lakes off the way all come up). Seeds run side by side in worker threads. Fails on a cut that looks round the way
// one cell short (proved once, PR 96). Also: the faster climb from a ring alone adds what the whole-way climb adds.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');

async function valley(seed) {
  const { load, autumns } = require('./rings-plain.cjs'), plain = await load();
  let same = 0, all = 0, rings = 0, invited = 0; const bad = [];
  await autumns(seed, 128, 50, null, (st, y) => {
    const a = plain.fishRings(st.forest, st.soil, st.height, st.water), b = st.forest.fishRings;
    all++; rings += b.length; if (st.forest.fishInvite >= 0 && b[0] === st.forest.fishInvite) invited++;
    if (a.join() === b.join()) same++; else if (bad.length < 2) bad.push(`Y${y + 1} ${a} / ${b}`);
  });
  return { seed, same, all, rings, invited, bad };
}
if (!isMainThread && workerData && workerData.ringSeed) { valley(workerData.ringSeed).then(r => parentPort.postMessage(r)); return; }

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const seeds = [1, 2, 3, 4, 5, 6], res = [];
  let next = 0;
  const one = () => new Promise(done => {
    if (next >= seeds.length) return done();
    const wk = new Worker(__filename, { workerData: { ringSeed: seeds[next++] } });
    wk.on('message', r => { res.push(r); wk.terminate(); one().then(done); });
    wk.on('error', e => { res.push({ error: String(e) }); one().then(done); });
  });
  await Promise.all(Array.from({ length: Math.min(4, Math.max(1, os.cpus().length)) }, one));
  const same = res.reduce((s, r) => s + (r.same || 0), 0), all = res.reduce((s, r) => s + (r.all || 0), 0);
  check('the new red rings are the old ones, in order, every autumn (6 seeds × 50 years at 128²)', all === 300 && same === all,
    `${same} of ${all}; ${res.filter(r => r.error || r.bad.length).map(r => r.error || `seed ${r.seed}: ${r.bad.join('; ')}`).join(' | ')}`);
  check('... and those autumns had rings and kept invites to test', res.reduce((s, r) => s + (r.rings || 0), 0) > 100 && res.reduce((s, r) => s + (r.invited || 0), 0) > 20,
    res.map(r => `${r.rings}/${r.invited}`).join(' '));

  // § the climb from a ring alone (salmonWay's `starts` and `added`) adds the cells the whole-way climb adds
  const C = await import('../src/config.js'), Sa = await import('../src/sim/salmon.js'), W = await import('../src/sim/water.js');
  const N = 40, height = new Float32Array(N * N), water = W.makeWater(N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - 0.002 * y + 0.004 * Math.abs(x - 20);
  for (let y = 0; y < N; y++) { if (y >= 16 && y < 20) continue; water.fy[y * N + 20] = C.RIVER_FLOW * 2; water.depth[y * N + 20] = 0.005; }
  const way = Sa.salmonWay(water, height), ring = 20 * N + 20, forest = { fishInvite: ring };
  const whole = Sa.salmonWay(water, height, forest, C.OPEN_EDGES, C.SALMON_LEAP, way), added = [];
  const fast = Sa.salmonWay(water, height, forest, C.OPEN_EDGES, C.SALMON_LEAP, way, null, [ring], added);
  const wholeNew = []; for (let i = 0; i < N * N; i++) if (whole[i] && !way[i]) wholeNew.push(i);
  check('a climb from the ring alone reaches what the whole-way climb reaches, and lists just the new cells',
    fast.every((v, i) => v === whole[i]) && added.slice().sort((a, b) => a - b).join() === wholeNew.join() && added.length === 16, `${added.length} added`);
  return out;
}
module.exports = { run };
