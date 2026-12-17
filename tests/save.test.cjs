// Save and load one valley (D-205): the save format round-trips, refuses what it can't read, upgrades old formats,
// and in the browser a shaped valley and its clock come back after a reload, while broken storage never breaks the game.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const { makeSave, readSave, saveSteps } = await import('../src/sim/save.js');
  const { makeTerrain, applyBrush } = await import('../src/sim/terrain.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const C = await import('../src/config.js');

  // § format (headless)
  const t = makeTerrain(7);
  applyBrush(t, 100, 120, 10, 0.3); applyBrush(t, 30, 40, 10, -0.5);
  const clock = makeClock(); clock.seasons = 37.25; clock.speed = 10; clock.paused = true;
  const text = makeSave(t, clock), back = readSave(text);
  let worst = 0;
  if (back.height) for (let i = 0; i < t.height.length; i++) worst = Math.max(worst, Math.abs(back.height[i] - t.height[i]));
  check('a save round-trips the seed, size and every height (within 1/65535)', !back.error && back.seed === 7 && back.size === t.size && worst <= 1 / 65535, back.error || `worst ${worst}`);
  check('a save round-trips the clock, speed and pause', JSON.stringify(back.clock) === JSON.stringify({ seasons: 37.25, speed: 10, paused: true }), JSON.stringify(back.clock));
  const s = JSON.parse(text);
  check(`a save is format ${C.SAVE_FORMAT} and records the version`, s.format === C.SAVE_FORMAT && s.version === C.VERSION);
  check('a 256² valley save stays small (under 200 KB)', text.length < 200000, `${text.length} chars`);
  check('readSave refuses non-JSON, an empty string and a save with no format',
    !!readSave('{oops').error && !!readSave('').error && !!readSave('{"seed":1}').error);
  check('readSave refuses a save from a newer game', /newer/.test(readSave(JSON.stringify({ ...s, format: C.SAVE_FORMAT + 1 })).error || ''));
  check('readSave refuses heights of the wrong length', !!readSave(JSON.stringify({ ...s, size: 128 })).error);
  check('readSave refuses broken heights', !!readSave(JSON.stringify({ ...s, heights: '!!!' })).error);
  const odd = readSave(JSON.stringify({ ...s, clock: { seasons: -3, speed: 7, paused: 'yes' } }));
  check('a bad clock falls back to Spring, 1×, playing', !odd.error && odd.clock.seasons === 0 && odd.clock.speed === 1 && odd.clock.paused === false, JSON.stringify(odd.clock));
  // The upgrade path: a format-(n-1) save is passed through UPGRADES[n-1] before it is read.
  const old = { ...s, format: C.SAVE_FORMAT - 1, ground: s.heights }; delete old.heights;
  const up = { [C.SAVE_FORMAT - 1]: o => { const n = { ...o, format: o.format + 1, heights: o.ground }; delete n.ground; return n; } };
  const upgraded = readSave(JSON.stringify(old), up);
  check('an older format is upgraded step by step, then read', !upgraded.error && upgraded.seed === 7, upgraded.error);
  check('an older format with no upgrade step is refused, not misread', /no upgrade/.test(readSave(JSON.stringify(old), {}).error || ''));

  // § slices (Audit 30): the autosave's slices give the same save as makeSave, from a copy taken at the first slice.
  {
    const { makeForest } = await import('../src/sim/forest.js');
    const n = t.size * t.size, fo = makeForest(t.size), w = { steps: 77, depth: new Float32Array(n) }, soil = new Float32Array(n);
    for (let i = 0; i < n; i++) { w.depth[i] = (i % 13) / 900; soil[i] = (i % 17) / 400; fo.cover[i] = (i % 5) / 5; fo.age[i] = i % 300; fo.dead[i] = (i % 3) / 50; fo.burn[i] = i % 9; }
    const whole = makeSave(t, clock, w, soil, fo), g = typeof saveSteps === 'function' ? saveSteps(t, clock, w, soil, fo) : null;
    let r = g && g.next(), slices = 1;
    const was = t.height[5]; t.height[5] = 0.123; w.depth.fill(0); fo.cover.fill(1); clock.seasons += 1; // the valley moves on mid-save
    while (r && !r.done) { r = g.next(); slices++; }
    t.height[5] = was; clock.seasons -= 1;
    check('a save made in slices equals one made at once, from the valley as it was at its first slice', !!r && r.value === whole && slices >= 10, `${slices} slices`);
  }

  // § browser
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.game, null, { timeout: 10000 });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=5'); await ready(page);
    const fresh = await page.evaluate(() => window.__ws.game.resumed);
    const v = await page.evaluate(() => window.__ws.view);
    const px = v.x + v.side * 0.4, py = v.y + v.side * 0.55;
    for (let i = 0; i < 4; i++) await page.touchscreen.tap(px, py);
    await page.tap('#speed-step'); await page.tap('#speed-step'); await page.waitForTimeout(1200); await page.tap('#pause');
    await page.waitForTimeout(800); // a save follows a button press within SAVE_MIN_GAP
    const before = await page.evaluate(() => ({ h: Array.from(window.__ws.terrain.height), c: { ...window.__ws.game.clock } }));
    await page.reload(); await ready(page);
    const after = await page.evaluate(() => ({ h: Array.from(window.__ws.terrain.height), c: { ...window.__ws.game.clock }, seed: window.__ws.seed,
      resumed: window.__ws.game.resumed, season: document.getElementById('season').textContent, pause: document.getElementById('pause').textContent }));
    let worst = 0; for (let i = 0; i < before.h.length; i++) worst = Math.max(worst, Math.abs(after.h[i] - before.h[i]));
    check('browser: a new visit starts fresh', fresh === false);
    check('browser: after a reload the shaped valley is back', after.resumed && after.seed === 5 && worst <= 1 / 65535, `resumed ${after.resumed}, worst ${worst}`);
    check('browser: after a reload the clock, speed and pause are back, and the plate shows them',
      after.c.seasons === before.c.seasons && after.c.speed === 10 && after.c.paused && after.pause === 'Play' && after.season !== 'Spring',
      JSON.stringify({ before: before.c, after: after.c, season: after.season }));
    await page.goto(srv.url); await ready(page);
    check('browser: with no seed in the address, the saved valley loads', await page.evaluate(() => window.__ws.seed === 5 && window.__ws.game.resumed));
    await page.goto(srv.url + '?seed=9'); await ready(page);
    check('browser: a link for a different seed resumes the save and asks first (systems/menu.md)',
      await page.evaluate(() => window.__ws.seed === 5 && window.__ws.game.resumed && window.__ws.menu.open && window.__ws.menu.step === 'link'));
    // The autosave runs a slice a frame (Audit 30): spread over several frames, and it lands in storage.
    const sliced = await page.evaluate(async () => {
      const ws = window.__ws, before = localStorage.getItem('watershed.valley');
      ws.hud.actions.speed(3); // 3×: its clock saves every AUTOSAVE_SECONDS (10× waits AUTOSAVE_FAST_SECONDS, Build 99)
      const t0 = performance.now(); while (!ws.saving && performance.now() - t0 < 8000) await new Promise(r => requestAnimationFrame(r));
      let frames = 0; while (ws.saving && frames < 200) { await new Promise(r => requestAnimationFrame(r)); frames++; }
      ws.hud.actions.togglePause();
      return { frames, wrote: localStorage.getItem('watershed.valley') !== before };
    });
    check('browser: the autosave is spread over several frames, then written', sliced.frames >= 5 && sliced.frames < 200 && sliced.wrote, JSON.stringify(sliced));
    check('browser: no errors', errors.length === 0, errors.join(' | '));
    await ctx.close();

    // A save the game can't read (here from a newer game) is not misread: seed 1 starts fresh.
    const ux = await browser.newContext();
    await ux.addInitScript(() => localStorage.setItem('watershed.valley', '{"format":99}'));
    const up2 = await ux.newPage(); await up2.goto(srv.url); await ready(up2);
    check('browser: an unreadable save starts seed 1 fresh', await up2.evaluate(() => window.__ws.seed === 1 && !window.__ws.game.resumed));
    await ux.close();

    // Storage that throws (private mode, a sandboxed frame) must not break the game.
    const bx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await bx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('denied'); } }); });
    const bp = await bx.newPage(), berr = []; bp.on('pageerror', e => berr.push(e.message));
    await bp.goto(srv.url + '?seed=4'); await ready(bp);
    const saved = await bp.evaluate(() => window.__ws.save());
    check('browser: with storage blocked the game runs, and saving just reports false', saved === false && berr.length === 0, berr.join(' | '));
    await bx.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
