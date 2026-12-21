// The water repaint in bands (Build 34): a sheet painted a band of rows at a time is exactly the sheet painted whole,
// seasons and all; only the box that changed is copied; in the game a repaint takes several frames and, once its last
// band is down, the map sheet matches a whole repaint pixel for pixel.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { renderWater, renderDepthSheet, changedBox } = await import('../src/render/water.js');
  const { renderSoilSheet } = await import('../src/render/soil.js');
  const { seasonLook } = await import('../src/render/seasons.js');

  // § bands against whole (headless): a valley of noise, water in places, a wood, every season
  const n = 64, N = n * n, rnd = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  const depth = Float32Array.from({ length: N }, (_, i) => rnd(i, 1) < 0.3 ? rnd(i, 2) * 0.05 : rnd(i, 3) * 0.008);
  const flow = Float32Array.from({ length: N }, (_, i) => rnd(i, 4) < 0.1 ? rnd(i, 5) * 2 * C.RIVER_FULL : 0);
  const height = Float32Array.from({ length: N }, (_, i) => rnd(i, 6)), cover = Float32Array.from({ length: N }, (_, i) => rnd(i, 7) < 0.4 ? rnd(i, 8) : 0);
  const soil = Float32Array.from({ length: N }, (_, i) => rnd(i, 9) * 0.1), moist = Float32Array.from({ length: N }, (_, i) => rnd(i, 10));
  const img = () => ({ data: new Uint8ClampedArray(N * 4) }), bands = [[0, 9], [10, 31], [32, 32], [33, 63]];
  const same = (a, b) => a.data.every((v, i) => v === b.data[i]);
  for (const s of [0.5, 1.4, 2.5, 3.5, 4.05]) {
    const look = () => ({ ...seasonLook(s), height, cover }); // a fresh look each time, as the game makes
    const whole = renderWater(img(), n, depth, flow, look()), part = img(), l = look();
    // a new height array each season, so the cached wash is rebuilt band by band here
    for (const [a, b] of bands) renderWater(part, n, depth, flow, l, a, b);
    check(`the map sheet painted in bands is the sheet painted whole (season ${s})`, same(whole, part));
  }
  const dw = renderDepthSheet(img(), n, depth), dp = img(); for (const [a, b] of bands) renderDepthSheet(dp, n, depth, a, b);
  const sw = renderSoilSheet(img(), n, soil, moist, depth), sp = img(); for (const [a, b] of bands) renderSoilSheet(sp, n, soil, moist, depth, a, b);
  check('the water and soil sheets painted in bands are the sheets painted whole', same(dw, dp) && same(sw, sp));

  // § the changed box
  const drawn = new Uint32Array(N), px = img();
  check('a sheet like the one drawn has no changed box', changedBox(px.data, drawn, n) === null);
  px.data[(10 * n + 5) * 4] = 9; px.data[(20 * n + 40) * 4 + 3] = 1;
  const b = changedBox(px.data, drawn, n);
  check('the changed box is the box around the changed pixels', b && b.x0 === 5 && b.y0 === 10 && b.x1 === 40 && b.y1 === 20, JSON.stringify(b));
  check('… and what was drawn is brought up to date', changedBox(px.data, drawn, n) === null);
  px.data[(30 * n + 7) * 4 + 1] = 3;
  check('a band sees only its own rows', changedBox(px.data, drawn, n, 0, 29) === null && JSON.stringify(changedBox(px.data, drawn, n, 30, 40)) === '{"x0":7,"y0":30,"x1":7,"y1":30}');

  // § browser: a repaint over several frames, the same pixels as a whole one
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.game, null, { timeout: 10000 });
    await page.evaluate(() => window.__ws.hud.actions.speed(10));
    await page.waitForTimeout(2500);
    // Frames from the start of a sweep to its end. Counted only from a sweep's first band (B-015): one caught part way
    // through, under a loaded test run, ended a frame later and read as "1 frame".
    const first = Math.ceil(C.MAP_SIZE / C.WATER_SWEEP_BANDS);
    const spread = await page.evaluate(first => new Promise(res => {
      const ws = window.__ws; let frames = 0, started = false;
      const f = () => { const r = ws.sweep; if (r === 0 || r === first) started = true; if (started) frames++; if (started && r === null) return res(frames - 1); requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }), first);
    check('a water repaint is spread over several frames', spread >= C.WATER_SWEEP_BANDS - 1, `${spread} frames`);
    await page.evaluate(() => window.__ws.hud.actions.togglePause());
    await page.waitForFunction(() => window.__ws.sweep === null && !window.__ws.shoresDue, null, { timeout: 10000 }); // shores retraced too (land 2: ~1 s longer here, Build 109)
    await page.waitForTimeout(300);
    const diff = await page.evaluate(async () => {
      const ws = window.__ws, g = ws.sheets.map.getContext('2d'), grab = () => g.getImageData(0, 0, ws.terrain.size, ws.terrain.size).data;
      const a = grab(); ws.repaintWater(); const b = grab(); let count = 0;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) count++;
      return { count, box: ws.sweepBox, n: ws.terrain.size };
    });
    check('after a sweep the map sheet is the whole repaint, pixel for pixel', diff.count === 0, JSON.stringify(diff));
    // The screen: what the bands left on it matches a whole redraw of the same sheet (within 8 of 255, as budget.test).
    const scr = await page.evaluate(async () => {
      const c = document.getElementById('map'), g = c.getContext('2d'), grab = () => g.getImageData(0, 0, c.width, c.height).data;
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const a = grab(); window.__ws.draw(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const b = grab(); let count = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 8) count++;
      return count;
    });
    check('the screen after band repaints matches a full redraw', scr === 0, `${scr} channels off`);
    check('no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
