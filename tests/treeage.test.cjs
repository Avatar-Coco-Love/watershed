// Build 101 (ROADMAP Debt, systems/save.md): tree ages are kept in 16 bits (SAVE_FORMAT 13), so a stand past 255 years
// keeps its age through a save; a format-12 save (ages in 8 bits) loads with every age as it was.
// Fails on 0.3.100 (ages saved in 8 bits: 300 loads as 255; SAVE_FORMAT 12, no UPGRADES[12]).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const Sv = await import('../src/sim/save.js'), { makeTerrain } = await import('../src/sim/terrain.js'), { makeForest } = await import('../src/sim/forest.js');
  const t = makeTerrain(5, 16), n = t.size * t.size, clock = { seasons: 2000, speed: 1, paused: false }, fo = makeForest(t.size);
  const ages = [0, 1, 254.6, 255, 256, 300, 499.75, 500, 1234, 65535];
  for (let i = 0; i < n; i++) { fo.cover[i] = 0.5; fo.age[i] = ages[i % ages.length]; }
  const text = Sv.makeSave(t, clock, null, null, fo), back = Sv.readSave(text);
  check(`the save format is 13 or later (SAVE_FORMAT ${C.SAVE_FORMAT})`, C.SAVE_FORMAT >= 13 && JSON.parse(text).format === C.SAVE_FORMAT);
  const bad = back.forest ? [...back.forest.age].map((a, i) => [i, a]).filter(([i, a]) => a !== Math.round(fo.age[i])) : [[-1, 'no forest']];
  check('every age, past 255 too, round-trips to the nearest whole year', !back.error && bad.length === 0, back.error || JSON.stringify(bad.slice(0, 3)));
  // A format-12 save: the same valley with its ages in 8 bits (whole years, 255 at most), as 0.3.100 wrote them.
  const v12 = JSON.parse(text), b = new Uint8Array(n);
  for (let i = 0; i < n; i++) b[i] = Math.min(255, Math.round(fo.age[i]));
  v12.format = 12; v12.forest.age = Buffer.from(b).toString('base64');
  const up = Sv.readSave(JSON.stringify(v12));
  check('a format-12 save loads with its trees and every age as it was saved', !!Sv.UPGRADES[12] && !up.error && !!up.forest && [...up.forest.age].every((a, i) => a === b[i]), up.error);
  check('and its cover too', !!up.forest && [...up.forest.cover].every(c => Math.abs(c - 0.5) < 0.003));
  const v12bad = JSON.parse(JSON.stringify(v12)); v12bad.forest.age = '!!!';
  const br = Sv.readSave(JSON.stringify(v12bad));
  check('a format-12 save with broken ages keeps its land and drops only the trees', !br.error && br.forest === null && !!br.height, br.error);
  return out;
}
module.exports = { run };
