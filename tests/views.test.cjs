// Browser: a sheet's first-time plate (Build 104, systems/views.md, D-285). The first time each of the Water, Soil,
// Forest and Change sheets shows, the key's plate says in plain words what it shows and how to get back to the map
// (worded for the bar shown: the compact bar's one button steps through the sheets). It takes no taps, fits two lines
// under the map at every size, shows once per sheet (not again after a reload), gives way to the key after
// VIEW_INTRO_SECONDS, and comes back with How to play's "Show the first hints again".
// Build 112: a note told while a plate shows waits for it (5 s at most), then shows for its own time; a reply goes over it.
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
    await notesWait(browser, load, key, check);
  } finally { await browser.close(); srv.close(); }
  return out;
}

// § notes wait (Build 112): the page's own clock is held and moved on by hand, and the seasons too
// (a season a second, as at 30×), so each step is exact; then once live at 30×, with a pause, other speeds and a hidden page.
const DAM = 'Beavers have dammed a stream', MISS = 'No water here. Tap a lake or river';
async function notesWait(browser, load, key, check) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); localStorage.removeItem('watershed.views'); } catch (_) { /* none */ } });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  const hold = () => page.evaluate(() => { const w = window.__ws; w.game.clock.paused = true; window.__t = performance.now(); performance.now = () => window.__t; });
  const on = (s, seasons = s) => page.evaluate(([s, q]) => { window.__t += s * 1000; window.__ws.game.clock.seasons += q; window.__ws.key.sync(); window.__ws.key.sync(); }, [s, seasons]);
  const tell = w => page.evaluate(w => window.__ws.key.tell(w), w);
  const press = async k => { await page.keyboard.press(k); await frame(page); };
  const says = async (name, want, more = () => true) => { const k = await key(page); check(name, !k.hidden && k.text.startsWith(want) && more(k), JSON.stringify(k)); };

  await load(page); await hold();
  await press('w'); await on(1); await tell('beavers'); await on(2);
  await says('a note told on the Water plate waits, two seasons on', 'Water view: ');
  await on(2.1);
  await says('at 5 s the plate gives way to the note', DAM, k => k.clear && k.inside && k.lines <= 2);
  await on(4); await says('the note is still there 4 s later', DAM);
  await on(1.1); await says('then the Water key', 'Water', k => k.swatches === 3);
  await press('s'); await on(11.5); await says('with no note a plate keeps its 12 s', 'Soil view: ');
  await on(0.6); await says('then its key', 'Soil', k => k.swatches === 3);
  // A note late in a plate's time shows at once; a newer one takes a waiting one's place; its time (a third of a season, Build 142) starts when it shows.
  await press('f'); await tell('left'); await tell('beavers'); await on(6, 0);
  await says('a newer note takes the waiting one\'s place', DAM);
  await on(6, 0.3); await says('a waiting note\'s time starts when it shows', DAM);
  await on(0, 0.05); await says('and ends with it', 'Forest', k => k.swatches === 3);

  // A reply goes over the plate, which then has the time it had left.
  await load(page); await hold();
  await press('w'); await on(3); await tell('inviteMiss'); await says('a reply shows at once over the plate', MISS);
  await on(5.1); await says('then the plate comes back', 'Water view: ');
  await on(8.5); await says('for the time it had left', 'Water view: ');
  await on(0.6); await says('and no longer', 'Water', k => k.swatches === 3);
  await press('s'); await on(1); await tell('inviteMiss'); await on(1); await tell('beavers');
  await says('news does not cut a reply short (Build 117)', MISS);
  await on(4.1); await says('told on a reply over the plate, it then waits for the plate', 'Soil view: ');
  await on(4.1); await says('and shows once the plate has had its 5 s', DAM);

  // Leaving the sheet shows the waiting note; the next sheet's own first plate makes it wait again.
  await load(page); await hold();
  await press('w'); await tell('beavers'); await on(2); await press('w'); await says('leaving for the map shows the note', DAM);
  await on(2); await press('s'); await says('a note cut short by another sheet\'s plate waits again', 'Soil view: ');
  await on(2); await press('f'); await on(4.9); await says('and for the next plate too', 'Forest view: ');
  await on(0.2); await says('then shows', DAM); await on(4.9); await says('for its whole time', DAM);
  // A reply is never old news after a plate: it does not wait.
  await load(page); await hold();
  await tell('invited'); await on(1); await press('w'); await says('a new plate goes over a reply', 'Water view: ');
  await on(5.1); await says('which does not wait', 'Water view: ');
  // A first-minute hint wins over both.
  await tell('beavers'); await page.evaluate(() => window.__ws.hint.again()); await frame(page); await on(20);
  const h = await key(page); check('a hint hides the plate and the waiting note', h.hidden, JSON.stringify(h));
  await page.evaluate(() => { localStorage.setItem('watershed.hints', 'all'); });

  // Live at 30×: a pause, a speed change and the page hidden then shown while the note waits lose nothing.
  await load(page); await press('w'); await tell('beavers');
  await page.evaluate(() => { window.__ws.game.clock.speed = 30; });
  await page.keyboard.press(' '); await page.waitForTimeout(500); await page.keyboard.press(' '); await page.keyboard.press('2'); await page.waitForTimeout(300); await page.keyboard.press('4');
  await page.evaluate(() => { let hid = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid }); document.dispatchEvent(new Event('visibilitychange')); hid = false; document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(1700); await says('live at 30×, after a pause, 3× and a hidden page, the plate still shows', 'Water view: ');
  await page.waitForFunction(d => document.getElementById('key').textContent === d, DAM, { timeout: 6000 }).catch(() => {});
  await says('then the note', DAM); await page.waitForTimeout(3500); await says('and it can be read', DAM);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  check('no errors (notes wait)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
module.exports = { run };
