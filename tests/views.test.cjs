// Browser: a sheet's first-time plate (Build 104, systems/views.md, D-285). The first time each of the Water, Soil,
// Forest and Change sheets shows, the key's plate says in plain words what it shows and how to get back to the map
// (worded for the bar shown: the compact bar's one button steps through the sheets). It takes no taps, fits two lines
// under the map at every size, shows once per sheet (not again after a reload), gives way to the key after
// VIEW_INTRO_SECONDS, and comes back with How to play's "Show the first hints again".
const { serve } = require('./serve.cjs');
const SIZES = [['phone portrait', 390, 844, true], ['small phone', 320, 568, true], ['short landscape', 568, 320, true], ['phone landscape', 844, 390, true], ['PC', 1280, 800, false]];
const SHEETS = ['water', 'soil', 'forest', 'change'], LETTER = { water: 'w', soil: 's', forest: 'f', change: 'c' };
const frame = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  const key = page => page.evaluate(() => {
    const k = document.getElementById('key'), r = k.firstElementChild.getBoundingClientRect(), v = window.__ws.view;
    const bar = document.getElementById('bar').getBoundingClientRect();
    const over = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const map = { left: v.x, top: v.y, right: v.x + v.side, bottom: v.y + v.side };
    const inside = [...k.querySelectorAll('b, .key-step, .key-note')].every(e => { const q = e.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5; });
    let seen = null; try { seen = localStorage.getItem('watershed.views'); } catch (_) { /* none */ }
    return { hidden: k.hidden, text: k.textContent, swatches: k.querySelectorAll('i').length, lines: Math.round((r.height - 10) / 18),
      below: r.top >= v.y + v.side, inside, pointer: getComputedStyle(k).pointerEvents, seen, intro: window.__ws.key.intro,
      clear: !over(r, bar) && !over(r, map) && r.left >= 0 && r.right <= innerWidth && r.top >= 0, sheet: window.__ws.game.sheet };
  });
  const open = async (page, s, compact) => { if (compact) await page.click('#sheet-step'); else await page.click(`[data-sheet="${s}"]`); await frame(page); };
  const load = async page => { await page.goto(srv.url + '?seed=3'); await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 10000 }); };
  try {
    for (const [label, w, h, touch] of SIZES) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      await ctx.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); } catch (_) { /* none */ } });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      await load(page);
      const compact = await page.evaluate(() => window.__ws.hud.compact);
      for (const s of SHEETS) {
        await open(page, s, compact);
        const k = await key(page), name = s[0].toUpperCase() + s.slice(1);
        const way = compact ? (s === 'change' ? 'Tap Change for the map.' : `Tap ${name} until it says Map.`) : touch ? `Tap ${name} again for the map.` : `Tap ${name} again (or ${s[0].toUpperCase()}) for the map.`;
        check(`${label}: the first ${s} sheet shows its plate, worded for this bar`, k.sheet === s && !k.hidden && k.intro === s && k.text.startsWith(`${name} view: `) && k.text.endsWith(way) && k.swatches === 0, `${k.sheet} ${k.intro}: ${k.text}`);
        check(`${label}: the ${s} plate clears the bar and the map, its words inside${k.below ? ', in two lines at most' : ''}`, k.clear && k.inside && (!k.below || k.lines <= 2), JSON.stringify(k));
        check(`${label}: the ${s} plate takes no taps`, k.pointer === 'none');
        check(`${label}: the ${s} plate is remembered`, (k.seen || '').split(' ').includes(s), k.seen);
      }
      if (compact) { await page.click('#sheet-step'); await frame(page); } else { await page.keyboard.press('c'); await frame(page); }
      check(`${label}: back on the map nothing shows`, (await key(page)).hidden);
      // A second visit to each sheet, and after a reload: the key with its swatches, not the plate.
      for (const pass of ['again', 'after a reload']) {
        if (pass !== 'again') await load(page);
        for (const s of SHEETS) {
          await page.keyboard.press(LETTER[s]); await frame(page);
          const k = await key(page);
          check(`${label}: the ${s} sheet ${pass} shows its key, not the plate`, k.sheet === s && !k.hidden && !k.intro && k.swatches > 0 && !k.text.includes('view:'), k.text);
          await page.keyboard.press(LETTER[s]); await frame(page);
        }
      }
      check(`${label}: no errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
    // The plate gives way to the key after VIEW_INTRO_SECONDS, on the same sheet; leaving the sheet ends it at once.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('seen')) { sessionStorage.setItem('seen', '1'); localStorage.setItem('watershed.hints', 'all'); } });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await load(page);
    const secs = await page.evaluate(async () => (await import('./src/config.js')).VIEW_INTRO_SECONDS);
    await page.keyboard.press('w'); await frame(page);
    check('the Water plate shows', (await key(page)).intro === 'water');
    await page.waitForTimeout(secs * 1000 + 400); await frame(page);
    const t = await key(page);
    check(`after ${secs} s the Water key takes the plate's place`, t.sheet === 'water' && !t.hidden && !t.intro && t.swatches === 3, t.text);
    await page.keyboard.press('s'); await frame(page);
    check('the Soil plate shows', (await key(page)).intro === 'soil');
    await page.keyboard.press('f'); await frame(page);
    const f = await key(page);
    check('leaving Soil ends its plate; Forest shows its own', f.intro === 'forest' && f.text.startsWith('Forest view: '), f.text);
    // A first-minute hint wins: the plate waits for it, and is not used up while it waits.
    await page.evaluate(() => window.__ws.key.again()); await page.keyboard.press('f'); await frame(page);
    await page.evaluate(() => window.__ws.hint.again()); await page.keyboard.press('c'); await frame(page);
    const hw = await key(page);
    check('while a hint shows the plate waits, unspent', hw.hidden && !hw.intro && !(hw.seen || '').includes('change'), JSON.stringify(hw));
    // How to play's "Show the first hints again" brings the plates back.
    await page.evaluate(() => { localStorage.setItem('watershed.hints', 'all'); localStorage.setItem('watershed.views', 'water soil forest change'); });
    await load(page);
    await page.tap('#menu-btn'); await page.tap('#menu-help-btn'); await page.tap('#help-hints'); await page.waitForTimeout(50);
    const gone = await page.evaluate(() => localStorage.getItem('watershed.views'));
    check('Show the first hints again forgets the plates seen', gone === null, gone);
    await page.evaluate(() => localStorage.setItem('watershed.hints', 'all')); await load(page);
    await page.keyboard.press('w'); await frame(page);
    check('then the Water plate shows again', (await key(page)).intro === 'water');
    check('no errors (timing, hints again)', errors.length === 0, errors.join(' | '));
    await ctx.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
