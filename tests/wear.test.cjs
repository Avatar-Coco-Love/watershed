// How fast the land wears (D-325, Build 143): about 3 times slower a year than up to 0.3.143, measured against a copy of src
// with the old five rates, and the Change sheet's steps still show it by Year 15.
const fs = require('fs'), os = require('os'), path = require('path');
const OLD = { EROSION_RATE: 3, MEANDER_RATE: 1, SCOUR_RATE: 0.5, SILT_RATE: 0.003, SOIL_WASH_RATE: 0.0012 };
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const src = path.join(__dirname, '..', 'src'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wear-'));
  try {
    fs.cpSync(src, tmp, { recursive: true });
    const cf = path.join(tmp, 'config.js'); let text = fs.readFileSync(cf, 'utf8');
    for (const k in OLD) text = text.replace(new RegExp(`export const ${k} = [^;]+;`), `export const ${k} = ${OLD[k]};`);
    fs.writeFileSync(cf, text);
    const n = 128, grow = async (dir, seed) => { // the land that moves a year, Years 1 to 15, and how far it is from the start
      const f = p => import(require('url').pathToFileURL(path.join(dir, p)).href), W = await f('sim/water.js'), S = await f('sim/soil.js');
      const h = (await f('sim/terrain.js')).makeTerrain(seed, n).height, w = W.makeWater(n, seed), soil = S.makeSoil(h, n), h0 = h.slice();
      let last = h.slice(), moved = 0;
      for (let y = 0; y < 15; y++) { W.advanceWater(w, h, 120, true, soil); moved += h.reduce((s, v, i) => s + Math.abs(v - last[i]), 0) / 15; last = h.slice(); }
      return { moved, h, h0 };
    };
    const C = await import('../src/config.js'), rows = [];
    for (const seed of [1, 2]) rows.push({ was: await grow(tmp, seed), now: await grow(src, seed) });
    const slower = rows.map(r => r.was.moved / r.now.moved);
    check('a year moves about a third of the land it used to (2.4 to 4.5 times less)', slower.every(k => k > 2.4 && k < 4.5), slower.map(k => k.toFixed(2)).join(', '));
    check('... and it still moves some', rows.every(r => r.now.moved > 0));
    const shown = rows.map(r => r.now.h.filter((v, i) => Math.abs(v - r.now.h0[i]) >= C.CHANGE_STEPS[0]).length / (n * n));
    check('the Change sheet still shows a Year-15 valley\'s wear (over 5% of it, under half)', shown.every(s => s > 0.05 && s < 0.5), shown.map(s => (s * 100).toFixed(1) + '%').join(', '));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return out;
}
module.exports = { run };
