// Browser: the main menu and New valley (systems/menu.md, D-106). The Menu button (or Esc / M) opens a modal plate that
// pauses the clock and blocks the map; New valley asks once, then starts a different valley that a reload keeps; Keep
// this one changes nothing; a `?seed=` link for another valley asks first. Checked at phone, small-phone, landscape and
// PC sizes, with touch, mouse and keys, an older save and blocked storage.
const { serve } = require('./serve.cjs');
const SIZES = [[390, 844, true], [320, 568, true], [844, 390, true], [568, 320, true], [1280, 800, false]];

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.menu, null, { timeout: 10000 });
  async function open(w, h, touch, init) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`${w}×${h}: ${e.message}`));
    return { ctx, page };
  }
  const state = page => page.evaluate(() => ({
    open: window.__ws.menu.open, step: window.__ws.menu.step, seed: window.__ws.seed, paused: window.__ws.game.clock.paused,
    speed: window.__ws.game.clock.speed, seasons: window.__ws.game.clock.seasons, search: location.search, resumed: window.__ws.game.resumed,
    focus: document.activeElement && document.activeElement.id, save: localStorage.getItem('watershed.valley'),
    savedSeed: (JSON.parse(localStorage.getItem('watershed.valley') || '{}')).seed, hints: localStorage.getItem('watershed.hints'),
    title: document.getElementById('seed').textContent, year: document.getElementById('year').textContent }));
  try {
    // § placement: ≥ 44 px, clear of the title and clock plates (also at the widest year) and of the map
    for (const [w, h, touch] of SIZES) {
      const { ctx, page } = await open(w, h, touch);
      await page.goto(srv.url); await ready(page);
      const r = await page.evaluate(() => {
        window.__ws.game.clock.seasons = 499 * 4 + 2; window.__ws.hud.updateClock(); // Autumn · Year 500
        const g = id => document.getElementById(id).getBoundingClientRect(), m = g('menu-btn'), f = window.__ws.cam.fit;
        const over = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        return { w: m.width, h: m.height, title: over(m, g('title')), clock: over(m, g('clock')),
          map: over(m, { left: f.x, top: f.y, right: f.x + f.side, bottom: f.y + f.side }), inside: m.left >= 0 && m.right <= innerWidth && m.bottom <= innerHeight };
      });
      check(`${w}×${h}: the Menu button is at least 44 px and clear of the plates, the map and the screen edge`,
        r.w >= 44 && r.h >= 44 && !r.title && !r.clock && !r.map && r.inside, JSON.stringify(r));
      await ctx.close();
    }

    // § phone (touch): open, modal, pause, Keep this one, New valley, reload
    const { ctx, page } = await open(390, 844, true);
    await page.goto(srv.url + '?seed=5'); await ready(page);
    const s0 = await state(page);
    check('a link with no save starts its valley, saves it at once and tidies the address', s0.seed === 5 && s0.savedSeed === 5 && s0.search === '', JSON.stringify(s0.search));
    const v = await page.evaluate(() => window.__ws.view), px = v.x + v.side * 0.4, py = v.y + v.side * 0.5;
    await page.touchscreen.tap(px, py); // the first stroke ends the first hint
    for (let i = 0; i < 5; i++) await page.tap('#sheet-step'); // the water sheet ends the second hint; back to the map
    await page.tap('#speed-step'); await page.waitForTimeout(600);
    await page.tap('#menu-btn');
    const s1 = await state(page);
    check('touch: the Menu button opens the menu, pauses the clock and focuses Continue',
      s1.open && s1.step === 'main' && s1.paused && s1.focus === 'menu-continue' && await page.isVisible('#menu-continue'), JSON.stringify(s1));
    // B-012 (Audit 40): the Menu button in the bar bubbled its click to the bar, which marked the valley changed, so a
    // second (sliced) save landed while the menu stood open, after the open's own save.
    const inBar = await page.evaluate(() => document.getElementById('menu-btn').classList.contains('in-bar'));
    await page.evaluate(() => { window.__writes = 0; const set = window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'watershed.valley') window.__writes++; return set.call(this, k, v); }; });
    await page.waitForTimeout(1500);
    const writes = await page.evaluate(() => { Storage.prototype.setItem = window.__set; return window.__writes; });
    check('the Menu button in the bar: opening saves once, and nothing saves again while the menu stands open', inBar && writes === 0, JSON.stringify({ inBar, writes }));
    check('the menu names this valley and its year', await page.textContent('#menu-line') === `Survey sheet No. 5 · Year ${s1.year}`, await page.textContent('#menu-line'));
    check('the clock plate shows paused and the Pause button says Play while open',
      await page.evaluate(() => document.getElementById('clock').classList.contains('paused') && document.getElementById('pause').textContent === 'Play'));
    const h0 = await page.evaluate(() => window.__ws.terrain.height.slice(0).join());
    const b = await page.evaluate(() => window.__ws.cam.box);
    await page.touchscreen.tap(b.x + 10, b.y + 10); await page.waitForTimeout(50); // the map's corner on screen, outside the plate
    const afterTap = await state(page);
    check('a tap on the dimmed map closes the menu and shapes nothing', !afterTap.open && await page.evaluate(h => window.__ws.terrain.height.slice(0).join() === h, h0));
    check('closing restores the clock (it was running) and the speed', !afterTap.paused && afterTap.speed === 3, JSON.stringify(afterTap));
    await page.tap('#menu-btn'); await page.waitForTimeout(100);
    const t0 = await page.evaluate(() => window.__ws.game.clock.seasons);
    await page.waitForTimeout(400);
    check('time stands still while the menu is open', await page.evaluate(t => window.__ws.game.clock.seasons === t, t0));
    // Strokes, the bar's keys and zoom keys do nothing while open.
    const cam0 = await page.evaluate(() => window.__ws.cam.zoom);
    for (const k of ['3', 'r', 'l', 'w', 's', 'c', '+', '0', 'ArrowLeft', 'e']) await page.keyboard.press(k);
    const blocked = await page.evaluate(() => ({ speed: window.__ws.game.clock.speed, tool: window.__ws.game.tool, sheet: window.__ws.game.sheet, zoom: window.__ws.cam.zoom, open: window.__ws.menu.open, paused: window.__ws.game.clock.paused }));
    check('keys for the map and bar do nothing while the menu is open',
      blocked.speed === 3 && blocked.tool === 'raise' && blocked.sheet === 'map' && blocked.zoom === cam0 && blocked.open && blocked.paused, JSON.stringify(blocked));
    await page.tap('#menu-new');
    check('New valley asks first, with Keep this one focused',
      await page.evaluate(() => window.__ws.menu.step === 'confirm' && document.activeElement.id === 'menu-keep' && /will be gone/.test(document.getElementById('menu-ask').textContent)));
    const kept = await state(page);
    await page.tap('#menu-keep');
    check('Keep this one goes back to the menu', await page.evaluate(() => window.__ws.menu.open && window.__ws.menu.step === 'main'));
    await page.tap('#menu-continue');
    const s2 = await state(page);
    check('Keep this one, then Continue: the same valley, the save byte for byte, the clock running again',
      !s2.open && s2.seed === 5 && s2.save === kept.save && !s2.paused, JSON.stringify({ seed: s2.seed, same: s2.save === kept.save }));
    // New valley for real.
    await page.tap('#menu-btn'); await page.tap('#menu-new');
    await Promise.all([page.waitForNavigation(), page.tap('#menu-go')]); await ready(page);
    const s3 = await state(page);
    check('New valley: a different valley, at Spring of Year 1, 1×, running, on the map',
      s3.seed !== 5 && s3.seed >= 1 && s3.seed <= 99999 && s3.seasons < 0.5 && s3.speed === 1 && !s3.paused && !s3.resumed && !s3.open, JSON.stringify(s3));
    check('New valley: the title plate shows the new survey number', s3.title === 'No. ' + s3.seed, s3.title);
    check('New valley: the fresh valley replaces the save at once, and the address is plain', s3.savedSeed === s3.seed && s3.search === '', JSON.stringify({ saved: s3.savedSeed, search: s3.search }));
    check('New valley: the hints are not taught again', s3.hints === kept.hints && kept.hints !== null, String(s3.hints));
    await page.reload(); await ready(page);
    const s4 = await state(page);
    check('New valley: a reload keeps the new valley', s4.seed === s3.seed && s4.resumed, JSON.stringify({ seed: s4.seed, was: s3.seed }));
    // A shared link for another valley asks first; Keep resumes the save; the link's own button starts it.
    await page.goto(srv.url + '?seed=77'); await ready(page);
    const s5 = await state(page);
    check('a link for another valley resumes the save and asks first', s5.seed === s3.seed && s5.open && s5.step === 'link' && s5.paused &&
      /Start survey sheet No\. 77\?/.test(await page.textContent('#menu-ask')), JSON.stringify(s5));
    await page.tap('#menu-keep');
    const s6 = await state(page);
    check('Keep this one on a link: the menu closes, the save resumes untouched and the address is plain',
      !s6.open && s6.seed === s3.seed && s6.savedSeed === s3.seed && s6.search === '' && !s6.paused, JSON.stringify(s6));
    await page.goto(srv.url + '?seed=77'); await ready(page);
    await Promise.all([page.waitForNavigation(), page.tap('#menu-go')]); await ready(page);
    const s7 = await state(page);
    check('starting the link\'s valley from its confirm step gives that valley, saved', s7.seed === 77 && s7.savedSeed === 77 && s7.search === '', JSON.stringify(s7));
    await ctx.close();

    // § PC (mouse and keys): M and Esc, focus, Tab, pause restored when already paused, a held key brush, hidden page
    const pc = await open(1280, 800, false);
    const p = pc.page;
    await p.goto(srv.url + '?seed=12'); await ready(p);
    await p.keyboard.press('m');
    const k1 = await state(p);
    check('keys: M opens the menu and focuses Continue', k1.open && k1.focus === 'menu-continue', JSON.stringify(k1));
    await p.keyboard.press('Escape');
    const k2 = await state(p);
    check('keys: Esc closes it and focus returns to the Menu button', !k2.open && k2.focus === 'menu-btn', JSON.stringify(k2));
    await p.keyboard.press('Escape'); const k3 = (await state(p)).open; await p.keyboard.press('M');
    check('keys: Esc opens and M closes', k3 && !(await state(p)).open);
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press(' '); // pause the game first
    const wasPaused = (await state(p)).paused;
    await p.keyboard.press('m'); await p.keyboard.press('Escape');
    check('a game paused before the menu opened stays paused after it closes', wasPaused && (await state(p)).paused);
    await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press(' '); // play again
    await p.keyboard.press('m');
    const order = [];
    for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => document.activeElement.id)); }
    check('keys: Tab moves only between the menu\'s buttons', order.join() === 'menu-help-btn,menu-sound,menu-quieter,menu-louder,menu-new,menu-today,menu-continue,menu-help-btn,menu-sound,menu-quieter,menu-louder,menu-new', order.join());
    await p.keyboard.press('Enter'); // on New valley
    check('keys: Enter on New valley shows the confirm step', (await state(p)).step === 'confirm');
    await p.keyboard.press('Escape');
    check('keys: Esc on the confirm step goes back to the menu', (await state(p)).step === 'main');
    await p.keyboard.press('Enter'); // Continue
    check('keys: Enter on Continue closes the menu', !(await state(p)).open);
    // A held E brush ends when the menu opens.
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.down('e'); await p.waitForTimeout(100); await p.keyboard.press('m');
    const held = await p.evaluate(() => window.__ws.brush.key);
    await p.keyboard.up('e'); await p.keyboard.press('Escape');
    check('a held E brush ends when the menu opens', held === false);
    // The page hidden while the menu is open: on return it is still open and paused.
    await p.keyboard.press('m');
    const hid = await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
      return { open: window.__ws.menu.open, paused: window.__ws.game.clock.paused };
    });
    check('hiding and showing the page keeps the menu open and the clock paused', hid.open && hid.paused, JSON.stringify(hid));
    await p.mouse.click(5, 400);
    check('mouse: a click on the dimmed map closes the menu', !(await state(p)).open);
    await pc.ctx.close();

    // § an older save (format 2, before soil): the menu opens on it and New valley replaces it
    const mk = await open(390, 844, true);
    await mk.page.goto(srv.url + '?seed=21'); await ready(mk.page);
    const old = await mk.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('watershed.valley')); s.format = 2; delete s.soil; return JSON.stringify(s); });
    await mk.ctx.close();
    const od = await open(390, 844, true);
    await od.ctx.addInitScript(text => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('watershed.valley', text); sessionStorage.setItem('seeded', '1'); } }, old);
    await od.page.goto(srv.url); await ready(od.page);
    const o1 = await state(od.page);
    await od.page.tap('#menu-btn'); await od.page.tap('#menu-new');
    await Promise.all([od.page.waitForNavigation(), od.page.tap('#menu-go')]); await ready(od.page);
    const o2 = await state(od.page);
    check('an older save resumes, and New valley replaces it with a current-format save',
      o1.seed === 21 && o1.resumed && o2.seed !== 21 && JSON.parse(o2.save).format >= 3 && JSON.parse(o2.save).seed === o2.seed, JSON.stringify({ o1: o1.seed, o2: o2.seed }));
    await od.ctx.close();

    // § storage blocked (private mode): New valley still works for the visit, and keeps the seed in the address
    const nb = await open(390, 844, true, () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('denied'); } }); });
    await nb.page.goto(srv.url); await ready(nb.page);
    await nb.page.tap('#menu-btn'); await nb.page.tap('#menu-new');
    await Promise.all([nb.page.waitForNavigation(), nb.page.tap('#menu-go')]); await ready(nb.page);
    const n1 = await nb.page.evaluate(() => ({ seed: window.__ws.seed, search: location.search }));
    await nb.page.reload(); await ready(nb.page);
    const n2 = await nb.page.evaluate(() => window.__ws.seed);
    check('no storage: New valley starts a different valley and a reload finds it again', n1.seed !== 1 && n1.search === '?seed=' + n1.seed && n2 === n1.seed, JSON.stringify({ n1, n2 }));
    await nb.ctx.close();

    // § the seed picker (headless): never the current seed, always 1 to 99 999
    const { newSeed } = await import('../src/ui/menu.js');
    let ok = true; for (let i = 0; i < 2000; i++) { const n = newSeed(7); if (n === 7 || n < 1 || n > 99999 || !Number.isInteger(n)) ok = false; }
    check('newSeed never gives the current seed, and stays within 1 to 99 999', ok && newSeed(5, () => 4) !== 5);
    check('no errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
