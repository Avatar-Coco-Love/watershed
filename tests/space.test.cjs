// Browser: Space always pauses (B-025, systems/help.md, last section). A bar or Menu button pressed by mouse or touch
// does not keep the focus, so the next Space pauses and the next Enter holds the brush; one reached with Tab still
// takes both keys (B-004), and the menu gives the keyboard its place back. On a PC with a mouse and a phone by touch.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  const state = page => page.evaluate(() => {
    const { game, menu, brush } = window.__ws, a = document.activeElement;
    return { paused: game.clock.paused, tool: game.tool, sheet: game.sheet, speed: game.clock.speed, menu: menu.open, held: !!brush.key, focus: a && a !== document.body ? a.id || a.textContent : '' };
  });
  const same = (a, b) => ['tool', 'sheet', 'speed', 'menu'].every(k => a[k] === b[k]);
  try {
    for (const [w, h, touch] of [[1280, 800, false], [390, 844, true]]) {
      const at = `${w}×${h}`, ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`${at}: ${e.message}`));
      await page.goto(srv.url + '?seed=3');
      await page.waitForFunction(() => window.__ws && window.__ws.menu, null, { timeout: 10000 });
      const press = sel => touch ? page.tap(sel) : page.click(sel);
      const key = k => page.keyboard.press(k);

      // § each bar button by pointer, then Space: one flip of the pause, nothing else
      const n = await page.evaluate(() => [...document.querySelectorAll('#bar button:not(#menu-btn)')].filter(b => b.offsetWidth)
        .map((b, i) => b.setAttribute('data-spot', i)).length);
      const bad = [];
      for (let i = 0; i < n; i++) {
        await press(`[data-spot="${i}"]`); const a = await state(page);
        await key(' '); const b = await state(page);
        if (b.paused === a.paused || !same(a, b)) bad.push(`${await page.textContent(`[data-spot="${i}"]`)}: ${JSON.stringify([a, b])}`);
      }
      check(`${at}: after each bar button, Space pauses or plays, once`, n >= 7 && bad.length === 0, bad.join(' | ') || `${n} buttons`);

      // § Enter after a tool, held through a bar button and a key repeat
      await press('[data-tool="plant"]'); await page.keyboard.down('Enter'); const e1 = await state(page);
      await press('[data-tool="raise"]'); const e2 = await state(page);
      await page.keyboard.up('Enter'); const e3 = await state(page);
      check(`${at}: after Plant, Enter holds the brush until it lifts, also through a press on the bar`, e1.held && e2.held && !e3.held, JSON.stringify([e1, e2, e3]));
      await page.keyboard.down('Enter'); const w1 = await state(page);
      await page.evaluate(() => window.dispatchEvent(new Event('blur'))); const w2 = await state(page);
      await page.keyboard.up('Enter');
      check(`${at}: a held Enter still ends when the window loses focus (B-002)`, w1.held && !w2.held, JSON.stringify([w1, w2]));

      // § a held Space (the key repeats) flips once
      const r0 = await state(page);
      await page.keyboard.down(' '); await page.keyboard.down(' '); await page.keyboard.down(' '); await page.keyboard.up(' ');
      check(`${at}: a held Space flips the pause once`, (await state(page)).paused !== r0.paused);

      // § the menu by pointer: closed by Continue, a tap outside, Esc or a held Enter, no button keeps the focus
      const ways = {
        Continue: () => press('#menu-continue'),
        'a tap outside': () => touch ? page.touchscreen.tap(5, 5) : page.mouse.click(5, 5),
        Esc: () => key('Escape'),
        'a held Enter': async () => { await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); },
      };
      for (const [name, shut] of Object.entries(ways)) {
        const a = await state(page);
        await press('#menu-btn'); const o = await state(page); await shut(); const c = await state(page);
        await key(' '); const b = await state(page);
        check(`${at}: Menu, ${name}, Space: pauses and the menu stays shut`,
          o.menu && o.focus === 'menu-continue' && !c.menu && !c.held && c.focus === '' && c.paused === a.paused && b.paused !== a.paused && same(a, b), JSON.stringify([a, o, c, b]));
        await page.evaluate(() => { if (window.__ws.menu.open) window.__ws.menu.close(); });
      }

      // § the time-lapse, closed by its button: its hidden buttons keep no key either
      await page.evaluate(() => window.__ws.lapse.open()); await press('#lapse-close'); const l0 = await state(page); await key(' '); const l1 = await state(page);
      check(`${at}: the time-lapse, Close, Space: pauses`, l0.paused !== l1.paused && same(l0, l1), JSON.stringify([l0, l1]));

      // § the keyboard keeps its rule: a button reached with Tab takes Space, and Menu gets the focus back
      if (!touch) {
        await key('m'); await press('#menu-continue'); const k0 = await state(page);
        check(`${at}: M, then a click on Continue, leaves no button focused`, !k0.menu && k0.focus === '', JSON.stringify(k0));
        await page.evaluate(() => { if (window.__ws.game.clock.paused) window.__ws.hud.actions.togglePause(); });
        const spot = () => page.evaluate(() => document.activeElement.dataset.sheet || '');
        for (let i = 0; i < 40 && await spot() !== 'water'; i++) await key('Tab');
        const a = await state(page), on = await spot(); await key(' '); const b = await state(page);
        check(`${at}: Tab to Water, Space: the sheet changes, the clock runs on, Water keeps the focus`,
          on === 'water' && a.sheet !== b.sheet && !b.paused && await spot() === 'water', JSON.stringify([on, a, b]));
        await key('m'); await key('Escape'); const m = await state(page);
        check(`${at}: M, Esc: Menu has the focus`, !m.menu && m.focus === 'menu-btn', JSON.stringify(m));
        await key('Enter'); const o = await state(page); await key('Enter'); const c = await state(page);
        check(`${at}: Enter on Menu opens it, Enter on Continue gives Menu the focus back`, o.menu && !c.menu && c.focus === 'menu-btn', JSON.stringify([o, c]));
      }
      await ctx.close();
    }
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
