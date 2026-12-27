// Browser: How to play (Build 57, systems/help.md, D-117). A button on the menu's main plate (and H or ? from the map)
// shows touch, mouse and keys, the device's own input first; Back or Esc returns to the menu, a second Esc closes it.
// The clock stays paused while it shows and resumes as before. Every key it names does something. Checked at phone,
// small-phone, landscape and PC sizes.
const { serve } = require('./serve.cjs');
const SIZES = [[390, 844, true], [320, 568, true], [844, 390, true], [568, 320, true], [1280, 800, false]];

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const { HELP } = await import('../src/ui/help.js');
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.menu, null, { timeout: 10000 });
  async function open(w, h, touch) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`${w}×${h}: ${e.message}`));
    await page.goto(srv.url); await ready(page);
    return { ctx, page };
  }
  const state = page => page.evaluate(() => ({ open: window.__ws.menu.open, step: window.__ws.menu.step,
    paused: window.__ws.game.clock.paused, focus: document.activeElement && document.activeElement.id,
    first: (document.querySelector('#help-list .help-part') || {}).dataset?.part }));
  try {
    // § sizes: the button ≥ 44 px; the plate inside the screen, no word past its edge, and it fits or scrolls to Back
    for (const [w, h, touch] of SIZES) {
      const { ctx, page } = await open(w, h, touch);
      await (touch ? page.tap('#menu-btn') : page.click('#menu-btn'));
      const b = await page.evaluate(() => { const r = document.getElementById('menu-help-btn').getBoundingClientRect(); return { w: r.width, h: r.height }; });
      check(`${w}×${h}: the How to play button is at least 44 px`, b.w >= 44 && b.h >= 44, JSON.stringify(b));
      await (touch ? page.tap('#menu-help-btn') : page.click('#menu-help-btn'));
      const s = await state(page);
      check(`${w}×${h}: the button opens How to play with Back focused`, s.step === 'help' && s.focus === 'help-back', JSON.stringify(s));
      check(`${w}×${h}: ${touch ? 'touch' : 'mouse'} comes first`, s.first === (touch ? 'touch' : 'mouse'), s.first);
      // Audit 60: the touch part names only bar buttons this screen shows (the full bar has no sheet or speed step)
      const named = await page.evaluate(() => {
        const shown = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none';
        const labels = [...document.querySelectorAll('#bar button')].filter(shown).map(b => b.textContent.trim());
        const all = ['Map', 'Water', 'Soil', 'Forest', 'Change', '1×', '3×', '10×', '30×'];
        const missing = [];
        for (const b of document.querySelectorAll('#help-list [data-part="touch"] li b')) {
          const t = b.textContent;
          if (/sheet button/.test(t) && !shown(document.getElementById('sheet-step'))) missing.push(t);
          else if (/speed button/.test(t) && !shown(document.getElementById('speed-step'))) missing.push(t);
          else for (const w of t.split(/,\s*/)) if (all.includes(w) && !labels.includes(w)) missing.push(w);
        }
        return { compact: document.getElementById('bar').classList.contains('compact'), missing };
      });
      check(`${w}×${h}: the touch rows name only buttons the bar shows (${named.compact ? 'compact' : 'full'} bar)`,
        named.missing.length === 0, JSON.stringify(named));
      const f = await page.evaluate(() => {
        const p = document.querySelector('.menu-plate'), r = p.getBoundingClientRect();
        const inside = r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
        const wide = [...p.querySelectorAll('li, h3, .help-goal')].some(e => e.getBoundingClientRect().right > r.right - 1);
        const top = p.scrollTop; p.scrollTop = p.scrollHeight;
        const back = document.getElementById('help-back').getBoundingClientRect();
        return { inside, wide, top, back: back.bottom <= r.bottom + 1 && back.top >= r.top, scrolls: p.scrollHeight > p.clientHeight,
          pan: getComputedStyle(p).touchAction };
      });
      check(`${w}×${h}: the plate stays on screen, every line inside it, opening at its top, and Back can be reached`,
        f.inside && !f.wide && f.top === 0 && f.back, JSON.stringify(f));
      check(`${w}×${h}: a finger can scroll the plate`, /pan-y/.test(f.pan), f.pan);
      const g = await page.evaluate(() => { const b = document.getElementById('help-hints'), r = b.getBoundingClientRect();
        return { w: r.width, h: r.height, fits: b.scrollWidth <= b.clientWidth + 1 }; });
      check(`${w}×${h}: Show the first hints again is at least 44 px and its words fit`, g.w >= 44 && g.h >= 44 && g.fits, JSON.stringify(g));
      await (touch ? page.tap('#help-back') : page.click('#help-back'));
      const s2 = await state(page);
      check(`${w}×${h}: Back returns to the menu with How to play focused`, s2.open && s2.step === 'main' && s2.focus === 'menu-help-btn', JSON.stringify(s2));
      await ctx.close();
    }

    // § turned (Build 92, D-272): a phone turned while How to play shows: the touch rows follow the bar at once,
    // both ways, and the plate keeps Back focused
    {
      const { ctx, page } = await open(390, 844, true);
      await page.tap('#menu-btn'); await page.tap('#menu-help-btn');
      const rows = () => page.evaluate(() => ({ compact: document.getElementById('bar').classList.contains('compact'),
        sheet: [...document.querySelectorAll('#help-list [data-part="touch"] li b')].some(b => /sheet button/.test(b.textContent)),
        focus: document.activeElement && document.activeElement.id, step: window.__ws.menu.step }));
      const r0 = await rows();
      await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(150);
      const r1 = await rows();
      await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(150);
      const r2 = await rows();
      check('a phone turned while How to play shows: the touch rows follow the bar both ways',
        r0.compact && r0.sheet && !r1.compact && !r1.sheet && r2.compact && r2.sheet, JSON.stringify([r0, r1, r2]));
      check('turning keeps How to play open with Back focused', [r1, r2].every(r => r.step === 'help' && r.focus === 'help-back'), JSON.stringify([r1, r2]));
      await ctx.close();
    }

    // § keys: H and ? from the map; Esc steps back then closes; pause kept; Tab stays on Back
    const { ctx, page } = await open(1280, 800, false);
    await page.keyboard.press('h');
    const k1 = await state(page);
    check('H opens the menu straight onto How to play and pauses the clock', k1.open && k1.step === 'help' && k1.paused && k1.focus === 'help-back', JSON.stringify(k1));
    const t0 = await page.evaluate(() => window.__ws.game.clock.seasons); await page.waitForTimeout(400);
    check('time stands still while How to play shows', await page.evaluate(t => window.__ws.game.clock.seasons === t, t0));
    await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
    check('Tab stays on the page\'s Back button', (await state(page)).focus === 'help-back');
    await page.keyboard.press('Shift+Tab');
    check('Shift+Tab from Back reaches Show the first hints again', (await state(page)).focus === 'help-hints');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    const k2 = await state(page);
    check('Esc steps back to the menu', k2.open && k2.step === 'main' && k2.focus === 'menu-help-btn', JSON.stringify(k2));
    await page.keyboard.press('h');
    check('H on the menu shows How to play', (await state(page)).step === 'help');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    const k3 = await state(page);
    check('a second Esc closes the menu and the clock runs again', !k3.open && !k3.paused && k3.focus === 'menu-btn', JSON.stringify(k3));
    await page.evaluate(() => window.__ws.hud.actions.togglePause()); // paused, then ? keeps it paused after closing
    await page.keyboard.press('?');
    const k4 = await state(page);
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    const k5 = await state(page);
    check('? opens How to play too, and a paused clock stays paused after', k4.step === 'help' && !k5.open && k5.paused, JSON.stringify([k4, k5]));
    await page.evaluate(() => window.__ws.hud.actions.togglePause());
    // § every key named does something
    const snap = () => page.evaluate(() => { const w = window.__ws; return JSON.stringify({ tool: w.game.tool, sheet: w.game.sheet, size: w.brushes.step, land: w.brushes.speed.name,
      paused: w.game.clock.paused, speed: w.game.clock.speed, zoom: w.cam.zoom, x: w.brush.x, y: w.brush.y, key: w.brush.key,
      open: w.menu.open, step: w.menu.step, muted: w.sound.muted }); });
    const named = HELP.keys.rows.flatMap(r => r[2]);
    const dead = [];
    for (const k of named) {
      // set a state each key can change: Lower tool, Map sheet, speed 3×, zoomed in, menu closed
      await page.evaluate(k => { const w = window.__ws; if (w.menu.open) w.menu.close(); w.hud.actions.tool(k === 'l' ? 'raise' : 'lower');
        w.game.sheet = 'map'; w.hud.actions.speed(k === '2' ? 1 : 3); document.activeElement.blur(); }, k);
      if (k === '0' || k === '-') await page.keyboard.press('+');
      const before = await snap();
      await page.keyboard.down(k); const after = await snap(); await page.keyboard.up(k);
      if (before === after) dead.push(k);
      if (await page.evaluate(() => window.__ws.menu.open)) await page.evaluate(() => window.__ws.menu.close());
    }
    check(`every key How to play names (${named.length}) does something`, dead.length === 0, dead.join(' '));
    await ctx.close();

    // § the plate's wording: every key row names keys to press, and the goal line is there
    check('every Keys row lists the keys it names', HELP.keys.rows.every(r => Array.isArray(r[2]) && r[2].length));
    check('the closing line names the goal in today\'s words', /Plant woods/.test(HELP.goal));
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close && srv.close(); }
  return out;
}
module.exports = { run };
