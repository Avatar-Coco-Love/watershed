// Water 2 (Build 9, spec docs/systems/water.md § the water overlay): the water sheet shows depth in four steps and
// flow arrows along the rivers; the Water button and W swap sheets; the brush still works on it.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { findArrows } = await import('../src/render/arrows.js');
  const { renderDepthSheet, depthStep } = await import('../src/render/water.js');

  // § headless: depth steps and arrows
  const steps = [0, C.OVERLAY_DAMP * 2, C.WATER_SHOW * 1.5, C.OVERLAY_DEEP * 2];
  check('depth falls in four steps: dry, damp, pooled, deep', steps.map(depthStep).join() === '0,1,2,3', steps.map(depthStep).join());
  const img = { data: new Uint8ClampedArray(16) };
  renderDepthSheet(img, 2, Float32Array.from(steps));
  const px = [0, 1, 2, 3].map(i => [...img.data.slice(i * 4, i * 4 + 4)].join());
  check('each step has its own wash, dry ground stays clear', img.data[3] === 0 && new Set(px.slice(1)).size === 3 && px.slice(1).every(p => !p.endsWith(',0')), px.join(' | '));

  // A river running east along row 32 of a 64-cell valley; everything else still.
  const n = 64, flow = new Float32Array(n * n), fx = new Float32Array(n * n), fy = new Float32Array(n * n);
  for (let x = 0; x < n; x++) { const i = 32 * n + x; flow[i] = fx[i] = C.RIVER_FULL; }
  const fit = { x: 12, y: 100, side: 366 }, a1 = findArrows(n, flow, fx, fy, fit, 390, 844);
  check('arrows sit on the river and point the way it runs', a1.length > 3 && a1.every(a => Math.floor(a.y) === 32 && a.dx === 1 && a.dy === 0), `${a1.length} arrows`);
  const gap = (as, side) => Math.min(...as.flatMap((a, i) => as.slice(i + 1).map(b => Math.hypot(a.x - b.x, a.y - b.y) * side / n)));
  check('arrows never crowd: at least 0.7 × the spacing apart on screen', gap(a1, fit.side) >= C.ARROW_SPACING_PX * 0.7, `${gap(a1, fit.side).toFixed(1)} px`);
  const zoomed = { x: -1500, y: -1000, side: 366 * 8 }, a2 = findArrows(n, flow, fx, fy, zoomed, 390, 844);
  check('zoomed in, arrows stay as far apart on screen and only the visible ones are found',
    a2.length > 3 && gap(a2, zoomed.side) >= C.ARROW_SPACING_PX * 0.7 && a2.every(a => zoomed.x + a.x * zoomed.side / n > -C.ARROW_SPACING_PX && zoomed.x + a.x * zoomed.side / n < 390 + C.ARROW_SPACING_PX),
    `${a2.length} arrows, ${gap(a2, zoomed.side).toFixed(1)} px apart`);
  const weak = flow.map(f => f && C.RIVER_FLOW * 0.5);
  check('a trickle below a river gets no arrow', findArrows(n, weak, fx, fy, fit, 390, 844).length === 0);

  // § browser at phone size
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.link, null, { timeout: 10000 });
    // Three years on: rivers have formed (the Worker catches up a year per message).
    await page.evaluate(() => { window.__ws.game.clock.seasons = 12; });
    await page.waitForFunction(() => window.__ws.water && window.__ws.water.steps >= 360 && window.__ws.water.fx, null, { timeout: 30000 });
    const centre = () => page.evaluate(() => {
      const c = document.getElementById('map'), { box } = window.__ws.cam, d = c.width / innerWidth, g = c.getContext('2d');
      const p = g.getImageData(Math.round((box.x + box.w * 0.15) * d), Math.round((box.y + box.h * 0.15) * d), 1, 1).data; // on screen at any zoom
      return p[0] + p[1] + p[2];
    });
    const before = await centre();
    const btn = page.locator('#sheet-step'), box = await btn.boundingBox(); // 390 px: the compact bar (D-113)
    check('the sheet button is a 44 px target', box && box.width >= 44 && box.height >= 44, box && `${box.width}×${box.height}`);
    await btn.tap(); await page.waitForTimeout(300);
    const on = await page.evaluate(() => ({ sheet: window.__ws.sheet, pressed: document.querySelector('[data-sheet="water"]').getAttribute('aria-pressed'), arrows: window.__ws.arrows.length }));
    check('one tap on the sheet button shows the water sheet', on.sheet === 'water' && on.pressed === 'true', JSON.stringify(on));
    check('the water sheet has flow arrows along the rivers', on.arrows >= 3, `${on.arrows} arrows`);
    const after = await centre();
    check('the land fades to pale paper under the water sheet', after > before, `${before} → ${after}`);
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-overlay-390.png') });
    // The brush still works on the overlay.
    const v = await page.evaluate(() => window.__ws.view), sum = () => page.evaluate(() => window.__ws.terrain.height.reduce((a, b) => a + b, 0));
    const s0 = await sum(); await page.touchscreen.tap(v.x + v.side * 0.3, v.y + v.side * 0.3);
    check('the brush still shapes the land on the water sheet', (await sum()) > s0);
    // Four more taps step through soil, forest and change back to the map; W swaps too.
    for (let i = 0; i < 4; i++) await btn.tap();
    await page.waitForTimeout(100);
    check('the sheet button steps on to the map after the change sheet', (await page.evaluate(() => window.__ws.sheet)) === 'map');
    await page.keyboard.press('w'); await page.waitForTimeout(100);
    check('W shows the water sheet', (await page.evaluate(() => window.__ws.sheet)) === 'water');
    await page.keyboard.press('W'); await page.waitForTimeout(100);
    check('W again goes back to the map', (await page.evaluate(() => window.__ws.sheet)) === 'map');
    check('overlay: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
