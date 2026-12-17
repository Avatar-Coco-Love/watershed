// Today's valley (Build 102, systems/today.md, D-282): one survey sheet a day that everyone shares. The date → seed
// mapping is pure (the UTC day, its own salt); the Menu's Today's valley button asks first, then starts that sheet.
// Checked with touch at 390×844, with mouse and keys at 1280×800.
const { serve } = require('./serve.cjs');
const DAY = 86400000;

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const T = await import('../src/ui/today.js');
  const C = await import('../src/config.js');

  // § the date → seed mapping (pure)
  const t0 = Date.UTC(2026, 11, 17, 0, 0, 0); // 17 December 2026, 00:00 UTC
  check('the same day gives the same sheet, from its first to its last millisecond', T.todaySeed(t0) === T.todaySeed(t0 + DAY - 1) && T.todaySeed(t0) === T.todaySeed(t0 + 12 * 3600000), T.todaySeed(t0));
  check('the sheet for 17 December 2026 is pinned (a change to the mapping would hand everyone a different valley)', T.todaySeed(t0) === 32225, T.todaySeed(t0));
  check('the day turns at 00:00 UTC: one millisecond before is the day before', T.dayNumber(t0) === 20804 && T.dayNumber(t0 - 1) === 20803);
  // The same instant read in Tokyo and in Los Angeles is one UTC day: a time in milliseconds carries no time zone.
  const iso = s => Date.parse(s);
  check('the same moment in any time zone is the same sheet', T.todaySeed(iso('2026-12-17T08:30:00+09:00')) === T.todaySeed(iso('2026-12-16T15:30:00-08:00')));
  let inRange = true, same = 0, distinct = new Set();
  for (let d = 20000; d < 21000; d++) {
    const s = T.daySeed(d); distinct.add(s);
    if (!(Number.isInteger(s) && s >= 1 && s <= C.NEW_SEED_MAX)) inRange = false;
    if (s === T.daySeed(d + 1)) same++;
  }
  check('a sheet is a whole number from 1 to NEW_SEED_MAX, like New valley\'s', inRange);
  check('no two days in a row share a sheet, and 1000 days give at least 990 sheets', same === 0 && distinct.size >= 990, `${same} repeats, ${distinct.size} sheets`);
  check('the day\'s label is the UTC date', T.dayLabel(t0) === '17 December' && T.dayLabel(iso('2026-12-17T08:30:00+09:00')) === '16 December', T.dayLabel(t0));

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.menu, null, { timeout: 10000 });
  const daySeed = page => page.evaluate(async () => (await import('./src/ui/today.js')).todaySeed(Date.now()));
  try {
    // § phone (touch): the button, its confirm, Keep, then start it for real
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=5'); await ready(page);
    const want = await daySeed(page);
    await page.tap('#menu-btn');
    const b = await page.evaluate(() => { const r = document.getElementById('menu-today').getBoundingClientRect(); return { w: r.width, h: r.height, in: r.top >= 0 && r.bottom <= innerHeight }; });
    check('390×844: Today\'s valley is in the menu, at least 44 px tall, on screen', b.w >= 44 && b.h >= 44 && b.in, JSON.stringify(b));
    const save0 = await page.evaluate(() => localStorage.getItem('watershed.valley'));
    await page.tap('#menu-today');
    const ask = await page.evaluate(() => ({ step: window.__ws.menu.step, focus: document.activeElement.id, text: document.getElementById('menu-ask').textContent, go: document.getElementById('menu-go').textContent }));
    check('touch: Today\'s valley asks first, names the day\'s sheet, and focuses Keep this one',
      ask.step === 'today' && ask.focus === 'menu-keep' && ask.text.includes(`survey sheet No. ${want}?`) && /will be gone/.test(ask.text) && ask.go === 'Today\'s valley', JSON.stringify(ask));
    await page.tap('#menu-keep');
    const k = await page.evaluate(() => ({ step: window.__ws.menu.step, seed: window.__ws.seed, save: localStorage.getItem('watershed.valley') }));
    check('Keep this one goes back to the menu; the valley and its save are untouched', k.step === 'main' && k.seed === 5 && k.save === save0);
    await page.tap('#menu-today');
    await Promise.all([page.waitForNavigation(), page.tap('#menu-go')]); await ready(page);
    const s = await page.evaluate(() => ({ seed: window.__ws.seed, seasons: window.__ws.game.clock.seasons, search: location.search, saved: JSON.parse(localStorage.getItem('watershed.valley') || '{}').seed, title: document.getElementById('seed').textContent }));
    check('touch: starting it gives today\'s sheet at Year 1, saved at once, with a plain address',
      s.seed === want && s.seasons < 0.5 && s.saved === want && s.search === '' && s.title === 'No. ' + want, JSON.stringify(s));
    await page.tap('#menu-btn');
    const m = await page.evaluate(() => ({ hidden: document.getElementById('menu-today').hidden, line: document.getElementById('menu-line').textContent, focus: document.activeElement.id }));
    check('on today\'s valley the menu says so, and the button steps aside', m.hidden && m.line.endsWith(' · Today\'s valley') && m.focus === 'menu-continue', JSON.stringify(m));
    await ctx.close();

    // § PC (mouse and keys)
    const pc = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await pc.newPage(); p.on('pageerror', e => errors.push(e.message));
    await p.goto(srv.url + '?seed=12'); await ready(p);
    await p.click('#menu-btn'); await p.click('#menu-today');
    check('mouse: a click opens its confirm step', await p.evaluate(() => window.__ws.menu.step === 'today'));
    await p.keyboard.press('Escape');
    check('keys: Esc from its confirm goes back to the menu, focus on Today\'s valley',
      await p.evaluate(() => window.__ws.menu.step === 'main' && document.activeElement.id === 'menu-today'));
    await p.keyboard.press('Enter');
    check('keys: Enter on the focused button asks again', await p.evaluate(() => window.__ws.menu.step === 'today'));
    await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
    const want2 = await daySeed(p);
    await p.keyboard.press('m'); await p.keyboard.press('Tab'); // focus moves on from Continue
    for (let i = 0; i < 12 && await p.evaluate(() => document.activeElement.id) !== 'menu-today'; i++) await p.keyboard.press('Tab');
    await p.keyboard.press(' ');
    await Promise.all([p.waitForNavigation(), p.keyboard.press('Tab').then(() => p.keyboard.press('Enter'))]); await ready(p);
    check('keys alone reach it: Tab to Today\'s valley, Space, Tab to its button, Enter', await p.evaluate(() => window.__ws.seed) === want2);
    await pc.close();
  } finally { await browser.close(); await srv.close(); }
  check('no page errors', errors.length === 0, errors.join(' | '));
  return out;
}
module.exports = { run };
