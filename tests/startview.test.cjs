// Browser: the start view (D-107, terrain.md § start view). A tall phone opens zoomed so the map fills the space
// between the plates and the bar; landscape and PC open on the whole valley; New valley and a resize keep the rules.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  // How much of the free space (between the plates and the bar, edge to edge) the map covers, and the hint's place.
  const look = page => page.evaluate(() => {
    const { cam, view } = window.__ws, r = id => document.getElementById(id).getBoundingClientRect();
    const top = Math.max(r('title').bottom, r('clock').bottom), bar = r('bar').top, w = innerWidth;
    const vis = Math.max(0, Math.min(w, view.x + view.side) - Math.max(0, view.x)) * Math.max(0, Math.min(bar, view.y + view.side) - Math.max(top, view.y));
    const hb = document.getElementById('hint'), h = hb.hidden ? null : hb.firstElementChild.getBoundingClientRect();
    return { zoom: cam.zoom, cover: vis / (w * (bar - top)), hintClear: !h || h.top >= view.y + view.side || h.bottom <= view.y, hint: !!h };
  });
  const open = async (w, h, query = '?seed=3', done = false) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    if (done) await page.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'done'); } catch (_) { /* none */ } });
    await page.goto(srv.url + query);
    await page.waitForFunction(() => window.__ws && window.__ws.cam, null, { timeout: 10000 });
    return { page, errors };
  };
  try {
    for (const done of [false, true]) {
      const who = done ? 'returning player' : 'new player', { page, errors } = await open(390, 844, '?seed=3', done);
      const s = await look(page);
      check(`390×844 (${who}): the map covers 70%+ of the free space at start`, s.cover >= 0.7 && s.zoom > 1, JSON.stringify(s));
      check(`390×844 (${who}): the first-minute hint is clear of the map`, s.hintClear && s.hint === !done, JSON.stringify(s));
      check(`390×844 (${who}): no errors`, errors.length === 0, errors.join(' | '));
      await page.close();
    }
    for (const [w, h] of [[844, 390], [1280, 800]]) {
      const { page } = await open(w, h);
      check(`${w}×${h}: opens on the whole valley (zoom 1)`, (await look(page)).zoom === 1);
      await page.close();
    }
    const small = await open(320, 568, '?seed=3', true), s5 = await look(small.page);
    check('320×568: opens zoomed and fills most of the free space', s5.zoom > 1 && s5.cover >= 0.6, JSON.stringify(s5));
    await small.page.close();
    // New valley loads ?seed=N&new=1: the same rule.
    const nv = await open(390, 844, '?seed=7&new=1', true);
    check('New valley opens zoomed on a tall phone', (await look(nv.page)).zoom > 1);
    // A resize before any pinch keeps the rules; after the player zooms, a resize keeps their zoom.
    await nv.page.setViewportSize({ width: 844, height: 390 }); await nv.page.waitForTimeout(100);
    const r1 = await look(nv.page);
    await nv.page.setViewportSize({ width: 390, height: 844 }); await nv.page.waitForTimeout(100);
    const r2 = await look(nv.page);
    check('turning the phone before touching the map follows the rules (landscape 1×, portrait zoomed)', r1.zoom === 1 && r2.zoom > 1, `${r1.zoom} ${r2.zoom}`);
    await nv.page.keyboard.press('0');
    const z0 = (await look(nv.page)).zoom, full = await nv.page.evaluate(() => { const { view, cam } = window.__ws; return view.side === cam.fit.side; });
    check('0 (or pinching out) shows the whole valley', z0 === 1 && full);
    await nv.page.keyboard.press('+');
    await nv.page.setViewportSize({ width: 400, height: 860 }); await nv.page.waitForTimeout(100);
    check('after the player zooms, a resize keeps their zoom', Math.abs((await look(nv.page)).zoom - 1.5) < 1e-6);
    check('no errors', nv.errors.length === 0, nv.errors.join(' | '));
    await nv.page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
