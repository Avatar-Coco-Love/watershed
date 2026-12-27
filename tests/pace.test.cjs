// Browser: the slower clock (Build 142, D-324). At 1× a year is two minutes by the wall clock, yet the valley answers as
// soon as before: the water on the map is repainted a step or two at a time, about once a second, and news
// gives its place back after about 10 s, not a whole 30 s season. Key 4 runs the old top pace; a save at 10× stays at 10×.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return [{ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }]; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); localStorage.setItem('watershed.firsts', 'fire wet dry circle marsh snow'); } catch (_) { /* none */ } });
    const ready = () => page.waitForFunction(() => window.__ws && window.__ws.drawnWater, null, { timeout: 15000 });
    await page.goto(srv.url + '?seed=3'); await ready();
    const r = await page.evaluate(async () => {
      const ws = window.__ws, now = () => performance.now(), t0 = now(), s0 = ws.game.clock.seasons, news = 'Beavers have dammed a stream';
      ws.key.tell('beavers');
      let shown = ws.drawnWater, at = now(), noteEnd = 0; const gaps = [], steps = [];
      while (now() - t0 < 14000) {
        await new Promise(f => requestAnimationFrame(f));
        if (ws.drawnWater !== shown) { gaps.push(now() - at); steps.push(ws.drawnWater.steps - shown.steps); shown = ws.drawnWater; at = now(); }
        if (!noteEnd && ws.key.note !== news) noteEnd = now() - t0;
      }
      return { year: (now() - t0) / 1000 / (ws.game.clock.seasons - s0) * 4, gap: Math.max(...gaps.slice(1)), step: Math.max(...steps), n: gaps.length, noteEnd };
    });
    check('at 1× a year takes two minutes by the wall clock', r.year > 116 && r.year < 135, JSON.stringify(r)); // a dropped frame only makes it longer
    check('at 1× the water is repainted about every second, a step or two at a time', r.n >= 8 && r.gap < 3000 && r.step <= 3, JSON.stringify(r));
    check('news leaves after about 10 s at 1×, not a whole season', r.noteEnd > 9000 && r.noteEnd < 13500, JSON.stringify(r));

    await page.keyboard.press('4');
    const top = await page.evaluate(async () => { const c = window.__ws.game.clock, s = c.seasons, t = performance.now(); await new Promise(f => setTimeout(f, 2000)); return { speed: c.speed, year: (performance.now() - t) / 1000 / (c.seasons - s) * 4 }; });
    check('key 4 picks 30×, a year in about 4 s as 10× was', top.speed === 30 && top.year > 3.6 && top.year < 6, JSON.stringify(top));
    // A save made at the old 10× keeps its number: that valley now runs slower too (D-324).
    await page.keyboard.press('3'); await page.keyboard.press(' '); await page.evaluate(() => window.__ws.save()); await page.reload(); await ready();
    check('a save at 10× opens at 10×', await page.evaluate(() => window.__ws.game.clock.speed === 10 && document.getElementById('speed-step').textContent === '10×'));
    check('no errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
