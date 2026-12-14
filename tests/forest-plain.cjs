// The plain `yearForest`, word for word as Forest 2 built it (Build 18, before Build 24's fast path, D-220): every cell,
// every draw hashed whole. Build 31 (Fire 2) added one rule to both: a fresh fire scar takes seed FIRE_RESEED times as readily; Build 63 (Wetlands 2) another: no seed takes on a wetland. Kept as the reference the fast one must match bit for bit (tests/forest3.test.cjs) and
// timed against (tools/forest-time.cjs). Not used by the game.
async function load() {
  const C = await import('../src/config.js');
  const { hash32 } = await import('../src/sim/rng.js');
  const { canTake } = await import('../src/sim/forest.js');
  const SALT_SPREAD = 801, SALT_DIE = 802;
  return function plainYearForest(forest, soil, height, water, seed, year) {
    const { size, cover, age, dead } = forest, depth = soil.depth, n = size * size;
    let seeded = 0;
    for (let i = 0; i < n; i++) {
      const c = cover[i];
      if (!(c >= C.FOREST_SEED_COVER)) continue;
      const x = i % size;
      for (let d = 0; d < 4; d++) {
        const j = d === 0 ? (x < size - 1 ? i + 1 : -1) : d === 1 ? (x > 0 ? i - 1 : -1) : d === 2 ? i + size : i - size;
        if (j < 0 || j >= n || cover[j] >= C.FOREST_SAPLING || !canTake(depth, water, j, forest.wet)) continue;
        const b = forest.burn ? forest.burn[j] : 0, scar = b >= 2 && b < 2 + C.FIRE_RESEED_YEARS;
        if (hash32(seed, SALT_SPREAD, year, i, d) / 4294967296 >= C.FOREST_SPREAD * c * (scar ? C.FIRE_RESEED : 1)) continue;
        const was = cover[j]; cover[j] = C.FOREST_SAPLING; age[j] = age[j] * was / C.FOREST_SAPLING; seeded++;
      }
    }
    let died = 0, rotted = 0;
    for (let i = 0; i < n; i++) {
      const c = cover[i];
      if (c > 0 && age[i] > C.FOREST_OLD && hash32(seed, SALT_DIE, year, i) / 4294967296 < C.FOREST_DIE * age[i] / C.FOREST_OLD / C.FOREST_FALL) {
        const lost = c * C.FOREST_FALL;
        cover[i] = c - lost; age[i] *= 1 - C.FOREST_FALL; dead[i] += lost * C.FOREST_WOOD; died += lost;
      }
      const dw = dead[i];
      if (dw > 0) {
        const r = dw < 1e-9 ? dw : dw * C.FOREST_ROT;
        dead[i] = dw - r; depth[i] += r; if (height) height[i] += r; rotted += r;
      }
    }
    forest.seeded = (forest.seeded || 0) + seeded; forest.died = (forest.died || 0) + died; forest.rotted = (forest.rotted || 0) + rotted;
    return forest;
  };
}

// A wooded valley for both tests and timing: soil of mixed depth with bare rock in places, a lake in one corner,
// trees on most cells (cover 0.2 to 1, ages 0 to 250 so old stands fall), deadwood on the ground, and a bare quarter
// with only deadwood so the woods have somewhere to spread. Seeded, so the same every run.
async function woodedValley(size, seed = 7) {
  const C = await import('../src/config.js');
  const F = await import('../src/sim/forest.js');
  const n = size * size, f = F.makeForest(size), depth = new Float32Array(n), moist = new Float32Array(n);
  const height = new Float32Array(n).fill(0.3), water = new Float32Array(n);
  let s = seed >>> 0; const r = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
  for (let i = 0; i < n; i++) {
    const x = i % size, y = (i / size) | 0;
    depth[i] = r() < 0.05 ? 0 : C.SOIL_DEEP * (0.5 + 2 * r());
    if (x > size * 0.8 && y > size * 0.8) water[i] = F.drownDepth() * 3;
    const open = x < size / 2 && y > size / 2;
    f.cover[i] = !open && r() < 0.9 ? 0.2 + 0.8 * r() : 0;
    f.age[i] = f.cover[i] > 0 ? 250 * r() : 0;
    f.dead[i] = r() < 0.6 ? 0.003 * r() : 0;
    if (open && x < size / 4) f.burn[i] = 2 + (y % 30); // fire scars of every age in half the bare quarter (Fire 2's reseed)
  }
  return { f, soil: { depth, moist }, height, water };
}
// One year of that valley: four seasons of growth (moisture from the trees' own shade), then the year's step.
async function yearOf() {
  const C = await import('../src/config.js');
  const F = await import('../src/sim/forest.js');
  return (t, yearFn, seed, y) => {
    for (let q = 0; q < 4; q++) {
      for (let i = 0; i < t.soil.moist.length; i++) t.soil.moist[i] = C.FOREST_SHADE * t.f.cover[i];
      F.stepForest(t.f, t.soil, t.water);
    }
    yearFn(t.f, t.soil, t.height, t.water, seed, y);
  };
}
module.exports = { load, woodedValley, yearOf };
