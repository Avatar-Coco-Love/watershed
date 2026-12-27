// First-time lines (Build 129, systems/happenings.md, D-314): the first snow, marsh, wet year, dry year and fire each get
// one line, once ever. By hand: the order, the gap, the Map sheet only, enough to see, told only once read. In the browser:
// two rows at 320 px; each line for its own sign; it gives way to a hint, a reply, news, a sheet's plate and the menu, and
// then may come again; live at 30× it stays 5 s, is kept over a reload, and comes back by "Show the first hints again".
// Fails on 0.3.129 (no ui/firsts.js).
const { serve } = require('./serve.cjs');
const ORDER = ['fire', 'wet', 'dry', 'circle', 'marsh', 'snow'];
const frame = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { FIRSTS, makeFirsts, seen } = await import('../src/ui/firsts.js');

  // § the teller, by hand (no storage here: once a visit)
  const at = (t, years, list, more = {}) => t.pick({ years, sheet: 'map', there: k => list.includes(k), busy: false, ...more });
  const read = (t, k) => t.up(k, C.NOTE_SECONDS * 1000);
  check('six lines, each under 80 letters', Object.keys(FIRSTS).join() === ORDER.join() && ORDER.every(k => FIRSTS[k].length < 80));
  let t = makeFirsts(); const said = [];
  for (let y = 1; y < 20; y += C.FIRST_GAP_YEARS) { const k = at(t, y, ORDER); if (k) { said.push(k); read(t, k); } }
  check('several due: fire, wet, dry, circles, marsh, snow, each once', said.join() === ORDER.join(), said.join());
  t = makeFirsts(); at(t, 5.75, ['snow']); read(t, 'snow');
  check('two years apart at least, by the clock and not the year\'s number', at(t, 7.5, ['wet']) === null && at(t, 7.75, ['wet']) === 'wet');
  t = makeFirsts();
  check('nothing on a busy plate, and not counted', at(t, 3, ['fire'], { busy: true }) === null && at(t, 3, ['fire']) === 'fire');
  t = makeFirsts();
  check('marsh and snow on the Map sheet only; a wet year on any', at(t, 3, ['marsh', 'snow'], { sheet: 'soil' }) === null && at(t, 3, ['marsh', 'snow', 'wet'], { sheet: 'soil' }) === 'wet');
  t = makeFirsts(); at(t, 3, ['dry']); t.up('dry', C.NOTE_SECONDS * 1000 - 1);
  check('cut short it is not told: it may come again', !t.told('dry') && at(t, 4, ['dry']) === null && at(t, 5, ['dry']) === 'dry');
  read(t, 'dry'); check('read, it is told for good', at(t, 50, ['dry']) === null);
  t.again(); check('again() brings it back at once', at(t, 50, ['dry']) === 'dry');
  {
    const none = { wet: false, dry: false, fire: false }, n = 10000, wet = new Int8Array(n), snow = new Float32Array(n), need = Math.ceil(n * C.FIRST_SNOW_SHARE);
    const see = (k, signs = none, w = { snow: snow.slice() }) => seen(signs, w, { wet: wet.slice() })(k); // new arrays, as the Worker sends
    wet.fill(C.WETLAND_YEARS, 0, C.FIRST_MARSH_CELLS - 1); wet.fill(1, 5000, 6000); // ground not soaked long enough is no marsh yet
    const few = see('marsh'); wet[9999] = -1; // a drying marsh is one still
    check('marsh waits for FIRST_MARSH_CELLS cells', !few && see('marsh'));
    snow.fill(1, 0, need - 1); snow.fill(C.SNOW_SHOW / 2, 5000, 6000); // too thin to be drawn
    const thin = see('snow'); snow[9999] = 1;
    check('snow waits for FIRST_SNOW_SHARE of the map', !thin && see('snow'));
    check('no water yet, or no snow: no line', !see('snow', none, null) && !see('snow', none, { snow: null }));
    check('wet, dry and fire are the clock plate\'s', ['wet', 'dry', 'fire'].every(k => see(k, { ...none, [k]: true }) && !see(k)));
  }

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { check('playwright is available', false, 'npm i --no-save playwright'); return out; }
  const srv = await serve(), browser = await chromium.launch();
  const errors = [];
  const open = async (w = 390, h = 844) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('seen')) { sessionStorage.setItem('seen', '1'); localStorage.setItem('watershed.hints', 'all'); localStorage.setItem('watershed.views', 'soil forest change'); } } catch (_) { /* none */ } });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); return page;
  };
  const load = async (page, query = '?seed=3') => { await page.goto(srv.url + query); await page.waitForFunction(() => window.__ws && window.__ws.terrain && window.__ws.key, null, { timeout: 10000 }); };
  const key = page => page.evaluate(() => { const k = document.getElementById('key'), r = k.firstElementChild.getBoundingClientRect();
    return { text: k.hidden ? '' : k.textContent, lines: Math.round((r.height - 10) / 18), first: window.__ws.key.first, kept: localStorage.getItem('watershed.firsts') || '' }; });
  // The page's clock is held and moved on by hand; the valley is paused and the clock plate's signs set by hand.
  const hold = page => page.evaluate(() => { window.__ws.game.clock.paused = true; window.__t = performance.now(); performance.now = () => window.__t; });
  const on = (page, s, years = 0) => page.evaluate(([s, y]) => { window.__t += s * 1000; window.__ws.game.clock.seasons += y * 4; window.__ws.key.sync(); window.__ws.key.sync(); }, [s, years]);
  const signs = (page, ...list) => page.evaluate(list => { for (const id of ['wet', 'dry', 'fire']) document.getElementById(id).hidden = !list.includes(id); window.__ws.key.sync(); }, list);
  try {
    // § 320 px: every line in two rows
    const small = await open(320, 568); await load(small); await hold(small);
    for (const k of ORDER) {
      const r = await small.evaluate(async k => { window.__ws.key.tell(k); return (await import('./src/ui/firsts.js')).FIRSTS[k]; }, k), v = await key(small);
      check(`320 px: the ${k} line takes two rows at most`, v.text === r && v.lines <= 2, JSON.stringify(v));
    }
    await small.context().close();

    // § each gives way, and may then come again
    const page = await open(); await load(page); await hold(page);
    const is = async (name, ok) => { const v = await key(page); check(name, ok(v), JSON.stringify(v)); };
    await signs(page, 'wet'); await is('a wet year on the plate tells its line', v => v.text === FIRSTS.wet && v.first === 'wet');
    await on(page, 2); await page.evaluate(() => window.__ws.key.tell('inviteMiss'));
    await is('a reply takes its place at once', v => v.text.startsWith('No water here'));
    await on(page, 5.1); await is('and it does not come back after the reply', v => v.text === '' && v.kept === '');
    await on(page, 0, 2.01); await is('two years on it comes again', v => v.text === FIRSTS.wet);
    await page.evaluate(() => window.__ws.key.tell('beavers')); await is('other news takes its place', v => v.text.startsWith('Beavers') && v.kept === '');
    await on(page, 5.1, 2.01); await is('it waits for news to go, then tells', v => v.text === FIRSTS.wet);
    await page.evaluate(() => { window.__ws.game.sheet = 'water'; window.__ws.key.sync(); });
    await is('a sheet\'s first-time plate takes its place', v => v.text.startsWith('Water view: ') && !v.first && v.kept === '');
    await page.evaluate(() => { window.__ws.game.sheet = 'map'; window.__ws.key.sync(); }); await on(page, 0, 2.01);
    await page.click('#menu-btn'); await frame(page); await is('under the open menu it goes', v => !v.first && v.text === '' && v.kept === '');
    await on(page, 9, 3); await is('and none starts there', v => !v.first && v.text === '');
    await page.click('#menu-continue'); await signs(page, 'wet'); // the clock plate wrote itself anew
    await is('the menu closed, it tells', v => v.text === FIRSTS.wet);
    await page.evaluate(() => { window.__ws.hint.again(); window.__ws.key.sync(); }); await on(page, 30, 3);
    await is('no line while a first-minute hint shows', v => !v.first && v.text === '' && v.kept === '');
    // § for its own sign, on the Map sheet, until it can be read
    await page.evaluate(() => localStorage.setItem('watershed.hints', 'all')); await load(page, '?seed=3&new=1'); await hold(page); // Year 1 again
    await signs(page, 'fire', 'dry'); await is('a fire goes before the dry year it burns in', v => v.text === FIRSTS.fire);
    await on(page, 4.9, 1); await is('still there at 4.9 s, a year on, not yet kept', v => v.text === FIRSTS.fire && v.kept === '');
    await on(page, 0.2); await is('then gone, and kept', v => v.text === '' && v.kept === 'fire');
    await on(page, 0, 1.01); await is('the dry year two years after it', v => v.text === FIRSTS.dry);
    await on(page, 5.1, 2.25); await is('kept too; the fire is not told twice', v => v.text === '' && v.kept === 'fire dry');
    await signs(page); await page.evaluate(async () => { const C = await import('./src/config.js'); window.__ws.forest.wet = window.__ws.forest.wet.slice().fill(C.WETLAND_YEARS, 0, 200); window.__ws.game.sheet = 'soil'; window.__ws.key.sync(); });
    await is('no marsh line on the Soil sheet', v => !v.first);
    await page.evaluate(() => { window.__ws.game.sheet = 'map'; window.__ws.key.sync(); }); await is('back on the map it tells', v => v.text === FIRSTS.marsh);
    await on(page, 1); await page.evaluate(() => { window.__ws.game.sheet = 'soil'; window.__ws.key.sync(); }); await is('leaving the map ends it, untold', v => !v.first && v.kept === 'fire dry');
    await page.context().close();

    // § live at 30×, a valley's own first snow
    const live = await open(); await load(live);
    await live.evaluate(() => { window.__ws.game.clock.speed = 30; });
    const shows = await live.waitForFunction(s => !document.getElementById('key').hidden && document.getElementById('key').textContent === s, FIRSTS.snow, { timeout: 20000, polling: 50 }).then(() => Date.now(), () => 0);
    check('live at 30×: the first snow tells its line', shows > 0, JSON.stringify(await key(live)));
    if (process.env.SHOT) await live.screenshot({ path: process.env.SHOT });
    await live.waitForFunction(() => window.__ws.key.first !== 'snow', null, { timeout: 15000, polling: 50 }).catch(() => {});
    const up = Date.now() - shows, k = await key(live);
    check('it stays 5 s and is kept', up >= C.NOTE_SECONDS * 1000 - 300 && up < 9000 && k.kept.split(' ').includes('snow'), `${up} ms, ${k.kept}`);
    const again = async () => { await live.waitForFunction(() => window.__ws.drawnWater); await hold(live); await live.evaluate(() => { const w = window.__ws; w.drawnWater.snow = new Float32Array(w.terrain.size ** 2).fill(1); w.forest.wet = w.forest.wet.slice().fill(0); }); await signs(live); await on(live, 0, 0); return key(live); };
    await live.evaluate(() => window.__ws.save()); await load(live);
    const r = await again(); check('after a reload it is not told again', !r.first && r.kept.includes('snow'), JSON.stringify(r));
    await live.tap('#menu-btn'); await live.tap('#menu-help-btn'); await live.tap('#help-hints'); await frame(live);
    const gone = await key(live); check('Show the first hints again forgets the lines told', gone.kept === '' && !gone.first, JSON.stringify(gone));
    await live.evaluate(() => localStorage.setItem('watershed.hints', 'all')); await load(live);
    const back = await again(); check('and once the hints are done it tells again', back.first === 'snow', JSON.stringify(back));
    await live.context().close();
    check('no errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
