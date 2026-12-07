// Runs every tests/*.test.cjs (or those whose name contains the argument). One dot per passing check,
// full detail only for failures (D-201). Each test file exports async run() → [{ name, ok, detail }].
const fs = require('fs');
const path = require('path');

(async () => {
  const filter = process.argv[2] || '';
  const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.cjs') && f.includes(filter)).sort();
  let pass = 0; const fails = [];
  for (const f of files) {
    let res;
    try { res = await require(path.join(__dirname, f)).run(); }
    catch (e) { res = [{ name: 'file ran without throwing', ok: false, detail: e.stack.split('\n').slice(0, 3).join(' | ') }]; }
    for (const r of res) {
      if (r.ok) { pass++; process.stdout.write('.'); } else { fails.push(`${f}: ${r.name}${r.detail ? ' — ' + r.detail : ''}`); process.stdout.write('F'); }
    }
  }
  console.log(`\n${pass} passed, ${fails.length} failed (${files.length} files)`);
  for (const l of fails) console.log('FAIL ' + l);
  process.exit(fails.length ? 1 : 0);
})();
