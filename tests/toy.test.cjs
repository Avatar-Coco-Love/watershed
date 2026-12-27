// Browser: the terrain toy. Shaping by touch, mouse and keyboard; pause and speed; the tool bar fits a thumb and the map.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  const open = async (w, h, opts = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, ...opts });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.game, null, { timeout: 10000 });
    return { page, errors };
  };
  // Height under a screen point, read through the debug handle.
  const heightAt = (page, sx, sy) => page.evaluate(([sx, sy]) => {
    const { view, terrain } = window.__ws, k = terrain.size / view.side;
    return terrain.height[Math.round((sy - view.y) * k) * terrain.size + Math.round((sx - view.x) * k)];
  }, [sx, sy]);
  try {
    // § touch on a phone
    const { page, errors } = await open(390, 844, { hasTouch: true, isMobile: true });
    const v = await page.evaluate(() => window.__ws.view);
    const px = v.x + v.side * 0.5, py = v.y + v.side * 0.5;
    const h0 = await heightAt(page, px, py);
    await page.touchscreen.tap(px, py);
    const h1 = await heightAt(page, px, py);
    check('phone: a tap raises the land under the finger', h1 > h0, `${h0.toFixed(3)} → ${h1.toFixed(3)}`);
    await page.tap('[data-tool=lower]');
    await page.touchscreen.tap(px, py); await page.touchscreen.tap(px, py);
    const h2 = await heightAt(page, px, py);
    check('phone: with Lower, a tap lowers it', h2 < h1, `${h1.toFixed(3)} → ${h2.toFixed(3)}`);
    const sizes = await page.$$eval('#bar button', bs => bs.filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    check('phone: every tool bar button shown is at least 44 px', sizes.every(s => s >= 44), sizes.map(Math.round).join(','));
    const t0 = await page.evaluate(() => window.__ws.game.clock.seasons);
    await page.tap('#pause'); await page.waitForTimeout(300);
    const t1 = await page.evaluate(() => window.__ws.game.clock.seasons);
    await page.waitForTimeout(300);
    const t2 = await page.evaluate(() => window.__ws.game.clock.seasons);
    check('phone: the clock was running, and Pause stops it', t1 > t0 && t2 === t1, `${t0} ${t1} ${t2}`);
    check('phone: the pause button says Play while paused', (await page.textContent('#pause')) === 'Play');
    for (let i = 0; i < 3; i++) await page.tap('#speed-step'); await page.waitForTimeout(1300); // 1× → 3× → 10× → 30× (D-113, D-324)
    const st = await page.evaluate(() => ({ s: window.__ws.game.clock.speed, p: window.__ws.game.clock.paused, label: document.getElementById('season').textContent }));
    check('phone: 30× plays again and the season turns within seconds', st.s === 30 && !st.p && st.label !== 'Spring', JSON.stringify(st));
    // B-001: the brush was 14 px across on a phone, hidden under the finger, so holding seemed to do almost nothing.
    // From Build 113 its size and speed are picked: size 4 and Strong are the brush as it was before.
    await page.tap('#brush-more'); await page.tap('#brush-speed'); await page.tap('#brush-speed');
    const ring = await page.evaluate(() => window.__ws.brushRadius() * window.__ws.view.side / window.__ws.terrain.size);
    check('phone: the brush reaches past a fingertip (≥ 30 px radius on screen)', ring >= 30, `${ring.toFixed(1)} px`);
    await page.tap('[data-tool=raise]');
    const qx = v.x + v.side * 0.3, qy = v.y + v.side * 0.7, ex = qx + 24;
    const e0 = await heightAt(page, ex, qy), c0 = await heightAt(page, qx, qy);
    await page.mouse.move(qx, qy); await page.mouse.down(); await page.waitForTimeout(1300); await page.mouse.up();
    const e1 = await heightAt(page, ex, qy), c1 = await heightAt(page, qx, qy);
    check('phone: a one-second hold lifts the land well past the finger (24 px out)', e1 - e0 > 0.08, `${e0.toFixed(3)} → ${e1.toFixed(3)}`);
    check('phone: a one-second hold lifts the centre by over 0.35', c1 - c0 > 0.35 || c1 === 1, `${c0.toFixed(3)} → ${c1.toFixed(3)}`);
    check('phone: no errors', errors.length === 0, errors.join(' | '));
    await page.close();

    // § mouse and keyboard on a PC
    const pc = await open(1280, 800);
    const w = await pc.page.evaluate(() => window.__ws.view);
    const mx = w.x + w.side * 0.3, my = w.y + w.side * 0.6;
    const m0 = await heightAt(pc.page, mx, my);
    await pc.page.mouse.move(mx, my); await pc.page.mouse.down(); await pc.page.waitForTimeout(1200); await pc.page.mouse.up();
    const m1 = await heightAt(pc.page, mx, my);
    check('PC: holding the mouse keeps raising (more than a tap)', m1 - m0 > 0.05 || m1 === 1, `${m0.toFixed(3)} → ${m1.toFixed(3)}`);
    await pc.page.mouse.click(mx, my, { button: 'right' });
    check('PC: right-click lowers', (await heightAt(pc.page, mx, my)) < m1);
    await pc.page.keyboard.press('Space');
    check('PC: Space pauses', await pc.page.evaluate(() => window.__ws.game.clock.paused));
    await pc.page.keyboard.press('2');
    check('PC: key 2 picks 3× and plays', await pc.page.evaluate(() => window.__ws.game.clock.speed === 3 && !window.__ws.game.clock.paused));
    await pc.page.keyboard.press('l');
    check('PC: L picks Lower', (await pc.page.getAttribute('[data-tool=lower]', 'aria-pressed')) === 'true');
    await pc.page.keyboard.press('r');
    const kb = await pc.page.evaluate(() => { const b = window.__ws.brush; return { x: b.x, y: b.y }; });
    await pc.page.keyboard.press('ArrowRight'); await pc.page.keyboard.press('ArrowDown');
    const kb2 = await pc.page.evaluate(() => { const b = window.__ws.brush; return { x: b.x, y: b.y, i: Math.round(b.y) * 256 + Math.round(b.x) }; });
    check('PC: arrows move the brush', kb2.x > kb.x && kb2.y > kb.y);
    const k0 = await pc.page.evaluate(i => window.__ws.terrain.height[i], kb2.i);
    await pc.page.keyboard.down('Enter'); await pc.page.waitForTimeout(500); await pc.page.keyboard.up('Enter');
    const k1 = await pc.page.evaluate(i => window.__ws.terrain.height[i], kb2.i);
    check('PC: holding Enter raises the land under the brush', k1 > k0, `${k0.toFixed(3)} → ${k1.toFixed(3)}`);
    check('PC: no errors', pc.errors.length === 0, pc.errors.join(' | '));
    await pc.page.close();

    // § the tool bar never covers the map
    for (const [label, ww, hh] of [['phone portrait', 390, 844], ['phone landscape', 844, 390], ['tiny phone', 320, 568]]) {
      const t = await open(ww, hh);
      const r = await t.page.evaluate(() => ({ bottom: window.__ws.view.y + window.__ws.view.side, bar: document.getElementById('bar').getBoundingClientRect().top }));
      check(`${label}: the map sits above the tool bar`, r.bottom <= r.bar, JSON.stringify(r));
      const gap = await t.page.evaluate(() => { window.__ws.game.clock.seasons = 4 * 499 + 3; window.__ws.hud.updateClock();
        return document.getElementById('clock').getBoundingClientRect().left - document.getElementById('title').getBoundingClientRect().right; });
      check(`${label}: the clock plate (Year 500) clears the title plate`, gap >= 4, `${Math.round(gap)} px`);
      await t.page.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
