// A paused valley closed and opened again looks the same (Audit 140, D-315): the map shows the last water before the pause, the
// rivers' ink catches up within seconds, and the brown rings, which no save holds, are there at once, so the Animals plate
// does not say that beavers need woods. Fails on 0.3.140 (water a step or more behind, no brown rings until a new season).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { check('playwright is available', false, 'npm i --no-save playwright'); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); } catch (_) { /* none */ } });
    await page.goto(srv.url + '?seed=2&new=1'); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 });
    // Grown woods everywhere, then a year or more at 30×, until brown rings show.
    await page.evaluate(async () => { const w = window.__ws, { plantDab } = await import('./src/sim/forest.js'), dabs = [];
      for (let y = 16; y < 256; y += 24) for (let x = 16; x < 256; x += 24) dabs.push([x, y, 20, 1000]);
      for (const d of dabs) plantDab(w.forest, w.soil.depth, null, ...d); w.link.plant(dabs); w.hud.actions.speed(30); });
    await page.waitForFunction(() => window.__ws.forest.rings.length > 0, null, { timeout: 40000 });
    // Paused just after a repaint of the water, a few steps on: the steps too few for a repaint of their own.
    await page.waitForFunction(() => { const w = window.__ws, d = w.water.steps - w.drawnWater.steps; if (d < 1 || d > 4 || w.sweep !== null) return false; w.game.clock.paused = true; return true; }, null, { timeout: 15000 });
    await page.waitForTimeout(1500);
    const a = await page.evaluate(() => { const w = window.__ws; return { steps: w.water.steps, drawn: w.drawnWater.steps, rings: w.forest.rings.join() }; });
    check('paused, the map shows the last water', a.drawn === a.steps, JSON.stringify(a));
    await page.waitForFunction(() => !window.__ws.shoresDue && !window.__ws.wornQueue && !window.__ws.treeQueue, null, { timeout: 8000 }).then(() => check('... and its lines are up to date within 10 s', true), () => check('... and its lines are up to date within 10 s', false));
    await page.evaluate(() => window.__ws.save());
    await page.goto(srv.url); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 }); await page.waitForTimeout(300);
    await page.tap('[data-tool="invite"]'); await page.tap('[data-animal="beavers"]'); await page.waitForTimeout(100);
    const b = await page.evaluate(() => { const w = window.__ws; return { paused: w.game.clock.paused, steps: w.water.steps, rings: w.forest.rings.length, line: document.getElementById('animals-line').textContent }; });
    check('opened again, still paused: its brown rings are there', b.paused && b.steps === a.steps && b.rings > 0, JSON.stringify([a, b]));
    check('... and the Animals plate says to tap one', b.line.startsWith('Tap a brown'), b.line);
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
