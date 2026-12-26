// Every tap gets an answer (Build 117, systems/replies.md, B-027). Pure: why a Plant stroke took nowhere, in the words
// of the rule itself. Browser, a new player with the first-minute hints up: a reply shows at once over the hint and the
// hint comes back; news waits for the hint's 5 s and the first stroke; Plant and Clear say why nothing happened; Plant
// always starts on Planting; the time hint follows the speed; two lines at 320 px; the keyboard gets the same replies.
const { serve } = require('./serve.cjs');
const frame = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const MISS = 'No water here. Tap a lake or river to add salmon', DAM = 'Beavers have dammed a stream';
const SAYS = { water: 'No tree takes root in water or marsh', rock: 'No tree takes root on bare rock', full: 'This ground is full of trees already', clear: 'No trees here to clear' };

async function pure(check) {
  const C = await import('../src/config.js'), F = await import('../src/sim/forest.js'), { makePlant } = await import('../src/ui/plant.js');
  const n = 32, N = n * n, forest = F.makeForest(n), soil = { depth: new Float32Array(N).fill(C.SOIL_BARE * 4) }, wt = { depth: new Float32Array(N) };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x;
    if (x < 8) soil.depth[i] = 0; // rock
    if (x >= 24) wt.depth[i] = F.drownDepth() * 2; // a lake
    if (x >= 24 && y < 8) soil.depth[i] = 0; // on bare rock
    if (y >= 24 && x >= 8 && x < 24) forest.wet[i] = 127; } // marsh
  const p = makePlant(forest, n, { soil, water: () => wt, planted() {}, forestShown: () => false, paintForest() {}, relines() {} });
  const miss = (...dabs) => { for (const [x, y, a = C.PLANT_FULL, r = 0.75] of dabs) p.dab(x, y, r, a); const m = p.miss ? p.miss() : null; p.clear(); return m; };
  check('Plant says rock on rock, water on a lake, also over rock, and on a marsh', miss([3, 16]) === 'plantRock' && miss([28, 16]) === 'plantWater' && miss([28, 3]) === 'plantWater' && miss([16, 28]) === 'plantWater');
  check('a stroke that took says nothing', miss([16, 16]) === '');
  check('the same ground again is full', miss([16, 16]) === 'plantFull');
  check('a stroke that took anywhere says nothing, even if it ends on rock', miss([14, 12], [3, 12]) === '');
  check('it answers for its last point', miss([3, 16], [28, 16]) === 'plantWater');
  check('a point off the map answers for the edge', miss([n + 5, 16]) === 'plantWater');
  check('clearing: no trees says so, trees say nothing', miss([20, 12, -1, 2]) === 'plantClear' && miss([16, 16, -1, 2]) === '');
  p.dab(3, 16, 0.75, C.PLANT_FULL);
  check('asked once a stroke', !!p.miss && p.miss() === 'plantRock' && p.miss() === '');
  p.dab(3, 16, 0.75, C.PLANT_FULL); p.clear();
  check('a stroke taken back does not answer', !!p.miss && p.miss() === '');
  let bad = 0; for (let i = 0; i < N; i++) if (!F.whyNot || F.canTake(soil.depth, wt.depth, i, forest.wet) !== (F.whyNot(soil.depth, wt.depth, i, forest.wet) === '')) bad++;
  check('the words and the rule agree on every cell', bad === 0, `${bad}`);
}

