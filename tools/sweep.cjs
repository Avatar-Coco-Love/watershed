// Valley sweeps without the wait (Build 125, D-313; docs/systems/sweeps.md). Every result is saved under a key made of what decides it:
// src/sim, the numbers in config.js, the tool (and any src/ui file it reads) and its settings. The same question is never run twice, here or on GitHub.
//   node tools/sweep.cjs screen --tool tower-run --from 1 --seeds 8 --years 60 --bots idle   (here; 16 seeds at most)
//   node tools/sweep.cjs big --tool tower-run --from 129 --seeds 128 --years 60 --bots idle,novice   (on GitHub Actions)
// `big` prints a saved result, or writes tools/sweep-request.json: commit and push it, then the same command with `--wait` fetches it.
// `--set NAME=v;NAME=v` tries config numbers, `--commit <40 letters>` runs another commit's src ("before"; tower-run only).
// `plan`, `shard` and `join` are the steps of .github/workflows/sweep.yml. A tool fits if it takes --from, --seeds, --years and --bots and
// prints one line a valley ("idle 7: ..." or "idle seed 7: ..."); with `--out` and an exported `report` it gets its summary too.
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), { execFileSync, spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), REQUEST = path.join(__dirname, 'sweep-request.json'), SAVED = path.join(ROOT, '.sweeps');
const TOOLS = { 'tower-run': { src: true, report: true }, 'sea-run': {}, 'salmon-run': {} }, SETTINGS = ['from', 'seeds', 'years', 'bots', 'size', 'land', 'shapes', 'set'];
const SCREEN = 16, BIG = 256, MACHINES = 20, CORES = 4, BEGIN = '--- sweep begin', END = '--- sweep end';
const sh = (cmd, args, more = {}) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, ...more });

function check(q) { // the request, tidied, or an error: nothing but plain settings ever reaches a command
  const tool = TOOLS[q.tool], out = { tool: q.tool };
  if (!Object.hasOwn(TOOLS, q.tool)) throw new Error(`--tool is one of ${Object.keys(TOOLS).join(', ')}`);
  for (const k of Object.keys(q)) if (![...SETTINGS, 'tool', 'commit', 'key'].includes(k)) throw new Error(`unknown setting ${k}`);
  for (const k of SETTINGS) if (q[k] !== undefined) {
    const v = String(q[k]);
    if (!(['bots', 'shapes', 'set'].includes(k) ? /^\w[\w.,;=-]*$/ : /^[1-9]\d{0,5}$/).test(v)) throw new Error(`--${k} cannot be "${v}"`);
    out[k] = v;
  }
  for (const k of ['from', 'seeds', 'years', 'bots']) if (!out[k]) throw new Error(`--${k} is missing`);
  if (+out.seeds > BIG) throw new Error(`${BIG} seeds at most`);
  if (q.commit) { if (!tool.src || !/^[0-9a-f]{40}$/.test(q.commit)) throw new Error('--commit is a full commit id, for tower-run only'); out.commit = q.commit; }
  return out;
}

function sources(q) { // the src folder the sweep runs on
  if (!q.commit) return path.join(ROOT, 'src');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sweep-')), tar = path.join(dir, 'src.tar');
  try { sh('git', ['cat-file', '-e', q.commit + '^{commit}'], { stdio: 'ignore' }); } catch { sh('git', ['fetch', '-q', '--depth', '1', 'origin', q.commit]); }
  sh('git', ['archive', '-o', tar, q.commit, 'src']); sh('tar', ['-xf', tar, '-C', dir]);
  return path.join(dir, 'src');
}

// config.js without VERSION and comments: every PR changes those, and no valley reads them
const numbers = text => text.replace(/^export const VERSION = .*$/m, '').replace(/^\/\/.*$/gm, '').replace(/;[ \t]*\/\/.*$/gm, ';').replace(/\n\s*\n+/g, '\n');
function keyOf(q, src) {
  const h = crypto.createHash('sha256'), add = (name, text) => h.update(`${name}\0${text.length}\0${text}\0`);
  for (const f of fs.readdirSync(path.join(src, 'sim')).sort()) add(f, fs.readFileSync(path.join(src, 'sim', f), 'utf8'));
  const config = numbers(fs.readFileSync(path.join(src, 'config.js'), 'utf8')); add('config', config);
  for (const p of (q.set || '').split(/[;,]/)) if (p && !config.includes(`export const ${p.split('=')[0]} =`)) throw new Error(`no ${p.split('=')[0]} in config.js`);
  const tool = fs.readFileSync(path.join(__dirname, q.tool + '.cjs'), 'utf8'); add(q.tool, tool);
  for (const m of tool.matchAll(/require\('\.\/([\w-]+\.cjs)'\)/g)) add(m[1], fs.readFileSync(path.join(__dirname, m[1]), 'utf8'));
  for (const m of tool.matchAll(/src\('(ui\/[\w-]+\.js)'\)/g)) add(m[1], fs.readFileSync(path.join(src, m[1]), 'utf8')); // salmon-run asks the page's teller
  for (const k of SETTINGS) add(k, q[k] || '');
  return h.digest('hex').slice(0, 20);
}

