// Browser: the first-minute hints (Learn 13). A new player is told to hold a finger on the map; after the first stroke,
// to pass the years and open the water sheet; then the hints go and stay gone after a reload. They never cover the map
// or the tool bar, at phone, small-phone, landscape and PC sizes.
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
        const b = await hint(page);
        check(`${label}: after the first stroke it points to 10× and Water`, !b.hidden && /10×/.test(b.text) && /Water/.test(b.text), b.text);
        await page.click('[data-sheet="water"]'); await page.waitForTimeout(100);
        const c = await hint(page);
        check(`${label}: opening the water sheet ends the hints`, c.hidden && c.step === 'done', c.step);
        await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 });
        check(`${label}: after a reload the hints stay gone`, (await hint(page)).hidden && (await hint(page)).step === 'done');
      }
      check(`${label}: no errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