const read = page => page.evaluate(() => {
  const k = document.getElementById('key'), h = document.getElementById('hint'), v = window.__ws.view, bar = document.getElementById('bar').getBoundingClientRect();
  const el = k.hidden ? h : k, r = el.firstElementChild.getBoundingClientRect(), over = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const range = document.createRange(), tops = new Set(), texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); // rows as laid out
  while (texts.nextNode()) { range.selectNodeContents(texts.currentNode); for (const q of range.getClientRects()) if (q.width) tops.add(Math.round(q.top)); }
  const rows = tops.size;
  return { key: k.hidden ? null : k.textContent, hint: h.hidden ? null : h.textContent, step: window.__ws.hint.step, rows,
    clear: !over(r, bar) && !over(r, { left: v.x, top: v.y, right: v.x + v.side, bottom: v.y + v.side }) && r.left >= 0 && r.right <= innerWidth };
});
// A cell on screen, away from the plates, whose 5 × 5 neighbours are all `kind`; its middle in page pixels.
const spotOf = (page, kind) => page.evaluate(async kind => {
  const C = await import('./src/config.js'), F = await import('./src/sim/forest.js');
  const w = window.__ws, n = w.terrain.size, v = w.view, k = v.side / n, d = w.water.depth, s = w.soil.depth, f = w.forest;
  const is = { dry: i => d[i] < 1e-4 && s[i] >= C.SOIL_BARE * 1.5 && F.canTake(s, d, i, f.wet) && !(f.cover[i] > 0), water: i => d[i] >= F.drownDepth(), rock: i => s[i] < C.SOIL_BARE && d[i] < 1e-4 && !(f.wet[i] > 0) }[kind];
  for (const R of [5, 2, 1, 0]) for (let y = 8; y < n - 8; y++) for (let x = 8; x < n - 8; x++) {
    const px = v.x + (x + 0.5) * k, py = v.y + (y + 0.5) * k, hit = document.elementFromPoint(px, py);
    if (!hit || hit.id !== 'map' || px < 8 || px > innerWidth - 8) continue;
    let ok = true; for (let Y = y - R; ok && Y <= y + R; Y++) for (let X = x - R; X <= x + R; X++) if (!is(Y * n + X)) { ok = false; break; }
    if (ok) return { px, py, x, y, R };
  }
  return null;
}, kind);

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok: !!ok, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  await pure(check);
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [...out, { name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  const open = async (w, h, touch) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=3'); await page.waitForFunction(() => window.__ws && window.__ws.water && window.__ws.water.steps > 0, null, { timeout: 10000 });
    await page.evaluate(() => { window.__ws.game.clock.speed = 10; }); // a first year, so there are lakes to tap
    await page.waitForFunction(() => window.__ws.game.clock.seasons > 4, null, { timeout: 20000 }); await page.evaluate(() => { window.__ws.game.clock.speed = 1; window.__ws.hud.sync(); });
    return { page, errors };
  };
  // The key's clock held and moved by hand (the hint's by its own tick), paused, as in views.test.
  // News of the salmon a tap here puts in is left out: it comes when the Worker says (tests/stock2.test.cjs).
  const hold = page => page.evaluate(() => { window.__ws.key.news = () => {}; window.__ws.game.clock.paused = true; window.__t = performance.now(); performance.now = () => window.__t; });
  const on = async (page, s, hint = 0) => { await page.evaluate(([s, h]) => { const w = window.__ws; window.__t += s * 1000; if (h) w.hint.tick(h); w.key.sync(); w.key.sync(); }, [s, hint]); await frame(page); };
  const tell = async (page, w) => { await page.evaluate(w => window.__ws.key.tell(w), w); await frame(page); };
  try {
    // § by touch, a new player
    const { page, errors } = await open(390, 844, true);
    const at = async s => { await page.touchscreen.tap(s.px, s.py); await frame(page); return read(page); };
    await hold(page);
    const dry = await spotOf(page, 'dry'), lake = await spotOf(page, 'water'), rock = await spotOf(page, 'rock');
    check('the valley has dry ground, water and rock to tap', dry && lake && rock, [dry, lake, rock]);
    const h0 = await read(page);
    await page.tap('[data-tool="invite"]');
    let r = await at(dry);
    check('Invite on dry land answers over the first hint, clear and in two lines', r.key && r.key.startsWith(MISS) && !r.hint && r.clear && r.rows <= 2, r);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    await on(page, 4.8); r = await read(page); check('the reply stays 5 s, paused too', r.key && r.key.startsWith(MISS), r);
    await on(page, 0.3); r = await read(page); check('then the hint comes back', !r.key && r.hint === h0.hint && r.step === 'shape', r);
    r = await at(lake); check('Invite on a lake answers over the hint', r.key && r.key.startsWith('Salmon added:') && !r.hint, r);
    await on(page, 5.1); r = await read(page); check('and the hint comes back again', !r.key && r.hint === h0.hint, r);
    // News: not before the first stroke, then once the next hint has been up 5 s.
    await tell(page, 'left'); await tell(page, 'beavers'); await on(page, 30, 30); r = await read(page);
    check('news told before the first stroke waits for it', !r.key && r.step === 'shape' && r.hint, r);
    await page.tap('[data-tool="raise"]'); r = await at(dry);
    check('the stroke brings the time hint, not the news', !r.key && r.step === 'time' && r.hint, r);
    await on(page, 4, 4); r = await read(page); check('the time hint keeps its first 5 s', !r.key && r.hint, r);
    await on(page, 1, 1.1); r = await read(page); check('then the waiting news shows, the newer one', r.key === DAM && !r.hint && r.clear, r);
    await page.evaluate(() => { window.__ws.game.clock.seasons += 1.1; }); await on(page, 4.8, 60); r = await read(page);
    check('for its whole time; the hint\'s own time stands still', r.key === DAM && r.step === 'time', r);
    await on(page, 0.3); r = await read(page); check('then the time hint is back', !r.key && r.step === 'time' && r.hint, r);
    await on(page, 0, 19); check('for the time it had left', (await read(page)).step === 'time');
    await on(page, 0, 2); check('and no longer', (await read(page)).step === 'plant');
    // Plant and Clear.
    await page.tap('[data-tool="plant"]'); await page.evaluate(() => window.__ws.brushes.set('size', 0));
    for (const [what, s, want] of [['a lake', lake, SAYS.water], ['bare rock', rock, SAYS.rock]]) {
      r = await at(s); check(`Plant on ${what} says why no tree took, over the hint`, r.key && r.key.startsWith(want) && !r.hint && r.clear && r.rows <= 2, r);
      await on(page, 5.1); r = await read(page); check(`after ${what} the Plant hint comes back`, !r.key && r.step === 'plant' && r.hint, r);
    }
    await page.evaluate(([x, y]) => { const w = window.__ws; w.forest.wet[y * w.terrain.size + x] = 127; }, [dry.x, dry.y]);
    r = await at(dry); check('Plant on a marsh says so', r.key && r.key.startsWith(SAYS.water), r);
    await page.evaluate(([x, y]) => { const w = window.__ws; w.forest.wet[y * w.terrain.size + x] = 0; }, [dry.x, dry.y]); await on(page, 5.1);
    r = await at(dry); check('a tree that took says nothing, and ends the hints', !r.key && r.step === 'done', r);
    r = await at(dry); check('the same spot again: full', r.key === SAYS.full, r);
    await on(page, 5.1);
    // News does not cut a reply short, nor a reply lose the news.
    await tell(page, 'inviteMiss'); await tell(page, 'beavers'); r = await read(page); check('news waits for a reply', r.key && r.key.startsWith(MISS), r);
    await on(page, 5.1); r = await read(page); check('then shows', r.key === DAM, r);
    await on(page, 1); await tell(page, 'inviteMiss'); await on(page, 5.1); r = await read(page); check('news cut short by a reply comes back', r.key === DAM, r);
    await page.evaluate(() => { window.__ws.game.clock.seasons += 1.1; }); await on(page, 5.1);
    // Plant always starts on Planting.
    const mode = () => page.textContent('#brush-speed');
    await page.tap('#brush-speed'); await frame(page); check('the plate turns to Clearing', (await mode()) === 'Clearing');
    r = await at({ px: dry.px, py: dry.py }); check('clearing a tree says nothing', !r.key, r);
    r = await at(dry); check('clearing bare ground answers', r.key === SAYS.clear, r);
    await page.tap('[data-tool="raise"]'); await page.tap('[data-tool="plant"]'); await frame(page);
    check('Raise and back is on Planting, at the same size', (await mode()) === 'Planting' && (await page.textContent('#brush-size')) === '1 tree', await mode());
    await page.keyboard.press('g'); await page.keyboard.press('i'); await page.keyboard.press('p'); await frame(page);
    check('by keys too', (await mode()) === 'Planting', await mode());
    await page.tap('#brush-speed'); await page.tap('[data-tool="plant"]'); await frame(page);
    check('choosing Plant again too', (await mode()) === 'Planting', await mode());
    check('phone: no errors', !errors.length, errors.join(' | ')); await page.context().close();

    // § live at 10×: news under the time hint, over a pause, a speed change and a hidden page
    const L = await open(390, 844, true); await L.page.evaluate(() => { window.__ws.game.clock.paused = false; });
    const d2 = await spotOf(L.page, 'dry'); await L.page.touchscreen.tap(d2.px, d2.py);
    await L.page.keyboard.press('3'); await frame(L.page);
    r = await read(L.page); check('over 1× the time hint says only what is left to do', r.hint === 'Now tap Map to see where the water runs', r);
    await tell(L.page, 'beavers');
    await L.page.keyboard.press(' '); await L.page.waitForTimeout(400); await L.page.keyboard.press(' '); await L.page.keyboard.press('2'); await L.page.waitForTimeout(200); await L.page.keyboard.press('3');
    check('live: news under the hint waits', !(await read(L.page)).key);
    await L.page.waitForFunction(t => document.getElementById('key').textContent === t && !document.getElementById('key').hidden, DAM, { timeout: 9000 }).catch(() => {});
    const t0 = Date.now(); check('live: then it shows', (await read(L.page)).key === DAM);
    await L.page.waitForTimeout(500);
    await L.page.evaluate(async () => { let hid = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid }); document.dispatchEvent(new Event('visibilitychange'));
      const real = performance.now.bind(performance); performance.now = () => real() + 8000; hid = false; document.dispatchEvent(new Event('visibilitychange')); }); // 8 s away
    await L.page.waitForTimeout(3700); check('live: 4 s on, and 8 s away with the page hidden, it still shows', (await read(L.page)).key === DAM, `${Date.now() - t0} ms`);
    await L.page.waitForFunction(() => document.getElementById('key').hidden, null, { timeout: 5000 }).catch(() => {});
    r = await read(L.page); check('live: then the hint is back', !r.key && r.hint && r.step === 'time', r);
    await L.page.keyboard.press('1'); await frame(L.page); r = await read(L.page); check('back at 1× it says the whole of it', r.hint && r.hint.startsWith('Tap 1×'), r);
    check('live: no errors', !L.errors.length, L.errors.join(' | ')); await L.page.context().close();

    // § every line at 320 px, over a hint
    const S = await open(320, 568, true); await hold(S.page);
    const lines = await S.page.evaluate(async () => { const K = await import('./src/ui/key.js'); return Object.entries(K.NOTES).filter(([k]) => (K.REPLIES || []).includes(k)); });
    const fare = await S.page.evaluate(async () => { const { stockedText } = await import('./src/ui/stockwords.js'); return ['grows', 'full', 'bare', 'small', 'run'].map(s => stockedText(s, 1234, 1234)); }); // the longest each gets
    for (const text of fare) lines.push(['stocked', text]);
    const long = [];
    for (const [k, text] of lines) { await S.page.evaluate(([k, t]) => window.__ws.key.tell(k, t), [k, text]); await frame(S.page); r = await read(S.page); if (r.key !== text || r.rows > 2 || !r.clear) long.push([k, r]); await on(S.page, 5.1); }
    check('320 px: every reply shows over the hint, whole, in two lines at most', lines.length === 19 && !long.length, long.length ? long : `${lines.length}`);
    const ds = await spotOf(S.page, 'dry'); await S.page.touchscreen.tap(ds.px, ds.py); await S.page.keyboard.press('3'); await frame(S.page);
    r = await read(S.page); check('320 px: the 10× hint is two lines at most', r.hint && r.hint.startsWith('Now tap') && r.rows <= 2 && r.clear, r);
    check('320 px: no errors', !S.errors.length, S.errors.join(' | ')); await S.page.context().close();

    // § keyboard, on a PC
    const P = await open(1280, 800, false); await hold(P.page);
    const enter = async (s, key) => { await P.page.keyboard.press(key); await P.page.evaluate(([x, y]) => { const b = window.__ws.brush; b.x = x + 0.5; b.y = y + 0.5; }, [s.x, s.y]);
      await P.page.keyboard.down('Enter'); await frame(P.page); await P.page.keyboard.up('Enter'); await frame(P.page); return read(P.page); };
    const pd = await spotOf(P.page, 'dry'), pr = await spotOf(P.page, 'rock');
    r = await enter(pd, 'i'); check('keyboard: Invite on dry land answers and is not a stroke', r.key && r.key.startsWith(MISS) && r.step === 'shape', r);
    await on(P.page, 5.1); await P.page.evaluate(() => window.__ws.brushes.set('size', 0));
    await P.page.keyboard.press('p'); await P.page.evaluate(() => window.__ws.brushes.set('size', 0));
    r = await enter(pr, 'p'); check('keyboard: Plant on rock says why, and is not a wood planted', r.key && r.key.startsWith(SAYS.rock) && r.step === 'shape', r);
    await on(P.page, 5.1); r = await enter(pd, 'p'); check('keyboard: a tree that took says nothing', !r.key && r.step === 'time', r);
    await P.page.keyboard.press('3'); await frame(P.page); r = await read(P.page); check('PC at 10×: the full bar\'s words', r.hint === 'Now tap Water (or W) to see where it runs', r);
    check('PC: no errors', !P.errors.length, P.errors.join(' | ')); await P.page.context().close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
