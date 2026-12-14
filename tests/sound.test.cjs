// Sound 1 (docs/systems/sound.md, D-127). Nobody can hear a test, so the mapping from the valley to each voice's level
// is checked headless (audio/levels.js), and the browser part checks the rules around it: no sound before a tap or key,
// silent when paused, in the menu or hidden, the mute kept across a reload (and blocked storage harmless), and the
// menu's Sound button ≥ 44 px by touch, mouse and keys.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const L = await import('../src/audio/levels.js'), C = await import('../src/config.js');
  const { isWetYear, isDryYear } = await import('../src/sim/weather.js');
  const size = 64, n = size * size;
  // § a valley by hand: a slope from 0 (bottom) to 1 (top rows), so the top quarter is the heights
  const height = new Float32Array(n).map((_, i) => 1 - Math.floor(i / size) / (size - 1));
  const none = new Float32Array(n), full = new Float32Array(n).fill(1);
  const ages = a => new Float32Array(n).fill(a);
  const flow = share => { const f = new Float32Array(n); for (let i = 0; i < n * share; i++) f[(i * 7919) % n] = C.RIVER_FULL; return f; };
  const lv = (opts, seasons = 2, usual = 0) => L.soundLevels(L.survey({ size, height, ...opts }), 1, seasons, usual);

  // § wind
  const some = new Float32Array(n).fill(0.25), bare = lv({}), young = lv({ cover: some, age: ages(1) }), old = lv({ cover: some, age: ages(C.FOREST_OLD) });
  check('a bare valley has no wind in the trees', bare.trees === 0, JSON.stringify(bare));
  check('old woods sound louder than young woods, and young ones than none', old.trees > young.trees && young.trees > 0, `${young.trees} ${old.trees}`);
  check('old woods are loud at full canopy', lv({ cover: full, age: ages(C.FOREST_OLD) }).trees > 0.9);
  const heightsWooded = new Float32Array(n); for (let i = 0; i < n / 4; i++) heightsWooded[i] = 1; // the top quarter
  check('wind over open heights is louder than over wooded heights', bare.ridge > lv({ cover: heightsWooded, age: ages(5) }).ridge, `${bare.ridge}`);
  check('a flat valley still has a breeze, never silence', lv({ height: new Float32Array(n) }).ridge > 0);
  check('winter woods are softer (leaves down)', lv({ cover: full, age: ages(200) }, 3).trees < lv({ cover: full, age: ages(200) }, 2).trees);
  // § rain: by season and the year's weather (sim/weather.js); showers come and go
  let wet = -1, dry = -1, plain = -1;
  for (let y = 4; y < 200 && (wet < 0 || dry < 0 || plain < 0); y++) {
    if (wet < 0 && isWetYear(1, y)) wet = y; else if (dry < 0 && isDryYear(1, y)) dry = y; else if (plain < 0 && !isWetYear(1, y) && !isDryYear(1, y)) plain = y;
  }
  const rainOver = (y, season) => { let s = 0; for (let k = 0; k < 64; k++) s += lv({}, y * 4 + season + (k + 0.5) / 64).rain; return s / 64; };
  check('a wet spring rains louder than an ordinary spring, and that than a dry spring',
    rainOver(wet, 0) > rainOver(plain, 0) && rainOver(plain, 0) > rainOver(dry, 0), `${rainOver(wet, 0)} ${rainOver(plain, 0)} ${rainOver(dry, 0)}`);
  check('an ordinary summer rains less than its spring', rainOver(plain, 1) < rainOver(plain, 0));
  const shows = new Set(); for (let k = 0; k < 64; k++) shows.add(L.shower(1, 8 + k / 8));
  check('rain comes in showers within a season', shows.size === 2, [...shows].join());
  check('the showers are the same each time (seeded)', L.shower(1, 9.3) === L.shower(1, 9.3));
  // § river and flood
  const r1 = lv({ flow: flow(0.005) }), r2 = lv({ flow: flow(0.03) });
  check('no river, no river sound', bare.river === 0);
  check('more river is louder', r2.river > r1.river && r1.river > 0, `${r1.river} ${r2.river}`);
  check('a river at its usual flow is no flood', lv({ flow: flow(0.03) }, 2, 0.03).flood === 0);
  const fl = lv({ flow: flow(0.09) }, 2, 0.03);
  check('a river at three times its usual is a flood', fl.flood > 0.9, String(fl.flood));
  check('a young valley\'s first rivers are no flood', lv({ flow: flow(0.004) }, 2, 0.0005).flood === 0);
  let u = 0.03; for (let k = 0; k < 40; k++) u = L.followUsual(u, 0.06, 1);
  check('the usual river follows a lasting change within some years', Math.abs(u - 0.06) < 0.002, String(u));
  check('a season of flood moves the usual only a little', L.followUsual(0.03, 0.09, 1) < 0.04);
  check('every level stays between 0 and 1', [bare, young, old, r1, r2, fl].every(o => Object.values(o).every(v => v >= 0 && v <= 1)));
  // § gains: silence when off; quiet when on
  const loud = { trees: 1, ridge: 1, rain: 1, river: 1, flood: 1 };
  const off = L.soundGains(loud, false);
  check('off is silent: every gain 0', Object.values(off).every(v => v === 0));
  for (const t of [0, 3, 17, 40]) { const g = L.soundGains(loud, true, t); if (!(g.master <= 0.25 && g.trees + g.ridge + g.rain + g.river <= 2.5)) check('quiet at the loudest', false, JSON.stringify(g)); }
  check('the whole mix stays quiet (master ≤ 0.25)', C.SOUND_MASTER <= 0.25);
  check('gusts rise and fall but never stop the wind', [0, 5, 9, 20, 33].every(t => L.gust(t) >= C.SOUND_GUST_LOW && L.gust(t) <= 1));
  check('on only once started, not muted, running and shown',
    L.soundOn({ started: true }) && !L.soundOn({ started: false }) && !L.soundOn({ started: true, muted: true })
    && !L.soundOn({ started: true, paused: true }) && !L.soundOn({ started: true, hidden: true }));

  // § browser
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1');
    await page.waitForFunction(() => window.__ws && window.__ws.sound, null, { timeout: 10000 });
    await page.waitForTimeout(400);
    const st = () => page.evaluate(() => { const s = window.__ws.sound; return { ctx: !!s.ctx, state: s.ctx && s.ctx.state, on: s.on, muted: s.muted,
      master: s.gains && s.gains.master, levels: s.levels, label: document.getElementById('menu-sound').textContent }; });
    check('no sound is made before a tap or key', !(await st()).ctx);
    await page.touchscreen.tap(195, 120); await page.waitForTimeout(1600);
    let s = await st();
    check('a tap starts the sound, quiet', s.ctx && s.on && s.master > 0 && s.master <= 0.25, JSON.stringify(s));
    check('the levels are read from the valley (a breeze over the heights)', s.levels.ridge > 0, JSON.stringify(s.levels));
    await page.keyboard.press(' '); await page.waitForTimeout(300);
    s = await st();
    check('paused: silent', !s.on && s.master === 0, JSON.stringify(s));
    await page.keyboard.press(' '); await page.keyboard.press('m'); await page.waitForTimeout(300);
    s = await st();
    check('the menu (it pauses): silent', !s.on && s.master === 0);
    const box = await page.evaluate(() => { const r = document.getElementById('menu-sound').getBoundingClientRect(); return { w: r.width, h: r.height, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    check('the Sound button is at least 44 px', box.w >= 44 && box.h >= 44, JSON.stringify(box));
    await page.touchscreen.tap(box.x, box.y); s = await st();
    check('a tap on Sound mutes', s.muted && s.label === 'Sound: off', JSON.stringify(s));
    await page.focus('#menu-sound'); await page.keyboard.press('Enter'); s = await st();
    check('Enter on Sound turns it back on', !s.muted && s.label === 'Sound: on');
    await page.keyboard.press('Escape'); await page.keyboard.press('n'); s = await st();
    check('N mutes from the map', s.muted);
    await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.sound, null, { timeout: 10000 });
    await page.touchscreen.tap(195, 120); await page.waitForTimeout(300); s = await st();
    check('the mute is kept across a reload, and muted nothing is made', s.muted && !s.ctx && s.label === 'Sound: off', JSON.stringify(s));
    await page.keyboard.press('n'); await page.waitForTimeout(1500); s = await st();
    check('N turns it on again, and it plays', !s.muted && s.ctx && s.on && s.master > 0, JSON.stringify(s));
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(300); s = await st();
    check('the page hidden: silent and suspended', !s.on && s.state !== 'running', JSON.stringify(s));
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(800); s = await st();
    check('shown again: it plays again', s.on && s.state === 'running', JSON.stringify(s));
    await ctx.close();
    // Blocked storage (a sandboxed frame): the game and its sound still run.
    const ctx2 = await browser.newContext({ viewport: { width: 320, height: 568 } });
    await ctx2.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
    const p2 = await ctx2.newPage(); p2.on('pageerror', e => errors.push('blocked: ' + e.message));
    await p2.goto(srv.url + '?seed=2'); await p2.waitForFunction(() => window.__ws && window.__ws.sound, null, { timeout: 10000 });
    await p2.mouse.click(160, 100); await p2.keyboard.press('n'); await p2.keyboard.press('n');
    check('blocked storage: mute still toggles, no error', await p2.evaluate(() => !window.__ws.sound.muted));
    await ctx2.close();
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close && srv.close(); }
  return out;
}
module.exports = { run };
