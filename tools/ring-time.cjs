// Times the autumn step and its red rings (Build 96, systems/upkeep.md § Build 96): a 256² valley per seed, run to an
// run by the stream-side bot that invites salmon (tests/rings-plain.cjs `autumns`), timing each year: an ordinary water
// step, the step that starts winter (an ordinary season's end: the season's forest step, the wash), the step that starts
// autumn (the same, plus the run, the gravel, the banks fed and the rings); then `fishRings` alone on the last 11 autumns,
// the plain one (Build 95's, tests/rings-plain.cjs) beside the game's. Also checks both give the same rings every
// autumn. In Node on this machine, unthrottled (a phone core at 4× throttle is roughly 4× these). Run:
// `node tools/ring-time.cjs` (seeds 1 to 4, 40 years, ~1 min); `--seeds 2 --years 20 --size 128 --threads 1`.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');
const { load, autumns } = require('../tests/rings-plain.cjs');

async function one({ seed, size, year }) {
  const Sa = await import('../src/sim/salmon.js'), plain = await load();
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], last = a => med(a.slice(-11));
  const time = fn => { const ms = []; for (let k = 0; k < 3; k++) { const t = process.hrtime.bigint(); fn(); ms.push(Number(process.hrtime.bigint() - t) / 1e6); } return med(ms); };
  let same = 0, all = 0, rings = 0; const old = [], now = [];
  const { ms } = await autumns(seed, size, year, null, (st, y) => {
    const { forest: f, soil: s, height: h, water: w } = st;
    all++; if (plain.fishRings(f, s, h, w).join() === f.fishRings.join()) same++;
    if (y >= year - 11) { old.push(time(() => plain.fishRings(f, s, h, w))); now.push(time(() => Sa.fishRings(f, s, h, w))); rings += f.fishRings.length; }
  });
  return { step: last(ms.plain), winter: last(ms.winter), autumn: last(ms.autumn), old: med(old), now: med(now), oldMax: Math.max(...old), nowMax: Math.max(...now), rings, same, all };
}

if (!isMainThread) { one(workerData).then(r => parentPort.postMessage(r)); return; }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = +arg('seeds', 4), size = +arg('size', 256), year = +arg('years', 40), threads = +arg('threads', 2);
(async () => {
  const jobs = Array.from({ length: seeds }, (_, k) => ({ seed: k + 1, size, year })), res = new Array(seeds);
  let next = 0;
  const run = () => new Promise(done => {
    if (next >= jobs.length) return done();
    const j = next++, wk = new Worker(__filename, { workerData: jobs[j] });
    wk.on('message', r => { res[j] = r; wk.terminate(); run().then(done); });
    wk.on('error', e => { console.error(e); run().then(done); });
  });
  await Promise.all(Array.from({ length: Math.min(threads, os.cpus().length, seeds) }, run));
  console.log(`${size}², ${year} years: the steps, median of the last 11 years; fishRings alone on the last 11 autumns, median (most) of the median of 3 (ms)`);
  res.forEach((r, k) => r && console.log(`seed ${k + 1}: ordinary step ${r.step.toFixed(2)}, winter's first (a season's end) ${r.winter.toFixed(2)}, autumn's first ${r.autumn.toFixed(2)}; ` +
    `fishRings plain ${r.old.toFixed(2)} (${r.oldMax.toFixed(2)}), now ${r.now.toFixed(2)} (${r.nowMax.toFixed(2)}); ${r.rings} rings in those autumns; same rings ${r.same} of ${r.all} autumns`));
})();
