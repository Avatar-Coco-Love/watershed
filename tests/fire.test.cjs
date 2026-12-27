// Fire 1 (Build 28, spec docs/systems/fire.md, Q-024 a and Q-025 a placeholders): lightning in dry summers lights
// woods; a front spreads by seeded draws, faster through dry and dead-heavy woods, and stops at water and rock, never
// wrapping the edge; a burned cell's trees and deadwood are gone, some left as ash; winter puts fires out; the burn is
// the same for any batching, in the Worker and across a reload; saved as format 5; embers and "Fire" on the map.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const W = await import('../src/sim/water.js');
  const Wx = await import('../src/sim/weather.js');
  const { makeTerrain } = await import('../src/sim/terrain.js');
  const S = await import('../src/sim/soil.js');
  const Fo = await import('../src/sim/forest.js');
  const Fi = await import('../src/sim/fire.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { makeSave, readSave, UPGRADES } = await import('../src/sim/save.js');
  const { makeClock } = await import('../src/sim/clock.js');
  const C = await import('../src/config.js');
  const SS = C.WATER_STEPS_PER_SEASON, Y = 4 * SS;
  const count = (b, f) => { let n = 0; for (const v of b) if (f(v)) n++; return n; };

  // § a plain board: N² flat cells of soil under a wood (cover, deadwood, moisture given), with optional columns of water
  // or rock; light cell `at`, run fire steps until it is out. Returns the forest and soil.
  const N = 48;
  function board({ cover = 1, dead = 0, moist = 0, water = -1, rock = -1, at = N * (N >> 1) + 4, seed = 1 } = {}) {
    const fo = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01), moist: new Float32Array(N * N).fill(moist) };
    const wd = new Float32Array(N * N), h = new Float32Array(N * N).fill(0.3);
    fo.cover.fill(cover); fo.age.fill(50); fo.dead.fill(dead);
    for (let y = 0; y < N; y++) { if (water >= 0) wd[y * N + water] = 0.02; if (rock >= 0) soil.depth[y * N + rock] = 0; }
    fo.burn[at] = 1;
    for (let k = 0; k < 400 && Fi.burning(fo).length; k++) Fi.stepFire(fo, soil, h, wd, seed, k);
    return { fo, soil, h };
  }
  const leftOf = (fo, x0) => { let n = 0; for (let i = 0; i < N * N; i++) if (i % N < x0 && fo.burn[i]) n++; return n; };
  {
    const r = board({ water: 20 }), lit = count(r.fo.burn, v => v >= 1);
    check('a fire in a dry wood runs on (it is not one cell)', lit > 100, `${lit} cells`);
    const beyond = count(r.fo.burn.filter((v, i) => i % N > 20), v => v >= 1);
    check('a fire stops at a river (open water)', beyond === 0 && r.fo.burn[N * 10 + 10] === 2, `${beyond} beyond`);
    // Lit at the right edge with a rock band at x = 20: the left side could only burn by wrapping round the edge.
    const k = board({ rock: 20, at: N * 24 + N - 1 });
    check('a fire stops at a band of bare rock and never wraps round the map edge', leftOf(k.fo, 21) === 0 && count(k.fo.burn, v => v >= 1) > 100, `${leftOf(k.fo, 21)} beyond`);
    const wet = board({ moist: 1 });
    check('soaked ground never lights', count(wet.fo.burn, v => v >= 1) === 1);
  }
  // § many seeds: a damp wood burns less than a dry one; deadwood makes fires bigger (young woods creep)
  {
    let dry = 0, damp = 0, plain = 0, deadwood = 0;
    for (let seed = 1; seed <= 40; seed++) {
      dry += count(board({ moist: 0.4, seed }).fo.burn, v => v >= 1); damp += count(board({ moist: 0.6, seed }).fo.burn, v => v >= 1);
      plain += count(board({ cover: 0.5, moist: 0.3, seed }).fo.burn, v => v >= 1);
      deadwood += count(board({ cover: 0.5, moist: 0.3, dead: C.FOREST_WOOD * 0.6, seed }).fo.burn, v => v >= 1);
    }
    check('over 40 seeds a damp wood burns less than a dry one', damp < dry * 0.5, `dry ${dry}, damp ${damp}`);
    check('over 40 seeds deadwood on the ground makes fires bigger', deadwood > plain * 1.5, `plain ${plain}, deadwood ${deadwood}`);
  }
  // § burning out: trees and deadwood gone, a quarter of their wood left as soil (and land); the strike rule
  {
    const fo = Fo.makeForest(4), soil = { depth: new Float32Array(16).fill(0.01), moist: new Float32Array(16) }, h = new Float32Array(16).fill(0.3);
    fo.cover[5] = 0.8; fo.dead[5] = 0.002; fo.burn[5] = 1;
    Fi.stepFire(fo, soil, h, null, 1, 0);
    const ash = C.FIRE_ASH * (0.8 * C.FOREST_WOOD + 0.002);
    check('a burned cell loses its trees and deadwood; FIRE_ASH of the wood joins its soil and land',
      fo.cover[5] === 0 && fo.dead[5] === 0 && fo.burn[5] === 2 && Math.abs(soil.depth[5] - 0.01 - ash) < 1e-7 && Math.abs(h[5] - 0.3 - ash) < 1e-7);
    const bare = Fo.makeForest(64), sb = { depth: new Float32Array(64 * 64).fill(0.01), moist: new Float32Array(64 * 64) };
    let lit = 0; for (let y = 0; y < 200; y++) lit += Fi.strike(bare, sb, null, 5, y);
    const full = Fo.makeForest(64); full.cover.fill(1);
    let hit = 0; for (let y = 0; y < 50; y++) { full.burn.fill(0); full.fire = null; hit += Fi.strike(full, sb, null, 5, y); }
    check('a strike on ground with no trees does nothing; on a wood it lights (FIRE_STRIKES a summer)', lit === 0 && hit === 50 * C.FIRE_STRIKES, `${lit} ${hit}`);
  }

  // § a valley (seed 3, 64², a wood planted everywhere in its first spring): fires only in dry summers and autumns
  const seed = 3, M = 64;
  function valley() {
    const t = makeTerrain(seed, M), w = W.makeWater(M, seed), soil = S.makeSoil(t.height, M), fo = Fo.makeForest(M);
    W.advanceWater(w, t.height, 1, true, soil, fo);
    for (let i = 0; i < M * M; i++) if (Fo.canTake(soil.depth, w.depth, i)) fo.cover[i] = 0.15;
    return { t, w, soil, fo };
  }
  let firstFire = -1;
  {
    const v = valley();
    let wrong = 0, burned = 0;
    for (let k = 1; k < 40 * Y; k++) {
      W.advanceWater(v.w, v.t.height, 1, true, v.soil, v.fo);
      const s = W.seasonOfStep(k), y = W.yearOfStep(k), now = Fi.burning(v.fo).length;
      if (now && (!Wx.isDryYear(seed, y) || s === 0 || s === 3)) wrong++;
      if (now && firstFire < 0) firstFire = y;
      burned += now;
    }
    check('fires burn only in dry years, only in summer and autumn (winter puts them out)', wrong === 0 && burned > 0, `${wrong} wrong steps, ${burned} burning`);
    const dryYears = []; for (let y = 0; y < 40; y++) if (Wx.isDryYear(seed, y)) dryYears.push(y);
    check('the first fire comes in a dry year', dryYears.includes(firstFire), `fire ${firstFire}, dry ${dryYears}`);
  }
  // § the same burn for any batching, in the Worker, and across a reload in the middle of a fire
  {
    const a = valley(), b = valley(), steps = (firstFire + 1) * Y - 1;
    W.advanceWater(a.w, a.t.height, steps, true, a.soil, a.fo);
    for (let i = 0; b.w.steps < a.w.steps; i++) W.advanceWater(b.w, b.t.height, Math.min(a.w.steps - b.w.steps, 1 + (i * 13) % 41), true, b.soil, b.fo);
    check('the same steps in any batches give the same burn and woods (every speed alike)',
      a.fo.burn.every((v, i) => v === b.fo.burn[i]) && a.fo.cover.every((v, i) => v === b.fo.cover[i]) && count(a.fo.burn, v => v >= 2) > 20, `${count(a.fo.burn, v => v >= 2)} scars`);
    // The Worker from the planted valley, in its own batches: mid-fire it hands back the same burn as the main thread.
    const c = valley(), mid = firstFire * Y + SS + 8;
    const init = v => ({ type: 'init', size: M, seed, height: v.t.height, depth: v.w.depth, steps: v.w.steps, soil: v.soil.depth, forest: { cover: v.fo.cover, age: v.fo.age, dead: v.fo.dead, burn: v.fo.burn } });
    const h1 = makeWaterHost(); h1(init(c));
    let r1 = null; for (let at = c.w.steps; at < mid; at += Math.min(120, mid - at)) r1 = h1({ type: 'steps', n: Math.min(120, mid - at) });
    const d = valley(); W.advanceWater(d.w, d.t.height, mid - d.w.steps, true, d.soil, d.fo);
    const live = Fi.burning(d.fo).length;
    check('the Worker sends the burn back while a fire runs, the same as on the main thread',
      live > 0 && !!r1.burn && r1.burn.every((v, i) => v === d.fo.burn[i]), `${live} burning`);
    // A reload: a fresh host given the saved state rebuilds its list of burning cells and the fire runs on.
    const h2 = makeWaterHost(); h2({ ...init(d), forest: { cover: d.fo.cover, age: d.fo.age, dead: d.fo.dead, burn: d.fo.burn.slice() } });
    const was = count(d.fo.burn, v => v >= 1), r2 = h2({ type: 'steps', n: 6 });
    check('a reload in the middle of a fire carries on the fire', !!r2.burn && count(r2.burn, v => v >= 1) > was, `${was} → ${r2.burn && count(r2.burn, v => v >= 1)}`);
  }
  // § a burned slope keeps less soil through the next year than the same slope wooded (roots no longer hold it)
  {
    const a = valley(); W.advanceWater(a.w, a.t.height, 30 * Y - 1, true, a.soil, a.fo);
    const b = { t: { height: a.t.height.slice() }, w: structuredClone(a.w), soil: structuredClone(a.soil), fo: structuredClone(a.fo) };
    const cells = []; for (let i = 0; i < M * M; i++) if (a.fo.cover[i] > 0.6 && S.slopeAt(a.t.height, M, i) > 0.005) cells.push(i);
    for (const i of cells) b.fo.burn[i] = 1; b.fo.fire = null; Fi.quench(b.fo, b.soil, b.t.height);
    const sum = soil => cells.reduce((s, i) => s + soil.depth[i], 0);
    const a0 = sum(a.soil), b0 = sum(b.soil);
    a.w.seed = b.w.seed = 0; // an ordinary year for both, no new fires
    W.advanceWater(a.w, a.t.height, Y, true, a.soil, a.fo); W.advanceWater(b.w, b.t.height, Y, true, b.soil, b.fo);
    const la = a0 - sum(a.soil), lb = b0 - sum(b.soil);
    check('a burned slope loses more soil in the next year than the same slope wooded', cells.length > 50 && lb > la * 2, `${cells.length} cells: wooded ${la.toExponential(2)}, burned ${lb.toExponential(2)}`);
  }
  // § save: format 5 keeps the burn; a format-4 save loads with no fires and no scars; broken scars are dropped alone
  {
    const ts = makeTerrain(7), so = S.makeSoil(ts.height, ts.size), fo = Fo.makeForest(ts.size), clock = makeClock();
    fo.cover.fill(0.5); for (let i = 0; i < fo.burn.length; i += 5) fo.burn[i] = 1 + (i % 255);
    const text = makeSave(ts, clock, null, so.depth, fo), back = readSave(text);
    check('a save round-trips the burn of every cell', C.SAVE_FORMAT >= 5 && !back.error && back.forest.burn.every((v, i) => v === fo.burn[i]), back.error);
    const v4 = JSON.parse(text); v4.format = 4; delete v4.forest.burn;
    const up = readSave(JSON.stringify(v4));
    check('a format-4 save loads with its trees, no fires and no scars', !!UPGRADES[4] && !up.error && up.forest.burn.every(v => v === 0) && Math.abs(up.forest.cover[9] - 0.5) < 0.01, up.error);
    const bad = readSave(JSON.stringify({ ...JSON.parse(text), forest: { ...JSON.parse(text).forest, burn: '!!' } }));
    check('broken scars are dropped, the trees still load', !bad.error && bad.forest.burn.every(v => v === 0) && Math.abs(bad.forest.cover[9] - 0.5) < 0.01);
    const host = makeWaterHost(); host({ type: 'init', size: ts.size, seed: 0, height: ts.height, steps: 0, soil: so.depth, forest: up.forest });
    check('a format-4 valley runs on in the Worker with no fire', host({ type: 'steps', n: 2 }).burn === null);
  }

  // § browser: "Fire" on the plate only while a cell burns; embers drawn on the map; at 320 px the plate stays clear
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  let yd = C.FLOOD_FIRST_YEAR; while (!Wx.isDryYear(1, yd)) yd++;
  const srv = await serve(), browser = await chromium.launch();
  try {
    for (const width of [390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 700 } });
      await page.addInitScript(() => { try { localStorage.clear(); } catch (_) { /* none */ } });
      await page.goto(srv.url + '?seed=1');
      await page.waitForFunction(() => window.__ws && window.__ws.hud && window.__ws.water, null, { timeout: 10000 });
      const r = await page.evaluate(y => {
        const ws = window.__ws, n = ws.terrain.size; ws.game.clock.paused = true; ws.game.clock.seasons = y * 4 + 1.5; ws.hud.updateClock();
        const shown = id => { const el = document.getElementById(id); return !el.hidden && el.getBoundingClientRect().height > 0; };
        const before = shown('fire'), b = new Uint8Array(n * n);
        for (let i = 0; i < n * n; i++) if (i % n > 100 && i % n < 140 && ((i / n) | 0) === 128) b[i] = 1;
        ws.burnt(b);
        const p = document.getElementById('clock').getBoundingClientRect(), t = document.getElementById('title').getBoundingClientRect();
        const on = { fire: shown('fire'), text: document.getElementById('clock').textContent, apart: p.left >= t.right || p.top >= t.bottom, right: p.right <= window.innerWidth };
        const { findAllMarks } = ws.marks; const m = findAllMarks(ws.forest, null, ws.view, 0, 0, window.innerWidth, window.innerHeight);
        const after = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) if (b[i]) after[i] = 2;
        ws.burnt(after);
        const m2 = findAllMarks(ws.forest, null, ws.view, 0, 0, window.innerWidth, window.innerHeight);
        const lingers = shown('fire'); ws.key.tell('inviteMiss'); ws.swim.tick(60, true); ws.burnt(after.slice()); // Build 136: "Fire" stays while the fire's mark is up
        return { before, on, lingers, off: shown('fire'), embers: m.embers.length / 2, embers2: m2.embers.length / 2, queued: ws.treeQueue };
      }, yd);
      check(`${width} px: the plate says "Dry year · Fire" while a cell burns or its mark is up, and not before or after`, !r.before && r.on.fire && r.lingers && /Dry year · Fire/.test(r.on.text) && !r.off, JSON.stringify(r.on));
      check(`${width} px: the fire line keeps the plate on screen and clear of the title`, r.on.apart && r.on.right);
      check(`${width} px: a burning line shows embers along it at the opening zoom, none once burned out`, r.embers >= 5 && r.embers2 === 0 && r.queued > 0, JSON.stringify(r));
      await page.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
