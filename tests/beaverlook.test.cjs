// Beavers one can see (Build 132, systems/beaver-look.md, D-317). By hand: the marks grow with zoom between their limits and
// fit the box relined for them; two colonies close by do not lie on each other; the beaver takes the best water near its
// lodge and never leaves the wet cells or passes the dam; with none it rests. In the browser: it swims at any speed of the
// clock, holds still paused and with reduced motion; news marks its spot, on screen and off, and never moves the view; a
// colony that leaves takes its beaver with it. Fails on 0.3.132 (no render/beaver.js).
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), R = await import('../src/render/beaver.js'), T = await import('../src/ui/treework.js');
  const Fo = await import('../src/sim/forest.js'), { pointAt } = await import('../src/ui/points.js');
  const N = 64, site = 32 * N + 32, SOUTH = 1 | (1 << 2) | (1 << 5), view = k => ({ x: 0, y: 0, side: N * k });
  const forest = Fo.makeForest(N);

  // § size: with zoom, between the limits
  const zs = [0.9, 1.4, 6, 8, 11, 12, 17].map(R.markZ);
  check('the marks grow with zoom between BEAVER_Z', zs[0] === C.BEAVER_Z[0] && zs[1] === zs[0] && zs[3] > zs[2] && zs[4] > zs[3] && zs[5] === C.BEAVER_Z[1] && zs[6] === zs[5], zs.join());
  {
    forest.beavers = [site, 0, SOUTH];
    const seen = k => { const pts = [], ctx = new Proxy({}, { get: (t, p) => p in t ? t[p] : (...a) => { if (p === 'moveTo' || p === 'lineTo') pts.push([a[0], a[1]]); if (p === 'arc') pts.push([a[0] - a[2], a[1]], [a[0] + a[2], a[1] - a[2]]); }, set: (t, p, v) => { t[p] = v; return true; } });
      R.drawDams(ctx, forest, view(k), 0, 0, N * k, N * k); return pts; };
    const wide = pts => Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0]));
    check('close up the dam and lodge are bigger than far out', wide(seen(12)) > 1.5 * wide(seen(1.4)), `${wide(seen(1.4))} ${wide(seen(12))}`);
    let box = null; const tw = T.makeTreeWork(Fo.makeForest(N), N, { onScreen: () => true, relines: () => {} });
    tw.beavers([site, 0, SOUTH]); box = tw.queue[0];
    const inside = [0.95, 1.4, 5, 17].every(k => seen(k).every(([x, y]) => x > box.x0 * k && x < (box.x1 + 1) * k && y > box.y0 * k && y < (box.y1 + 1) * k));
    check('the box relined for a dam holds all its marks, on the smallest map too', inside, JSON.stringify(box));
    forest.beavers = [site, 0, SOUTH, site + C.BEAVER_APART, 0, SOUTH];
    const [a, b] = R.damMarks(forest, view(1.4)), apart = Math.hypot(a.hx - b.hx, a.hy - b.hy);
    check('two colonies 12 cells apart far out: lodges and dams clear of each other', apart > 10 * a.z && Math.abs(a.mx - b.mx) > a.half + b.half - 2 && a.side !== b.side, `${apart} ${a.side} ${b.side}`);
  }

  // § its water (the stream runs south; upstream is up)
  {
    const water = (open = [], river = []) => { const w = { depth: new Float32Array(N * N), flow: new Float32Array(N * N) }; for (const c of open) w.depth[c] = 0.02; for (const c of river) w.flow[c] = 0.01; return w; };
    const at = (x, y) => (32 + y) * N + 32 + x, wet = new Int8Array(N * N), none = new Int8Array(N * N);
    const river = [1, 2, 3, 4, 5, 6].map(y => at(0, -y)), pond = [[0, -7], [0, -8], [-1, -7], [-1, -8], [-2, -8]].map(p => at(...p));
    for (const [x, y] of [[5, -2], [5, -3], [5, -4], [6, -4]]) wet[at(x, y)] = C.WETLAND_YEARS;
    const kind = (o, r, m) => { const s = R.swimWater(water(o, r), m, N, site, SOUTH); return s ? s.kind : 0; };
    check('it swims in open water first, then the river, then the marsh; with none it rests', kind(pond, river, wet) === 3 && kind([], river, wet) === 2 && kind([], [], wet) === 1 && kind([], [], none) === 0);
    check('water only below the dam is none', kind([at(0, 1), at(0, 2), at(0, 3), at(0, 4)], [], none) === 0);
    const w = water(pond, river), s = R.makeSwimmer(N, site, SOUTH); s.look(w, wet, 1);
    let dry = 0, far = 0; const seen = new Set(), x0 = s.x, y0 = s.y;
    for (let i = 0; i < 20000; i++) { s.swim(0.03, 1 / 60); const c = Math.floor(s.y) * N + Math.floor(s.x); seen.add(c); far = Math.max(far, Math.hypot(s.x - x0, s.y - y0)); if (!pond.includes(c) && !river.includes(c)) dry++; }
    check('it stays on water, and gets about', dry === 0 && far > 1 && seen.size >= 4, `${dry} dry, ${far}, ${seen.size} cells`);
    const x = s.x, y = s.y; s.look({ ...w }, wet, 1);
    check('new water that still holds it leaves it where it is', s.x === x && s.y === y && s.jumps === 0);
    s.look(water(), none, 1); check('its water gone, it rests on its lodge', s.rests && s.jumps === 1);
  }
  const box = { x: 0, y: 100, w: 390, h: 500 };
  check('a spot on screen is marked where it is; off screen at the edge, pointing to it', pointAt(50, 300, box).on && (p => !p.on && p.x === 356 && p.y === 300 && p.angle === 0)(pointAt(900, 300, box)) && (p => !p.on && p.y === 134 && p.angle < 0)(pointAt(200, -50, box)));

  // § the browser: every cell a marsh, so there is always somewhere to swim
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { check('playwright is available', false, 'npm i --no-save playwright'); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { try { localStorage.setItem('watershed.hints', 'all'); } catch (_) { /* none */ } });
    await page.goto(srv.url + '?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.drawnWater, null, { timeout: 15000 });
    const cell = 128 * 256 + 128;
    const come = list => page.evaluate(async list => { const ws = window.__ws, C = await import('./src/config.js'); ws.game.clock.paused = true; ws.treeWork.take = () => false; // the Worker's own trees stay out of it
      ws.forest.wet = new Int8Array(65536).fill(C.WETLAND_YEARS); ws.treeWork.beavers(list); }, list);
    const wait = ms => page.waitForTimeout(ms);
    const see = () => page.evaluate(() => ({ at: [...document.querySelectorAll('.beaver')].map(e => e.style.transform).join(), n: document.querySelectorAll('.beaver').length, view: JSON.stringify(window.__ws.view),
      points: [...document.querySelectorAll('.point')].map(e => { const m = new DOMMatrix(getComputedStyle(e).transform); return { x: m.e, y: m.f, off: e.classList.contains('off') }; }), spots: window.__ws.swim.spots }));
    const v0 = (await see()).view;
    await come([cell, 1, SOUTH]); await wait(300);
    const a = await see(); await wait(500); const b = await see();
    check('a colony has a beaver; paused it holds still', a.n === 1 && a.at !== '' && a.at === b.at, a.at + ' | ' + b.at);
    const v = JSON.parse(v0), p = a.points[0] || {};
    check('news marks its spot on screen, and the view stays', a.points.length === 1 && !p.off && Math.abs(p.x - v.x - 128.5 * v.side / 256) < 1 && Math.abs(p.y - v.y - 128.5 * v.side / 256) < 1 && a.view === v0, JSON.stringify(a.points));
    const pace = async speed => { await page.evaluate(s => window.__ws.hud.actions.speed(s), speed); // px it swims a real second, waits left out
      return page.evaluate(() => new Promise(done => { const ws = window.__ws, s = ws.swim.swimmers[0], k = ws.view.side / 256, steps = []; ws.game.clock.paused = false; let x = s.x, y = s.y, last = performance.now(), n = 0;
        const f = () => { const now = performance.now(), d = Math.hypot(s.x - x, s.y - y) * k; if (d > 0 && now - last < 90) steps.push(d / (now - last) * 1000); x = s.x; y = s.y; last = now; if (++n < 90) requestAnimationFrame(f); else { ws.game.clock.paused = true; steps.sort((a, b) => a - b); done(steps[steps.length >> 1] || 0); } }; requestAnimationFrame(f); })); };
    const slow = await pace(1), fast = await pace(30);
    check('it swims, and as fast at 1× as at 30×', slow > 2 && fast > 2 && slow / fast < 1.6 && fast / slow < 1.6, `${slow} ${fast}`);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { window.__ws.game.clock.paused = false; }); const c = await see(); await wait(500); const d = await see();
    check('with reduced motion it is drawn and stays put', c.n === 1 && c.at === d.at); await page.emulateMedia({ reducedMotion: 'no-preference' });
    // zoomed in on a far corner: the news is off screen, up and to the left
    await page.keyboard.press('0'); // the player's own view from here on
    await page.evaluate(async () => { const ws = window.__ws, M = await import('./src/ui/camera.js'); ws.game.clock.paused = true; M.place(ws.cam, 0.95, 0.95, 195, 400, 8); window.dispatchEvent(new Event('resize')); });
    await wait(200); const e = await see(); await come([]); await wait(300); const f = await see();
    const off = f.points[f.points.length - 1] || {};
    check('a colony that leaves takes its beaver with it, and says where', f.n === 0 && f.spots.some(s => s.which === 'left' && s.cell === cell), JSON.stringify(f.spots));
    check('off screen, an arrow at the edge; the view stays', off.off && off.x > 0 && off.x < 390 && off.y > 0 && off.y < 844 && f.view === e.view, JSON.stringify(f.points));
    await page.evaluate(() => { window.__ws.key.tell('inviteMiss'); window.__ws.swim.tick(60, true); });
    check('a mark goes once its time is up and its words are gone', (await see()).points.length === 0);
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); if (srv.close) srv.close(); }
  return out;
}
module.exports = { run };
