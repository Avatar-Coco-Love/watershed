// Times a forest year (Build 24, D-220): the plain `yearForest` (tests/forest-plain.cjs) beside the game's fast one,
// on a wooded 256² valley (and a mostly bare one) over 200 years, in Node on this machine (unthrottled; a phone core
// with 4× throttle is roughly 4× these). Also checks both leave the same valley. Run: `node tools/forest-time.cjs`.
const { load, woodedValley, yearOf } = require('../tests/forest-plain.cjs');

(async () => {
  const F = await import('../src/sim/forest.js'), plain = await load(), year = await yearOf();
  const time = async (fn, bare) => {
    const t = await woodedValley(256, 5);
    if (bare) for (let i = 0; i < t.f.cover.length; i++) if (i % 256 > 40) { t.f.cover[i] = 0; t.f.dead[i] = 0; }
    const ms = [];
    for (let y = 0; y < 200; y++) {
      const timed = (...a) => { const s = process.hrtime.bigint(); fn(...a); ms.push(Number(process.hrtime.bigint() - s) / 1e6); };
      year(t, timed, 5, y);
    }
    const tail = ms.slice(40).sort((a, b) => a - b);
    let h = 0; for (const a of [t.f.cover, t.f.age, t.f.dead, t.soil.depth, t.height]) for (const v of new Uint32Array(a.buffer)) h = Math.imul(h ^ v, 16777619);
    return { med: tail[tail.length >> 1], p90: tail[Math.floor(tail.length * 0.9)], sum: h >>> 0 };
  };
  for (const [label, bare] of [['wooded 256²', false], ['a wood on one sixth of a 256²', true]]) {
    const a = await time(plain, bare), b = await time(F.yearForest, bare);
    console.log(`${label}: plain ${a.med.toFixed(2)} ms (p90 ${a.p90.toFixed(2)}), fast ${b.med.toFixed(2)} ms (p90 ${b.p90.toFixed(2)}) a year; ` +
      (a.sum === b.sum ? 'same valley' : 'DIFFERENT VALLEY'));
  }
})();
