// Browser: the first-minute hints (Learn 13, Build 39). A new player is told to hold a finger on the map; after the first
// stroke, to pass the years and open the water sheet; then to plant a wood (D-113); once saplings take the hints go and
// stay gone after a reload. A player who finished the first two before Build 39 sees the Plant hint once. They never cover the map
// or the tool bar, at phone, small-phone, landscape and PC sizes. How to play's "Show the first hints again" (Build 58)
// starts them over without touching the save.
const { serve } = require('./serve.cjs');
const SIZES = [['phone portrait', 390, 844, true], ['small phone', 320, 568, true], ['phone landscape', 844, 390, true], ['PC', 1280, 800, false]];

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  const hint = page => page.evaluate(() => {
    const h = document.getElementById('hint');
    if (!h) return { hidden: true, text: '', step: null, clear: false };
    const r = h.firstElementChild.getBoundingClientRect(), v = window.__ws.view;
    const bar = document.getElementById('bar').getBoundingClientRect();
    const over = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const map = { left: v.x, top: v.y, right: v.x + v.side, bottom: v.y + v.side };
    return { hidden: h.hidden, text: h.textContent, step: window.__ws.hint && window.__ws.hint.step,
      clear: !over(r, map) && !over(r, bar) && r.left >= 0 && r.right <= innerWidth && r.top >= 0 };
  });
  try {
    for (const [label, w, h, touch] of SIZES) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(srv.url + '?seed=3');
      await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
      const a = await hint(page);
      check(`${label}: a new player sees how to shape the land`, !a.hidden && /on the map to raise land/.test(a.text), a.text);
      check(`${label}: the hint covers neither the map nor the tool bar`, a.clear);
      check(`${label}: the hint is worded for ${touch ? 'a finger' : 'a mouse'}`, touch ? /finger/.test(a.text) : /mouse/.test(a.text), a.text);
      if (label === 'phone portrait' || label === 'PC') {
        if (!touch) { // Enter on a focused button is a click, not a stroke: its key-up must not end the first hint (B-004)
          await page.focus('[data-tool="raise"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(50);
          check(`${label}: Enter on a button does not count as shaping`, (await hint(page)).step === 'shape', (await hint(page)).step);
          await page.evaluate(() => document.activeElement && document.activeElement.blur());
        }
        const v = await page.evaluate(() => window.__ws.view), cx = v.x + v.side / 2, cy = v.y + v.side / 2;
        if (touch) await page.touchscreen.tap(cx, cy); else { await page.mouse.move(cx, cy); await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up(); }
        await page.waitForTimeout(50);
        const b = await hint(page), compact = await page.evaluate(() => document.getElementById('bar').classList.contains('compact'));
        check(`${label}: after the first stroke it points to the speed and the sheets`, !b.hidden && (compact ? /1×/.test(b.text) && /Map/.test(b.text) : /10×/.test(b.text) && /Water/.test(b.text)), b.text);
        await page.click(compact ? '#sheet-step' : '[data-sheet="water"]'); await page.waitForTimeout(100);
        const c = await hint(page);
        check(`${label}: opening the water sheet brings the Plant hint`, !c.hidden && c.step === 'plant' && /Plant/.test(c.text) && /grow a wood/.test(c.text), `${c.step}: ${c.text}`);
        check(`${label}: the Plant hint covers neither the map nor the tool bar`, c.clear);
        await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 10000 });
        check(`${label}: after a reload the Plant hint is still there`, (await hint(page)).step === 'plant');
        // Raising land does not end it; planting where saplings take does.
        const v2 = await page.evaluate(() => window.__ws.view);
        if (touch) await page.touchscreen.tap(v2.x + v2.side / 2, v2.y + v2.side / 2); else { await page.mouse.move(v2.x + v2.side / 2, v2.y + v2.side / 2); await page.mouse.down(); await page.mouse.up(); }
        check(`${label}: raising land does not end the Plant hint`, (await hint(page)).step === 'plant');
        await page.click('[data-tool="plant"]');
        const spot = await page.evaluate(() => {
          const w = window.__ws, n = w.terrain.size, d = w.soil.depth, wd = w.water.depth, v = w.view;
          let best = -1; for (let i = 0; i < d.length; i++) { const x = i % n, y = (i - x) / n, px = v.x + (x + 0.5) * v.side / n, py = v.y + (y + 0.5) * v.side / n;
            if (px > 40 && px < innerWidth - 40 && py > v.y + 40 && py < Math.min(innerHeight, v.y + v.side) - 120 && wd[i] < 0.001 && (best < 0 || d[i] > d[best])) best = i; }
          const x = best % n, y = (best - x) / n, k = v.side / n;
          return { px: v.x + (x + 0.5) * k, py: v.y + (y + 0.5) * k };
        });
        if (touch) await page.touchscreen.tap(spot.px, spot.py); else { await page.mouse.move(spot.px, spot.py); await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up(); }
        await page.waitForTimeout(50);
        const d = await hint(page);
        check(`${label}: planting ends the hints`, d.hidden && d.step === 'done', d.step);
        await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
        check(`${label}: after a reload the hints stay gone`, (await hint(page)).hidden && (await hint(page)).step === 'done');
      }
      check(`${label}: no errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
    // A player who finished the first two hints before Build 39 (flag 'done') sees the Plant hint once.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('seen')) { sessionStorage.setItem('seen', '1'); localStorage.setItem('watershed.hints', 'done'); } });
    const page = await ctx.newPage(); await page.goto(srv.url + '?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
    const o = await hint(page);
    check('an older player (first two hints done) sees the Plant hint', !o.hidden && o.step === 'plant' && o.clear, `${o.step}: ${o.text}`);
    await ctx.close();

    // § the hints again (Build 58, systems/help.md): a player who finished them asks for them again from How to play.
    for (const [label, w, h, touch] of [['phone portrait', 390, 844, true], ['PC', 1280, 800, false]]) {
      const c2 = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      await c2.addInitScript(() => { if (!sessionStorage.getItem('seen')) { sessionStorage.setItem('seen', '1'); localStorage.setItem('watershed.hints', 'all'); } });
      const p2 = await c2.newPage(), errs = []; p2.on('pageerror', e => errs.push(e.message));
      await p2.goto(srv.url + '?seed=3');
      await p2.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 10000 });
      check(`${label}: hints done stay gone before asking`, (await hint(p2)).step === 'done');
      const tap = sel => touch ? p2.tap(sel) : p2.click(sel);
      await tap('#menu-btn'); await tap('#menu-help-btn');
      const store = () => p2.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
      const before = JSON.parse(await store());
      await tap('#help-hints'); await p2.waitForTimeout(50);
      const after = JSON.parse(await store()), m = await p2.evaluate(() => ({ open: window.__ws.menu.open, paused: window.__ws.game.clock.paused }));
      const a2 = await hint(p2);
      check(`${label}: the button closes the menu, the clock runs again, and the shape hint shows`, !m.open && !m.paused && !a2.hidden && a2.step === 'shape' && a2.clear, JSON.stringify([m, a2.step]));
      const changed = [...new Set([...before, ...after].map(e => e[0]))].filter(k => JSON.stringify(before.find(e => e[0] === k)) !== JSON.stringify(after.find(e => e[0] === k)));
      check(`${label}: the hint flag is the only storage touched; the save is byte for byte the same`, changed.length === 1 && changed[0] === 'watershed.hints', changed.join(' '));
      const v = await p2.evaluate(() => window.__ws.view), cx = v.x + v.side / 2, cy = v.y + v.side / 2;
      if (touch) await p2.touchscreen.tap(cx, cy); else { await p2.mouse.move(cx, cy); await p2.mouse.down(); await p2.waitForTimeout(80); await p2.mouse.up(); }
      await p2.waitForTimeout(50);
      check(`${label}: a stroke moves it on as on a first visit`, (await hint(p2)).step === 'time', (await hint(p2)).step);
      await p2.evaluate(() => { window.__ws.game.sheet = 'water'; }); await p2.waitForTimeout(100);
      check(`${label}: then the Plant hint`, (await hint(p2)).step === 'plant');
      await p2.reload(); await p2.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
      check(`${label}: a reload keeps the steps where they got to`, (await hint(p2)).step === 'plant');
      check(`${label}: no errors (hints again)`, errs.length === 0, errs.join(' | '));
      await c2.close();
    }
    // With no storage at all it still works for this visit.
    const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await c3.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('no storage'); } }); });
    const p3 = await c3.newPage(), errs3 = []; p3.on('pageerror', e => errs3.push(e.message));
    await p3.goto(srv.url + '?seed=3');
    await p3.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 10000 });
    await p3.evaluate(() => window.__ws.hint.again());
    await p3.tap('#menu-btn'); await p3.tap('#menu-help-btn'); await p3.tap('#help-hints'); await p3.waitForTimeout(50);
    const n3 = await hint(p3);
    check('with no storage the hints still start over', !n3.hidden && n3.step === 'shape' && errs3.length === 0, `${n3.step} ${errs3.join(' | ')}`);
    await c3.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