function shards(q) { // the seeds in up to 20 even, touching pieces, each at least a machine's worth of valleys
  const seeds = +q.seeds, n = Math.min(MACHINES, seeds, Math.ceil(seeds * q.bots.split(',').length / CORES)), out = [];
  for (let k = 0, at = +q.from; k < n; k++) { const c = Math.floor(seeds * (k + 1) / n) - Math.floor(seeds * k / n); out.push({ from: at, seeds: c }); at += c; }
  return out;
}

const VALLEY = /^((?:[\w-]+ )?(?!seed )[\w-]+) (?:seed )?(\d+): /;
function join(q, texts, rows = null) { // every valley once, in the order one machine would print them; an error if any is missing
  const bots = q.bots.split(','), at = new Map();
  const names = q.tool === 'sea-run' ? (q.shapes || 'none').split(',').flatMap(s => bots.map(b => `${s} ${b}`)) : bots;
  for (const line of texts.join('\n').split('\n')) { const m = line.match(VALLEY); if (m) { const id = `${m[1]} ${m[2]}`; if (at.has(id)) throw new Error(`${id} twice`); at.set(id, line); } }
  const lines = [], missing = [];
  for (const b of names) for (let s = +q.from; s < +q.from + +q.seeds; s++) if (at.has(`${b} ${s}`)) lines.push(at.get(`${b} ${s}`)); else missing.push(`${b} ${s}`);
  if (missing.length || at.size !== lines.length) throw new Error(`missing valleys: ${missing.join(', ') || 'none'}; ${at.size - lines.length} not asked for`);
  if (!rows) return lines.join('\n') + '\n';
  rows.sort((a, b) => bots.indexOf(a.bot) - bots.indexOf(b.bot) || a.seed - b.seed);
  return require(path.join(__dirname, q.tool + '.cjs')).report(rows).join('\n') + '\n';
}

function runTool(q, src, out) { // one run on this machine: the text it printed
  const args = [path.join(__dirname, q.tool + '.cjs')];
  for (const k of SETTINGS) if (q[k]) args.push('--' + k, q[k]);
  if (TOOLS[q.tool].src) args.push('--src', src);
  if (TOOLS[q.tool].report && out) args.push('--out', out);
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] });
  if (r.status !== 0) throw new Error(`${q.tool} stopped with ${r.status}`);
  return r.stdout;
}

// § GitHub: the join job's log holds the result (the artifact itself lives on a host a cloud session may not reach)
const repo = () => process.env.GITHUB_REPOSITORY || sh('git', ['remote', 'get-url', 'origin']).trim().replace(/\.git$/, '').split(/[/:]/).slice(-2).join('/');
const api = p => sh('gh', ['api', `repos/${repo()}/${p}`], { stdio: ['ignore', 'pipe', 'pipe'] });
function savedRun(key) { // the id of the sweep run that holds this key; only this repo's own sweep.yml counts, never a fork's
  for (const a of JSON.parse(api(`actions/artifacts?name=sweep-${key}`)).artifacts) {
    const run = JSON.parse(api(`actions/runs/${a.workflow_run.id}`));
    if (run.path.split('@')[0] === '.github/workflows/sweep.yml' && run.head_repository && run.head_repository.id === run.repository.id && !a.expired) return run.id;
  }
  return 0;
}
function fromLog(log) {
  const lines = log.split('\n').map(l => l.replace(/^\uFEFF?\d{4}-\S+Z ?/, '').replace(/\r$/, '')), a = lines.indexOf(BEGIN), b = lines.indexOf(END);
  if (a < 0 || b < a) throw new Error('no result in the log');
  return lines.slice(a + 1, b).join('\n') + '\n';
}
function fetched(key) {
  const id = savedRun(key); if (!id) return null;
  const job = JSON.parse(api(`actions/runs/${id}/jobs?per_page=100`)).jobs.find(j => j.name === 'join');
  return fromLog(api(`actions/jobs/${job.id}/logs`));
}

