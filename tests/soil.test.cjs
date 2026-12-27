// Soil (Build 14, spec docs/systems/soil.md, D-213): laid deep on gentle ground and thin on steep, washed down bare
// slopes by rain, cut first by rivers, kept exactly, saved (format 3, an older save gets soil laid on its land), and
// shown on the soil sheet (the Soil button and S).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const S = await import('../src/sim/soil.js');
  const { makeWater, advanceWater } = await import('../src/sim/water.js');
  const { stepErosion } = await import('../src/sim/erosion.js');
  const { makeTerrain, applyBrush } = await import('../src/sim/terrain.js');
  const { makeSave, readSave, UPGRADES } = await import('../src/sim/save.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const { renderSoilSheet } = await import('../src/render/soil.js');
  const sum = a => a.reduce((s, v) => s + v, 0);
  const closed = { bottom: false, top: false, left: false, right: false };

  // § start: a slope from a high left edge to a flat right half (32 cells a side)
  const n = 32, slope = () => { const h = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = 0.2 + Math.max(0, 16 - x) * 0.012; return h; };
  const h0 = slope(), s0 = S.makeSoil(h0, n);
  const at = (a, x) => a[10 * n + x];
  check('new soil: deep on the flat, thinner on the slope, none on a cliff', Math.abs(at(s0.depth, 25) - C.SOIL_START) < 1e-7 && at(s0.depth, 5) < at(s0.depth, 25) && at(s0.depth, 5) > 0,
    `flat ${at(s0.depth, 25)}, slope ${at(s0.depth, 5)}`);
  const cliff = new Float32Array(n * n).map((_, i) => i % n < 16 ? 0.6 : 0.2);
  check('a drop of SOIL_BARE_SLOPE or more starts bare', S.makeSoil(cliff, n).depth[10 * n + 15] === 0);
  check('soil is never thicker than the land is high', S.makeSoil(new Float32Array(n * n).fill(0.005), n).depth.every(d => d <= 0.005));

  // § wash: rain moves soil down the slope and onto the flat; land and soil change together; nothing is lost (closed edges)
  const h = slope(), soil = S.makeSoil(h, n), depth0 = soil.depth.slice(), land0 = sum(h), soilTotal0 = sum(soil.depth);
  const dry = new Float32Array(n * n);
  for (let k = 0; k < 200; k++) S.stepWash(soil, h, dry, 1, C.SOIL_WASH_EVERY, closed);
  const footGain = at(soil.depth, 17) - at(depth0, 17), topLoss = at(depth0, 1) - at(soil.depth, 1);
  check('rain washes soil off the slope and lays it at the foot', topLoss > 0 && footGain > 0, `top −${topLoss.toExponential(2)}, foot +${footGain.toExponential(2)}`);
  check('washing keeps land and soil exactly (closed edges)', Math.abs(sum(h) - land0) < 1e-4 && Math.abs(sum(soil.depth) - soilTotal0) < 1e-4,
    `land ${(sum(h) - land0).toExponential(2)}, soil ${(sum(soil.depth) - soilTotal0).toExponential(2)}`);
  check('soil never goes below 0 or above the land', soil.depth.every((d, i) => d >= 0 && d <= h[i] + 1e-7));
  // Bare rock gives nothing, however steep.
  const hb = slope(), bare = { ...S.makeSoil(hb, n), depth: new Float32Array(n * n) }, hb0 = hb.slice();
  S.stepWash(bare, hb, dry, 3, C.SOIL_WASH_EVERY, closed);
  check('bare rock does not wash', hb.every((v, i) => v === hb0[i]));
  // Moisture eases toward the water on each cell, about halfway in a season.
  const wet = new Float32Array(n * n).map((_, i) => i % n > 20 ? 0.01 : 0), sm = S.makeSoil(slope(), n);
  for (let k = 0; k < 4; k++) S.stepWash(sm, slope(), wet, 1, C.SOIL_WASH_EVERY, closed);
  check('over two seasons soil under standing water grows moist, dry slopes stay dry', at(sm.moist, 25) > 0.9 && at(sm.moist, 5) === 0, `${at(sm.moist, 25)} / ${at(sm.moist, 5)}`);

  // § rivers cut soil first, then rock; what they lay down is soil
  const hr = slope(), sr = S.makeSoil(hr, n), w = makeWater(n);
  for (let k = 0; k < n * n; k++) w.out[0][k] = 0.01; // water running east everywhere: down the slope and along the flat
  const before = sr.depth.slice(), hr0 = hr.slice();
  stepErosion(w, hr, 30, closed, 0, sr);
  const cut = [...Array(n * n).keys()].filter(i => hr[i] < hr0[i] - 1e-7), laid = [...Array(n * n).keys()].filter(i => hr[i] > hr0[i] + 1e-7);
  check('a river cut takes the soil first, then the rock', cut.length > 0 && cut.every(i => Math.abs(sr.depth[i] - Math.max(0, before[i] - (hr0[i] - hr[i]))) < 1e-6), `${cut.length} cut`);
  check('what a river lays down is new soil', laid.length > 0 && laid.every(i => Math.abs(sr.depth[i] - before[i] - (hr[i] - hr0[i])) < 1e-6), `${laid.length} laid`);

  // § a valley over years: the same in any batches; bare rock spreads over decades (Q-015 a)
  const run = batches => {
    const t = makeTerrain(2, 64), wa = makeWater(64, 2), so = S.makeSoil(t.height, 64);
    for (const b of batches) advanceWater(wa, t.height, b, true, so);
    return { t, so };
  };
  const a = run([240]), b = run([7, 113, 1, 119]);
  check('the same steps in any batches give the same soil', a.so.depth.every((v, i) => v === b.so.depth[i]) && a.t.height.every((v, i) => v === b.t.height[i]));
  const big = makeTerrain(1, 128), wb = makeWater(128, 1), sb = S.makeSoil(big.height, 128), bare0 = S.soilShares(sb).bare;
  advanceWater(wb, big.height, 120 * 100, true, sb);
  const bareLater = S.soilShares(sb).bare; // 100 years, not 20: the wash is a fifth of what it was (D-325)
  check('over 100 years bare rock spreads on the slopes', bareLater > bare0 * 1.3, `${(bare0 * 100).toFixed(1)}% → ${(bareLater * 100).toFixed(1)}%`);
  // The spec's shares are at the game's size: the slope is per cell, so a smaller test grid starts far barer (Audit 20).
  const start = [1, 2, 3].map(s => S.soilShares(S.makeSoil(makeTerrain(s).height, C.MAP_SIZE)).bare);
  check('at the game\'s size a new valley starts 3 to 8% bare rock (soil.md)', start.every(b => b > 0.03 && b < 0.08), start.map(b => (b * 100).toFixed(1) + '%').join(' '));
  check('the land stays sound under wash and rivers', big.height.every(v => v >= 0 && v <= 1) && sb.depth.every((d, i) => d >= 0 && d <= big.height[i] + 1e-6));

  // § a novice bot: random strokes on a small valley for 5 years; the soil stays sound
  const tn = makeTerrain(4, 64), wn = makeWater(64, 4), sn = S.makeSoil(tn.height, 64);
  let r = 12345; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let y = 0; y < 20; y++) {
    applyBrush(tn, rnd() * 64, rnd() * 64, 4 + rnd() * 8, (rnd() - 0.5) * 0.3); S.fitSoil(sn, tn.height);
    advanceWater(wn, tn.height, 30, true, sn);
  }
  check('novice bot: 5 years of random strokes, soil never negative or above the land', sn.depth.every((d, i) => d >= 0 && d <= tn.height[i] + 1e-6 && Number.isFinite(d)));

  // § save: format 3 keeps the soil; a format-2 save loads with no soil (laid afresh on its land)
  const ts = makeTerrain(7), ss = S.makeSoil(ts.height, ts.size), clock = makeClock();
  const back = readSave(makeSave(ts, clock, null, ss.depth));
  let worst = 0; if (back.soil) for (let i = 0; i < ss.depth.length; i++) worst = Math.max(worst, Math.abs(back.soil[i] - ss.depth[i]));
  check('a save round-trips the soil (within 1e-5)', !back.error && !!back.soil && worst < 1e-5, back.error || `worst ${worst}`);
  const v2 = JSON.parse(makeSave(ts, clock)); v2.format = 2; delete v2.soil;
  const up = readSave(JSON.stringify(v2));
  check('a format-2 save (before soil) loads, with its soil to be laid on its land', C.SAVE_FORMAT >= 3 && !!UPGRADES[2] && !up.error && up.soil === null && up.seed === 7, up.error);
  check('broken soil is dropped, the land still loads', (o => !o.error && o.soil === null)(readSave(JSON.stringify({ ...JSON.parse(makeSave(ts, clock, null, ss.depth)), soil: '!!!' }))));

  // § the soil sheet: three steps, darker where moist, water stays blue
  const px = d => { const im = { data: new Uint8ClampedArray(4) }; renderSoilSheet(im, 1, [d.s], [d.m], [d.w]); return [...im.data]; };
  const rock = px({ s: 0, m: 0, w: 0 }), thin = px({ s: C.SOIL_BARE * 2, m: 0, w: 0 }), deep = px({ s: C.SOIL_DEEP * 2, m: 0, w: 0 });
  const moistDeep = px({ s: C.SOIL_DEEP * 2, m: 1, w: 0 }), lake = px({ s: C.SOIL_DEEP * 2, m: 1, w: C.WATER_SHOW * 2 });
  check('the soil sheet tells rock, thin and deep soil apart', new Set([rock, thin, deep].map(String)).size === 3 && [rock, thin, deep].every(p => p[3] > 0));
  check('moist soil is darker; open water stays blue', moistDeep[0] < deep[0] && lake[2] > lake[0], `${deep} / ${moistDeep} / ${lake}`);

  // § browser at phone size
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    // An old valley (format 2, before soil) is waiting in storage: it loads, and its soil is laid on its land.
    const old = JSON.parse(makeSave(makeTerrain(6), Object.assign(makeClock(), { seasons: 8 }))); old.format = 2; delete old.soil;
    await ctx.addInitScript(t => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('watershed.valley', t); } }, JSON.stringify(old));
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url);
    await page.waitForFunction(() => window.__ws && window.__ws.link, null, { timeout: 10000 });
    const o = await page.evaluate(() => ({ seed: window.__ws.seed, resumed: window.__ws.game.resumed, soil: window.__ws.soil.depth.reduce((a, b) => a + b, 0) }));
    check('browser: a save from 0.1.x loads with soil laid on its land', o.seed === 6 && o.resumed && o.soil > 0, JSON.stringify(o));
    const btn = page.locator('#sheet-step'), box = await btn.boundingBox(); // 390 px: the compact bar (D-113)
    check('the sheet button is a 44 px target', box && box.width >= 44 && box.height >= 44, box && `${box.width}×${box.height}`);
    const bar = await page.locator('#bar').boundingBox(), v = await page.evaluate(() => window.__ws.view);
    check('the tool bar stays below the map at 390×844', bar && bar.y >= v.y + v.side, `bar top ${bar && bar.y}, map bottom ${v.y + v.side}`);
    await page.evaluate(() => { window.__ws.game.clock.seasons = 12; });
    await page.waitForFunction(() => window.__ws.water && window.__ws.water.steps >= 360, null, { timeout: 30000 });
    await btn.tap(); await btn.tap(); await page.waitForTimeout(400);
    const on = await page.evaluate(() => ({ sheet: window.__ws.sheet, pressed: document.querySelector('[data-sheet="soil"]').getAttribute('aria-pressed'), water: document.querySelector('[data-sheet="water"]').getAttribute('aria-pressed') }));
    check('two taps on the sheet button show the soil sheet (and only it)', on.sheet === 'soil' && on.pressed === 'true' && on.water === 'false', JSON.stringify(on));
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-soil-390.png') });
    await page.keyboard.press('w'); await page.waitForTimeout(100);
    check('W from the soil sheet swaps to the water sheet', (await page.evaluate(() => window.__ws.sheet)) === 'water');
    await page.keyboard.press('s'); await page.waitForTimeout(100);
    const sKey = await page.evaluate(() => window.__ws.sheet);
    await page.keyboard.press('S'); await page.waitForTimeout(100);
    check('S shows the soil sheet, S again goes back to the map', sKey === 'soil' && (await page.evaluate(() => window.__ws.sheet)) === 'map');
    // The soil is saved, and comes back after a reload.
    await page.evaluate(() => { window.__ws.game.clock.paused = true; }); await page.waitForTimeout(500); // no reply on its way
    const s1 = await page.evaluate(() => { window.__ws.save(); return Array.from(window.__ws.soil.depth); });
    await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.soil, null, { timeout: 10000 });
    const s2 = await page.evaluate(() => Array.from(window.__ws.soil.depth));
    check('browser: the soil comes back after a reload', s2.length === s1.length && s1.every((d, i) => Math.abs(d - s2[i]) < 1e-5));
    check('soil: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
