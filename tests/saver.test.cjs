// When the valley is saved (ui/saver.js, Build 42: moved out of main.js with no change in play). Headless: a fake
// localStorage stands in for the browser's; the browser path is in save.test.cjs.
async function run() {
  const C = await import('../src/config.js');
  const { makeSaver } = await import('../src/ui/saver.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const { makeForest } = await import('../src/sim/forest.js');
  const { readSave } = await import('../src/sim/save.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const store = {}; let blocked = false;
  global.window = { localStorage: {
    getItem: k => store[k] ?? null,
    setItem: (k, v) => { if (blocked) throw new Error('blocked'); store[k] = v; },
  } };
  try {
    const t = makeTerrain(3), n = t.size;
    const parts = () => [t, makeClock(), null, new Float32Array(n * n), makeForest(n)];
    const s = makeSaver(parts);
    check('nothing is due at first', !s.due(true, false));
    s.tick(C.SAVE_MIN_GAP); s.changed = true;
    check('a change is due after SAVE_MIN_GAP, the brush idle', s.due(true, true));
    check('not while the brush is held', !s.due(false, true));
    s.changed = false; s.tick(C.AUTOSAVE_SECONDS);
    check('the running clock is due after AUTOSAVE_SECONDS, a paused one is not', s.due(true, false) && !s.due(true, true));
    let slices = 0; do { s.slice(); slices++; } while (s.saving && slices < 1000);
    const back = readSave(store[C.SAVE_KEY] || '');
    check('the sliced autosave writes a save that reads back', slices > 1 && !back.error && back.seed === 3 && back.size === n, JSON.stringify({ slices, err: back.error }));
    check('after a slice the gap starts again', s.since === 0 && !s.changed && !s.due(true, false));
    s.tick(1); s.slice(); s.changed = true;
    check('a slice under way is always due', !!s.saving && s.due(false, true));
    const ok = s.save();
    check('save() writes at once and drops the slice under way', ok === true && !s.saving && !s.changed && s.since === 0);
    blocked = true;
    check('with storage blocked save() just reports false', s.save() === false);
  } finally { delete global.window; }
  return out;
}
module.exports = { run };
