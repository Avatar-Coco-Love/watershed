// Forest 2 (Build 18, spec docs/systems/forest.md § spread, age and death): a wood seeds its edge onto soil, not rock
// or water, about a cell in 10 years (Q-019 a); the same for any batching and seed; old stands fall in gaps and renew
// in patches, leaving deadwood that rots into soil (kept exactly); a novice bot keeps it sound; the Forest sheet's steps;
// in the browser, the Forest button and F show the sheet, planted saplings show on it at once.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const F = await import('../src/sim/forest.js');
  const S = await import('../src/sim/soil.js');
  const { makeWater, advanceWater } = await import('../src/sim/water.js');
  const { makeTerrain, applyBrush } = await import('../src/sim/terrain.js');
  const { renderForestSheet, ageStep } = await import('../src/render/forest.js');
  const sum = a => { let s = 0; for (const v of a) s += v; return s; };

  // A year of a strip of land: seasons of growth with the forest's own shade as the only moisture (most land is dry).
  const year = (f, soil, height, water, seed, y) => {
    for (let s = 0; s < 4; s++) { for (let i = 0; i < soil.moist.length; i++) soil.moist[i] = C.FOREST_SHADE * f.cover[i]; F.stepForest(f, soil, water); }
    F.yearForest(f, soil, height, water, seed, y);
  };
  const strip = n => ({ f: F.makeForest(n), soil: { depth: new Float32Array(n * n).fill(C.SOIL_DEEP * 2), moist: new Float32Array(n * n) }, height: new Float32Array(n * n).fill(0.3) });

  // § spread: a closed wood in the first 4 columns of deep soil, 100 years (Q-019 a: about a cell in 10 years)
  const n = 48, edge = f => { let s = 0; for (let y = 0; y < n; y++) { let x = 0; while (x < n && f.cover[y * n + x] >= C.FOREST_MARK_MIN) x++; s += x; } return s / n; };
  const speeds = [1, 2, 3].map(seed => {
    const t = strip(n); for (let y = 0; y < n; y++) for (let x = 0; x < 4; x++) t.f.cover[y * n + x] = 1;
    for (let y = 0; y < 100; y++) year(t.f, t.soil, t.height, null, seed, y);
    return 100 / (edge(t.f) - 4);
  });
  check('a wood\'s edge moves about a cell in 10 years onto deep soil (Q-019 a: 7 to 14, seeds 1 to 3)', speeds.every(v => v >= 7 && v <= 14), speeds.map(v => v.toFixed(1)).join(', ') + ' years a cell');
  const t0 = strip(n); t0.f.cover.fill(0);
  for (let y = 0; y < n; y++) t0.f.cover[y * n + 10] = 1;
  for (let y = 0; y < n; y++) { t0.soil.depth[y * n + 11] = 0; }
  const lake = new Float32Array(n * n); for (let y = 0; y < n; y++) lake[y * n + 9] = F.drownDepth() * 2;
  for (let y = 0; y < 5; y++) F.yearForest(t0.f, t0.soil, t0.height, lake, 1, y);
  let onRock = 0, inLake = 0, seededUp = 0;
  for (let y = 0; y < n; y++) { onRock += t0.f.cover[y * n + 11]; inLake += t0.f.cover[y * n + 9]; }
  for (let x = 0; x < n; x++) seededUp += t0.f.cover[x] > 0 ? 1 : 0;
  check('a wood seeds only onto soil: not bare rock, not under a lake', onRock === 0 && inLake === 0, `${onRock} ${inLake}`);
  const t1 = strip(n); t1.f.cover[24 * n + 24] = 1;
  for (let y = 0; y < 8; y++) F.yearForest(t1.f, t1.soil, t1.height, null, 1, y);
  const seededN = [24 * n + 25, 24 * n + 23, 25 * n + 24, 23 * n + 24].filter(i => t1.f.cover[i] > 0).length;
  check('a lone tree seeds its 4 neighbours, as saplings (age 0)', seededN >= 3 && [24 * n + 25, 23 * n + 24].every(i => !t1.f.cover[i] || (Math.abs(t1.f.cover[i] - C.FOREST_SAPLING) < 1e-6 && t1.f.age[i] === 0)) && t1.f.cover[22 * n + 22] === 0, `${seededN}`);
  const t2 = strip(n); t2.f.cover[24 * n + 24] = C.FOREST_SEED_COVER * 0.9;
  for (let y = 0; y < 20; y++) F.yearForest(t2.f, t2.soil, t2.height, null, 1, y);
  check('a stand below FOREST_SEED_COVER does not seed', sum(t2.f.cover) === Math.fround(C.FOREST_SEED_COVER * 0.9));

  // § the same for any batching and the same seed, and a different seed differs
  const valley = (seed, batches) => {
    const tn = makeTerrain(seed, 48), w = makeWater(48, seed), s = S.makeSoil(tn.height, 48), f = F.makeForest(48);
    for (let i = 0; i < f.cover.length; i++) if (s.depth[i] >= C.SOIL_BARE && i % 7 === 0) f.cover[i] = 0.9;
    const steps = 4 * C.WATER_STEPS_PER_SEASON * 4;
    for (let done = 0, k = 0; done < steps; k++) { const m = Math.min(batches[k % batches.length], steps - done); advanceWater(w, tn.height, m, true, s, f); done += m; }
    return { f, s, h: tn.height };
  };
  const a = valley(2, [480]), b = valley(2, [1, 7, 29, 120]), c = valley(5, [480]);
  const same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
  check('spread is the same for any batching (4 years, 48² valley)', same(a.f.cover, b.f.cover) && same(a.f.age, b.f.age) && same(a.s.depth, b.s.depth) && (a.f.seeded || 0) > 0, `${a.f.seeded}`);
  check('spread is the same for the same seed, and differs for another', same(a.f.cover, valley(2, [480]).f.cover) && !same(a.f.cover.slice(0, 2304), c.f.cover.slice(0, 2304)));

  // § age and death: a closed wood planted at once falls in gaps after FOREST_OLD and renews in patches
  const o = strip(16); o.f.cover.fill(1);
  let before = 0, maxAge = 0, spreadAt = [], sawOld = false, sawGrown = false;
  for (let y = 0; y < 400; y++) {
    year(o.f, o.soil, o.height, null, 1, y);
    if (y === C.FOREST_OLD - 2) before = sum(o.f.dead);
    for (const v of o.f.age) maxAge = Math.max(maxAge, v);
    if (y >= 300) { const ages = Array.from(o.f.age); sawOld = sawOld || ages.some(v => ageStep(v) === 2); sawGrown = sawGrown || ages.some(v => ageStep(v) === 1); spreadAt.push(Math.max(...o.f.cover) - Math.min(...o.f.cover)); }
  }
  check('no deadwood before FOREST_OLD; old stands fall and leave deadwood', before === 0 && o.f.died > 0 && sum(o.f.dead) > 0, `${before} ${o.f.died}`);
  check('an old wood renews in patches: old and grown stands side by side, cover uneven', sawOld && sawGrown && spreadAt.every(v => v > 0.2), `${Math.min(...spreadAt).toFixed(2)}`);
  check('the wood stays a wood (mean cover over 0.7 after 400 years)', sum(o.f.cover) / 256 > 0.7, `${(sum(o.f.cover) / 256).toFixed(2)}`);
  check('ages stay under 255 years (saved in a byte)', maxAge < 255, `${maxAge.toFixed(0)}`);

  // § deadwood rots into soil, kept exactly: what leaves the deadwood is the soil (and the land) gained
  const r = strip(4); r.f.dead.fill(0.004); const d0 = sum(r.soil.depth), h0 = sum(r.height);
  for (let y = 0; y < 20; y++) F.yearForest(r.f, r.soil, r.height, null, 1, y);
  const gone = 0.004 * 16 - sum(r.f.dead), gained = sum(r.soil.depth) - d0;
  check('deadwood rots into soil at FOREST_ROT a year', Math.abs(sum(r.f.dead) - 0.004 * 16 * (1 - C.FOREST_ROT) ** 20) < 1e-6, `${sum(r.f.dead)}`);
  check('rotting is kept exactly: soil and land gain what the deadwood loses', Math.abs(gone - gained) < 1e-6 && Math.abs(sum(r.height) - h0 - gained) < 1e-4, `${gone} ${gained}`);

  // § a novice bot: random planting and shaping on a small valley for 40 years; everything stays sound
  const tn = makeTerrain(7, 64), wn = makeWater(64, 7), sn = S.makeSoil(tn.height, 64), fn = F.makeForest(64);
  let rs = 99; const rnd = () => (rs = (rs * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let y = 0; y < 40; y++) {
    if (y < 10) for (let k = 0; k < 3; k++) F.plantDab(fn, sn.depth, wn.depth, rnd() * 64, rnd() * 64, 3 + rnd() * 10, rnd() * 2);
    if (rnd() < 0.2) { applyBrush(tn, rnd() * 64, rnd() * 64, 4 + rnd() * 8, (rnd() - 0.5) * 0.3); S.fitSoil(sn, tn.height); }
    advanceWater(wn, tn.height, 4 * C.WATER_STEPS_PER_SEASON, true, sn, fn);
  }
  check('novice bot: 40 years of planting and shaping, the woods spread and stay sound',
    fn.cover.every(v => v >= 0 && v <= 1 && Number.isFinite(v)) && fn.dead.every(v => v >= 0 && Number.isFinite(v)) && fn.age.every(v => v >= 0 && v < 255) && sn.depth.every((v, i) => v >= 0 && Number.isFinite(v)) && fn.seeded > 0,
    JSON.stringify({ ...F.forestShares(fn), seeded: fn.seeded }));

  // § the Forest sheet: three greens by age, deadwood hatched, rock grey, water blue, the rest pale (clear)
  const m = 6, sf = F.makeForest(m), img = { data: new Uint8ClampedArray(m * m * 4) }, sd = new Float32Array(m * m).fill(C.SOIL_DEEP), wd = new Float32Array(m * m);
  sf.cover[0] = 0.8; sf.age[0] = 5; sf.cover[1] = 0.8; sf.age[1] = 60; sf.cover[2] = 0.8; sf.age[2] = 150;
  sf.dead[m * 2 + 1] = 0.002; sd[m * 3 + 3] = 0; wd[m * 5 + 5] = 0.05;
  renderForestSheet(img, m, sf, sd, wd);
  const px = i => Array.from(img.data.slice(i * 4, i * 4 + 4));
  const g = [0, 1, 2].map(px);
  check('Forest sheet: young, grown and old are three greens, darker with age', g.every(p => p[1] > p[0] && p[1] > p[2] && p[3] > 0) && g[0][1] > g[1][1] && g[1][1] > g[2][1], JSON.stringify(g));
  check('Forest sheet: deadwood hatched brown, rock grey, water blue, bare soil left pale', px(m * 2 + 1)[0] > px(m * 2 + 1)[2] && px(m * 3 + 3)[3] > 0 && px(m * 5 + 5)[2] > px(m * 5 + 5)[0] && px(m * 4 + 4)[3] === 0);
  const box = { data: new Uint8ClampedArray(m * m * 4).fill(7) }; renderForestSheet(box, m, sf, sd, wd, { x0: 0, y0: 0, x1: 1, y1: 0 });
  check('Forest sheet: a box repaints only its cells', box.data[3] > 7 && box.data[2 * 4 + 3] === 7);

  // § browser at phone size
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1');
    await page.waitForFunction(() => window.__ws && window.__ws.link && window.__ws.water, null, { timeout: 10000 });
    // 390 px: the compact bar's one sheet button steps map → water → soil → forest (D-113)
    const btn = page.locator('#sheet-step'), bb = await btn.boundingBox();
    check('the sheet button is a 44 px target', bb && bb.width >= 44 && bb.height >= 44, bb && `${bb.width}×${bb.height}`);
    for (let i = 0; i < 3; i++) await btn.tap();
    await page.waitForTimeout(200);
    check('stepping the sheet button to Forest shows the Forest sheet', (await page.evaluate(() => [window.__ws.sheet, document.querySelector('[data-sheet="forest"]').getAttribute('aria-pressed')].join())) === 'forest,true');
    // Pause, then plant where the soil is deepest: the sheet greens there at once.
    await page.evaluate(() => { window.__ws.game.clock.paused = true; });
    await page.keyboard.press('p');
    const spot = await page.evaluate(() => {
      const w = window.__ws, n = w.terrain.size, d = w.soil.depth, wd = w.water.depth;
      let best = -1; for (let i = 0; i < d.length; i++) { const x = i % n, y = (i - x) / n; if (x > 40 && x < n - 40 && y > 40 && y < n - 40 && wd[i] < 0.001 && (best < 0 || d[i] > d[best])) best = i; }
      const x = best % n, y = (best - x) / n, k = w.view.side / n;
      return { px: w.view.x + (x + 0.5) * k, py: w.view.y + (y + 0.5) * k };
    });
    const at = () => page.evaluate(s => { const c = document.getElementById('map'), d = c.width / innerWidth, p = c.getContext('2d').getImageData(Math.round(s.px * d) + 3, Math.round(s.py * d) + 3, 1, 1).data; return [p[0], p[1], p[2]]; }, spot);
    const p0 = await at();
    await page.mouse.move(spot.px, spot.py); await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up(); await page.waitForTimeout(300);
    const p1 = await at();
    check('Forest sheet: planting (paused) greens the sheet at once', p1[1] - p1[0] > p0[1] - p0[0] + 5, `${p0} → ${p1}`);
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-forest2-390.png') });
    await page.keyboard.press('f'); await page.waitForTimeout(100);
    const back = await page.evaluate(() => window.__ws.sheet);
    await page.keyboard.press('F'); await page.waitForTimeout(100);
    check('F goes back to the map, and again to the Forest sheet', back === 'map' && (await page.evaluate(() => window.__ws.sheet)) === 'forest');
    await page.keyboard.press('s'); await page.waitForTimeout(100);
    check('one sheet at a time: S swaps the Forest sheet for the Soil sheet', (await page.evaluate(() => [window.__ws.sheet, document.querySelector('[data-sheet="forest"]').getAttribute('aria-pressed')].join())) === 'soil,false');
    check('forest 2: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
