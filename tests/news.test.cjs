// Fire and salmon news show you where (Build 136, systems/news.md, D-319). By hand: a new fire is marked once a year, a cell that
// lit and went out between two replies too, 3 groups at most; not the fire a valley was saved in; the run's gravel spot; the
// fire line free of the 2-year gap. In the browser: the ring on the fire, its colour, the arrow off screen, on every sheet; it
// outlasts the fire, "Fire" stays on the plate with it but not into the next year, the line comes when the dry one is read; the
// first run and its return ring a gravel cell. Fails on 0.3.136 (no ui/points.js).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), { makeFireWork, fireSpots } = await import('../src/ui/firework.js');
  const { gravelSpot, KINDS } = await import('../src/ui/points.js'), { makeFirsts, FIRSTS } = await import('../src/ui/firsts.js');
  const n = 128, at = (x, y) => y * n + x, G = C.FIRE_NEWS_APART;

  // § a new fire, by hand
  {
    const start = (...cells) => { const burn = new Uint8Array(n * n); for (const [c, v] of cells) burn[c] = v; return burn; };
    const work = burn => { const w = { lit: [], plate: [], up: true, year: 7 };
      w.fw = makeFireWork({ cover: new Float32Array(n * n), burn }, n, { clear() {}, queue() {}, setFire: on => w.plate.push(on), lit: c => w.lit.push(c), marked: () => w.up, year: () => w.year }); return w; };
    const a = at(10, 10), b = at(90, 90);
    let w = work(start()); w.fw.take(start([a, 1])); check('a cell that lights is marked', w.lit.join() === String(a), w.lit.join());
    w.fw.take(start([a, 2], [a + 1, 1], [b, 1])); w.fw.take(start([a, 2], [a + 1, 2], [b, 2])); check('the next replies of that year mark nothing', w.lit.length === 1, w.lit.join());
    check('its mark up, the plate says Fire after the fire is out', w.plate.at(-1) === true && !w.fw.burning());
    w.year = 8; w.fw.sync(); check('but not into the next year', w.plate.at(-1) === false);
    w.year = 7; w.fw.sync(); w.up = false; const told = w.plate.length; w.fw.sync(); w.fw.sync();
    check('the mark gone, the plate is told once', w.plate.length === told + 1 && w.plate.at(-1) === false);
    w.fw.take(start([a, 3], [a + 1, 3], [b, 3])); w.fw.take(start([a, 3], [a + 1, 3], [b, 1])); check('a later year\'s fire is marked, on an old scar too', w.lit.join() === [a, b].join(), w.lit.join());
    w = work(start()); w.fw.take(start([a, 2])); check('one lit and out between two replies is marked', w.lit.join() === String(a) && w.plate.at(-1) === true);
    w = work(start([a, 1])); w.fw.sync(); w.fw.take(start([a, 2], [b, 1])); check('a valley saved mid-fire marks nothing, and says Fire', w.lit.length === 0 && w.plate[0] === true);
    w = work(start([a, 5])); w.fw.take(start([a, 6])); check('a scar that ages is no fire', w.lit.length === 0 && w.plate.at(-1) === false);
    const five = [[10, 10, 1], [60, 10, 3], [110, 10, 2], [10, 60, 2], [60, 60, 1]].flatMap(([x, y, k]) => Array.from({ length: k }, (_, i) => at(x + i, y)));
    check('five groups: the 3 biggest, a tie by the lower cell', fireSpots(five, n).join() === [at(60, 10), at(110, 10), at(10, 60)].join(), fireSpots(five, n).join());
    check('cells under FIRE_NEWS_APART share a mark, further on they do not', fireSpots([at(10, 10), at(10 + G - 1, 10)], n).length === 1 && fireSpots([at(10, 10), at(10 + G, 10)], n).length === 2);
    check('two cells side by side in number, on two edges of the map, are two', fireSpots([at(n - 1, 4), at(0, 5)], n).length === 2);
  }
  check('the run\'s spot: the gravel nearest the middle of it; none without gravel', gravelSpot([at(10, 10), 3, at(22, 11), 1, at(30, 10), 2], n) === at(22, 11) && gravelSpot([], n) === -1 && gravelSpot(null, n) === -1);
  {
    const t = makeFirsts(), pick = (years, list, busy = false) => t.pick({ years, sheet: 'map', there: k => list.includes(k), busy });
    pick(5, ['dry']); t.up('dry', C.NOTE_SECONDS * 1000);
    check('the fire line does not wait 2 years; it waits for what is up, and the others wait still', pick(5.3, ['fire'], true) === null && pick(5.3, ['wet']) === null && pick(5.3, ['fire', 'wet']) === 'fire' && pick(6, ['wet']) === null);
  }

  // § two kinds off the screen the same way (B-036, Audit 140)
  {
    const P = await import('../src/ui/points.js'), box = { x: 0, y: 100, w: 390, h: 600 }, put = (list, taken = []) => { for (const [x, y, kind] of list) { const p = P.pointAt(x, y, box); taken.push({ ...(P.besideOthers ? P.besideOthers(p, kind, taken, box) : p), kind }); } return taken; };
    const apart = l => l.every((a, i) => l.every((b, j) => i === j || a.kind === b.kind || Math.hypot(a.x - b.x, a.y - b.y) >= (C.POINT_APART || 52) - 1e-6)), inside = l => l.every(p => p.x >= 34 && p.x <= 356 && p.y >= 134 && p.y <= 666);
    const three = ['beavers', 'salmon', 'fire'], left = put(three.map(k => [-80, 300, k])), corner = put(three.map(k => [900, 2000, k])), top = put(three.map(k => [200, -50, k]));
    check('three kinds the same way off the left edge, a corner or the top stand apart, on the edge', [left, corner, top].every(l => apart(l) && inside(l)) && left.every(p => p.x === 34) && corner.every(p => p.x === 356) && top.every(p => p.y === 134), JSON.stringify([left, corner, top]));
    const same = put([[-80, 300, 'fire'], [-80, 300, 'fire'], [100, 300, 'salmon']]);
    check('two fires the same way share a spot; a mark on the screen stays on its spot', same[0].y === same[1].y && same[2].x === 100 && same[2].y === 300);
  }

  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { check('playwright is available', false, 'npm i --no-save playwright'); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); localStorage.setItem('watershed.views', 'water soil forest change'); } catch (_) { /* none */ } });
    const W = await import('../src/sim/weather.js'); // the first dry year of No. 3 with none after it
    let dry = 0; while (!W.isDryYear(3, dry) || W.isDryYear(3, dry + 1)) dry++;
    const open = async () => { await page.goto(srv.url + '?seed=3&new=1'); await page.waitForFunction(() => window.__ws && window.__ws.drawnWater, null, { timeout: 15000 });
      await page.evaluate(y => { const ws = window.__ws; ws.link.tick = () => {}; ws.game.clock.paused = true; ws.treeWork.take = () => false; ws.game.clock.seasons = y * 4 + 1.2; ws.hud.updateClock(); }, dry); await page.waitForTimeout(300); };
    const burn = (cells, v) => page.evaluate(([cells, v]) => { const b = new Uint8Array(65536); for (const c of cells) b[c] = v; window.__ws.burnt(b); }, [cells, v]);
    const see = () => page.evaluate(() => { const ws = window.__ws, k = document.getElementById('key'), v = ws.view; return { view: JSON.stringify(v), spots: ws.swim.spots, fire: !document.getElementById('fire').hidden && !document.getElementById('dry').hidden, line: k.hidden ? '' : k.textContent,
      points: [...document.querySelectorAll('.point')].map(e => { const m = new DOMMatrix(getComputedStyle(e).transform), badge = e.querySelector('.badge'); return { cx: (m.e - v.x) * 256 / v.side, cy: (m.f - v.y) * 256 / v.side, x: m.e, y: m.f, off: e.classList.contains('off'), ink: getComputedStyle(e.querySelector('.ring')).borderTopColor, taps: getComputedStyle(e).pointerEvents, drawn: badge.getContext('2d').getImageData(0, 0, badge.width, badge.height).data.some(a => a) }; }) }; });
    const wait = ms => page.waitForTimeout(ms), cell = 128 * 256 + 100;

    // § a fire, the dry year's line up
    await open(); const v0 = (await see()).view, dryUp = await see();
    check('the dry year tells its line first', dryUp.line === FIRSTS.dry, dryUp.line);
    await burn([cell], 1); await wait(200); const a = await see(), p = a.points[0] || {};
    check('a new fire: one ring on its cell, in the ember colour, that takes no taps; the view stays', a.points.length === 1 && !p.off && Math.abs(p.cx - 100.5) < 0.5 && Math.abs(p.cy - 128.5) < 0.5 && p.ink === 'rgb(194, 73, 27)' && p.taps === 'none' && a.view === v0, JSON.stringify(a));
    check('the fire line waits for the dry one', a.line === FIRSTS.dry && a.fire);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-fire.png' });
    await burn([cell], 2); await page.evaluate(() => { window.__ws.game.clock.seasons += 1.1; }); await wait(5200); const b = await see();
    check('the fire out, 5 s on: ring, plate and now the fire\'s own line', b.points.length === 1 && b.fire && b.line === FIRSTS.fire, JSON.stringify(b));
    await page.evaluate(() => { const c = window.__ws.game.clock; c.seasons = Math.ceil(c.seasons / 4) * 4 + 0.1; window.__ws.hud.updateClock(); }); await wait(100);
    check('a new year: "Fire" is gone from the plate', !(await page.evaluate(() => window.__ws.hud.signs.fire)));
    await page.evaluate(() => { window.__ws.key.tell('inviteMiss'); window.__ws.swim.tick(60, true); }); check('the mark goes once its time is up', (await see()).points.length === 0);

    // § off screen, on another sheet
    await open(); await page.keyboard.press('0'); await page.keyboard.press('s');
    await page.evaluate(async () => { const ws = window.__ws, M = await import('./src/ui/camera.js'); M.place(ws.cam, 0.95, 0.95, 195, 400, 8); window.dispatchEvent(new Event('resize')); });
    await wait(200); const c = await see(); await burn([cell], 1); await wait(200); const d = await see(), o = d.points[0] || {};
    check('off screen, on the Soil sheet: an arrow at the edge with a flame; the view stays', o.off && o.x > 0 && o.x < 390 && o.y > 0 && o.y < 844 && o.drawn && d.view === c.view, JSON.stringify(d));
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-arrow.png' });

    // § the run comes, ends and comes back
    await open(); const run = (list, gravel) => page.evaluate(([l, g]) => { window.__ws.treeWork.salmon(l, g, 0.5); }, [list, gravel]);
    const gravel = [150 * 256 + 90, 6, 152 * 256 + 100, 6, 153 * 256 + 112, 6];
    await run([0, 0, 0, 0, 20], gravel); await wait(200); const s = await see(), q = s.points[0] || {};
    check('the first run: its words, and a red ring on the middle gravel cell', s.line.startsWith('Salmon are running') && s.points.length === 1 && s.spots[0].cell === gravel[2] && Math.abs(q.cx - 100.5) < 0.5 && q.ink.startsWith('rgba(172, 40, 28') && q.drawn, JSON.stringify(s));
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-salmon.png' });
    await run([20, 0, 0, 0, 30], gravel); await wait(100); check('the next year\'s run gets none', (await see()).points.length === 1);
    await page.evaluate(() => { window.__ws.key.tell('inviteMiss'); window.__ws.swim.tick(60, true); });
    await run([0, 0, 0, 0, 0], []); await run([0, 0, 0, 0, 20], []); await wait(100); check('a run with no gravel known: no mark', (await see()).points.length === 0);
    check('every kind has its colour and picture', Object.keys(KINDS).join() === 'beavers,fire,salmon');
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