module.exports = { check, keyOf, numbers, shards, join, fromLog, BEGIN, END, SCREEN };
if (require.main !== module) return;

(async () => {
  const [step, ...rest] = process.argv.slice(2), arg = {};
  for (let i = 0; i < rest.length; i++) if (rest[i] === '--wait') arg.wait = true; else if (rest[i].startsWith('--')) arg[rest[i].slice(2)] = rest[++i];
  const print = (file, note) => { console.log(fs.readFileSync(file, 'utf8').split('\n').filter(l => l.startsWith('== ')).join('\n')); console.log(`${note}: ${file}`); };
  if (step === 'screen' || step === 'big') {
    const { wait, ...asked } = arg, q = check(asked), src = sources(q), key = keyOf(q, src), file = path.join(SAVED, key + '.txt');
    if (step === 'screen' && +q.seeds > SCREEN) throw new Error(`a screen is ${SCREEN} seeds at most; use big`);
    fs.mkdirSync(SAVED, { recursive: true });
    if (fs.existsSync(file)) return print(file, 'saved before');
    if (step === 'screen') { const t = Date.now(); const text = runTool(q, src); join(q, [text]); fs.writeFileSync(file, text); console.log(text);
      return console.log(`${Math.round((Date.now() - t) / 1000)} s: ${file}`); }
    for (let k = 0; ; k++) {
      const text = fetched(key); if (text) { fs.writeFileSync(file, text); return print(file, 'from GitHub'); }
      if (!wait) break;
      if (k >= 120) throw new Error('nothing after 40 minutes: look at the sweep run on GitHub');
      const branch = sh('git', ['branch', '--show-current']).trim(), runs = JSON.parse(api(`actions/runs?per_page=20&branch=${encodeURIComponent(branch)}`)).workflow_runs;
      const run = runs.find(r => r.path.split('@')[0] === '.github/workflows/sweep.yml');
      if (!run && k >= 9) throw new Error('no sweep run on this branch: is the request committed and pushed?');
      if (run && run.status === 'completed' && run.conclusion !== 'success') throw new Error(`the sweep run failed: ${run.html_url}`);
      await new Promise(r => setTimeout(r, 20000));
    }
    fs.writeFileSync(REQUEST, JSON.stringify({ ...q, key }, null, 2) + '\n');
    return console.log(`asked for ${key} in tools/sweep-request.json: commit and push it, then run this again with --wait`);
  }
  // § the workflow's steps. SWEEP_REQUEST: the request typed into a manual start; else the pushed file
  const raw = JSON.parse(process.env.SWEEP_REQUEST || fs.readFileSync(REQUEST, 'utf8')), q = check(raw), dir = path.join(ROOT, 'out');
  if (step === 'plan') {
    const key = keyOf(q, sources(q)); if (raw.key && raw.key !== key) throw new Error(`asked for ${raw.key}, this commit is ${key}: push the src you asked with`);
    const done = savedRun(key), list = done ? [] : shards(q);
    console.log(done ? `${key} is saved already, in run ${done}` : `${key}: ${list.length} machines`);
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `key=${key}\nshards=${JSON.stringify(list)}\n`);
  } else if (step === 'shard') {
    const part = check({ ...q, from: process.env.SWEEP_FROM, seeds: process.env.SWEEP_SEEDS }), name = path.join(dir, `part-${part.from}`); fs.mkdirSync(dir, { recursive: true });
    const text = runTool(part, sources(part), name + '.json'); fs.writeFileSync(name + '.txt', text); console.log(text);
  } else if (step === 'join') {
    const read = end => fs.readdirSync(dir).filter(f => f.startsWith('part-') && f.endsWith(end)).map(f => fs.readFileSync(path.join(dir, f), 'utf8'));
    const text = join(q, read('.txt'), TOOLS[q.tool].report ? read('.json').flatMap(t => JSON.parse(t)) : null);
    fs.writeFileSync(path.join(dir, 'result.txt'), text); console.log(`${BEGIN}\n${text}${END}`);
  } else throw new Error('screen or big (see the top of this file)');
})().catch(e => { console.error(e.message); process.exitCode = 1; });
