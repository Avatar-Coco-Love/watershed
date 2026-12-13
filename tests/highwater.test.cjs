// The year's high water (systems/sheets.md, Build 48): a dashed line on the Water sheet where water stood this year at
// its highest. Headless: the field, the joined lines, the spring clear, drawn only when shown; then in the game.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const S = await import('../src/render/shores.js');
  const { chain } = await import('../src/render/highwater.js');
  const { makeShoreWork } = await import('../src/ui/shorework.js');
  const n = 64, N = n * n, show = C.WATER_SHOW, year = 4 * C.WATER_STEPS_PER_SEASON;
  const pond = (r, px = 30.2, py = 27.6) => Float32Array.from({ length: N }, (_, i) => { const x = i % n + 0.5, y = Math.floor(i / n) + 0.5; return Math.max(0, show * (1 + (r - Math.hypot(x - px, y - py)) / 4)); });
  const at = (depth, steps) => ({ depth, steps });
  const lines = (sh, get = S.highSegments) => { const a = []; for (let cy = 0; cy < sh.n; cy++) for (let cx = 0; cx < sh.n; cx++) a.push(get(sh, cx, cy)); return a; };
  const count = ls => ls.reduce((s, l) => s + l.length, 0);

  // § joining: a pond traced whole (one block) gives one closed line, in order
  const one = S.makeShores(n, n); S.setWater(one, pond(9.3), true);
  const segs = S.shoreSegments(one, 0, 0), joined = chain(segs);
  let nans = 0; for (const v of joined) if (v !== v) nans++;
  const steps = []; for (let i = 2; i < joined.length; i += 2) steps.push(Math.hypot(joined[i] - joined[i - 2], joined[i + 1] - joined[i - 1]));
  check('a pond joins into one line', joined.length > 40 && nans === 0, `${joined.length / 2} points, ${nans / 2} breaks`);
  check('… closed, each point a cell or less from the next', joined[0] === joined[joined.length - 2] && joined[1] === joined[joined.length - 1] && Math.max(...steps) < 1.5, Math.max(...steps).toFixed(2));
  check('… with every piece kept', joined.length / 2 - 1 === segs.length / 4, `${joined.length / 2 - 1} of ${segs.length / 4}`);

  // § the field: a flood then a dry spell keeps the high water; a new spring clears it
  const sh = S.makeShores(n);
  S.setWater(sh, at(pond(6), 2), true);
  const small = count(lines(sh));
  S.setWater(sh, at(pond(12), 40)); // a wet summer: the pond spreads
  const wet = count(lines(sh));
  S.setWater(sh, at(new Float32Array(N), 70)); // autumn: dry
  const shore = count(lines(sh, S.shoreSegments)), kept = count(lines(sh));
  check('a pond has high-water lines', small > 40, small);
  check('the high water spreads with the water', wet > small * 1.5, `${small} → ${wet}`);
  check('a flooded cell gone dry keeps its dashes until spring', shore === 0 && kept === wet, `shore ${shore}, high ${kept}`);
  check('a dry year has not cleared it yet', !sh.highCleared);
  S.setWater(sh, at(new Float32Array(N), year + 1)); // next spring, still dry
  check('a new spring clears the high water', count(lines(sh)) === 0 && sh.highCleared, count(lines(sh)));

  // § retraced only when the high water rises, and only while shown
  const r = S.makeShores(n); r.showHigh = true;
  S.setWater(r, at(pond(12), 2), true); lines(r);
  const before = r.hcache.slice(), t0 = r.htraced;
  S.setWater(r, at(pond(8), 10)); // lower: the shore moves, the high water does not
  while (r.queue.length) S.stepShores(r, 1);
  check('the water falling leaves the high water as it was', r.hcache.every((c, k) => !before[k].length || S.highSegments(r, k % r.n, Math.floor(k / r.n)).length === before[k].length), `${r.htraced - t0} retraced`);
  S.setWater(r, at(pond(14), 20)); // higher: queued with the shores and retraced
  let boxes = 0; while (r.queue.length) if (S.stepShores(r, 1)) boxes++;
  check('the water rising past its high retraces and redraws the dashes', boxes > 0 && count(lines(r)) > count(before), `${boxes} boxes`);
  r.showHigh = false;
  S.setWater(r, at(pond(16), 30));
  check('not shown, a rise only drops the blocks to trace when drawn', r.hcache.some(c => c === null) && r.queue.every(k => r.hcache[k] === null));

  // § drawn on the Water sheet only (shown), dashed, under the shore line
  const calls = [], ctx = new Proxy({}, { get: (o, p) => p in o ? o[p] : (...a) => calls.push([p, a]), set: (o, p, v) => { o[p] = v; calls.push(['set ' + p, v]); return true; } });
  const view = { x: 0, y: 0, side: n * 4 };
  r.showHigh = false; S.drawShores(ctx, r, view, 0, 0, view.side, view.side);
  check('off the Water sheet, no dashes', !calls.some(c => c[0] === 'setLineDash'));
  calls.length = 0; r.showHigh = true; S.drawShores(ctx, r, view, 0, 0, view.side, view.side);
  const dash = calls.findIndex(c => c[0] === 'setLineDash' && c[1][0].length), lastStroke = calls.map(c => c[0]).lastIndexOf('stroke');
  check('on it, dashed HIGH_WATER_LINE', dash >= 0 && JSON.stringify(calls[dash][1][0]) === JSON.stringify(C.HIGH_WATER_LINE.dash) && calls.some(c => c[0] === 'set strokeStyle' && c[1] === C.HIGH_WATER_LINE.color));
  check('… before the shore line, and the dash reset after', dash < lastStroke && calls.slice(dash).some(c => c[0] === 'setLineDash' && !c[1][0].length));

  // § a new spring while the Water sheet shows asks for a whole redraw (the old dashes go)
  let fulls = 0;
  const w = S.makeShores(n), sw = makeShoreWork(w, { onScreen: () => true, relines: () => {}, full: () => fulls++, now: () => 0 });
  w.showHigh = true; sw.setNow(at(pond(10), 2)); const f0 = fulls;
  sw.give(at(pond(10), year + 2)); let g = 0; while (sw.due && g++ < 200) sw.move();
  check('a new spring on the Water sheet redraws whole', fulls === f0 + 1 && count(lines(w)) > 0, `${fulls - f0} redraws`);

  // § in the game: the Water sheet draws the high water, the map does not; no errors
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return out.concat([{ name: 'playwright is available', ok: false }]); }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(srv.url + '?seed=14&new=1');
    await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 });
    await page.evaluate(() => { window.__ws.game.clock.seasons = 4 * 6 + 1.3; }); // Year 7, summer: lakes have filled
    const highIn = () => { let k = 0; for (const c of window.__ws.shores.hcache) if (c) k += c.length; return k; };
    await page.waitForFunction(() => window.__ws.shores.highYear === 6, null, { timeout: 20000 }).catch(() => {});
    check('on the map the high water is not shown', !(await page.evaluate(() => window.__ws.shores.showHigh)));
    await page.keyboard.press('w');
    await page.waitForFunction(`window.__ws.sheet === 'water' && (${highIn})() > 100`, null, { timeout: 20000 }).catch(() => {});
    const info = await page.evaluate(`({ shown: window.__ws.shores.showHigh, pts: (${highIn})() })`);
    check('on the Water sheet the high water is traced and shown', info.shown && info.pts > 100, JSON.stringify(info));
    await page.waitForTimeout(500);
    await page.screenshot({ path: require('path').join(require('os').tmpdir(), 'watershed-highwater-390.png') });
    await page.keyboard.press('w'); await page.waitForTimeout(200);
    check('back on the map it is hidden', !(await page.evaluate(() => window.__ws.shores.showHigh)));
    check('in the game: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
