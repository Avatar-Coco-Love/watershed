// Sound 1 measuring run (docs/systems/sound.md, D-127): runs a valley headless and, every third of a season, reads the
// sound levels from it (src/audio/levels.js) as the game does. Prints, every `--every` years, the year's mean of each
// voice, the loudest flood and whether it was a wet or dry year; then the share of seasons with any flood, by year kind.
// Bot (CLAUDE.md: evidence, not players): `novice` plants at random in the first 30 years; `idle` plants nothing.
// Run: `node tools/sound-run.cjs --seed 1 --years 60 --bot novice [--every 5]`.
const path = require('path'), url = require('url');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const src = f => url.pathToFileURL(path.join(__dirname, '..', 'src', f)).href;
  const C = await import(src('config.js')), W = await import(src('sim/water.js')), S = await import(src('sim/soil.js'));
  const Fo = await import(src('sim/forest.js')), L = await import(src('audio/levels.js')), Wx = await import(src('sim/weather.js'));
  const { rand01 } = await import(src('sim/rng.js')), { makeTerrain } = await import(src('sim/terrain.js'));
  const seed = +arg('seed', 1), years = +arg('years', 60), bot = arg('bot', 'novice'), every = +arg('every', 5), size = 256, n = size * size;
  const SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const flow = new Float32Array(n);
  let usual = 0; const floods = { wet: [0, 0], dry: [0, 0], usual: [0, 0] };
  const fmt = v => v.toFixed(2);
  for (let y = 0; y < years; y++) {
    if (y < 30 && bot === 'novice') for (let k = 0; k < 5; k++) { const i = Math.floor(rand01(seed, 990, y, k) * n);
      if (Fo.canTake(soil.depth, w.depth, i, fo.wet)) Fo.plantDab(fo, soil.depth, w.depth, i % size, Math.floor(i / size), 16, C.PLANT_RATE); }
    const sum = { trees: 0, ridge: 0, rain: 0, river: 0, flood: 0 }; let floodMax = 0, k = 0;
    for (let s = 0; s < 4; s++) {
      let seasonFlood = 0;
      for (let p = 0; p < 3; p++) {
        W.advanceWater(w, t.height, SS / 3, true, soil, fo);
        for (let i = 0; i < n; i++) flow[i] = W.flowAt(w, i);
        const sv = L.survey({ size, height: t.height, cover: fo.cover, age: fo.age, flow });
        usual = L.followUsual(usual, sv.river, 1 / 3);
        const lv = L.soundLevels(sv, seed, y * 4 + s + (p + 0.5) / 3, usual);
        for (const key in sum) sum[key] += lv[key]; k++;
        floodMax = Math.max(floodMax, lv.flood); seasonFlood = Math.max(seasonFlood, lv.flood);
      }
      const kind = Wx.isWetYear(seed, y) ? 'wet' : Wx.isDryYear(seed, y) ? 'dry' : 'usual';
      floods[kind][0]++; if (seasonFlood > 0) floods[kind][1]++;
    }
    if ((y + 1) % every === 0 || y === 0) console.log(`Year ${y + 1}${Wx.isWetYear(seed, y) ? ' wet' : Wx.isDryYear(seed, y) ? ' dry' : ''}: ` +
      Object.keys(sum).map(key => `${key} ${fmt(sum[key] / k)}`).join(' · ') + ` · flood max ${fmt(floodMax)} · usual river ${usual.toFixed(4)}`);
  }
  console.log('Seasons with a flood sound, by year kind: ' + Object.entries(floods).map(([kk, [a, b]]) => `${kk} ${b}/${a}`).join(', '));
})();
