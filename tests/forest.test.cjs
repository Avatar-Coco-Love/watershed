// Forest 1 (Build 17, spec docs/systems/forest.md): the Plant brush takes on soil, not rock or open water; trees grow
// logistically, slower on thin, dry soil; roots hold the soil and shade keeps it moist; open water drowns them into
// deadwood; the Worker plants the same dabs; saved as format 4 (a format-3 save loads bare); in the browser, the
// Plant button and P plant saplings whose cover survives a reload.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const F = await import('../src/sim/forest.js');
  const S = await import('../src/sim/soil.js');
  const { makeWater, advanceWater } = await import('../src/sim/water.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const { makeSave, readSave, UPGRADES } = await import('../src/sim/save.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { findMarks, markSpacing } = await import('../src/render/forest.js');
  const sum = a => a.reduce((s, v) => s + v, 0);
  const closed = { bottom: false, top: false, left: false, right: false };

  // § planting: soil on the left half, bare rock on the right, a lake in one corner
  const n = 32, soilD = new Float32Array(n * n).map((_, i) => i % n < 16 ? C.SOIL_DEEP : 0), lake = new Float32Array(n * n);
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) lake[y * n + x] = 0.05;
  const f = F.makeForest(n);
  F.plantDab(f, soilD, lake, 8, 16, 6, 1); F.plantDab(f, soilD, lake, 24, 16, 6, 1); F.plantDab(f, soilD, lake, 3, 3, 4, 1);
  check('planting takes on soil: saplings at the brush centre', Math.abs(f.cover[16 * n + 8] - C.FOREST_SAPLING) < 1e-6, `${f.cover[16 * n + 8]}`);
  check('planting does nothing on bare rock or under a lake', f.cover[16 * n + 24] === 0 && f.cover[3 * n + 3] === 0);
  check('the brush is soft: less at its edge, nothing outside it', f.cover[16 * n + 13] > 0 && f.cover[16 * n + 13] < f.cover[16 * n + 8] && f.cover[16 * n + 15] === 0);
  const g = F.makeForest(n); g.cover[0] = 0.05; g.age[0] = 40; F.plantDab(g, soilD, null, 0, 0, 3, 1);
  check('planting under an old stand mixes in young trees (age is cover-weighted)', Math.abs(g.age[0] - 40 * 0.05 / C.FOREST_SAPLING) < 1e-4, `${g.age[0]}`);
  const h = F.makeForest(n); h.cover[0] = 0.5; F.plantDab(h, soilD, null, 0, 0, 3, 1);
  check('planting never thins a wood that is past a sapling', h.cover[0] === 0.5);

  // § growth (Q-019 a): a sapling closes its canopy (0.9) in ~30 years on deep soil, slower on thin or dry soil
  const grow = (depth, shade) => {
    const t = F.makeForest(1), soil = { depth: Float32Array.of(depth), moist: new Float32Array(1) }; t.cover[0] = C.FOREST_SAPLING;
    let years = 0, last = 0, logistic = true;
    while (t.cover[0] < 0.9 && years < 300) {
      for (let s = 0; s < 4; s++) { soil.moist[0] = shade ? C.FOREST_SHADE * t.cover[0] : 0; F.stepForest(t, soil, null); }
      const gain = t.cover[0] - last; last = t.cover[0]; years++;
      if (t.cover[0] > 0.6 && gain > 0.1) logistic = false;
    }
    return { years, logistic, age: t.age[0] };
  };
  const deep = grow(C.SOIL_DEEP * 2, true), thin = grow(C.SOIL_BARE * 2, true), dry = grow(C.SOIL_DEEP * 2, false);
  check('a sapling closes its canopy in 25 to 35 years on deep soil (Q-019 a)', deep.years >= 25 && deep.years <= 35, `${deep.years} years`);
  check('growth is slower on thin soil and on dry ground', thin.years > deep.years * 1.5 && dry.years > deep.years, `deep ${deep.years}, thin ${thin.years}, dry ${dry.years}`);
  check('a stand ages a year a year', Math.abs(deep.age - deep.years) < 1e-3, `${deep.age}`);
  const rock = F.makeForest(1); rock.cover[0] = 0.3; F.stepForest(rock, { depth: Float32Array.of(0), moist: Float32Array.of(1) }, null);
  check('trees on bare rock do not grow', rock.cover[0] === Math.fround(0.3));

  // § drowning: a season under open water kills FOREST_DROWN of the cover; what dies is deadwood, kept exactly
  const dw = F.makeForest(1); dw.cover[0] = 0.8;
  const wet = Float32Array.of(F.drownDepth() * 2), ss = { depth: Float32Array.of(C.SOIL_DEEP), moist: Float32Array.of(1) };
  for (let s = 0; s < 12; s++) F.stepForest(dw, ss, wet);
  check('a lake drowns a wood within a few years', dw.cover[0] < 0.05, `${dw.cover[0]}`);
  check('drowned trees become deadwood, kept exactly', Math.abs(dw.dead[0] - (0.8 - dw.cover[0]) * C.FOREST_WOOD) < 1e-7 && dw.dead[0] > 0, `${dw.dead[0]}`);

  // § roots and shade (soil.js reads the cover)
  const slope = () => { const a = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[y * n + x] = 0.2 + Math.max(0, 16 - x) * 0.01; return a; };
  const hb = slope(), sb = S.makeSoil(hb, n), hw = slope(), sw = S.makeSoil(hw, n), full = new Float32Array(n * n).fill(1), drySoil = new Float32Array(n * n);
  const top0 = sb.depth[10 * n];
  for (let k = 0; k < 20; k++) { S.stepWash(sb, hb, drySoil, 1, C.SOIL_WASH_EVERY, closed); S.stepWash(sw, hw, drySoil, 1, C.SOIL_WASH_EVERY, closed, full); }
  const lossB = top0 - sb.depth[10 * n], lossW = top0 - sw.depth[10 * n]; // the top of the slope: no soil comes in
  check('roots hold the soil: a closed canopy loses about a tenth of a bare slope\'s soil', lossB > 0 && lossW > 0 && lossW < lossB * 0.15, `bare −${lossB.toExponential(2)}, wooded −${lossW.toExponential(2)}`);
  check('washing under trees still keeps soil exactly', Math.abs(sum(sw.depth) - sum(S.makeSoil(slope(), n).depth)) < 1e-4);
  check('shade keeps a dry forest floor moist', Math.abs(sw.moist[10 * n + 4] - C.FOREST_SHADE) < 1e-3 && sb.moist[10 * n + 4] === 0, `${sw.moist[10 * n + 4]}`);

  // § a valley over 90 years (seeds 1 to 3): planted from end to end, it keeps more soil, and less of it is bare rock. 30 years until
  // the land wore about 3 times slower (D-325): at Year 30 the woods keep more soil, but the bare valley has hardly any more rock yet
  const years = (seed, planted, nYears = 90) => {
    const t = makeTerrain(seed, 64), w = makeWater(64, seed), so = S.makeSoil(t.height, 64), fo = F.makeForest(64);
    if (planted) F.plantDab(fo, so.depth, null, 32, 32, 64, 1);
    advanceWater(w, t.height, 120 * nYears, true, so, fo);
    return { soil: sum(so.depth), bare: S.soilShares(so).bare, fo, t, so };
  };
  const rows = [1, 2, 3].map(s => ({ b: years(s, false), w: years(s, true) }));
  check('over 90 years a wooded valley keeps more soil than a bare one (seeds 1 to 3)', rows.every(r => r.w.soil > r.b.soil && r.w.bare < r.b.bare),
    rows.map(r => `${(r.b.bare * 100).toFixed(1)}% → ${(r.w.bare * 100).toFixed(1)}% bare`).join(', '));
  const wood = rows[0].w.fo;
  check('...and its trees grew from saplings toward a closed canopy', F.forestShares(wood).mean > 0.3 && wood.cover.every(c => c >= 0 && c <= 1 && Number.isFinite(c)),
    JSON.stringify(F.forestShares(wood)));
  // The same steps in any batches give the same trees.
  const batch = sizes => { const t = makeTerrain(2, 64), w = makeWater(64, 2), so = S.makeSoil(t.height, 64), fo = F.makeForest(64); F.plantDab(fo, so.depth, null, 32, 32, 40, 1); for (const b of sizes) advanceWater(w, t.height, b, true, so, fo); return fo; };
  const ba = batch([480]), bb = batch([7, 113, 1, 119, 240]);
  check('the same steps in any batches give the same trees', ba.cover.every((v, i) => v === bb.cover[i]) && ba.age.every((v, i) => v === bb.age[i]));

  // § the Worker plants the dabs it is sent and sends the trees back once a season
  const host = makeWaterHost(), tw = new Float32Array(32 * 32).fill(0.3); // flat ground: soil everywhere
  host({ type: 'init', size: 32, seed: 3, height: tw, steps: 0 });
  host({ type: 'plant', dabs: [[16, 16, 8, 1]], seq: 1 });
  const r1 = host({ type: 'steps', n: 30 });
  check('the Worker plants a stroke\'s dabs and sends the trees back once a season', !!r1.cover && r1.cover[16 * 32 + 16] > 0 && r1.seq === 1 && !!r1.age && !!r1.dead);
  check('between seasons its replies carry no trees', host({ type: 'steps', n: 5 }).cover === null);

  // § save: format 4 keeps the trees; a format-3 save loads bare; broken trees are dropped, the land still loads
  const ts = makeTerrain(7), so7 = S.makeSoil(ts.height, ts.size), fo7 = F.makeForest(ts.size), clock = makeClock();
  F.plantDab(fo7, so7.depth, null, 128, 128, 40, 1); for (let i = 0; i < fo7.cover.length; i += 7) { fo7.age[i] = i % 14 ? 37.25 : 37.75; fo7.dead[i] = 0.001; }
  const text = makeSave(ts, clock, null, so7.depth, fo7), back = readSave(text);
  let wc = 0, wa = 0, wd = 0;
  if (back.forest) for (let i = 0; i < fo7.cover.length; i++) { wc = Math.max(wc, Math.abs(back.forest.cover[i] - fo7.cover[i])); wa = Math.max(wa, Math.abs(back.forest.age[i] - Math.round(fo7.age[i]))); wd = Math.max(wd, Math.abs(back.forest.dead[i] - fo7.dead[i])); }
  check('a save round-trips the trees (cover within 1/255, age to the nearest year (B-005), deadwood within 1e-5)', !back.error && !!back.forest && wc <= 0.5 / 255 + 1e-6 && wa === 0 && wd < 1e-5, back.error || `${wc} ${wa} ${wd}`);
  check('the trees, their scars and the wetlands add about 615 KB at most to a 256² save (16-bit ages, Build 101)', text.length - makeSave(ts, clock, null, so7.depth).length < 630000, `${text.length - makeSave(ts, clock, null, so7.depth).length}`);
  const v3 = JSON.parse(makeSave(ts, clock, null, so7.depth)); v3.format = 3; delete v3.forest;
  const up = readSave(JSON.stringify(v3));
  check('a format-3 save (before trees) loads, with no trees', C.SAVE_FORMAT >= 4 && !!UPGRADES[3] && !up.error && up.forest === null && !!up.soil, up.error);
  check('broken trees are dropped, the land still loads', (o => !o.error && o.forest === null)(readSave(JSON.stringify({ ...JSON.parse(text), forest: { cover: '!!!', age: 'x', dead: 'y' } }))));

  // § a novice bot: random Plant strokes and land strokes on a small valley for 10 years; everything stays sound
  const { applyBrush } = await import('../src/sim/terrain.js');
  const tn = makeTerrain(4, 64), wn = makeWater(64, 4), sn = S.makeSoil(tn.height, 64), fn = F.makeForest(64);
  let r = 4242; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let y = 0; y < 40; y++) {
    for (let k = 0; k < 3; k++) F.plantDab(fn, sn.depth, wn.depth, rnd() * 64, rnd() * 64, 3 + rnd() * 10, rnd() * 2);
    if (rnd() < 0.3) { applyBrush(tn, rnd() * 64, rnd() * 64, 4 + rnd() * 8, (rnd() - 0.5) * 0.3); S.fitSoil(sn, tn.height); }
    advanceWater(wn, tn.height, 30, true, sn, fn);
  }
  check('novice bot: 10 years of random planting and shaping, trees and soil stay sound',
    fn.cover.every(c => c >= 0 && c <= 1 && Number.isFinite(c)) && fn.dead.every(d => d >= 0 && Number.isFinite(d)) && sn.depth.every((d, i) => d >= 0 && d <= tn.height[i] + 1e-6) && F.forestShares(fn).wooded > 0,
    JSON.stringify(F.forestShares(fn)));

  // § tree marks: every square with trees shows one, bigger where the cover is higher (Build 113), none below FOREST_MARK_MIN or on open water, fixed as the view pans
  const fm = F.makeForest(64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) fm.cover[y * 64 + x] = x < 16 ? 0.05 : x < 32 ? 0.3 : 1;
  const view = { x: 0, y: 0, side: 640 }, marks = findMarks(fm, null, view, 0, 0, 640, 640);
  const band = (a, b) => { let c = 0; for (let i = 0; i < marks.length; i += 2) if (marks[i] >= a * 10 && marks[i] < b * 10) c++; return c; };
  check('tree marks: none below 0.1 cover, one in every young cell and every square of a closed wood (half a cell a side here)', band(0, 16) === 0 && band(16, 32) === 16 * 64 && band(32, 64) === 32 * 64 * 4, `${band(0, 16)} / ${band(16, 32)} / ${band(32, 64)}`);
  const lakeW = new Float32Array(64 * 64).fill(C.WATER_SHOW * 2);
  check('no tree marks on open water', findMarks(fm, lakeW, view, 0, 0, 640, 640).length === 0);
  const moved = findMarks(fm, null, { x: 37, y: -11, side: 640 }, 0, 0, 640, 640), here = new Set();
  for (let i = 0; i < marks.length; i += 2) here.add(`${(marks[i] + 37).toFixed(2)},${(marks[i + 1] - 11).toFixed(2)}`);
  let same = 0; for (let i = 0; i < moved.length; i += 2) if (here.has(`${moved[i].toFixed(2)},${moved[i + 1].toFixed(2)}`)) same++;
  check('tree marks hold still as the view pans', same > moved.length / 2 * 0.9, `${same} of ${moved.length / 2}`);
  check('tree marks stay about FOREST_MARK_PX apart on screen at any zoom', [0.5, 1.44, 4, 17].every(k => { const px = markSpacing(k) * k; return px >= C.FOREST_MARK_PX / 1.5 || markSpacing(k) === 0.25; }));

  // § browser at phone size
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    // An old valley (format 3, before trees) is waiting in storage: it loads with its soil and no trees.
    const tOld = makeTerrain(6), old = JSON.parse(makeSave(tOld, Object.assign(makeClock(), { seasons: 8 }), null, S.makeSoil(tOld.height, tOld.size).depth)); old.format = 3; delete old.forest;
    await ctx.addInitScript(t => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('watershed.valley', t); } }, JSON.stringify(old));
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url);
    await page.waitForFunction(() => window.__ws && window.__ws.link, null, { timeout: 10000 });
    const o = await page.evaluate(() => ({ seed: window.__ws.seed, resumed: window.__ws.game.resumed, trees: window.__ws.forest.cover.reduce((a, b) => a + b, 0) }));
    check('browser: a save from 0.2.16 loads with no trees', o.seed === 6 && o.resumed && o.trees === 0, JSON.stringify(o));
    const btn = page.locator('[data-tool="plant"]'), box = await btn.boundingBox();
    check('the Plant button is a 44 px target', box && box.width >= 44 && box.height >= 44, box && `${box.width}×${box.height}`);
    const bar = await page.locator('#bar').boundingBox(), v = await page.evaluate(() => window.__ws.view);
    check('the tool bar stays below the map at 390×844', bar && bar.y >= v.y + v.side, `bar top ${bar && bar.y}, map bottom ${v.y + v.side}`);
    await btn.tap();
    check('tapping Plant picks the Plant tool', (await page.evaluate(() => [window.__ws.game.tool, document.querySelector('[data-tool="plant"]').getAttribute('aria-pressed')].join())) === 'plant,true');
    await page.keyboard.press('r'); const rKey = await page.evaluate(() => window.__ws.game.tool);
    await page.keyboard.press('p');
    check('P picks the Plant tool (R back to Raise)', rKey === 'raise' && (await page.evaluate(() => window.__ws.game.tool)) === 'plant');
    // Hold the brush on the soil where it is deepest: saplings take there, and the land does not move.
    const spot = await page.evaluate(() => {
      const w = window.__ws, n = w.terrain.size, d = w.soil.depth, wd = w.water ? w.water.depth : null;
      let best = -1; for (let i = 0; i < d.length; i++) { const x = i % n, y = (i - x) / n; if (x > 30 && x < n - 30 && y > 30 && y < n - 30 && (!wd || wd[i] < 0.001) && (best < 0 || d[i] > d[best])) best = i; }
      const x = best % n, y = (best - x) / n, k = w.view.side / n;
      return { i: best, px: w.view.x + (x + 0.5) * k, py: w.view.y + (y + 0.5) * k, land: Array.from(w.terrain.height.slice(best - 3, best + 4)) };
    });
    await page.mouse.move(spot.px, spot.py); await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up(); await page.waitForTimeout(200);
    const after = await page.evaluate(i => ({ c: window.__ws.forest.cover[i], land: Array.from(window.__ws.terrain.height.slice(i - 3, i + 4)), seq: window.__ws.link.seq }), spot.i);
    check('browser: holding Plant on soil plants saplings and leaves the land alone', Math.abs(after.c - C.FOREST_SAPLING) < 1e-3 && after.land.every((h, k) => h === spot.land[k]) && after.seq >= 1, JSON.stringify({ c: after.c, seq: after.seq }));
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-forest-390.png') });
    // The Worker grows them: a season later the trees come back from it, still there.
    await page.evaluate(() => { window.__ws.game.clock.seasons += 1; });
    await page.waitForFunction(() => window.__ws.link.last && window.__ws.link.last.cover, null, { timeout: 20000 });
    await page.waitForTimeout(800);
    const grown = await page.evaluate(i => window.__ws.forest.cover[i], spot.i);
    check('browser: the Worker grows the planted saplings', grown >= C.FOREST_SAPLING - 1e-3, `${grown}`);
    // The trees are saved and come back after a reload.
    await page.evaluate(() => { window.__ws.game.clock.paused = true; }); await page.waitForTimeout(500);
    const c1 = await page.evaluate(() => { window.__ws.save(); return Array.from(window.__ws.forest.cover); });
    await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.forest, null, { timeout: 10000 });
    const c2 = await page.evaluate(() => Array.from(window.__ws.forest.cover));
    check('browser: the trees come back after a reload', c1.some(c => c > 0) && c2.length === c1.length && c1.every((c, i) => Math.abs(c - c2[i]) <= 0.5 / 255 + 1e-6));
    check('forest: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
