// Browser: the phone controls pass. Pinch zoom and two-finger pan on a touch screen (one finger still shapes);
// wheel zoom, middle-button pan and + / − / 0 on a PC; contours stay sharp when zoomed in.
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
    await page.waitForFunction(() => window.__ws && window.__ws.cam, null, { timeout: 10000 });
    return { page, errors };
  };
  const state = page => page.evaluate(() => ({ zoom: window.__ws.cam.zoom, view: window.__ws.view, fit: window.__ws.cam.fit }));
  const sum = page => page.evaluate(() => window.__ws.terrain.height.reduce((a, b) => a + b, 0));
  try {
    // § touch: fingers through the DevTools protocol, so two can be down at once
    const { page, errors } = await open(390, 844, { hasTouch: true, isMobile: true });
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    const s0 = await state(page), cx = s0.fit.x + s0.fit.side / 2, cy = s0.fit.y + s0.fit.side / 2;
    const land0 = await sum(page);
    // One finger lands, the second follows a moment later, and they spread apart: a pinch, not a stroke.
    await touch('touchStart', [[cx - 30, cy]]); await page.waitForTimeout(60);
    await touch('touchStart', [[cx - 30, cy], [cx + 30, cy]]);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[cx - 30 - i * 20, cy], [cx + 30 + i * 20, cy]]); await page.waitForTimeout(16); }
    await touch('touchEnd', []); await page.waitForTimeout(50);
    const s1 = await state(page), land1 = await sum(page);
    check('phone: spreading two fingers zooms in', s1.zoom > 2.5, `zoom ${s1.zoom.toFixed(2)}`);
    check('phone: a pinch leaves the land untouched (the first finger is taken back)', land1 === land0, `${land0} → ${land1}`);
    // Two fingers moving together pan the map.
    await touch('touchStart', [[cx - 40, cy], [cx + 40, cy]]);
    for (let i = 1; i <= 5; i++) { await touch('touchMove', [[cx - 40 + i * 10, cy + i * 8], [cx + 40 + i * 10, cy + i * 8]]); await page.waitForTimeout(16); }
    await touch('touchEnd', []); await page.waitForTimeout(50);
    const s2 = await state(page);
    check('phone: two fingers moving together pan the map', Math.abs(s2.view.x - s1.view.x - 50) < 1 && Math.abs(s2.view.y - s1.view.y - 40) < 1
      && Math.abs(s2.zoom - s1.zoom) < 1e-6, `dx ${(s2.view.x - s1.view.x).toFixed(1)} dy ${(s2.view.y - s1.view.y).toFixed(1)}`);
    check('phone: a pan leaves the land untouched', (await sum(page)) === land0);
    // Zoomed in, one finger still shapes exactly the spot under it.
    const at = await page.evaluate(([x, y]) => {
      const { view, terrain } = window.__ws, k = terrain.size / view.side;
      return Math.round((y - view.y) * k) * terrain.size + Math.round((x - view.x) * k);
    }, [cx, cy]);
    const h0 = await page.evaluate(i => window.__ws.terrain.height[i], at);
    await page.touchscreen.tap(cx, cy);
    const h1 = await page.evaluate(i => window.__ws.terrain.height[i], at);
    check('phone: zoomed in, a tap raises the land under the finger', h1 > h0, `${h0.toFixed(3)} → ${h1.toFixed(3)}`);
    // Pinching all the way in comes back to the whole valley.
    await touch('touchStart', [[cx - 150, cy], [cx + 150, cy]]);
    for (let i = 1; i <= 7; i++) { await touch('touchMove', [[cx - 150 + i * 20, cy], [cx + 150 - i * 20, cy]]); await page.waitForTimeout(16); }
    await touch('touchEnd', []); await page.waitForTimeout(50);
    const s3 = await state(page);
    check('phone: pinching in returns to the whole valley', s3.zoom === 1 && s3.view.x === s3.fit.x && s3.view.y === s3.fit.y, JSON.stringify(s3.view));
    check('phone: no errors', errors.length === 0, errors.join(' | '));
    await page.close();

    // § PC: wheel, middle button, keys
    const pc = await open(1280, 800);
    const f = (await state(pc.page)).fit, mx = f.x + f.side * 0.3, my = f.y + f.side * 0.7;
    const under = () => pc.page.evaluate(([x, y]) => { const v = window.__ws.view; return [(x - v.x) / v.side, (y - v.y) / v.side]; }, [mx, my]);
    const u0 = await under();
    await pc.page.mouse.move(mx, my); await pc.page.mouse.wheel(0, -400); await pc.page.waitForTimeout(100);
    const z1 = (await state(pc.page)).zoom, u1 = await under();
    check('PC: the wheel zooms in', z1 > 1.5, `zoom ${z1.toFixed(2)}`);
    check('PC: the wheel zooms about the cursor', Math.abs(u0[0] - u1[0]) < 1e-3 && Math.abs(u0[1] - u1[1]) < 1e-3, `${u0} → ${u1}`);
    const land = await sum(pc.page), v1 = (await state(pc.page)).view;
    await pc.page.mouse.down({ button: 'middle' }); await pc.page.mouse.move(mx + 60, my - 40, { steps: 4 }); await pc.page.mouse.up({ button: 'middle' });
    const v2 = (await state(pc.page)).view;
    check('PC: a middle-button drag pans', Math.abs(v2.x - v1.x - 60) < 1 && Math.abs(v2.y - v1.y + 40) < 1, `dx ${v2.x - v1.x} dy ${v2.y - v1.y}`);
    await pc.page.keyboard.down('Alt'); await pc.page.mouse.down(); await pc.page.mouse.move(mx + 20, my - 40, { steps: 3 }); await pc.page.mouse.up(); await pc.page.keyboard.up('Alt');
    const v3 = (await state(pc.page)).view;
    check('PC: Alt + drag pans too', Math.abs(v3.x - v2.x + 40) < 1, `dx ${v3.x - v2.x}`);
    check('PC: panning leaves the land untouched', (await sum(pc.page)) === land);
    await pc.page.keyboard.press('0');
    check('PC: 0 fits the whole valley', (await state(pc.page)).zoom === 1);
    await pc.page.keyboard.press('+'); await pc.page.keyboard.press('=');
    check('PC: + zooms in', Math.abs((await state(pc.page)).zoom - 2.25) < 1e-6);
    await pc.page.keyboard.press('-');
    check('PC: − zooms out', Math.abs((await state(pc.page)).zoom - 1.5) < 1e-6);
    // The keyboard brush never walks off screen: the map follows it.
    await pc.page.keyboard.press('='); await pc.page.keyboard.press('='); await pc.page.keyboard.press('=');
    for (let i = 0; i < 40; i++) await pc.page.keyboard.press('ArrowRight');
    const kb = await pc.page.evaluate(() => { const { view, brush, terrain, cam } = window.__ws; return { sx: view.x + brush.x * view.side / terrain.size, fit: cam.fit }; });
    check('PC: zoomed in, the map follows the keyboard brush', kb.sx < kb.fit.x + kb.fit.side && kb.sx > kb.fit.x, `${Math.round(kb.sx)} in ${Math.round(kb.fit.x)}..${Math.round(kb.fit.x + kb.fit.side)}`);
    // Sharp contours: zoomed all the way in (brush hidden), a contour line is a crisp step between neighbouring pixels, not a blur.
    await pc.page.mouse.move(f.x + f.side / 2, f.y + f.side / 2); await pc.page.mouse.wheel(0, -5000);
    await pc.page.evaluate(() => { window.__ws.brush.visible = false; window.__ws.draw(); }); await pc.page.waitForTimeout(400); // lines re-stroke once the view rests (D-207)
    const step = await pc.page.evaluate(() => {
      const c = document.getElementById('map'), g = c.getContext('2d'), { fit } = window.__ws.cam, dpr = c.width / innerWidth;
      let best = 0;
      for (let y = fit.y + 10; y < fit.y + fit.side - 10; y += 15) {
        const d = g.getImageData(Math.round(fit.x * dpr), Math.round(y * dpr), Math.round(fit.side * dpr), 1).data;
        for (let i = 4; i < d.length; i += 4) best = Math.max(best, Math.abs(d[i] + d[i + 1] + d[i + 2] - d[i - 4] - d[i - 3] - d[i - 2]) / 3);
      }
      return best;
    });
    check('PC: zoomed in 12×, contour lines are sharp (a step of 30+ between neighbouring pixels)', step >= 30, `largest step ${step.toFixed(1)}`);
    check('PC: no errors', pc.errors.length === 0, pc.errors.join(' | '));
    await pc.page.close();
    // § audit 10: a short landscape phone keeps the map clear of the plates (B-003); a held key brush ends when the page
    // loses focus, since its key-up never comes (B-002).
    for (const [w, h] of [[568, 320], [844, 390], [390, 844], [320, 568]]) {
      const sm = await open(w, h, { hasTouch: true, isMobile: true });
      const r = await sm.page.evaluate(() => {
        const f = window.__ws.cam.fit, over = id => { const b = document.getElementById(id).getBoundingClientRect();
          return f.x < b.right && f.x + f.side > b.left && f.y < b.bottom && f.y + f.side > b.top; };
        return { title: over('title'), clock: over('clock'), side: f.side };
      });
      check(`${w}×${h}: the map is clear of the title and clock plates`, !r.title && !r.clock && r.side >= 200, JSON.stringify(r));
      await sm.page.close();
    }
    const kh = await open(390, 844);
    const held = await kh.page.evaluate(async () => {
      const ws = window.__ws, i = Math.floor(ws.brush.y) * 256 + Math.floor(ws.brush.x), wait = ms => new Promise(r => setTimeout(r, ms));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); await wait(150);
      window.dispatchEvent(new Event('blur')); await wait(50);
      const h0 = ws.terrain.height[i]; await wait(400);
      return { key: ws.brush.key, rose: ws.terrain.height[i] - h0 };
    });
    check('PC: a held Enter ends when the window loses focus (B-002)', !held.key && held.rose === 0, JSON.stringify(held));
    await kh.page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
