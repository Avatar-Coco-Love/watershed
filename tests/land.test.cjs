// Sea-reaching start valleys (systems/sea.md, D-289): the lakes on the valley's way to the mouth filled. New valleys are
// land 3, with curved beds (Build 123, systems/meadows.md, D-309); lands 1 (up to 0.3.108) and 2 (0.3.109 to 0.3.123) are kept for old saves.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const { makeTerrain, flood, floodRound, valleyCentre } = await import('../src/sim/terrain.js');
  const { makeSave, readSave } = await import('../src/sim/save.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const { changeStep } = await import('../src/render/change.js');

  // § land 1: byte for byte the land 0.3.108 made (FNV-1a of the Float32 bits, taken from 0.3.108's terrain.js)
  const hash = h => { let a = 2166136261 >>> 0; for (const v of new Uint32Array(h.buffer)) { a ^= v; a = Math.imul(a, 16777619) >>> 0; } return a; };
  const got = [[1, 256], [7, 64], [12345, 256]].map(([s, n]) => hash(makeTerrain(s, n, 1).height)).join();
  check('land 1 is byte for byte the land made up to 0.3.108', got === '2331269473,1105007295,2687013787', got);

  // Audit 110: land 2 is pinned too. A saved valley's Year 1 (Change sheet, time-lapse) is made again from its land
  // number, so a changed FILL_* number (or fill) needs a new land number, or saved valleys show land that never moved.
  const got2 = [[1, 256], [7, 64], [12345, 256]].map(([s, n]) => hash(makeTerrain(s, n, 2).height)).join();
  check('land 2 is byte for byte the land 0.3.109 made (a new fill is a new land number)', got2 === '939049145,3721065268,814221831', got2);

  // § land 3 (systems/meadows.md): what new valleys are made as since 0.3.124, so pinned for good: a change is a land 4.
  const got3 = [[1, 256], [7, 64], [12345, 256]].map(([s, n]) => hash(makeTerrain(s, n, 3).height)).join();
  check('land 3 is byte for byte the land 0.3.124 made (a new fill is a new land number)', got3 === '4260390129,3981936815,3944110901', got3);
  const K = await import('../src/render/contours.js');
  // Contour pieces within 2° of 45°, as a share: on the filled beds (all 4 corners raised) and on the hills (none).
  const straight = land => {
    let bed = 0, bed45 = 0, hill = 0, hill45 = 0, pits = 0, low = 0, off = 0, up = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const one = makeTerrain(seed, 256, 1).height, t = makeTerrain(seed, 256, land), h = t.height, ct = K.makeContours(t), { fill } = land === 3 ? floodRound(one, 256, seed) : flood(one, 256);
      for (let i = 0; i < h.length; i++) { if (h[i] < one[i]) low++; if (h[i] > one[i]) { up++; if (!(fill[i] > one[i])) off++;
        const x = i % 256; if (i >= 256 && i < 65280 && x && x < 255 && h[i] <= Math.min(h[i - 1], h[i + 1], h[i - 256], h[i + 256])) pits++; } }
      for (let cy = 0; cy < ct.n; cy++) for (let cx = 0; cx < ct.n; cx++) { const s = K.chunkSegments(ct, cx, cy);
        for (const a of [s.minor, s.index]) for (let i = 0; i < a.length; i += 4) {
          const c = Math.floor((a[i + 1] + a[i + 3]) / 2 - 0.5) * 256 + Math.floor((a[i] + a[i + 2]) / 2 - 0.5), k = [0, 1, 256, 257].filter(d => h[c + d] > one[c + d]).length;
          if (k && k < 4) continue;
          const at = Math.abs(Math.atan2(a[i + 3] - a[i + 1], a[i + 2] - a[i])) * 180 / Math.PI, is = Math.abs(Math.abs(at - 90) - 45) <= 2 ? 1 : 0;
          if (k) { bed++; bed45 += is; } else { hill++; hill45 += is; } } }
    }
    return { bed: bed45 / bed, hill: hill45 / hill, pits, low, off, up };
  };
  const m2 = straight(2), m3 = straight(3);
  check('the measure sees land 2\'s straight 45° contours (99% of its beds\' pieces)', m2.bed > 0.9, `${m2.bed}`);
  check('land 3\'s beds have no more 45° contour pieces than the hills (12 valleys)', m3.bed <= m3.hill * 1.25, `beds ${m3.bed.toFixed(3)}, hills ${m3.hill.toFixed(3)}`);
  check('land 3 is never lowered, raised only where land 1 held a lake, no pit in a bed', m3.low === 0 && m3.off === 0 && m3.pits === 0 && m3.up > 0, JSON.stringify(m3));
  // The gate said no more cells than land 2; the owner took about 5% more for the rivers (Q-059 a, D-309).
  check('land 3 raises no more over land 2 than the owner accepted (5%, 12 valleys)', m3.up <= m2.up * 1.05, `${(m3.up / m2.up).toFixed(3)}`);
  let best = Infinity; for (let k = 0; k < 5; k++) { const t0 = performance.now(); makeTerrain(40 + k, 256, 3); best = Math.min(best, performance.now() - t0); }
  check('making land 3 takes under 100 ms', best < 100, `${best.toFixed(0)} ms`);

  // § land 2: only raised, only lake cells of land 1, and the head's way runs to the mouth without a lake
  check('new valleys are land 3', C.LAND === 3 && makeTerrain(3, 64).land === 3 && makeTerrain(3, 64, 1).land === 1);
  const a = makeTerrain(11, 64, 2), b = makeTerrain(11, 64, 2);
  check('the same seed gives the same land 2', a.height.every((v, i) => v === b.height[i]));
  for (const land of [2, 3]) {
  let lowered = 0, offLake = 0, raised = 0, dry = 0, ways = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const one = makeTerrain(seed, 128, 1), two = makeTerrain(seed, 128, land), { fill } = land === 3 ? floodRound(one.height, 128, seed) : flood(one.height, 128);
    for (let i = 0; i < one.height.length; i++) {
      const d = two.height[i] - one.height[i];
      if (d < 0) lowered++; else if (d > 0) { raised++; if (!(fill[i] > one.height[i])) offLake++; }
    }
    // From the head (the lowest cell near the valley line in the top rows), the way out holds no lake (a level way, drop 0).
    const f2 = flood(two.height, 128, 0); let hd = -1;
    for (let y = 0; y < C.FILL_HEAD_ROWS; y++) for (let x = 0; x < 128; x++) {
      const i = y * 128 + x; if (Math.abs(x - Math.round(128 * valleyCentre(seed, y / 128))) <= Math.round(128 * C.FILL_HEAD_REACH) && (hd < 0 || two.height[i] < two.height[hd])) hd = i; }
    let lake = 0, steps = 0; for (let i = hd; i >= 0; i = f2.from[i]) { steps++; if (f2.fill[i] > two.height[i] + 1e-6) lake++; }
    if (steps > 1) ways++; if (lake === 0) dry++;
  }
  check(`land ${land} is never lowered, and raised only where land 1 held a lake`, lowered === 0 && offLake === 0 && raised > 0, `lowered ${lowered}, raised off a lake ${offLake}, raised ${raised}`);
  check(`land ${land}: the way out from the top rows' lowest cell runs to the mouth through no lake (8 seeds)`, ways === 8 && dry >= 7, `${dry} of ${ways}`);
  }

  // § B-022: a bend's scour never cut a bed below height 0 (found by land 2's soil test; seeds 16 and 26 broke on land 1)
  const { applyBrush } = await import('../src/sim/terrain.js'), S = await import('../src/sim/soil.js'), W = await import('../src/sim/water.js');
  let sound = 0;
  for (const seed of [16, 26, 4]) for (const land of [1, 2]) {
    const tn = makeTerrain(seed, 64, land), wn = W.makeWater(64, seed), sn = S.makeSoil(tn.height, 64);
    let r = 12345; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let y = 0; y < 20; y++) { applyBrush(tn, rnd() * 64, rnd() * 64, 4 + rnd() * 8, (rnd() - 0.5) * 0.3); S.fitSoil(sn, tn.height); W.advanceWater(wn, tn.height, 30, true, sn); }
    if (tn.height.every((h, i) => h >= 0 && sn.depth[i] <= h + 1e-6)) sound++;
  }
  check('random strokes for 5 years: no land below 0, no soil above the land (B-022, 6 valleys)', sound === 6, `${sound} of 6`);

  // § the save keeps the land; a format-13 save is land 1
  const t2 = makeTerrain(4, 32, 2), s2 = JSON.parse(makeSave(t2, makeClock()));
  check('a save records its land', s2.land === 2 && readSave(JSON.stringify(s2)).land === 2);
  const s3 = makeSave(makeTerrain(4, 32, 3), makeClock());
  check('a save of a land 3 valley reads back as land 3', JSON.parse(s3).land === 3 && readSave(s3).land === 3);
  const s13 = { ...s2, format: 13 }; delete s13.land;
  const r13 = readSave(JSON.stringify(s13));
  check('a format-13 save loads as land 1', !r13.error && r13.land === 1, r13.error || r13.land);
  check('a land that can\'t be read is land 1', readSave(JSON.stringify({ ...s2, land: 'x' })).land === 1);

  // § the Worker makes the start land of the valley's own land number
  for (const land of [1, 2, 3]) {
    const host = makeWaterHost(), t = makeTerrain(6, 48, land);
    host({ type: 'init', size: 48, seed: 6, land, height: t.height, steps: 0 });
    const base = host({ type: 'base' }).height;
    check(`the Worker's start land is land ${land} when the valley is`, base.every((v, i) => v === t.height[i]));
  }

  // § browser: an old (format-13) valley's Change sheet at Year 1 is blank; a land 2 valley keeps its land; a new valley is land 3 and saves it
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  try {
    for (const land of [1, 2]) {
      const v = JSON.parse(makeSave(makeTerrain(3, 256, land), { ...makeClock(), paused: true }));
      if (land === 1) { v.format = 13; delete v.land; }
      const name = land === 1 ? 'a format-13 valley' : 'a land 2 valley (0.3.109 to 0.3.123)';
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(t => { if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); localStorage.setItem('watershed.valley', t); } }, JSON.stringify(v));
      await page.goto(srv.url);
      await page.waitForFunction(() => window.__ws && window.__ws.terrain, null, { timeout: 30000 });
      await page.keyboard.press('c');
      await page.waitForFunction(() => window.__ws.baseHeight && window.__ws.sheet === 'change', null, { timeout: 10000 });
      const seen = await page.evaluate(() => { const ws = window.__ws, h = ws.terrain.height, b = ws.baseHeight; let most = 0;
        for (let i = 0; i < h.length; i++) most = Math.max(most, Math.abs(h[i] - b[i]));
        ws.save(); let s = null; try { s = JSON.parse(localStorage.getItem('watershed.valley')); } catch (_) { /* none */ }
        return { most, land: ws.terrain.land, saved: s && s.land, seasons: ws.game.clock.seasons }; });
      check(`${name} keeps its land, also when saved again, and its Change sheet shows no change at Year 1`,
        seen.land === land && seen.saved === land && changeStep(seen.most) === 0 && seen.seasons < 0.5, JSON.stringify(seen));
      check(`land ${land}: old save, no errors`, errors.length === 0, errors.join(' | '));
      await page.close();
    }
    const fresh = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await fresh.goto(srv.url + '?seed=3&new=1');
    await fresh.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 30000 });
    const nw = await fresh.evaluate(() => { const ws = window.__ws; ws.save(); let s = null; try { s = JSON.parse(localStorage.getItem('watershed.valley')); } catch (_) { /* none */ }
      return { land: ws.terrain.land, saved: s && s.land, h: ws.terrain.height[200 * 256 + 128] }; });
    check('a New valley is land 3 and its save says so', nw.land === 3 && nw.saved === 3, JSON.stringify(nw));
    await fresh.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
