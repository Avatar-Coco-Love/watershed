// Build 24 (D-220): the fast `yearForest` leaves a valley bit for bit as the plain one did (tests/forest-plain.cjs):
// cover, age, deadwood, soil depth, land height and the year's tallies, over many years and seeds, at 96² and on a
// wooded 256²; the split hash matches the whole one.
const { load, woodedValley, yearOf } = require('./forest-plain.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const F = await import('../src/sim/forest.js');
  const { hash32, hashStart, hashMore } = await import('../src/sim/rng.js');
  const plain = await load(), year = await yearOf();

  // § the split hash
  let same = true;
  for (let k = 0; k < 2000 && same; k++) {
    const a = hash32(k, 7, k * 31), seed = k * 2654435761, i = k * 977, d = k % 4;
    same = (hashMore(hashStart(seed, 801, k), i) >>> 0) === hash32(seed, 801, k, i) &&
      (hashMore(hashMore(hashStart(seed, 801, k), i), d) >>> 0) === hash32(seed, 801, k, i, d) && hashStart(a) >>> 0 === hash32(a);
  }
  check('hashStart then hashMore gives the same draw as hash32 (2000 inputs)', same);

  // § the same valley, cell for cell
  const diff = (a, b) => {
    const keys = [['cover', t => t.f.cover], ['age', t => t.f.age], ['dead', t => t.f.dead], ['depth', t => t.soil.depth], ['height', t => t.height]];
    for (const [k, get] of keys) { const x = get(a), y = get(b); for (let i = 0; i < x.length; i++) if (!Object.is(x[i], y[i])) return `${k}[${i}] ${x[i]} vs ${y[i]}`; }
    for (const k of ['seeded', 'died', 'rotted', 'drowned']) if (a.f[k] !== b.f[k]) return `${k} ${a.f[k]} vs ${b.f[k]}`;
    return '';
  };
  const compare = async (size, seeds, years) => {
    const res = [];
    for (const seed of seeds) {
      const a = await woodedValley(size, seed), b = await woodedValley(size, seed);
      let bad = '';
      for (let y = 0; y < years && !bad; y++) { year(a, plain, seed, y); year(b, F.yearForest, seed, y); bad = diff(a, b); if (bad) bad = `seed ${seed} year ${y}: ${bad}`; }
      res.push({ bad, seeded: b.f.seeded, died: b.f.died, rotted: b.f.rotted });
    }
    return res;
  };
  const small = await compare(96, [1, 2, 3, 4], 150);
  check('96², seeds 1 to 4, 150 years: the fast year leaves every cell as the plain one did', small.every(r => !r.bad), small.map(r => r.bad).filter(Boolean).join('; '));
  check('... and the run spreads, fells old stands and rots deadwood (every path is used)', small.every(r => r.seeded > 100 && r.died > 0 && r.rotted > 0), JSON.stringify(small));
  const big = await compare(256, [5], 30);
  check('a wooded 256², 30 years: the same, bit for bit', !big[0].bad, big[0].bad);
  // No water and no height (the tests' strips pass null): the same too.
  const a = await woodedValley(64, 9), b = await woodedValley(64, 9);
  a.water = b.water = null; a.height = b.height = null;
  let bad = '';
  for (let y = 0; y < 80 && !bad; y++) { year(a, plain, 9, y); year(b, F.yearForest, 9, y); bad = diff({ ...a, height: [] }, { ...b, height: [] }); }
  check('with no water and no land height given: the same', !bad, bad);
  return out;
}
module.exports = { run };
