// The towers' gates (B-032, Build 124; docs/systems/erosion.md § towers): two outputs of tools/tower-run.cjs over the same valleys,
// today's rule and the new one, and each gate met or missed. Fixed before the judging valleys (seeds 129 to 256) were run.
// For each bot: no valley ever has a tower with the new rule; rivers to the sea at Years 10, 30 and the end, the median first run
// and the cells rivers moved onto each within a tenth of today's, up or down.
// Run: `node tools/tower-gates.cjs today.txt new.txt` (exit 1 if any gate is missed).
const fs = require('fs'), WITHIN = 0.1;

function read(text) { // the per-valley lines, by bot
  const bots = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^(\w+) (\d+): towers from Y(-?\d+), .*?; sea (.*?); first run Y(-?\d+), run (\d+); moved (\d+) cells/);
    if (!m) continue;
    const sea = Object.fromEntries([...m[4].matchAll(/Y(\d+) (\d)/g)].map(s => [s[1], +s[2]]));
    (bots[m[1]] = bots[m[1]] || {})[m[2]] = { tower: +m[3] > 0 ? 1 : 0, sea, first: +m[5], run: +m[6], moved: +m[7] };
  }
  return bots;
}
const sum = a => a.reduce((s, v) => s + v, 0);
const median = a => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : 0;

function gates(today, next) { // [{ bot, name, was, now, met }]
  const out = [];
  for (const bot of Object.keys(today)) {
    const seeds = Object.keys(today[bot]);
    if (!next[bot] || seeds.length !== Object.keys(next[bot]).length || seeds.some(s => !next[bot][s])) throw new Error(`${bot}: not the same valleys`);
    const A = seeds.map(s => today[bot][s]), B = seeds.map(s => next[bot][s]);
    const near = (name, f) => { const was = f(A), now = f(B); out.push({ bot, name, was, now, met: Math.abs(now - was) <= WITHIN * was + 1e-9 }); };
    const t = f => sum(f.map(r => r.tower));
    out.push({ bot, name: 'valleys with a tower', was: t(A), now: t(B), met: t(B) === 0 });
    for (const y of Object.keys(A[0].sea)) near(`sea at Year ${y}`, R => sum(R.map(r => r.sea[y])));
    near('first run, median year', R => median(R.map(r => r.first).filter(v => v > 0)));
    near('cells rivers moved onto', R => sum(R.map(r => r.moved)));
  }
  return out;
}
module.exports = { read, gates };

if (require.main === module) {
  const [a, b] = process.argv.slice(2).map(f => read(fs.readFileSync(f, 'utf8'))), all = gates(a, b);
  for (const g of all) console.log(`${g.met ? 'met   ' : 'MISSED'} ${g.bot}: ${g.name} ${g.was} -> ${g.now}${g.was ? ` (${((g.now / g.was - 1) * 100).toFixed(1)}%)` : ''}`);
  console.log(`${all.filter(g => g.met).length} of ${all.length} gates met`);
  process.exitCode = all.every(g => g.met) ? 0 : 1;
}
