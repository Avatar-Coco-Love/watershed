// Browser: a canvas the phone takes away and hands back blank (B-013). The screen and the three map sheets are wiped
// and the screen's scale reset to 1, as Chrome on Android does under graphics-memory pressure; the game must paint
// everything again, whether the browser says so (`contextrestored`) or not (the scale check in render/frame.js).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    for (const how of ['event', 'scale only']) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); } catch (_) { /* none */ } });
      await page.goto(srv.url + '?seed=3');
      await page.waitForFunction(() => window.__ws && window.__ws.cam, null, { timeout: 10000 });
      await page.evaluate(() => { window.__ws.game.clock.paused = true; });
      await page.waitForTimeout(1500); // lines and shores settle
      // A coarse fingerprint of the screen and of the map sheet: mean colour in a 12×12 grid.
      const shot = () => page.evaluate(() => {
        const grid = c => {
          const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data, out = [];
          for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) {
            let s = 0, k = 0;
            for (let y = Math.floor(j * c.height / 12); y < (j + 1) * c.height / 12; y += 3) for (let x = Math.floor(i * c.width / 12); x < (i + 1) * c.width / 12; x += 3) { const p = (y * c.width + x) * 4; s += d[p] + d[p + 1] + d[p + 2] + d[p + 3]; k++; }
            out.push(s / k);
          }
          return out;
        };
        const ctx = document.getElementById('map').getContext('2d'), t = ctx.getTransform();
        return { screen: grid(document.getElementById('map')), sheet: grid(window.__ws.sheets.map), scale: t.a };
      });
      const before = await shot();
      await page.evaluate(how => {
        const { sheets } = window.__ws, map = document.getElementById('map'), ctx = map.getContext('2d');
        for (const c of [sheets.map, sheets.land, sheets.water]) c.getContext('2d').clearRect(0, 0, c.width, c.height);
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, map.width, map.height);
        if (how === 'event') sheets.map.dispatchEvent(new Event('contextrestored'));
        window.__ws.draw();
      }, how);
      await page.waitForTimeout(800);
      const after = await shot(), off = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
      check(`${how}: the screen is scaled for the phone again`, after.scale === before.scale, `${before.scale} → ${after.scale}`);
      check(`${how}: the map sheet is painted again`, off(before.sheet, after.sheet) < 4, 'max cell diff ' + off(before.sheet, after.sheet).toFixed(1));
      check(`${how}: the screen looks as before`, off(before.screen, after.screen) < 6, 'max cell diff ' + off(before.screen, after.screen).toFixed(1));
      check(`${how}: no errors`, errors.length === 0, errors.join(' | '));
      await page.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
