// How the valley fares, in the Menu (Build 138, systems/valley-now.md, D-319): one line under the survey sheet's name, the
// same words as the share picture's, equal to counts made here from `__ws`; true words when there is no run or no beavers;
// it follows a valley that changed between two openings, is worked out once an opening, and takes two lines at most at 320 px
// with every button of the plate in reach. Fails on 0.3.138 (no ui/facts.js, no line).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const F = await import('../src/ui/facts.js'), n = 1000, bare = () => ({ cover: new Float32Array(n), wet: new Int8Array(n), salmon: [0, 0, 0, 0, 0], beavers: [] });
  check('shares: whole percent, "under 1%" for a little, 0% for none', [0, 0.0001, 0.0099, 0.01, 0.144, 0.146, 1].map(F.pct).join() === '0%,under 1%,under 1%,1%,14%,15%,100%');
  check('nothing yet: true words', F.facts(bare()) === 'Woods 0% · Wetlands 0% · No salmon run · No beavers', F.facts(bare()));
  const lake = bare(); lake.stocks = [5, 40]; lake.salmon = [0, 9, 0, 0, 0];
  check('salmon in a lake, or a run of an earlier year only: still no run this year', F.facts(lake).includes('No salmon run'));
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { check('playwright is available', false, 'npm i --no-save playwright'); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=5&new=1'); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 });
    await page.evaluate(() => { window.__ws.game.clock.paused = true; });
    const line = () => page.evaluate(() => { const e = document.getElementById('menu-facts'); return e ? e.textContent.replace(/\u00a0/g, ' ') : ''; });
    // counted here, apart from ui/facts.js: marked trees, soaked cells (sim/wetland.js isWet), the run, the colonies
    const want = () => page.evaluate(async () => { const f = window.__ws.forest, C = await import('./src/config.js'), { isWet } = await import('./src/sim/wetland.js'), N = f.cover.length;
      const p = v => v > 0 && v < N / 100 ? 'under 1%' : Math.round(v / N * 100) + '%', w = f.cover.filter(c => c >= C.FOREST_MARK_MIN).length, m = [...f.wet].filter(isWet).length;
      return `Woods ${p(w)} · Wetlands ${p(m)} · ${f.salmon[4] ? 'Salmon run ' + f.salmon[4] : 'No salmon run'} · ${f.beavers.length ? 'Beavers ' + f.beavers.length / 3 : 'No beavers'}`; });
    await page.tap('#menu-btn'); const a = await line();
    check('Year 1: the line equals the valley\'s counts, no run and no beavers', a !== '' && a === await want() && a.endsWith('No salmon run · No beavers'), a);
    check('it stands under the survey sheet\'s name, over Continue', await page.evaluate(() => { const y = id => document.getElementById(id).getBoundingClientRect(); return y('menu-line').bottom <= y('menu-facts').top + 8 && y('menu-facts').bottom <= y('menu-continue').top; }));

    // § once an opening: the cells are not read again while the menu stays open
    const reads = await page.evaluate(async () => { const f = window.__ws.forest, cover = f.cover; let k = 0; const was = cover[Symbol.iterator];
      cover[Symbol.iterator] = function () { k++; return was.call(this); }; for (let i = 0; i < 20; i++) await new Promise(requestAnimationFrame);
      const idle = k; window.__ws.menu.close(); window.__ws.menu.openMenu(); const opened = k - idle; delete cover[Symbol.iterator]; return [idle, opened]; });
    check('worked out once as it opens, not each frame', reads.join() === '0,1', reads.join());

    // § the valley changed between two openings
    await page.tap('#menu-continue');
    await page.evaluate(() => { const f = window.__ws.forest, N = f.cover.length; f.cover.fill(1, 0, Math.round(N * 0.3)); f.wet.fill(0); f.wet.fill(127, 0, 40); f.salmon = [0, 0, 0, 0, 1234]; f.beavers = [9000, 3, 0, 20000, 3, 0, 30000, 3, 0]; });
    await page.tap('#menu-btn'); const b = await line();
    check('it follows a valley that changed', b === await want() && b.endsWith('Wetlands under 1% · Salmon run 1234 · Beavers 3') && b !== a, b);
    const card = await page.evaluate(() => { const c = CanvasRenderingContext2D.prototype, was = c.fillText, said = []; c.fillText = function (t, ...r) { said.push([t, this.measureText(t).width]); return was.call(this, t, ...r); }; window.__ws.lapse.card(); c.fillText = was; return said.at(-1); });
    check('the share picture says the same, on one line inside its 1080 px', card[0] === b && card[1] < 1000, card.join(' | '));

    // § the smallest screens: two lines at most, no fact broken over two, every button in reach
    for (const [w, h] of [[320, 568], [568, 320]]) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const e = document.getElementById('menu-facts'), p = document.querySelector('.menu-plate'), q = p.getBoundingClientRect(), t = e.firstChild, rg = document.createRange();
        const lines = Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)); let at = 0, split = 0;
        for (const s of t.data.split('· ')) { rg.setStart(t, at); rg.setEnd(t, at + s.trimEnd().length); if (new Set([...rg.getClientRects()].map(x => Math.round(x.top))).size > 1) split++; at += s.length + 2; }
        const b = document.getElementById('menu-today').hidden ? document.getElementById('menu-new') : document.getElementById('menu-today'); b.scrollIntoView({ block: 'nearest' }); const z = b.getBoundingClientRect();
        return { lines, split, wide: e.scrollWidth > e.clientWidth, reach: z.top >= q.top - 0.5 && z.bottom <= q.bottom + 0.5 && z.bottom <= innerHeight }; });
      check(`${w}×${h}: two lines at most, no fact broken, the last button in reach`, r.lines <= 2 && !r.split && !r.wide && r.reach, JSON.stringify(r));
    }
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
