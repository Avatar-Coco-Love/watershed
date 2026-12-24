// Docs health (D-007): keeps the start-of-conversation read cheap and the records consistent.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const DOC_CAP = 8192, PROGRESS_CAP = 4096, CODE_CAP = 500;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });

  const docs = ['CLAUDE.md', ...walk('docs').filter(f => f.endsWith('.md') && !f.startsWith('docs/archive/'))];
  const over = docs.map(f => [f, fs.statSync(path.join(ROOT, f)).size]).filter(([, n]) => n > DOC_CAP);
  check(`docs under ${DOC_CAP} bytes (archive exempt)`, over.length === 0, over.map(([f, n]) => `${f}=${n}`).join(', '));

  const prog = read('docs/PROGRESS.md');
  check(`PROGRESS.md under ${PROGRESS_CAP} bytes`, Buffer.byteLength(prog) <= PROGRESS_CAP, `${Buffer.byteLength(prog)} bytes`);
  check('PROGRESS.md has exactly one Next up', (prog.match(/^## Next up/gm) || []).length === 1);
  // The Next up names the next PR's number and the type the rotation makes due (D-008).
  const counter = +(prog.match(/^PR counter: (\d+)/m) || [])[1];
  const next = (prog.split(/^## Next up.*$/m)[1] || '').match(/\b(Build|Design|Audit|Learn) (\d+)/);
  const due = n => n % 10 === 0 ? 'Audit' : n % 5 === 0 ? 'Design' : 'Build';
  check('Next up names PR counter + 1 and a type the rotation allows (Learn may replace a Build)',
    !!counter && !!next && +next[2] === counter + 1 && (next[1] === due(counter + 1) || (next[1] === 'Learn' && due(counter + 1) === 'Build') ||
      /(in place of the (Design|Audit) turn|turn moved from \d+) \(owner, D-\d{3}\)/.test(prog.split(/^## Next up.*$/m)[1] || '')), // the owner may swap a turn (D-312)
    next ? `counter ${counter}, next "${next[0]}", due ${due(counter + 1)}` : `counter ${counter}, no "Build n" in Next up`);
  check('PROGRESS.md has a Reins table', /^## Reins/m.test(prog) && /\| (Owner|Shared|Claude) \|/.test(prog));

  const version = (read('src/config.js').match(/VERSION = '([^']+)'/) || [])[1];
  const versions = [...read('docs/CHANGELOG.md').matchAll(/^## v(\S+)/gm)].map(m => m[1]);
  check('VERSION matches the top changelog entry', !!version && versions[0] === version, `config ${version}, changelog ${versions[0]}`);
  check('PROGRESS.md version matches VERSION', prog.includes(`Version: ${version}`));
  check('changelog versions are unique', new Set(versions).size === versions.length);
  // Audit 80: systems/save.md still said format 10 a whole run after Audit 70 made it 11.
  const fmt = (read('src/config.js').match(/SAVE_FORMAT = (\d+)/) || [])[1];
  check('systems/save.md names the current SAVE_FORMAT', !!fmt && read('docs/systems/save.md').includes('`SAVE_FORMAT` ' + fmt + ':'), `config ${fmt}`);

  const dec = walk('docs/decisions').map(read).join('\n');
  const ids = [...dec.matchAll(/^### (D-\d{3})/gm)].map(m => m[1]);
  check('decision IDs are unique', ids.length > 0 && new Set(ids).size === ids.length, `${ids.length} decisions`);
  // Audit 90: INDEX lacked D-255 at Audit 80 and D-266, D-268 to D-270 at Audit 90. Each decisions file's INDEX line
  // names every one of its D-numbers, alone, in a range ("D-120 to D-126") or open-ended ("D-200+").
  const index = read('docs/INDEX.md'), unindexed = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'docs/decisions'))) {
    const line = index.split('\n').find(l => l.includes('`decisions/' + f + '`')) || '', named = new Set();
    for (const m of line.matchAll(/D-(\d{3})(?: to D-(\d{3}))?/g)) for (let i = +m[1]; i <= +(m[2] || m[1]); i++) named.add(i);
    const plus = [...line.matchAll(/D-(\d{3})\+/g)].map(m => +m[1]);
    for (const m of read('docs/decisions/' + f).matchAll(/^### D-(\d{3})/gm)) if (!named.has(+m[1]) && !plus.some(p => +m[1] >= p)) unindexed.push(f + ' D-' + m[1]);
  }
  check('INDEX.md names every decision in its file\'s line', unindexed.length === 0, unindexed.join(', '));
  // Open questions live in QUESTIONS*.md (split by topic, Design 15); answered ones move to the archive (never both).
  const qFiles = fs.readdirSync(path.join(ROOT, 'docs')).filter(f => /^QUESTIONS.*\.md$/.test(f));
  const qs = qFiles.flatMap(f => [...read('docs/' + f).matchAll(/^## (Q-\d{3})/gm)].map(m => m[1]));
  check('question IDs are unique across the question files', qs.length > 0 && new Set(qs).size === qs.length, qFiles.join(', '));
  const answeredFile = 'docs/archive/QUESTIONS-ANSWERED.md';
  const answered = fs.existsSync(path.join(ROOT, answeredFile)) ? [...read(answeredFile).matchAll(/^## (Q-\d{3})/gm)].map(m => m[1]) : [];
  const both = answered.filter(q => qs.includes(q));
  check('an answered question is no longer open', both.length === 0, both.join(', '));

  const code = [...walk('src'), ...walk('tests')].filter(f => /\.c?js$/.test(f));
  const long = code.map(f => [f, read(f).split('\n').length]).filter(([, n]) => n > CODE_CAP);
  check(`code files under ${CODE_CAP} lines`, long.length === 0, long.map(([f, n]) => `${f}=${n}`).join(', '));
  // Build 97, lowered in Builds 98 and 107 (systems/upkeep.md): main.js keeps room for what comes next (Scenarios); move a block out before it grows.
  const mainLines = read('src/main.js').trimEnd().split('\n').length;
  check('src/main.js under 360 lines (soft cap, Build 107)', mainLines < 360, `${mainLines} lines`);
  const pasted = walk('tests').filter(f => f.endsWith('.cjs') && !f.endsWith('serve.cjs')).filter(f => /createServer\s*\(/.test(read(f)));
  check('tests serve through tests/serve.cjs', pasted.length === 0, pasted.join(', '));
  const simDom = walk('src/sim').filter(f => /\b(document|window|canvas)\b/.test(read(f)));
  check('src/sim has no DOM access (CLAUDE.md)', simDom.length === 0, simDom.join(', '));

  // Audit 100: `npm run touch` shows the clock plate at its widest, so it names every line the plate can show.
  const plate = (read('index.html').match(/<div id="clock"[^\n]*<\/div>/) || [''])[0];
  const lines = [...plate.matchAll(/<span id="([a-z]+)" hidden/g)].map(m => m[1]), touchTool = read('tools/touch.cjs');
  const unshown = lines.filter(id => !touchTool.includes(`'${id}'`));
  check('npm run touch shows every hidden line of the clock plate', lines.length > 0 && unshown.length === 0, unshown.join(', '));

  // Build 103: `npm run touch` opens every step the menu can show (the line in show() that hides the others).
  const hideLine = (read('src/ui/menu.js').match(/main\.hidden = [^\n]*/) || [''])[0];
  const steps = [...new Set([...hideLine.matchAll(/'([a-z]+)'/g)].map(m => m[1]))];
  const toolSteps = (touchTool.match(/const STEPS = \[[^\]]*\]/) || [''])[0];
  const unopened = steps.filter(s => !toolSteps.includes(`'${s}'`));
  check('npm run touch opens every step of the menu', steps.length >= 4 && unopened.length === 0, unopened.join(', ') || steps.join(', '));

  const inbox = fs.readdirSync(path.join(ROOT, 'docs/inbox')).filter(f => f !== 'README.md');
  check('inbox processed (only README left)', inbox.length === 0, inbox.join(', '));
  return out;
}
module.exports = { run };
