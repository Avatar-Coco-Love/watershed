// Build 43: a fire reply (`burn`) that lands while a stroke is in hand clears the trees on its new scar in the main
// thread's copy at once, as it does between strokes; a stroke taken back by a pinch doesn't bring them back.
// Fails on 0.2.42: the trees stayed in the copy (and in a save) until the season's trees came back.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.addInitScript(() => { try { localStorage.clear(); } catch (_) { /* none */ } });
    await page.goto(srv.url + '?seed=1');
    await page.waitForFunction(() => window.__ws && window.__ws.hud && window.__ws.water, null, { timeout: 10000 });
    // Two woods, each 20 × 20 cells, well away from where the strokes go (the centre); the clock stopped so no reply
    // from the Worker overwrites the trees while we look.
    const spot = await page.evaluate(() => {
      const ws = window.__ws, n = ws.terrain.size; ws.game.clock.paused = true;
      const wood = (x0, y0) => { const c = []; for (let y = y0; y < y0 + 20; y++) for (let x = x0; x < x0 + 20; x++) c.push(y * n + x); return c; };
      window.__woods = [wood(20, 20), wood(n - 40, n - 40)];
      for (const w of window.__woods) for (const i of w) { ws.forest.cover[i] = 0.6; ws.forest.age[i] = 30; }
      const v = ws.view, k = v.side / n;
      return { px: v.x + (n / 2) * k, py: v.y + (n / 2) * k };
    });
    // The reply: wood w burning (1) on its first half and freshly burned (2) on the rest.
    const burnOn = w => page.evaluate(w => {
      const ws = window.__ws, b = ws.forest.burn.slice(), cells = window.__woods[w];
      cells.forEach((i, j) => { b[i] = j < cells.length / 2 ? 1 : 2; });
      ws.burnt(b);
    }, w);
    const left = w => page.evaluate(w => {
      const ws = window.__ws; let trees = 0;
      for (const i of window.__woods[w]) if (ws.forest.cover[i] > 0) trees++;
      return trees;
    }, w);

    // A mouse stroke in hand when the reply lands, then released.
    await page.mouse.move(spot.px, spot.py); await page.mouse.down(); await page.waitForTimeout(100);
    await burnOn(0);
    const during = await left(0);
    await page.mouse.up(); await page.waitForTimeout(50);
    const after = await left(0);
    check('a fire reply mid-stroke clears the trees on its scar at once', during === 0, `${during} of 400 cells keep trees`);
    check('they stay cleared once the stroke is released', after === 0, `${after} of 400`);

    // A touch that a second finger turns into a pinch (PINCH_GRACE_MS) takes its stroke back: the scar stays bare.
    const touch = (type, id, x, y) => page.evaluate(([type, id, x, y]) => {
      document.querySelector('canvas').dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true }));
    }, [type, id, x, y]);
    await touch('pointerdown', 1, spot.px, spot.py);
    await burnOn(1);
    const mid = await left(1);
    await touch('pointerdown', 2, spot.px + 60, spot.py);
    const back = await page.evaluate(() => ({ mode: window.__ws.input.mode }));
    const cancelled = await left(1);
    await touch('pointerup', 2, spot.px + 60, spot.py); await touch('pointerup', 1, spot.px, spot.py);
    check('a touch mid-stroke clears the scar too', mid === 0, `${mid} of 400`);
    check('a pinch that takes the stroke back leaves the scar bare', back.mode === 'pinch' && cancelled === 0, `${JSON.stringify(back)}, ${cancelled} of 400`);
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
