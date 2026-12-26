// Browser: the sheet key (Build 56, systems/sheets.md § the sheet key). Each sheet but Map shows its own key in the
// hint's place, its swatches in the sheet's own colours; a first-minute hint showing hides it and its end shows it; it
// covers neither the bar nor the map's edge and stays within two lines, at phone, small-phone, landscape and PC sizes.
// The beavers' arrival note (Beavers 1) shows in the same plate for a season; so do Beavers 2's notes (leaving, inviting).
const { serve } = require('./serve.cjs');
const SIZES = [['phone portrait', 390, 844, true], ['small phone', 320, 568, true], ['short landscape', 568, 320, true], ['phone landscape', 844, 390, true], ['PC', 1280, 800, false]];
const STEPS = { water: 3, soil: 3, forest: 3, change: 2 };

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  const key = page => page.evaluate(() => {
    const k = document.getElementById('key'), r = k.firstElementChild.getBoundingClientRect(), v = window.__ws.view;
    const bar = document.getElementById('bar').getBoundingClientRect(), hint = document.getElementById('hint');
    const over = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const map = { left: v.x, top: v.y, right: v.x + v.side, bottom: v.y + v.side };
    const lines = Math.round((r.height - 10) / 18), inside = [...k.querySelectorAll('.key-step, b, .key-note')].every(e => {
      const q = e.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5; });
    const below = r.top >= v.y + v.side;
    return { hidden: k.hidden, text: k.textContent, sheet: window.__ws.game.sheet, label: document.getElementById('sheet-step').textContent,
      swatches: [...k.querySelectorAll('i')].map(i => getComputedStyle(i).backgroundColor), lines, below, inside, hint: !hint.hidden,
      clear: !over(r, bar) && !over(r, map) && r.left >= 0 && r.right <= innerWidth && r.top >= 0, pointer: getComputedStyle(k).pointerEvents };
  });
  const palettes = page => page.evaluate(async () => {
    const { KEYS, swatchColour } = await import('./src/ui/key.js');
    const { STEPS: W } = await import('./src/render/water.js'), { STEPS: S } = await import('./src/render/soil.js');
    const { GREENS } = await import('./src/render/forest.js'), { LOST, GAINED } = await import('./src/render/change.js');
    const want = { water: W, soil: S, forest: GREENS, change: [LOST[1], GAINED[1]] };
    const probe = document.createElement('i'); document.body.append(probe);
    const css = c => { probe.style.background = swatchColour(c); return getComputedStyle(probe).backgroundColor; };
    const r = {}; for (const s in want) r[s] = want[s].map(css);
    probe.remove(); return { r, same: Object.keys(KEYS).every(s => KEYS[s].steps.every((st, i) => st[1] === want[s][i])) };
  });
  try {
    for (const [label, w, h, touch] of SIZES) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      await ctx.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); localStorage.setItem('watershed.views', 'water soil forest change'); } catch (_) { /* none */ } }); // first-time plates seen (views.test)
      const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(srv.url + '?seed=3');
      await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
      check(`${label}: the Map sheet shows no key`, (await key(page)).hidden);
      const pal = await palettes(page);
      const compact = await page.evaluate(() => window.__ws.hud.compact);
      for (const s of ['water', 'soil', 'forest', 'change']) {
        if (compact) await page.click('#sheet-step'); else await page.click(`[data-sheet="${s}"]`);
        await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
        const k = await key(page);
        check(`${label}: the ${s} sheet shows its own key with ${STEPS[s]} steps`, k.sheet === s && !k.hidden && k.swatches.length === STEPS[s], `${k.sheet} ${k.hidden} ${k.swatches.length}`);
        check(`${label}: the ${s} key's swatches are the sheet's own colours`, pal.same && k.swatches.join() === pal.r[s].join(), `${k.swatches} vs ${pal.r[s]}`);
        check(`${label}: the ${s} key clears the bar and the map, its words inside its plate`, k.clear && k.inside, JSON.stringify(k));
        if (k.below) check(`${label}: the ${s} key under the map takes two lines at most`, k.lines <= 2, `${k.lines} lines`);
        check(`${label}: the ${s} key takes no taps`, k.pointer === 'none');
        if (compact) check(`${label}: the key and the sheet button agree`, k.text.startsWith(k.label), `${k.label}: ${k.text}`);
      }
      // Keys W, S, F and C swap the key; pressing the shown sheet's key goes back to the map and the key goes.
      for (const [k, s] of [['w', 'water'], ['s', 'soil'], ['f', 'forest'], ['c', 'change']]) {
        await page.keyboard.press(k); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
        const st = await key(page);
        check(`${label}: key ${k.toUpperCase()} shows the ${s} key`, st.sheet === s && !st.hidden && st.swatches.length === STEPS[s]);
      }
      await page.keyboard.press('c'); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
      check(`${label}: back on the map the key goes`, (await key(page)).hidden);
      // Salmon 1: in autumn, while the run's chevrons show, the Water key's note ends with the run, still within two lines.
      await page.keyboard.press('w');
      await page.evaluate(() => { const f = window.__ws.forest; f.gravel = [0, 0]; f.salmon[4] = 12345; });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
      const sk = await key(page);
      check(`${label}: the Water key shows the salmon run in autumn, clear and inside${sk.below ? ', in two lines at most' : ''}`, !sk.hidden && sk.text.endsWith('salmon: 12345') && sk.clear && sk.inside && (!sk.below || sk.lines <= 2), JSON.stringify(sk));
      await page.evaluate(() => { window.__ws.forest.gravel = []; }); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
      check(`${label}: with no chevrons the Water key has no run`, !(await key(page)).text.includes('salmon'));
      await page.keyboard.press('w'); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
      // Beavers 1: the arrival note takes the key's place on any sheet for a season, in one plate within two lines.
      await page.evaluate(() => window.__ws.key.tell('beavers')); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
      const nt = await key(page);
      check(`${label}: the beavers' note shows on the map, clear of the bar and the map, its words inside`, !nt.hidden && nt.text === 'Beavers have dammed a stream' && nt.clear && nt.inside, JSON.stringify(nt));
      if (nt.below) check(`${label}: the note takes two lines at most`, nt.lines <= 2, `${nt.lines} lines`);
      // Beavers 2: the leaving note and the Animals tool's replies fit the same plate.
      for (const w of ['left', 'invited', 'inviteMiss', 'noRed', 'brownRing', 'redRing', 'beaverMiss', 'beaverWater', 'beaverNone', 'beaverFull', 'stockBare', 'stockSmall', 'stockSoon', 'stockJoined', 'stockFull', 'stockFeeds', 'salmon', 'fishRing', 'fishInvited', 'plantWater', 'plantRock', 'plantFull', 'plantClear', 'fed', 'way', 'shade', 'mud', 'soon', 'wayEnd', 'shadeEnd', 'mudEnd', 'soonEnd', 'back']) { // Salmon 1 and 2's notes too; Build 108's needs; Build 117's replies; Build 118's news; Build 128's ends
        const want = await page.evaluate(async w => { // the last reply has had its time (news does not cut it short)
          const C = await import('./src/config.js'), real = performance.now;
          performance.now = () => real.call(performance) + C.NOTE_SECONDS * 1000; window.__ws.key.sync(); performance.now = real;
          window.__ws.key.tell(w); return (await import('./src/ui/key.js')).NOTES[w] || (await import('./src/ui/needs.js')).NEEDS[w]; }, w); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
        const n2 = await key(page);
        check(`${label}: the "${w}" note shows clear of the bar and the map, its words inside${n2.below ? ', in two lines at most' : ''}`, !n2.hidden && n2.text === want && n2.clear && n2.inside && (!n2.below || n2.lines <= 2), JSON.stringify(n2));
      }
      // Audit 110 (B-024): a season is a second at 10×, too short to read, so a note stays NOTE_SECONDS at least.
      await page.evaluate(() => { window.__ws.game.clock.seasons += 1.01; }); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
      check(`${label}: a season on, a note just shown can still be read`, !(await key(page)).hidden);
      await page.evaluate(async () => { // NOTE_SECONDS later, by the page's own clock moved on
        const C = await import('./src/config.js'), real = performance.now;
        performance.now = () => real.call(performance) + C.NOTE_SECONDS * 1000; window.__ws.key.sync(); performance.now = real; });
      check(`${label}: a season and NOTE_SECONDS on the note goes`, (await key(page)).hidden);
      // Build 108: in autumn from Year 3, with no fish, the valley's need takes the plate for a season (ui/needs.js); here
      // the 12345 fish seen above are gone, so it is told as their run's end (Build 128; a plain need: `invited`, below).
      const nd = await page.evaluate(async () => {
        const w = window.__ws, { ENDS } = await import('./src/ui/needs.js'); w.game.clock.paused = true;
        w.game.clock.seasons = 4 * 5 + 2.1; w.forest.salmon = [0, 0, 0, 0, 0]; w.forest.need = 'shade';
        await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r));
        const t = document.getElementById('key').textContent; w.forest.need = ''; return { t, want: ENDS.shadeEnd, hidden: document.getElementById('key').hidden };
      });
      check(`${label}: an autumn with no salmon left tells the need, as the run's end`, !nd.hidden && nd.t === nd.want, JSON.stringify(nd));
      // Build 128: a run that died out says so, with why, and the next one is "back"; a red ring is told by the same teller.
      const ends = await page.evaluate(async C => {
        const w = window.__ws, f = w.forest, real = performance.now, frame = () => new Promise(r => requestAnimationFrame(r)), says = () => document.getElementById('key').textContent;
        let on = 0; performance.now = () => real.call(performance) + on;
        const autumn = async (year, o) => { on += C * 1000 + 100; w.game.clock.seasons = 4 * (year - 1) + 1; w.key.sync(); Object.assign(f, o); w.game.clock.seasons += 1.1; w.key.sync(); const t = says(); await frame(); return document.getElementById('key').hidden ? '' : t; };
        const none = [0, 0, 0, 0, 0], r = {};
        await autumn(30, { salmon: [0, 20, 0, 0, 20], need: '' });
        r.end = await autumn(34, { salmon: none, need: 'mud' });
        r.ring = await autumn(37, { need: 'soon', fishRings: [99], fishInvite: -1 });
        r.invited = await autumn(50, { need: 'soon', fishInvite: 99 });
        on += C * 1000 + 100; w.game.clock.seasons += 1; w.key.sync();
        w.key.ran(); r.back = says(); f.fishRings = []; f.fishInvite = -1; f.need = ''; performance.now = real; return r;
      }, 5);
      check(`${label}: a run that ends, a ring, a ring invited, and salmon back each say their line`, ends.end.startsWith('The salmon run died out: mud') && ends.ring.startsWith('Red circle') && ends.invited.startsWith('The river is ready') && ends.back === 'Salmon are back in the river', JSON.stringify(ends));
      check(`${label}: no errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
    // A new player: the hint wins; the key waits, and appears when the hint goes.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); await page.goto(srv.url + '?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
    await page.keyboard.press('s'); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
    const a = await key(page), v0 = await page.evaluate(() => window.__ws.view);
    check('while a hint shows the key waits', a.hint && a.hidden, JSON.stringify(a));
    await page.evaluate(() => { try { localStorage.setItem('watershed.hints', 'all'); } catch (_) { /* none */ } });
    await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
    const v = await page.evaluate(() => window.__ws.view);
    await page.evaluate(() => { localStorage.setItem('watershed.hints', 'done'); }); // the Plant hint only
    await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 10000 });
    await page.keyboard.press('s'); await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
    const b = await key(page);
    check('the Plant hint showing hides the soil key', b.hint && b.hidden, JSON.stringify(b));
    await page.click('[data-tool="plant"]');
    const spot = await page.evaluate(() => {
      const w = window.__ws, n = w.terrain.size, d = w.soil.depth, wd = w.water.depth, v = w.view;
      let best = -1; for (let i = 0; i < d.length; i++) { const x = i % n, y = (i - x) / n, px = v.x + (x + 0.5) * v.side / n, py = v.y + (y + 0.5) * v.side / n;
        if (px > 40 && px < innerWidth - 40 && py > v.y + 40 && py < Math.min(innerHeight, v.y + v.side) - 120 && wd[i] < 0.001 && (best < 0 || d[i] > d[best])) best = i; }
      const x = best % n, y = (best - x) / n, k = v.side / n;
      return { px: v.x + (x + 0.5) * k, py: v.y + (y + 0.5) * k };
    });
    await page.touchscreen.tap(spot.px, spot.py); await page.waitForTimeout(50);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
    const c = await key(page);
    check('when the hint goes the key appears in its place', !c.hint && !c.hidden && c.sheet === 'soil' && c.clear, JSON.stringify(c));
    check('the start view leaves the key its room: the map opens the same with or without hints', Math.abs(v.y - v0.y) < 0.5 && Math.abs(v.side - v0.side) < 0.5, `${JSON.stringify(v0)} vs ${JSON.stringify(v)}`);
    await ctx.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
