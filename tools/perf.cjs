// The performance budget check (Build 6, D-207). Opens the game at phone size (390×844) on a throttled CPU and
// measures each scenario: frame gaps (what the player sees) and the game's own work per frame (our JavaScript).
// Also times the stand-in water step there. Run: `npm run perf` (add a number to change the throttle, e.g. 6;
// DPR=1 npm run perf draws at 1× pixels).
// The fastest speed was 10× before 0.3.143 (a season is 1 s at both), so its "10×" lines compare with these "30×" ones.
// Headless Chromium draws in software, so the frame numbers are worse than a real phone's GPU: a fair upper bound.
const { serve } = require('../tests/serve.cjs');
const C = { budget: null };

// § in-page: time every animation-frame callback and the gap between frames
const RECORDER = () => {
  const raf = window.requestAnimationFrame.bind(window);
  const rec = window.__perf = { work: [], gaps: [], last: 0, on: false, extra: null };
  // Only the game's own frame loop is timed; `extra` runs inside it (stand-in sim work, as if main.js did it).
  window.requestAnimationFrame = cb => raf(t => {
    const a = performance.now(); cb(t); if (rec.extra && cb.name === 'frame') rec.extra(); const b = performance.now();
    if (cb.name !== 'frame') return;
    if (rec.on) { rec.work.push(b - a); if (rec.last) rec.gaps.push(a - rec.last); }
    rec.last = a;
  });
};

const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const stats = r => ({ frames: r.gaps.length, fps: r.gaps.length ? 1000 / (r.gaps.reduce((a, b) => a + b, 0) / r.gaps.length) : 0,
  gapP95: q(r.gaps, 0.95), workMed: q(r.work, 0.5), workP95: q(r.work, 0.95) });

