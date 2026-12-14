// Sound 1 measuring run (docs/systems/sound.md, D-127): runs a valley headless and, every third of a season, reads the
// sound levels from it (src/audio/levels.js) as the game does. Prints, every `--every` years, the year's mean of each
// voice, the loudest flood and whether it was a wet or dry year; then the share of seasons with any flood, by year kind.
// Bot (CLAUDE.md: evidence, not players): `novice` plants at random in the first 30 years; `idle` plants nothing.
// Sound 2: every look also notices the event sounds (src/audio/events.js) and puts them through the rate limits as if
// at `--speed` (a look every third of a season: 10× is 3.3 looks a real second, more than the game's one); prints how
// many of each kind passed, a real minute, and how many were noticed.
// Run: `node tools/sound-run.cjs --seed 1 --years 60 --bot novice [--every 5] [--speed 10]`.
const path = require('path'), url = require('url');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const src = f => url.pathToFileURL(path.join(__dirname, '..', 'src', f)).href;
  const C = await import(src('config.js')), W = await import(src('sim/water.js')), S = await import(src('sim/soil.js'));
  const E = await import(src('audio/events.js')), Fo = await import(src('sim/forest.js')), L = await import(src('audio/levels.js')), Wx = await import(src('sim/weather.js'));
  const { rand01 } = await import(src('sim/rng.js')), { makeTerrain } = await import(src('sim/terrain.js'));
  const seed = +arg('seed', 1), years = +arg('years', 60), bot = arg('bot', 'novice'), every = +arg('every', 5), size = 256, n = size * size;
  const SS = C.WATER_STEPS_PER_SEASON, t = makeTerrain(seed, size), w = W.makeWater(size, seed), soil = S.makeSoil(t.height, size), fo = Fo.makeForest(size);
  const flow = new Float32Array(n);
  const speed = +arg('speed', 10), lim = E.makeLimiter(), heard = {}, noticed = {}; let seen = null, looks = 0;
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
        const now = E.look({ size, fire: fo.burn.includes(1), burn: fo.burn, flood: lv.flood, beavers: fo.beavers, salmon: fo.salmon, gravel: fo.gravel, seasons: y * 4 + s + (p + 0.5) / 3 });
        const at = looks++ * C.SEASON_SECONDS / 3 / speed;
        for (const ev of E.notice(seen, now)) { noticed[ev.kind] = (noticed[ev.kind] || 0) + 1; if (E.allow(lim, ev.kind, at)) heard[ev.kind] = (heard[ev.kind] || 0) + 1; }
        seen = now;
        for (const key in sum) sum[key] += lv[key]; k++;
        floodMax = Math.max(floodMax, lv.flood); seasonFlood = Math.max(seasonFlood, lv.flood);
      }
      const kind = Wx.isWetYear(seed, y) ? 'wet' : Wx.isDryYear(seed, y) ? 'dry' : 'usual';
      floods[kind][0]++; if (seasonFlood > 0) floods[kind][1]++;
    }
    if ((y + 1) % every === 0 || y === 0) console.log(`Year ${y + 1}${Wx.isWetYear(seed, y) ? ' wet' : Wx.isDryYear(seed, y) ? ' dry' : ''}: ` +
      Object.keys(sum).map(key => `${key} ${fmt(sum[key] / k)}`).join(' · ') + ` · flood max ${fmt(floodMax)} · usual river ${usual.toFixed(4)}`);
  }
  const minutes = looks * C.SEASON_SECONDS / 3 / speed / 60;
  console.log(`Event sounds at ${speed}× (${minutes.toFixed(1)} real minutes): ` + E.SHOT_KINDS.map(kk => `${kk} ${heard[kk] || 0} of ${noticed[kk] || 0}`).join(', ') +
    ` · ${(Object.values(heard).reduce((a, b) => a + b, 0) / minutes).toFixed(1)} a minute`);
  console.log('Seasons with a flood sound, by year kind: ' + Object.entries(floods).map(([kk, [a, b]]) => `${kk} ${b}/${a}`).join(', '));
})();
