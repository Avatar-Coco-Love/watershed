// Time-lapse 2 (Build 88, systems/timelapse.md, D-265): the years that mattered as ticks on the scrub bar. Wet years
// and dry spells come from the seed; a big fire, the first dam and the first run are noted as they happen, in the
// store's index (format 2; a format-1 store reads with no marks). A tap on a tick jumps to its frame and the year line
// says what happened; the share strip prefers marked frames. Fails on 0.3.87 (no marks).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const M = await import('../src/sim/lapsemarks.js');
  const W = await import('../src/sim/weather.js');

  // § pure: the weather's ticks match the seed's years, over many seeds
  let bad = 0, wet = 0, dry = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const ms = M.weatherMarks(seed, 1, 500), at = new Map(ms.map(([y, k]) => [y, k]));
    for (let y = 1; y <= 500; y++) {
      const w = W.isWetYear(seed, y - 1), d = W.isDryYear(seed, y - 1), start = d && !W.isDryYear(seed, y - 2);
      const want = w ? M.WET : start ? M.DRY : 0;
      if ((at.get(y) || 0) !== want) bad++;
      if (w) wet++; if (start) dry++;
    }
  }
  check('ticks from the seed: one per wet year (isWetYear), one per dry spell start (isDryYear), 40 seeds', bad === 0 && wet > 0 && dry > 0, `${bad} wrong; ${wet} wet, ${dry} spells`);
  const midway = M.weatherMarks(7, 200, 300), whole = M.weatherMarks(7, 1, 500).filter(([y]) => y >= 200 && y <= 300);
  check('a dry spell running into the window is not marked again at its edge', JSON.stringify(midway) === JSON.stringify(whole));
  const burn = new Uint8Array(10000); for (let i = 0; i < 150; i++) burn[i] = 2;
  const burn2 = Uint8Array.from(burn); for (let i = 150; i < 400; i++) burn2[i] = 3 + (i % 9); // older scars
  check(`a fire over ${C.LAPSE_FIRE_SHARE * 100}% of the valley this year sets the mark; old scars do not count`, !M.bigFire(burn) && M.bigFire(Uint8Array.from(burn).fill(2, 150, 250))
    && !M.bigFire(burn2), '');
  const ys = [1]; for (let y = 10; y <= 500; y += 10) ys.push(y);
  check('a year sits between its frames on the bar', M.frameAt(ys, 1) === 0 && M.frameAt(ys, 15) === 1.5 && M.frameAt(ys, 500) === 50 && M.frameAt(ys, 900) === 50);
  const marks = M.allMarks(5, ys, [[137, M.FIRE], [55, M.DAM], [88, M.RUN]]), groups = M.groupMarks(marks, ys, 334);
  const every = groups.reduce((s, g) => s + g.marks.length, 0), apart = groups.every((g, i) => i === 0 || g.x0 - groups[i - 1].x0 >= 44);
  check('ticks closer than 44 px share one target; each mark in one group', every === marks.length && apart && groups.length > 3, `${groups.length} groups`);
  const fireG = groups.find(g => g.marks.some(m => m[0] === 137));
  check('a group says its most telling mark (the fire) and jumps to the frame after it', fireG.kind === M.FIRE && fireG.year === 137 && ys[fireG.at] === 140
    && M.groupAt(groups, fireG.x0 + 1) === fireG && M.groupAt(groups, -100) === null, JSON.stringify(fireG));
  check('the share strip prefers marked frames, Year 1 and now kept', JSON.stringify(M.stripMarked(ys, [[137, M.FIRE]])) === '[1,140,250,380,500]'
    && JSON.stringify(M.stripMarked(ys, [])) === '[1,130,250,380,500]' && M.stripMarked([1, 10], []).length === 2, JSON.stringify(M.stripMarked(ys, [[137, M.FIRE]])));

  // § browser
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false }); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.lapse && window.__ws.water, null, { timeout: 15000 });
  const toSeason = (page, s) => page.evaluate(s => { window.__ws.game.clock.seasons = s; }, s).then(() => page.waitForTimeout(90));
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=11&new=1'); await ready(page);
    await toSeason(page, 2);
    for (let y = 10; y <= 40; y += 10) await toSeason(page, (y - 1) * 4 + 2);
    // a fire burns 3% of the valley in Year 43; beavers come in Year 47
    await page.evaluate(() => { const b = new Uint8Array(window.__ws.forest.burn.length); b.fill(2, 0, Math.ceil(b.length * 0.03)); window.__ws.forest.burn = b; });
    await toSeason(page, 42 * 4 + 3);
    await page.evaluate(() => { window.__ws.forest.burn = new Uint8Array(window.__ws.forest.burn.length); });
    await toSeason(page, 43 * 4 + 3); // a quiet Winter: no mark
    // The dam and its season set together (Audit 90): set apart, a frame between them noted the dam in Year 44.
    // PR 115 (B-028): a Worker reply landing before the next frame put its own (no) colonies back, so the dam was never
    // seen: it is set again each frame until the time-lapse has noted it.
    const dam = race => page.evaluate(race => new Promise(done => {
      const w = window.__ws, t0 = performance.now(); let n = 0;
      (function set() {
        if (w.lapse.meta.seen.dam || performance.now() - t0 > 5000) return done();
        w.forest.beavers = [1000, 46, 0]; w.game.clock.seasons = 46 * 4 + 1; if (race && n++ < 3) w.treeWork.beavers([]);
        requestAnimationFrame(set);
      })();
    }), race);
    await dam(true); // the race forced three times, so the test holds whatever the Worker does
    for (let y = 50; y <= 80; y += 10) await toSeason(page, (y - 1) * 4 + 2);
    await page.waitForTimeout(300);
    const s1 = await page.evaluate(() => ({ marks: window.__ws.lapse.meta.marks, stored: JSON.parse(localStorage.getItem('watershed.lapse')) }));
    check('a big fire and the first dam are noted in their years, and stored (format 2)', JSON.stringify(s1.marks) === '[[43,1],[47,2]]'
      && s1.stored.format === 2 && JSON.stringify(s1.stored.marks) === '[[43,1],[47,2]]', JSON.stringify(s1));
    await page.evaluate(() => window.__ws.lapse.open());
    const g = await page.evaluate(() => window.__ws.lapse.groups.map(g => ({ x0: g.x0, x1: g.x1, at: g.at, year: g.year, kind: g.kind })));
    const fg = g.find(q => q.kind === 1);
    check('the fire has a tick on the bar', !!fg, JSON.stringify(g));
    if (fg) {
      const r = await page.evaluate(() => { const b = document.getElementById('lapse-scrub').getBoundingClientRect(); return { x: b.left, y: b.top + b.height / 2 }; });
      await page.touchscreen.tap(r.x + fg.x0, r.y); await page.waitForTimeout(100);
      const s2 = await page.evaluate(() => ({ line: window.__ws.lapse.line, at: window.__ws.lapse.at, year: window.__ws.lapse.years[window.__ws.lapse.at], paused: window.__ws.game.clock.paused }));
      check('a tap on the tick jumps to the frame after it and says what happened', s2.line === 'Year 43 · fire' && s2.year === 50 && s2.paused, JSON.stringify(s2));
    }
    await page.keyboard.press('ArrowRight');
    check('a step on says the frame\'s own year (and the dam in its span)', (await page.evaluate(() => window.__ws.lapse.line)) === 'Year 60', await page.evaluate(() => window.__ws.lapse.line));
    await page.keyboard.press('ArrowLeft');
    check('while scrubbing, a frame whose span held an event names it', (await page.evaluate(() => window.__ws.lapse.line)) === 'Year 50 · fire', await page.evaluate(() => window.__ws.lapse.line));
    await page.keyboard.press('Home').catch(() => {});
    await page.evaluate(() => { window.__ws.lapse.close(); window.__ws.lapse.open(); });
    await page.keyboard.press('Shift+ArrowLeft');
    const back = await page.evaluate(() => window.__ws.lapse.line);
    check('Shift+← jumps to the mark before (keys reach the ticks)', / · /.test(back), back);
    const card = await page.evaluate(() => { const c = window.__ws.lapse.card(); return [c.width, c.height]; });
    check('the share picture still draws', card[0] === 1080 && card[1] === 1350);
    // the page hidden and shown with the plate open: the ticks are still there
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    check('hidden and shown: the plate stays open, paused, its ticks kept', await page.evaluate(() => window.__ws.lapse.isOpen && window.__ws.game.clock.paused && window.__ws.lapse.groups.length > 0));
    await page.keyboard.press('Escape');

    // § a format-1 store (0.3.87) reads with no marks; its first look notes what stands (a dam then is not news)
    await page.evaluate(() => { const m = JSON.parse(localStorage.getItem('watershed.lapse')); m.format = 1; delete m.marks; delete m.seen; localStorage.setItem('watershed.lapse', JSON.stringify(m)); window.__ws.save(); });
    await page.goto(srv.url); await ready(page);
    await toSeason(page, 89 * 4 + 2); await page.waitForTimeout(300);
    const s3 = await page.evaluate(() => ({ years: window.__ws.lapse.years, marks: window.__ws.lapse.meta.marks, seen: window.__ws.lapse.meta.seen, format: JSON.parse(localStorage.getItem('watershed.lapse')).format }));
    check('a format-1 store loads its frames, with no marks; written back as format 2', s3.years.length === 10 && s3.marks.length === 0 && !!s3.seen && s3.format === 2, JSON.stringify(s3));
    await ctx.close();

    // § the plate at a tiny phone and landscape: controls ≥ 44 px, the ticks inside the bar
    for (const [w, h] of [[320, 568], [844, 390]]) {
      const c2 = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
      const p = await c2.newPage(); p.on('pageerror', e => errors.push(`${w}×${h}: ${e.message}`));
      await p.goto(srv.url + '?seed=3&new=1'); await ready(p);
      await toSeason(p, 2);
      for (let y = 10; y <= 120; y += 10) await toSeason(p, (y - 1) * 4 + 2);
      await p.evaluate(() => window.__ws.lapse.open());
      const r = await p.evaluate(() => { const s = document.getElementById('lapse-scrub').getBoundingClientRect(), t = document.querySelector('#lapse-scrub .ticks').getBoundingClientRect();
        return { s: [s.width, s.height], inside: t.left >= s.left - 0.5 && t.right <= s.right + 0.5, groups: window.__ws.lapse.groups.length, apart: window.__ws.lapse.groups.every((g, i, a) => i === 0 || g.x0 - a[i - 1].x0 >= 44) }; });
      check(`${w}×${h}: the bar is ≥ 44 px tall, its ticks inside it and ≥ 44 px apart as targets`, r.s[1] >= 44 && r.inside && r.groups > 0 && r.apart, JSON.stringify(r));
      await c2.close();
    }
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