async function measure({ throttle = 4, seconds = 3 } = {}) {
  const { chromium } = require('playwright');
  const srv = await serve(), browser = await chromium.launch();
  const results = {};
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: +(process.env.DPR || 2) });
    await page.addInitScript(RECORDER);
    await page.goto(srv.url + '?seed=1');
    await page.waitForFunction(() => window.__ws && window.__ws.game, null, { timeout: 10000 });
    const budget = await page.evaluate(() => import('./src/config.js').then(c => ({ frame: c.FRAME_BUDGET_MS, work: c.FRAME_WORK_BUDGET_MS, water: c.WATER_STEP_BUDGET_MS, steps: c.WATER_STEPS_PER_SEASON, season: c.SEASON_SECONDS })));
    C.budget = budget;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    const v = await page.evaluate(() => window.__ws.view), cx = v.x + v.side / 2, cy = v.y + v.side / 2;
    const record = async (name, during) => {
      await page.evaluate(() => { const r = window.__perf; r.work = []; r.gaps = []; r.last = 0; r.on = true; });
      await during();
      results[name] = stats(await page.evaluate(() => { const r = window.__perf; r.on = false; return { work: r.work, gaps: r.gaps }; }));
    };
    const wait = () => page.waitForTimeout(seconds * 1000);

    // § scenarios
    await page.evaluate(() => window.__ws.hud.actions.speed(1));
    await record('idle 1×', wait);
    await record('brush held', async () => {
      await touch('touchStart', [[cx, cy]]);
      const end = Date.now() + seconds * 1000; let i = 0;
      while (Date.now() < end) { await touch('touchMove', [[cx + 40 * Math.sin(i / 10), cy + 40 * Math.cos(i / 13)]]); i++; await page.waitForTimeout(16); }
      await touch('touchEnd', []);
      await page.waitForTimeout(700); // and the lift: the draft lines are stroked sharp (Build 22)
    });
    await record('pinch and pan', async () => {
      await touch('touchStart', [[cx - 60, cy]]); await touch('touchStart', [[cx - 60, cy], [cx + 60, cy]]);
      const end = Date.now() + seconds * 1000; let i = 0;
      while (Date.now() < end) {
        const s = 60 + 50 * Math.sin(i / 15), dx = 30 * Math.sin(i / 23), dy = 30 * Math.cos(i / 19);
        await touch('touchMove', [[cx - s + dx, cy + dy], [cx + s + dx, cy + dy]]); i++; await page.waitForTimeout(16);
      }
      await touch('touchEnd', []);
    });
    // Build 94 (D-274): a PC's wheel and middle-button pan, which glide like the pinch.
    await record('wheel and mouse pan', async () => {
      await page.mouse.move(cx, cy);
      const end = Date.now() + seconds * 1000 / 2; let i = 0;
      while (Date.now() < end) { await page.mouse.wheel(0, 40 * Math.sin(i / 8)); i++; await page.waitForTimeout(16); }
      await page.mouse.down({ button: 'middle' });
      const end2 = Date.now() + seconds * 1000 / 2;
      while (Date.now() < end2) { await page.mouse.move(cx + 40 * Math.sin(i / 12), cy + 40 * Math.cos(i / 15)); i++; await page.waitForTimeout(16); }
      await page.mouse.up({ button: 'middle' });
    });
    await page.keyboard.press('0'); await page.waitForTimeout(300); // the whole valley again for the scenarios below
    await page.evaluate(() => window.__ws.hud.actions.speed(30));
    const s0 =await page.evaluate(() => window.__ws.link.done);
    await record('30× (the game: water in its Worker)', wait);
    const s1 = await page.evaluate(() => ({ done: window.__ws.link.done, mode: window.__ws.link.mode }));
    results['the game\'s water steps'] = { perSecond: (s1.done - s0) / seconds, mode: s1.mode };
    // The water overlay sheet at 30×: depth steps and flow arrows repainted as the water changes (Water 2).
    await page.evaluate(() => window.__ws.hud.actions.sheet('water'));
    await record('30× on the water sheet', wait);
    await page.evaluate(() => window.__ws.hud.actions.sheet('water'));

    // A fire at 30× (systems/fire.md § cost): a ring-shaped front a third of the valley wide moves out a cell per water
    // step (30 a second), its embers and smoke redrawn by block; the clock runs on as usual.
    await page.evaluate(() => {
      const ws = window.__ws, n = ws.terrain.size; let r = 4;
      window.__perf.extra = () => {
        if (!window.__perf.tick || performance.now() - window.__perf.tick > 33) {
          window.__perf.tick = performance.now(); r = r > 40 ? 4 : r + 1;
          const b = new Uint8Array(n * n);
          for (let a = 0; a < 6.283; a += 0.5 / r) { const x = Math.round(128 + r * Math.cos(a)), y = Math.round(128 + r * Math.sin(a)); b[y * n + x] = 1; }
          ws.burnt(b);
        }
      };
    });
    await record('30× with a fire front', wait);
    await page.evaluate(() => { window.__perf.extra = null; });
    // One fire step with a front of about 300 cells, timed on the throttled main thread (the Worker runs it unthrottled).
    results['fire step'] = await page.evaluate(async () => {
      const { makeForest } = await import('./src/sim/forest.js'), F = await import('./src/sim/fire.js'), n = 256, N = n * n;
      const times = [];
      for (let k = 0; k < 20; k++) {
        const fo = makeForest(n), soil = { depth: new Float32Array(N).fill(0.01), moist: new Float32Array(N).fill(0.4) }, h = new Float32Array(N);
        fo.cover.fill(1); for (let a = 0; a < 6.283; a += 0.021) fo.burn[Math.round(128 + 48 * Math.sin(a)) * n + Math.round(128 + 48 * Math.cos(a))] = 1;
        F.burning(fo); // the game keeps the list of burning cells; only a load rebuilds it (Audit 30)
        const t = performance.now(); F.stepFire(fo, soil, h, null, 1, k); times.push(performance.now() - t);
      }
      times.sort((a, b) => a - b); return { med: times[10], p95: times[19] };
    });

    // § the autosave (Audit 30): a slice a frame (sim/save.js saveSteps) against the whole save at once (hide, menu).
    results['autosave'] = await page.evaluate(async () => {
      const { saveSteps, makeSave } = await import('./src/sim/save.js'), ws = window.__ws, worst = [], whole = [];
      const args = () => [ws.terrain, ws.game.clock, ws.water, ws.soil.depth, ws.forest];
      for (let k = 0; k < 5; k++) {
        const g = saveSteps(...args()); let m = 0, r;
        do { const a = performance.now(); r = g.next(); if (r.done) localStorage.setItem('watershed.perf', r.value); m = Math.max(m, performance.now() - a); } while (!r.done);
        worst.push(m); const a = performance.now(); localStorage.setItem('watershed.perf', makeSave(...args())); whole.push(performance.now() - a);
      }
      localStorage.removeItem('watershed.perf');
      worst.sort((a, b) => a - b); whole.sort((a, b) => a - b); return { slice: worst[2], whole: whole[2] };
    });

    // § the stand-in water step (with erosion), timed on the throttled main thread (what a phone core would spend per step)
    const step = await page.evaluate(async () => {
      const { makeWater, advanceWater } = await import('./src/sim/water.js'), { makeSoil } = await import('./src/sim/soil.js');
      // With erosion and soil, as the Worker runs it (D-211, D-213), on a copy of the land so the game's own is left alone.
      const t = window.__ws.terrain, w = makeWater(t.size), h = t.height.slice(), soil = makeSoil(h, t.size);
      advanceWater(w, h, 480); // four years of water first, so rivers run and the wearing has work to do
      const times = [];
      for (let i = 0; i < 40; i++) { const a = performance.now(); advanceWater(w, h, 1, true, soil); times.push(performance.now() - a); }
      times.sort((a, b) => a - b); return { med: times[20], p95: times[38] };
    });
    results['water step'] = step;
    // § 30× with water: the steps the clock asks for (30 a second at 30×), on the main thread, then in the Worker
    await page.evaluate(async () => {
      const { makeWater, advanceWater } = await import('./src/sim/water.js'), c = await import('./src/config.js');
      const t = window.__ws.terrain, w = makeWater(t.size), clock = window.__ws.game.clock;
      let owed = 0, last = clock.seasons;
      window.__perf.extra = () => {
        owed += (clock.seasons - last) * c.WATER_STEPS_PER_SEASON; last = clock.seasons;
        while (owed >= 1) { advanceWater(w, t.height, 1); owed--; }
      };
    });
    await record('30× + water, main thread', wait);
    await page.evaluate(async () => {
      const c = await import('./src/config.js'), t = window.__ws.terrain, clock = window.__ws.game.clock;
      const wk = new Worker('./src/sim/worker.js', { type: 'module' }), got = window.__wk = { steps: 0, ms: 0, replies: 0 };
      wk.onmessage = ({ data }) => { got.steps = data.steps; got.ms += data.ms; got.replies++; };
      wk.postMessage({ type: 'init', size: t.size, height: t.height, steps: 0 });
      let owed = 0, last = clock.seasons;
      window.__perf.extra = () => {
        owed += (clock.seasons - last) * c.WATER_STEPS_PER_SEASON; last = clock.seasons;
        const n = Math.floor(owed); if (n) { owed -= n; wk.postMessage({ type: 'steps', n }); }
      };
    });
    await record('30× + water, Worker', wait);
    const wk = await page.evaluate(() => { window.__perf.extra = null; return window.__wk; });
    results['water steps done in the Worker'] = { steps: wk.steps, perSecond: wk.steps / seconds, ms: wk.ms / Math.max(1, wk.steps) };
    // Last (Audit 80: run earlier, it left the valley wooded and its queue full for the scenarios after it, so they
    // measured the tree marks too). A valley wooded end to end, growing at 30× (Build 77, ROADMAP Debt from Audit 70): each cell's cover starts
    // anywhere from 0.1 to 1 and grows a canopy in 30 years (1/120 a season, a season is 1 s at 30×), so about one cell
    // in six crosses a mark step each season and nearly every block on screen is queued. The Worker's replies are taken
    // as usual with their cover swapped for this one. The queue's length is sampled each frame.
    await page.evaluate(async () => {
      const ws = window.__ws, take = ws.treeWork.take, N = ws.forest.cover.length, cover = new Float32Array(N);
      let s = 1; for (let i = 0; i < N; i++) { s = Math.imul(s ^ (s >>> 15), 2246822519) + i | 0; cover[i] = 0.1 + 0.9 * ((s >>> 0) / 4294967296); }
      window.__trees = { take, samples: [] };
      ws.treeWork.take = (r, seq, held) => {
        for (let i = 0; i < N; i++) cover[i] = cover[i] >= 1 ? 0.1 : Math.min(1, cover[i] + 1 / 120);
        return take({ ...r, cover: cover.slice() }, seq, held);
      };
      // Blocks queued on screen, each frame (main.js onScreen), and blocks that left the queue (relined or passed over).
      const v = ws.view, k = v.side / ws.terrain.size, on = b => v.x + (b.x1 + 2) * k >= 0 && v.y + (b.y1 + 2) * k >= 0 && v.x + (b.x0 - 1) * k <= innerWidth && v.y + (b.y0 - 1) * k <= innerHeight;
      let last = 0; window.__trees.cleared = 0;
      window.__perf.extra = () => { const q = ws.treeWork.queue.filter(on).length; window.__trees.samples.push(q); window.__trees.cleared += Math.max(0, last - q); last = q; };
    });
    await record('30× in a growing wood', wait);
    results['tree marks at 30×'] = await page.evaluate(() => {
      const t = window.__trees, s = t.samples, ws = window.__ws; window.__perf.extra = null; ws.treeWork.take = t.take;
      return { mean: s.reduce((a, b) => a + b, 0) / Math.max(1, s.length), max: Math.max(0, ...s), cleared: t.cleared };
    });
    // § stocked fish (Audit 120): the valley as it is now, then with salmon in STOCK_MAX of its waters, ten taps in each (the
    // most fish a stock shows), then what one more tap costs: all of ui/invite.js tap. After the wood, once its blocks are done.
    await page.waitForTimeout(5000);
    await record('30×, the same valley, no fish', wait);
    const fish = await page.evaluate(async () => {
      const ws = window.__ws, c = await import('./src/config.js'), n = ws.terrain.size, d = ws.water.depth, at = [], out = [];
      for (let i = 0; i < n * n; i++) if (d[i] > c.WATER_SHOW) at.push(i);
      const cells = Array.from({ length: c.STOCK_MAX }, (_, k) => at[Math.floor((k + 0.5) * at.length / c.STOCK_MAX)]);
      for (let r = 0; r < 10; r++) for (const i of cells) ws.link.stock(i);
      ws.forest.stocks = cells.flatMap(i => [i, 10 * c.STOCK_FISH]); ws.invite.show();
      ws.forest.rings = []; ws.forest.fishRings = [];
      for (let k = 0; k < 9; k++) { // the same spot again and again: no stock is pushed out
        const v = ws.view, i = cells[12], q = v.side / n, t = performance.now();
        ws.invite.tap(v, v.x + (i % n + 0.5) * q, v.y + (Math.floor(i / n) + 0.5) * q); out.push(performance.now() - t);
      }
      out.sort((a, b) => a - b); return { med: out[4], max: out[8], spots: ws.forest.fishSpots.length };
    });
    await record('30× with fish in 24 waters', wait);
    results['a tap that adds salmon'] = fish;
    results.throttle = throttle; results.seconds = seconds;
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return { results, budget: C.budget };
}

