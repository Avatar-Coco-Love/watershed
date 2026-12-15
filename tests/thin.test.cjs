// Links 3 (Build 81, systems/links.md C, D-257): a long drought thins young woods. As the summer of a second dry year in
// a row starts, young stands on dry ground die in patches, driest first, and stand as dead wood; old woods, damp ground
// and ordinary years are spared. Each fails on 0.3.80 (no droughtForest or longDrought).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const W = await import('../src/sim/water.js');
  const F = await import('../src/sim/weather.js');
  const Fo = await import('../src/sim/forest.js');
  const S = await import('../src/sim/soil.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS;

  // § the rule on its own: a 64² stand, left half young, right half old; moisture by row band
  {
    const n = 64, N = n * n, P = C.DROUGHT_PATCH;
    const make = moistOf => {
      const fo = Fo.makeForest(n), soil = { moist: new Float32Array(N) };
      for (let i = 0; i < N; i++) { fo.cover[i] = 0.3; fo.age[i] = (i % n) < n / 2 ? 5 : C.DROUGHT_YOUNG + 10; soil.moist[i] = moistOf(i); }
      return { fo, soil };
    };
    const a = make(() => 0), lost = Fo.droughtForest(a.fo, a.soil, 7, 20);
    let youngDead = 0, young = 0, oldDead = 0, exact = true, patchy = true;
    for (let i = 0; i < N; i++) {
      const isYoung = (i % n) < n / 2;
      if (isYoung) { young++; if (a.fo.cover[i] === 0) youngDead++; } else if (a.fo.cover[i] !== Math.fround(0.3)) oldDead++;
      if (a.fo.cover[i] === 0 && Math.abs(a.fo.dead[i] - 0.3 * C.FOREST_WOOD * C.DROUGHT_SNAG) > 1e-9) exact = false;
      if (a.fo.cover[i] !== 0 && a.fo.dead[i] !== 0) exact = false;
      const x = i % n, y = Math.floor(i / n), j = Math.floor(y / P) * P * n + Math.floor(x / P) * P; // the patch's corner
      if (isYoung && (a.fo.cover[i] === 0) !== (a.fo.cover[j] === 0)) patchy = false;
    }
    const share = youngDead / young;
    check('a long drought kills about DROUGHT_KILL of the young stands on bone-dry ground', Math.abs(share - C.DROUGHT_KILL) < 0.12, `${(100 * share).toFixed(0)}% vs ${100 * C.DROUGHT_KILL}%`);
    check('old woods never die of drought', oldDead === 0, `${oldDead} old cells changed`);
    check('a dead stand stands as DROUGHT_SNAG times a fallen stand\'s deadwood; the living keep none', exact);
    check('the cover lost is returned', Math.abs(lost - youngDead * 0.3) < 1e-3, `${lost.toFixed(3)} vs ${(youngDead * 0.3).toFixed(3)}`);
    check('stands die in whole patches of DROUGHT_PATCH cells (the map can show them)', patchy);
    const b = make(() => 0); Fo.droughtForest(b.fo, b.soil, 7, 20);
    check('the same seed and year give the same deaths', b.fo.cover.every((c, i) => c === a.fo.cover[i]));
    const c = make(() => 0); Fo.droughtForest(c.fo, c.soil, 7, 21);
    check('another year draws other patches', c.fo.cover.some((v, i) => v !== a.fo.cover[i]));
    const d = make(() => C.DROUGHT_DRY); Fo.droughtForest(d.fo, d.soil, 7, 20);
    check('ground at DROUGHT_DRY or damper keeps all its young trees', d.fo.cover.every(v => v === Math.fround(0.3)));
    const band = i => Math.floor(i / n) < n / 2 ? 0.02 : C.DROUGHT_DRY * 0.8, e = make(band); Fo.droughtForest(e.fo, e.soil, 7, 20);
    let dryDead = 0, dampDead = 0; for (let i = 0; i < N; i++) if ((i % n) < n / 2 && e.fo.cover[i] === 0) { if (band(i) < 0.1) dryDead++; else dampDead++; }
    check('the driest ground loses its young trees first', dryDead > 2 * dampDead, `${dryDead} dry vs ${dampDead} damper`);
    const g = make(() => 0); g.fo.cover.fill(0, 0, N / 2); Fo.droughtForest(g.fo, g.soil, 7, 20);
    check('bare ground stays bare (no deadwood from nothing)', g.fo.dead.every((v, i) => i >= N / 2 || v === 0));
  }

  // § which years: a second dry year in a row, and never the first of a spell
  {
    let wrong = 0, longs = 0, firsts = 0;
    for (let seed = 1; seed <= 40; seed++) for (let y = 0; y < 500; y++) {
      const l = W.longDrought(seed, y), want = F.isDryYear(seed, y) && F.isDryYear(seed, y - 1);
      if (l !== want) wrong++; if (l) longs++;
      if (F.isDryYear(seed, y) && !F.isDryYear(seed, y - 1) && l) firsts++;
    }
    check('a long drought is a dry year after a dry year', wrong === 0 && firsts === 0, `${wrong} wrong, ${firsts} first years`);
    check('long droughts come (about one year in 30)', longs > 40 * 500 / 60 && longs < 40 * 500 / 15, `${longs} in ${40 * 500} years`);
  }

  // § in the valley: advanceWater thins as the summer of a long drought starts, not in its spring or a first dry year
  {
    const n = 32, N = n * n;
    let seed = 0, year = -1;
    for (let s = 1; s < 50 && year < 0; s++) for (let y = 5; y < 200; y++) if (W.longDrought(s, y)) { seed = s; year = y; break; }
    let first = -1; for (let y = 5; y < 200; y++) if (F.isDryYear(seed, y) && !F.isDryYear(seed, y - 1)) { first = y; break; }
    const at = (y, steps, batch = steps) => {
      const t = makeTerrain(seed, n), w = W.makeWater(n, seed), soil = S.makeSoil(t.height, n), fo = Fo.makeForest(n);
      for (let i = 0; i < N; i++) { fo.cover[i] = 0.15; fo.age[i] = 2; soil.moist[i] = 0; }
      w.steps = y * Y + SS - 3;
      for (let k = 0; k < steps; k += batch) W.advanceWater(w, t.height, Math.min(batch, steps - k), false, soil, fo);
      return fo;
    };
    const dead = fo => fo.cover.reduce((a, c) => a + (c === 0 ? 1 : 0), 0);
    check('found a seed with a long drought', year > 0 && first > 0, `seed ${seed}, Year ${year + 1}, first dry ${first + 1}`);
    check('spring of a long drought: no deaths yet', dead(at(year, 2)) === 0);
    const summer = at(year, 4);
    check('the summer of a long drought starts: young dry stands die', dead(summer) > 0, `${dead(summer)} of ${N}`);
    check('the first dry year of a spell kills nothing', dead(at(first, 4)) === 0);
    check('an ordinary year kills nothing', dead(at(2, 4)) === 0);
    const one = at(year, 4, 1);
    check('the same steps one by one give the same deaths (every speed alike)', one.cover.every((c, i) => c === summer.cover[i]));
  }
  check('DROUGHT_YOUNG, DROUGHT_DRY, DROUGHT_KILL, DROUGHT_PATCH, DROUGHT_SNAG are in config',
    C.DROUGHT_YOUNG > 0 && C.DROUGHT_DRY > 0 && C.DROUGHT_DRY < 1 && C.DROUGHT_KILL > 0 && C.DROUGHT_KILL <= 1 && C.DROUGHT_PATCH >= 1 && C.DROUGHT_SNAG >= 1);
  return out;
}
module.exports = { run };
