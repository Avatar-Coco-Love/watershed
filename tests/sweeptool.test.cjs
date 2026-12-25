// Build 125 (D-313, docs/systems/sweeps.md): the big sweeps' tool and workflow. A saved result is reused only for the same valleys, no valley
// is lost or doubled between machines, and the workflow stays off ordinary pushes, read-only, with its request out of the shell.
const fs = require('fs'), os = require('os'), path = require('path');
const T = require('../tools/sweep.cjs');
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail }), ROOT = path.join(__dirname, '..');
  const throws = f => { try { f(); return ''; } catch (e) { return e.message; } };
  const ask = { tool: 'tower-run', from: 129, seeds: 128, years: 60, bots: 'idle,novice' }, q = T.check(ask);
  // § the key
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'key-'));
  try {
    fs.cpSync(path.join(ROOT, 'src'), tmp, { recursive: true });
    const cf = path.join(tmp, 'config.js'), text = fs.readFileSync(cf, 'utf8'), key = T.keyOf(q, tmp), withText = t => { fs.writeFileSync(cf, t); const k = T.keyOf(q, tmp); fs.writeFileSync(cf, text); return k; };
    check('a new version or comment keeps a saved result', withText(text.replace(/VERSION = '[^']+'/, "VERSION = '9.9.9'").replace(/^(export const SCOUR_LAY = 0;)/m, '// a word\n$1 // another')) === key);
    check('... a changed number does not', withText(text.replace('export const SCOUR_LAY = 0;', 'export const SCOUR_LAY = 1;')) !== key);
    const sq = T.check({ ...ask, tool: 'salmon-run' }), sk = T.keyOf(sq, tmp); fs.appendFileSync(path.join(tmp, 'ui', 'needs.js'), '\n');
    check('... nor a changed teller, for the tool that asks it only', T.keyOf(sq, tmp) !== sk && T.keyOf(q, tmp) === key);
    fs.appendFileSync(path.join(tmp, 'sim', 'rng.js'), '\n'); check('... nor changed rules', T.keyOf(q, tmp) !== key);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  const src = path.join(ROOT, 'src'), base = T.keyOf(q, src);
  check('... nor other settings', ['from', 'seeds', 'years'].every(k => T.keyOf({ ...q, [k]: '7' }, src) !== base) && T.keyOf({ ...q, set: 'SCOUR_RATE=0' }, src) !== base);
  check('a number config.js does not have is refused', /NO_SUCH/.test(throws(() => T.keyOf({ ...q, set: 'NO_SUCH=1' }, src))));
  check('strange settings are refused', [{ tool: '../x' }, { tool: 'constructor' }, { bots: 'idle;$(id)' }, { from: '--src' }, { seeds: 257 }, { commit: 'main' }, { other: 1 }, { years: undefined }].every(m => throws(() => T.check({ ...ask, ...m }))));
  // § the split and the join
  const seedsOf = l => l.flatMap(p => Array.from({ length: p.seeds }, (_, i) => p.from + i));
  check('the machines take every seed once, 20 at most, evenly', [1, 3, 8, 21, 128, 256].every(n => { const l = T.shards({ ...q, seeds: String(n) }), s = seedsOf(l), c = l.map(p => p.seeds);
    return s.length === n && s.every((v, i) => v === 129 + i) && l.length <= 20 && Math.max(...c) - Math.min(...c) <= 1; }));
  const two = T.check({ ...ask, tool: 'salmon-run', from: 9, seeds: 2 }), L = (b, s) => `${b} seed ${s}: x`;
  const parts = [`head\n${L('idle', 10)}\n${L('novice', 10)}\n== idle: part`, `head\n${L('idle', 9)}\n${L('novice', 9)}`];
  check('joined in the order of one machine, without the parts\' own summaries', T.join(two, parts) === [L('idle', 9), L('idle', 10), L('novice', 9), L('novice', 10)].join('\n') + '\n');
  check('... a missing, doubled or foreign valley is an error', /novice 9/.test(throws(() => T.join(two, [parts[0], L('idle', 9)]))) && /twice/.test(throws(() => T.join(two, [...parts, L('idle', 9)]))) && /not asked/.test(throws(() => T.join(two, [...parts, L('idle', 11)]))));
  check('read back from a job\'s log', T.fromLog(['x', T.BEGIN, 'idle 1: a', T.END, 'y'].map(l => `2026-12-24T22:41:05.1234567Z ${l}`).join('\n')) === 'idle 1: a\n');
  // § the workflow
  const yml = fs.readFileSync(path.join(ROOT, '.github/workflows/sweep.yml'), 'utf8');
  check('the workflow starts by a pushed request or by hand only', /push:\n    branches: \['claude\/\*\*'\]\n    paths: \[tools\/sweep-request\.json\]\n  workflow_dispatch:/.test(yml) && !/pull_request|schedule/.test(yml));
  check('... may write nothing, and its shell lines hold no ${{ }}', !/: write/.test(yml) && /^permissions:\n  contents: read$/m.test(yml) && yml.split('\n').filter(l => /\brun:/.test(l)).every(l => /run: node tools\/sweep\.cjs (plan|shard|join)$/.test(l)));
  return out;
}
module.exports = { run };