// § report: one line per scenario against the budgets in config.js
function report({ results, budget }) {
  const f = n => n.toFixed(1).padStart(5);
  const lines = [`CPU throttled ${results.throttle}×, 390×844 at 2× pixels. Budgets: frame gap p95 ≤ ${budget.frame} ms, our work p95 ≤ ${budget.work} ms, water step ≤ ${budget.water} ms`];
  for (const [k, r] of Object.entries(results)) {
    if (k === 'throttle' || k === 'seconds') continue;
    if (k.startsWith('water steps done')) { lines.push(`${k.padEnd(32)} ${f(r.perSecond)} a second (${(budget.steps * 30 / budget.season).toFixed(0)} asked), ${r.ms.toFixed(1)} ms each (unthrottled there)`); continue; }
    if (k === 'the game\'s water steps') { lines.push(`${k.padEnd(32)} ${f(r.perSecond)} a second (${(budget.steps * 30 / budget.season).toFixed(0)} asked), in the ${r.mode === 'worker' ? 'Worker' : 'main thread'}`); continue; }
    if (k === 'fire step') { lines.push(`${k.padEnd(32)} median ${f(r.med)} ms, p95 ${f(r.p95)} ms (a 300-cell front; spec target 0.3 ms unthrottled)`); continue; }
    if (k === 'tree marks at 30×') { const rate = r.cleared / results.seconds; lines.push(`${k.padEnd(32)} on screen: queue mean ${f(r.mean)}, max ${f(r.max)} blocks, ${f(rate)} cleared a second (a block waits ~${(r.mean / Math.max(1, rate)).toFixed(1)} s)`); continue; }
    if (k === 'autosave') { lines.push(`${k.padEnd(32)} largest slice ${f(r.slice)} ms (one slice a frame, every AUTOSAVE_SECONDS; all at once ${f(r.whole)} ms, on hide)`); continue; }
    if (k === 'a tap that adds salmon') { lines.push(`${k.padEnd(32)} median ${f(r.med)} ms, worst of 9 ${f(r.max)} ms (${r.spots} fish drawn in 24 waters)`); continue; }
    if (k === 'water step') { lines.push(`${k.padEnd(32)} median ${f(r.med)} ms, p95 ${f(r.p95)} ms ${r.p95 <= budget.water ? 'ok' : 'OVER'}`); continue; }
    const ok = r.gapP95 <= budget.frame && r.workP95 <= budget.work;
    lines.push(`${k.padEnd(32)} ${f(r.fps)} fps, gap p95 ${f(r.gapP95)} ms, work median ${f(r.workMed)} p95 ${f(r.workP95)} ms ${ok ? 'ok' : 'OVER'}`);
  }
  return lines.join('\n');
}

if (require.main === module) {
  measure({ throttle: +process.argv[2] || 4 }).then(r => console.log(report(r)), e => { console.error(e); process.exit(1); });
}
module.exports = { measure, report };
