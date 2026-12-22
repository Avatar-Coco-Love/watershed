// Time-lapse 3 (Build 89, systems/timelapse.md, D-268): the sheet switch. Map / Forest / Water under the year line draw
// the frame's own bits as those sheets draw them; kept for the visit, not stored; the share picture stays the Map.
// Buttons ≥ 44 px inside 390×844, 320×568 and 844×390. Fails on 0.3.88 (no switch).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false }); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  const ready = page => page.waitForFunction(() => window.__ws && window.__ws.lapse && window.__ws.water, null, { timeout: 15000 });
  const toSeason = (page, s) => page.evaluate(s => { window.__ws.game.clock.seasons = s; }, s).then(() => page.waitForTimeout(90));
  // the shown frame as a sum per channel, and a few sample pixels
  const look = page => page.evaluate(() => { const c = document.getElementById('lapse-view'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return [r / n, g / n, b / n].map(v => Math.round(v * 10) / 10); });
  try {
    for (const [w, h] of [[390, 844], [320, 568], [844, 390]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage(); page.on('pageerror', e => errors.push(`${w}×${h}: ${e.message}`));
      await page.goto(srv.url + '?seed=11&new=1'); await ready(page);
      // Woods over the valley, here and in the Worker: the sheets are told apart by them (B-026: with none, Forest against
      // Water compared two pale lands, and a slow machine, with less water run, turned it round).
      await page.evaluate(async () => { const w = window.__ws, { plantDab } = await import('./src/sim/forest.js'), dabs = [];
        for (let y = 16; y < 256; y += 24) for (let x = 16; x < 256; x += 24) dabs.push([x, y, 20, 1000]);
        for (const d of dabs) plantDab(w.forest, w.soil.depth, null, ...d);
        w.link.plant(dabs); });
      await toSeason(page, 2);
      for (let y = 10; y <= 60; y += 10) await toSeason(page, (y - 1) * 4 + 2);
      await page.evaluate(() => window.__ws.lapse.open());
      const r = await page.evaluate(() => ['lapse-map', 'lapse-forest', 'lapse-water', 'lapse-play', 'lapse-share', 'lapse-close', 'lapse-scrub', 'lapse-view'].map(id => {
        const b = document.getElementById(id).getBoundingClientRect(); return [id, Math.round(b.width), Math.round(b.height), b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight]; }));
      check(`${w}×${h}: Map, Forest, Water and the other controls are ≥ 44 px and inside the screen`, r.every(([, bw, bh, inside]) => bw >= 44 && bh >= 44 && inside), JSON.stringify(r));
      if (w !== 390) { await ctx.close(); continue; }

      const map = await look(page);
      await page.tap('#lapse-forest'); await page.waitForTimeout(60);
      const forest = await look(page), fs = await page.evaluate(() => [window.__ws.lapse.sheet, document.getElementById('lapse-forest').getAttribute('aria-pressed'), document.getElementById('lapse-map').getAttribute('aria-pressed')]);
      await page.tap('#lapse-water'); await page.waitForTimeout(60);
      const water = await look(page);
      check('a tap on Forest presses it and draws the frame again', fs.join() === 'forest,true,false' && forest.join() !== map.join(), JSON.stringify({ fs, map, forest }));
      check('Water draws again, bluer than the Map (the land paled, the water strong)', water.join() !== forest.join() && water.join() !== map.join()
        && water[2] - water[0] > map[2] - map[0], JSON.stringify({ map, water }));
      check('Forest is greener than Water (the woods strong)', forest[1] - forest[2] > water[1] - water[2], JSON.stringify({ forest, water }));
      // scrubbing and playing keep the sheet
      await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(40);
      check('stepping a frame keeps the Water sheet', await page.evaluate(() => window.__ws.lapse.sheet === 'water'));
      // keys: F, W, M
      await page.keyboard.press('f'); const k1 = await page.evaluate(() => window.__ws.lapse.sheet);
      await page.keyboard.press('f'); const k2 = await page.evaluate(() => window.__ws.lapse.sheet);
      await page.keyboard.press('w'); await page.keyboard.press('m'); const k3 = await page.evaluate(() => window.__ws.lapse.sheet);
      check('keys: F the Forest, F again the Map, W the Water, M the Map', [k1, k2, k3].join() === 'forest,map,map', [k1, k2, k3].join());
      await page.keyboard.press('Escape');
      check('the plate closed with the keys: the game\'s own sheet unchanged', await page.evaluate(() => !window.__ws.lapse.isOpen && window.__ws.game.sheet === 'map'));
      // kept for the visit, not stored
      await page.evaluate(() => { window.__ws.lapse.open(); window.__ws.lapse.setSheet('forest'); window.__ws.lapse.close(); window.__ws.lapse.open(); });
      const kept = await page.evaluate(() => [window.__ws.lapse.sheet, document.getElementById('lapse-forest').getAttribute('aria-pressed'), (localStorage.getItem('watershed.lapse') || '').includes('forest')]);
      check('the sheet is kept for the visit and not stored', kept[0] === 'forest' && kept[1] === 'true' && kept[2] === false, JSON.stringify(kept));
      // the share picture stays the Map: its strip of years the same on Forest as on Map
      const sum = () => page.evaluate(() => { const c = window.__ws.lapse.card(), d = c.getContext('2d').getImageData(40, 1044, 1000, 170).data; let s = 0; for (let i = 0; i < d.length; i++) s += d[i]; return s; });
      const onForest = await sum(); await page.evaluate(() => window.__ws.lapse.setSheet('map')); const onMap = await sum(), again = await sum();
      check('the share picture (its strip of years) stays the Map whatever the sheet', onForest === onMap, `${onForest} vs ${onMap} vs ${again}`);
      // hidden and shown: the frame is drawn again on the shown sheet
      await page.evaluate(() => window.__ws.lapse.setSheet('water'));
      const before = await look(page);
      await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
        Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      check('hidden and shown: still the Water sheet, the same picture', (await look(page)).join() === before.join() && await page.evaluate(() => window.__ws.lapse.sheet === 'water'));
      await ctx.close();
    }
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
