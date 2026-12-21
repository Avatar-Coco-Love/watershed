// The Change sheet (Build 47, systems/sheets.md, D-115): where the land was lost and gained since Year 1, against the
// start land made again from the seed in the Worker. The C key and the sheet button reach it; an old save opens it.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { makeTerrain, applyBrush } = await import('../src/sim/terrain.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { renderChangeSheet, changeStep } = await import('../src/render/change.js');
  const { makeSave } = await import('../src/sim/save.js');
  const { makeClock } = await import('../src/sim/clock.js');

  // § baseline: the host makes the start land again, to the bit, whatever the land is now
  const t = makeTerrain(5), host = makeWaterHost(), now = t.height.slice();
  applyBrush({ size: t.size, height: now }, 100, 100, 10, 0.05);
  host({ type: 'init', size: t.size, seed: 5, height: now, steps: 0 });
  const b = host({ type: 'base' });
  check('the baseline is the valley\'s start land, to the bit, after the land changed', b && b.type === 'base' && b.height.length === t.height.length && b.height.every((v, i) => v === t.height[i]));
  check('no baseline before the valley is known', makeWaterHost()({ type: 'base' }) === null);

  // § steps and washes
  const s = C.CHANGE_STEPS, ds = [0, -s[0] * 1.2, -s[1] * 1.2, -s[2] * 1.2, s[0] * 1.2, s[1] * 1.2, s[2] * 1.2, s[0] * 0.5];
  check('a change falls in three steps each way, under the first none', ds.map(changeStep).join() === '0,-1,-2,-3,1,2,3,0', ds.map(changeStep).join());
  const n = 4, base = new Float32Array(n * n).fill(0.5), height = Float32Array.from(base), img = { data: new Uint8ClampedArray(n * n * 4) };
  ds.forEach((d, i) => { height[i] = 0.5 + d; });
  const water = new Float32Array(n * n); water[9] = C.WATER_SHOW * 2;
  renderChangeSheet(img, n, height, base, water);
  const px = i => [...img.data.slice(i * 4, i * 4 + 4)];
  const red = p => p[0] > p[1] + 60 && p[3] > 0, brown = p => p[0] > p[2] + 40 && p[1] > p[2] && p[0] - p[1] < 60 && p[3] > 0;
  check('a cut cell washes red, deeper cuts more strongly', [1, 2, 3].every(i => red(px(i))) && px(1)[3] < px(2)[3] && px(2)[3] < px(3)[3], [1, 2, 3].map(px).join(' | '));
  check('a fan washes brown, higher fans more strongly', [4, 5, 6].every(i => brown(px(i))) && px(4)[3] < px(5)[3] && px(5)[3] < px(6)[3], [4, 5, 6].map(px).join(' | '));
  check('no change, or less than the first step, shows nothing', px(0)[3] === 0 && px(7)[3] === 0 && px(10)[3] === 0);
  check('open water stays blue', px(9)[2] > px(9)[0] && px(9)[3] > 0);
  const blank = { data: new Uint8ClampedArray(n * n * 4).fill(9) };
  renderChangeSheet(blank, n, height, null, null);
  check('until the start land arrives, the sheet is plain paper', blank.data.every((v, i) => i % 4 !== 3 || v === 0));

  // § browser at phone size: the button cycle, C, an old save
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    // A format-4 save (before fire) of valley No. 3 (made as land 1, as then) with a pit dug in it, five years on.
    const tv = makeTerrain(3, 256, 1), start = tv.height[128 * 256 + 128], clock = { ...makeClock(), seasons: 20 };
    applyBrush(tv, 128, 128, 12, -0.08);
    const v4 = { ...JSON.parse(makeSave(tv, clock)), format: 4 }; delete v4.forest;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(t => { if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); localStorage.setItem('watershed.valley', t); } }, JSON.stringify(v4));
    await page.goto(srv.url);
    await page.waitForFunction(() => window.__ws && window.__ws.water && window.__ws.water.flow, null, { timeout: 30000 });
    await page.tap('#pause');
    const pit = await page.evaluate(() => window.__ws.seed === 3 && window.__ws.terrain.height[128 * 256 + 128]);
    check('an old save opens with its dug pit', pit !== false && pit < start - 0.05, `${start} → ${pit}`);
    const names = [];
    for (let i = 0; i < 5; i++) { await page.tap('#sheet-step'); names.push(await page.evaluate(() => window.__ws.game.sheet + ':' + document.getElementById('sheet-step').textContent)); }
    check('the sheet button steps water, soil, forest, change, then the map', names.join() === 'water:Water,soil:Soil,forest:Forest,change:Change,map:Map', names.join());
    await page.keyboard.press('c');
    await page.waitForFunction(() => window.__ws.baseHeight && window.__ws.sheet === 'change' && window.__ws.sweep === null, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const seen = await page.evaluate(() => {
      const ws = window.__ws, n = ws.terrain.size, g = ws.sheets.water.getContext('2d'), d = g.getImageData(0, 0, n, n).data;
      const i = 128 * n + 128; let washed = 0;
      for (let k = 3; k < d.length; k += 4) if (d[k]) washed++;
      return { sheet: ws.sheet, pit: [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]], washed: washed / (n * n), pressed: document.querySelector('[data-sheet="change"]').getAttribute('aria-pressed') };
    });
    check('C shows the Change sheet; the old save\'s dug pit washes deep red', seen.sheet === 'change' && seen.pit[3] > 180 && seen.pit[0] > seen.pit[2] + 60 && seen.pressed === 'true', JSON.stringify(seen));
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-change-390.png') });
    // A stroke shows at once, even paused.
    const v = await page.evaluate(() => window.__ws.view), sx = Math.max(v.x, 0) + 60, sy = Math.max(v.y, 0) + 60;
    const cx = Math.floor((sx - v.x) * 256 / v.side), cy = Math.floor((sy - v.y) * 256 / v.side);
    const cell = () => page.evaluate(([x, y]) => [...window.__ws.sheets.water.getContext('2d').getImageData(x, y, 1, 1).data], [cx, cy]);
    const at = (await cell())[3];
    await page.touchscreen.tap(sx, sy); await page.waitForTimeout(150);
    const after = await cell();
    check('a raise stroke washes brown on the Change sheet at once, paused', at === 0 && after[3] > 0 && after[0] > after[2], `${at} → ${after}`);
    await page.keyboard.press('C'); await page.waitForTimeout(100);
    check('C again goes back to the map', (await page.evaluate(() => window.__ws.sheet)) === 'map');
    check('change: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
