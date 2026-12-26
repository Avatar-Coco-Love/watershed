// The performance budget (Build 6, D-207): the stand-in water step keeps its mass and runs the same in the Worker;
// a pinch scales the contour lines instead of re-stroking them; a partial repaint looks the same as a full one.
// Frame times themselves are measured by `npm run perf` (tools/perf.cjs), not here: CI machines vary too much.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const { makeWater, stepWater, waterTotal } = await import('../src/sim/water.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');

  // § the water step (headless)
  const t = makeTerrain(5, 64), w = makeWater(64);
  for (let i = 0; i < 200; i++) stepWater(w, t.height, 0.001, 0.003);
  const bal = waterTotal(w) - (w.rainIn - w.evaporated - w.outflow);
  check('water mass balance: held = rain − evaporation − outflow (200 steps)', Math.abs(bal) < 1e-4 * w.rainIn, `off by ${bal.toExponential(2)} of ${w.rainIn.toFixed(2)}`);
  check('water leaves by the mouth and nothing goes negative', w.outflow > 0 && w.depth.every(d => d >= 0), `outflow ${w.outflow.toFixed(3)}`);
  const w2 = makeWater(64); for (let i = 0; i < 200; i++) stepWater(w2, t.height, 0.001, 0.003);
  check('same land, same steps → the same water', w.depth.every((d, i) => d === w2.depth[i]));
  // A bowl (the mouth row raised into a rim): only the rain on the rim itself leaves; the rest gathers at the middle.
  const n = 32, bowl = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bowl[y * n + x] = Math.hypot(x - n / 2, y - n / 2) / n + (y === n - 1 ? 1 : 0);
  const wb = makeWater(n); for (let i = 0; i < 700; i++) stepWater(wb, bowl, i < 100 ? 0.001 : 0, 0);
  const mid = wb.depth[(n / 2) * n + n / 2], rim = wb.depth[2 * n + 2], onRim = n * 0.001 * 100;
  check('a bowl holds its rain and pools at the middle', wb.outflow <= onRim + 1e-6 && mid > rim * 10, `mid ${mid.toFixed(3)} rim ${rim.toFixed(4)} out ${wb.outflow.toFixed(3)} (rim rain ${onRim})`);

  // § browser: the Worker, the pinch, the partial repaint
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.game, null, { timeout: 10000 });
    const same = await page.evaluate(async () => {
      const { makeWater, advanceWater } = await import('./src/sim/water.js'), { makeSoil } = await import('./src/sim/soil.js'), t = window.__ws.terrain;
      const wk = new Worker('./src/sim/worker.js', { type: 'module' });
      const got = new Promise(r => { wk.onmessage = e => r(e.data); });
      wk.postMessage({ type: 'init', size: t.size, height: t.height, steps: 0 });
      wk.postMessage({ type: 'steps', n: 30 });
      const m = await got, w = makeWater(t.size), h = t.height.slice();
      const soil = makeSoil(h, t.size); // laid on the land as the Worker lays it (systems/soil.md)
      advanceWater(w, h, 30, true, soil); // the Worker wears the land and washes the soil as it goes (D-211, D-213)
      wk.terminate();
      return { steps: m.steps, equal: m.depth.every((d, i) => d === w.depth[i]) && !!m.height && m.height.every((v, i) => v === h[i])
        && !!m.soil && m.soil.every((v, i) => v === soil.depth[i]), outflow: [m.outflow, w.outflow] };
    });
    check('the Worker runs the water step and gets exactly the main thread\'s water, worn land and soil', same.steps === 30 && same.equal, JSON.stringify(same));

    // A pinch scales the lines it already has; they are stroked again once, after the fingers rest.
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    const v = await page.evaluate(() => window.__ws.view), cx = v.x + v.side / 2, cy = v.y + v.side / 2;
    // Frames are counted from the first move to reach the page, not from before it is sent (Build 134): the valley runs, and
    // its water is drawn a band a frame (up to 3 frames seen in the 30 to 50 ms a notch or a finger takes to arrive).
    const css = () => page.evaluate(() => ({ drawn: window.__ws.drawn, from: window.__from, css: document.getElementById('map').style.transform }));
    const countFrom = type => page.evaluate(type => { window.__from = null;
      document.getElementById('map').addEventListener(type, () => { window.__from = window.__ws.drawn; }, { capture: true, once: true }); }, type);
    await page.waitForTimeout(300);
    const s0 = await page.evaluate(() => window.__ws.fullStrokes);
    await countFrom('pointermove');
    await touch('touchStart', [[cx - 30, cy], [cx + 30, cy]]);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', [[cx - 30 - i * 12, cy], [cx + 30 + i * 12, cy]]); await page.waitForTimeout(20); }
    const s1 = await page.evaluate(() => window.__ws.fullStrokes);
    const g1 = await css();
    await touch('touchEnd', []); await page.waitForTimeout(400);
    const s2 = await page.evaluate(() => window.__ws.fullStrokes);
    const g2 = await css();
    // Build 61 (§ glide): while the fingers are down the drawn frame is moved by a CSS transform, not redrawn.
    check('a pinch moves the drawn frame by a CSS transform instead of redrawing it', /scale\(/.test(g1.css) && g1.from !== null && g1.drawn - g1.from <= 1, `${g1.drawn - g1.from} draws in 8 moves, transform "${g1.css}"`);
    check('the lift draws the frame at its new view and clears the transform', g2.css === '' && g2.drawn > g1.drawn, `transform "${g2.css}", draws ${g1.drawn} → ${g2.drawn}`);
    check('a pinch does not re-stroke every contour line on each move', s1 - s0 <= 1, `${s1 - s0} full strokes in 8 moves`);
    check('the lines are stroked sharp again once the pinch rests', s2 > s1, `${s0} → ${s1} → ${s2}`);
    // Build 94 (D-274): the wheel and a mouse pan glide the same way; the frame is drawn once they stop.
    await page.mouse.move(cx, cy); await page.waitForTimeout(250);
    await countFrom('wheel');
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -60); await page.waitForTimeout(30); }
    const w1 = await css(); await page.waitForTimeout(450); const w2 = await css();
    check('the wheel moves the drawn frame by a CSS transform instead of redrawing it', /scale\(/.test(w1.css) && w1.from !== null && w1.drawn - w1.from <= 1, `${w1.drawn - w1.from} draws in 6 notches, transform "${w1.css}"`);
    check('once the wheel rests the frame is drawn and the transform cleared', w2.css === '' && w2.drawn > w1.drawn, `transform "${w2.css}", draws ${w1.drawn} → ${w2.drawn}`);
    await countFrom('pointermove'); await page.mouse.down({ button: 'middle' });
    for (let i = 1; i <= 6; i++) { await page.mouse.move(cx + i * 10, cy + i * 5); await page.waitForTimeout(30); }
    const p1 = await css(); await page.mouse.up({ button: 'middle' }); await page.waitForTimeout(250); const p2 = await css();
    check('a mouse pan moves the drawn frame by a CSS transform, and its end draws it', /translate\(/.test(p1.css) && p1.from !== null && p1.drawn - p1.from <= 1 && p2.css === '' && p2.drawn > p1.drawn, `${p1.drawn - p1.from} draws in 6 moves, transform "${p1.css}" → "${p2.css}"`);
    await page.keyboard.press('0'); await page.waitForTimeout(300); // back to the whole valley for the checks below

    // Brush strokes repaint only the damaged box; the result must match a full repaint pixel for pixel (no seams, no trails).
    await page.evaluate(() => { window.__ws.hud.actions.togglePause(); window.__ws.brush.visible = false; window.__ws.draw(); }); // still water
    await page.waitForTimeout(100);
    const v2 = await page.evaluate(() => window.__ws.view);
    for (const [fx, fy] of [[0.3, 0.4], [0.6, 0.5], [0.45, 0.7]]) await page.touchscreen.tap(v2.x + v2.side * fx, v2.y + v2.side * fy);
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft']) { await page.keyboard.press(k); await page.waitForTimeout(30); } // the ring moves, no land changes
    await page.waitForTimeout(100);
    const diff = await page.evaluate(async () => {
      const c = document.getElementById('map'), g = c.getContext('2d'), grab = () => g.getImageData(0, 0, c.width, c.height).data;
      const a = grab(); window.__ws.draw(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const b = grab(); let worst = 0, count = 0;
      for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > 8) count++; worst = Math.max(worst, d); }
      return { worst, count };
    });
    check('after brush taps and ring moves, the partly repainted screen matches a full repaint (within 8 of 255)', diff.count === 0, JSON.stringify(diff));
    // B-016: a pinch, then every frame damaged (here the brush ring) as the view comes to rest: the frame that strokes
    // the lines whole must copy them whole, or the scaled lines (with gaps at the old edges) stay outside the ring.
    await touch('touchStart', [[cx - 30, cy], [cx + 30, cy]]);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[cx - 30 - i * 10, cy - i * 6], [cx + 30 + i * 10, cy - i * 6]]); await page.waitForTimeout(20); }
    await touch('touchEnd', []);
    const rest = await page.evaluate(async () => {
      const ws = window.__ws; ws.brush.visible = true;
      const end = performance.now() + 400;
      await new Promise(r => { const tick = () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F13' })); if (performance.now() < end) requestAnimationFrame(tick); else r(); }; tick(); });
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const c = document.getElementById('map'), g = c.getContext('2d'), grab = () => g.getImageData(0, 0, c.width, c.height).data;
      const a = grab(); ws.draw(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const b = grab(); let count = 0;
      for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 8) count++;
      ws.brush.visible = false; ws.draw();
      return { count };
    });
    check('a pinch that rests under a damaged frame leaves the screen matching a full repaint (B-016)', rest.count === 0, JSON.stringify(rest));
    // A held brush strokes its lines as one-pixel drafts (Build 22); once it lifts they are stroked sharp, block by
    // block, until the screen matches a full repaint again.
    const d0 = await page.evaluate(() => window.__ws.drafts);
    await touch('touchStart', [[cx, cy]]);
    for (let i = 0; i < 30; i++) { await touch('touchMove', [[cx + 20 * Math.sin(i / 4), cy + 20 * Math.cos(i / 5)]]); await page.waitForTimeout(20); }
    const d1 = await page.evaluate(() => window.__ws.drafts);
    await touch('touchEnd', []);
    await page.waitForFunction(() => window.__ws.sharpQueue === 0, null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(150);
    const sharp = await page.evaluate(async () => {
      const c = document.getElementById('map'), g = c.getContext('2d'), grab = () => g.getImageData(0, 0, c.width, c.height).data;
      window.__ws.brush.visible = false; window.__ws.draw(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const a = grab(); window.__ws.relines(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const b = grab(); let worst = 0, count = 0;
      for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > 8) count++; worst = Math.max(worst, d); }
      return { worst, count };
    });
    check('a held brush draws its lines as drafts', d1 > d0, `${d0} → ${d1}`);
    // Not pixel-exact: on a steep hill the canvas smooths a box's lines a little differently from the whole map's (40 or
    // so pixels on a fresh valley; left as drafts, about 4000).
    check('once the brush lifts, its draft lines are stroked sharp (all but a few pixels match a full restroke)', sharp.count < 400, JSON.stringify(sharp));
    check('no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
