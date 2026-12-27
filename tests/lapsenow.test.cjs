// The time-lapse ends today (Build 137, systems/valley-now.md, D-319): the valley as it stands when the plate opens is its last
// frame, "Year 56, today". In memory only: storage, the noted frames and the share picture's strip stay as they were. Its
// year's noted frame gives way while the plate is open; marks run to this year; the row shows from Year 2; with no water yet
// the plate is as before; Year 500 still plays from the start. Fails on 0.3.137 (Year 56 ends on "Year 50", no row in Year 2).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { check('playwright is available', false, 'npm i --no-save playwright'); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    page.on('pageerror', e => errors.push(e.message));
    const ready = () => page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 });
    const to = async (year, season) => { await page.evaluate(s => { window.__ws.game.clock.seasons = s; }, (year - 1) * 4 + season); await page.waitForTimeout(90); };
    const store = () => page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith('watershed.lapse')).sort().map(k => [k, localStorage.getItem(k)])));
    const see = () => page.evaluate(() => { const l = window.__ws.lapse, c = document.getElementById('lapse-view'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const s = document.getElementById('lapse-scrub'), k = s.querySelector('.knob').getBoundingClientRect(), b = s.getBoundingClientRect(); let sum = 0; for (let i = 0; i < d.length; i++) sum = (sum * 31 + d[i]) >>> 0;
      return { line: l.line, years: l.years, at: l.at, sum, right: Math.round(b.right - k.right), aria: s.getAttribute('aria-valuetext'), marks: Math.max(0, ...l.groups.flatMap(g => g.marks.map(m => m[0]))) }; });
    const row = async () => { await page.tap('#menu-btn'); const on = await page.isVisible('#menu-lapse'); await page.keyboard.press('Escape'); return on; };
    const wood = () => page.evaluate(async () => { const w = window.__ws, { plantDab } = await import('./src/sim/forest.js'), dabs = [];
      for (let y = 16; y < 256; y += 24) for (let x = 16; x < 256; x += 24) dabs.push([x, y, 20, 1000]);
      for (const d of dabs) plantDab(w.forest, w.soil.depth, null, ...d); w.link.plant(dabs); });

    await page.goto(srv.url + '?seed=11&new=1'); await ready();
    await page.evaluate(() => { window.__ws.game.clock.paused = true; });
    await to(1, 2); check('Year 1: no Time-lapse row', !(await row()));
    await to(2, 0.2); check('Year 2: the row is there', await row());
    await page.tap('#menu-btn'); if (await page.isVisible('#menu-lapse')) await page.tap('#menu-lapse'); else await page.keyboard.press('Escape');
    const two = await see(); check('... and opens on two frames, Year 1 and today', two.years.join() === '1,2' && two.line === 'Year 2, today', JSON.stringify(two));
    await page.keyboard.press('Escape');

    // § Year 56: the last frame is today's, kept nowhere
    for (let y = 10; y <= 50; y += 10) await to(y, 2);
    await to(56, 1.2); await page.waitForTimeout(300);
    const before = await store(); await page.evaluate(() => window.__ws.lapse.open()); const a = await see();
    check('Year 56 ends on "Year 56, today", the knob at the far right', a.years.join() === '1,10,20,30,40,50,56' && a.line.startsWith('Year 56, today') && a.aria === 'Year 56, today' && a.at === 6 && a.right === 0, JSON.stringify(a));
    const W = await import('../src/sim/lapsemarks.js'), last = Math.max(...W.weatherMarks(11, 1, 56).map(m => m[0]));
    check('the marks run to this year', last > 50 && a.marks === last, `${a.marks}, want ${last}`);
    await page.keyboard.press('ArrowLeft'); const b = await see(); check('← steps to the last noted year, by its plain name', b.line.startsWith('Year 50') && !b.line.includes('today') && b.at === 5, b.line);
    await page.keyboard.press('ArrowRight'); const sums = [(await see()).sum];
    for (const k of ['f', 'w']) { await page.keyboard.press(k); const s = await see(); sums.push(s.sum); check(`today on the ${k === 'f' ? 'Forest' : 'Water'} sheet`, s.line.startsWith('Year 56, today')); }
    check('the three sheets draw it each its own way', new Set(sums).size === 3); await page.keyboard.press('m');
    const strip = await page.evaluate(async () => { const c = document.createElement('canvas').getContext('2d').__proto__, was = c.fillText, said = []; c.fillText = function (t, ...r) { said.push(t); return was.call(this, t, ...r); }; window.__ws.lapse.card(); c.fillText = was; return said; });
    check('the share picture\'s strip takes the noted years only', strip.includes('Year 50') && !strip.includes('Year 56'), strip.join(' | '));
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    const shut = await page.evaluate(() => [window.__ws.lapse.years.join(), window.__ws.lapse.meta.years.includes(56), window.__ws.lapse.frames.has(56)]);
    check('closed, it is gone: storage, the index and the frames as before', (await store()) === before && shut.join('|') === '1,10,20,30,40,50|false|false', JSON.stringify(shut));

    // § planted, opened again in the same year: the new wood shows
    await wood(); await page.evaluate(() => window.__ws.lapse.open()); const c = await see();
    check('a wood planted since shows when it opens again', c.sum !== sums[0] && c.line.startsWith('Year 56, today')); await page.keyboard.press('Escape');

    // § a year with a noted frame, in its winter: one frame, today's; the stored one untouched
    await to(60, 2); await page.waitForTimeout(200); await page.evaluate(() => { const f = window.__ws.forest; f.cover = f.cover.map(() => 0); }); await to(60, 3.2);
    const kept = await store(); await page.evaluate(() => window.__ws.lapse.open()); const d = await see();
    check('Year 60 opened in winter: one frame for it', d.years.join() === '1,10,20,30,40,50,60' && d.line.startsWith('Year 60, today'), JSON.stringify(d));
    await page.keyboard.press('Escape');
    check('its noted frame is untouched', (await store()) === kept && await page.evaluate(() => { const f = window.__ws.lapse.frames.get(60); let w = 0; for (let i = 1; i < f.length; i += 2) w += f[i] & 3; return w > 0; }));

    // § a store written later than the save (years after today): today is still the last
    await to(56, 1); await page.evaluate(() => window.__ws.lapse.open()); const e = await see();
    check('a noted year after today waits: today is the last', e.years.join() === '1,10,20,30,40,50,56' && e.at === 6, JSON.stringify(e)); await page.keyboard.press('Escape');

    // § opened on a save older than the store (a page that died before its save; B-037, Audit 140): what was noted later is dropped
    await page.evaluate(() => { const m = window.__ws.lapse.meta; m.marks.push([30, 1], [60, 3]); m.seen = { dam: true, run: true }; localStorage.setItem('watershed.lapse', JSON.stringify(m)); window.__ws.game.clock.paused = true; window.__ws.save(); });
    await page.goto(srv.url); await ready();
    const late = await page.evaluate(() => { const l = window.__ws.lapse, m = JSON.parse(localStorage.getItem('watershed.lapse')); return [Math.floor(window.__ws.game.clock.seasons / 4) + 1, l.years.join(), m.years.join(), !!localStorage.getItem('watershed.lapse.60'), JSON.stringify(m.marks), m.seen.dam, m.seen.run].join('|'); });
    check('a store later than the save: its later years and marks go, the rest stays', late === '56|1,10,20,30,40,50|1,10,20,30,40,50|false|[[30,1]]|true|false', late);
    await to(60, 2); await page.waitForTimeout(200); check('... and Year 60 is noted again when it comes', await page.evaluate(() => window.__ws.lapse.meta.years.includes(60)));

    // § Year 500, by itself: from the start, to today
    await to(499, 3); await to(500, 0.1); await page.waitForTimeout(100);
    const f = await page.evaluate(() => [window.__ws.lapse.isOpen, window.__ws.lapse.playing, window.__ws.lapse.at, window.__ws.lapse.years.at(-1)]);
    check('Year 500 plays by itself from the start and ends today', f[0] && f[1] && f[2] < 3 && f[3] === 500, JSON.stringify(f));

    // § no water yet (a new valley whose Worker has not answered): the plate as before
    await page.addInitScript(() => { window.Worker = class { postMessage() {} addEventListener() {} terminate() {} }; });
    await page.goto(srv.url + '?seed=12&new=1'); await page.waitForFunction(() => window.__ws, null, { timeout: 15000 });
    const g = await page.evaluate(() => { const w = window.__ws; w.game.clock.seasons = 5; w.lapse.open(); return [!w.water, w.lapse.years.length, w.lapse.line]; });
    check('the water not there yet: the plate opens with no frame for today', g[0] && g[1] === 0 && !g[2].includes('today'), JSON.stringify(g));
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
