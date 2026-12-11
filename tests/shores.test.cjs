// Shore lines (systems/shores.md, Build 37): lakes and ponds traced as smooth lines on the water depth, in cached
// blocks, retraced only where the water moved; and in the game, drawn with no errors.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const S = await import('../src/render/shores.js');
  const n = 64, N = n * n, show = C.WATER_SHOW;
  const all = (sh, cb) => { const segs = []; for (let cy = 0; cy < sh.n; cy++) for (let cx = 0; cx < sh.n; cx++) segs.push(...S.shoreSegments(sh, cx, cy)); return segs; };
  const shoreOf = (depth, chunk) => { const sh = S.makeShores(n, chunk); S.setWater(sh, depth, true); return { sh, segs: all(sh) }; };

  // § a round pond: depth falls through WATER_SHOW at radius R around (cx, cy), in cell-centre coordinates
  const R = 9.3, px = 30.2, py = 27.6;
  const pond = Float32Array.from({ length: N }, (_, i) => { const x = i % n + 0.5, y = Math.floor(i / n) + 0.5; return Math.max(0, show * (1 + (R - Math.hypot(x - px, y - py)) / 4)); });
  const { segs } = shoreOf(pond);
  let worst = 0;
  for (let i = 0; i < segs.length; i += 2) worst = Math.max(worst, Math.abs(Math.hypot(segs[i] - px, segs[i + 1] - py) - R));
  // closed and one piece: every end meets exactly one other, and walking from one segment visits them all
  const key = (x, y) => x.toFixed(4) + ',' + y.toFixed(4), ends = new Map();
  for (let i = 0; i < segs.length; i += 4) for (const j of [0, 2]) { const k = key(segs[i + j], segs[i + j + 1]); ends.set(k, (ends.get(k) || []).concat(i)); }
  const closed = [...ends.values()].every(v => v.length === 2);
  const seen = new Set([0]), stack = [0];
  while (stack.length) { const i = stack.pop(); for (const j of [0, 2]) for (const o of ends.get(key(segs[i + j], segs[i + j + 1]))) if (!seen.has(o)) { seen.add(o); stack.push(o); } }
  check('a round pond gives a shore line', segs.length > 40, segs.length / 4 + ' segments');
  check('… closed, in one piece', closed && seen.size === segs.length / 4, `closed ${closed}, ${seen.size} of ${segs.length / 4}`);
  check('… within half a cell of the true circle', worst < 0.5, worst.toFixed(3));

  // § no shore where there is no open water, nor along a river one cell wide (it is ink already)
  check('a dry field gives no shore line', shoreOf(new Float32Array(N).fill(show * 0.9)).segs.length === 0);
  const river = new Float32Array(N); for (let y = 0; y < n; y++) river[y * n + 20 + (y >> 3)] = show * 3;
  check('a river one cell wide gives no shore line', shoreOf(river).segs.length === 0);
  const wide = new Float32Array(N); for (let y = 0; y < n; y++) for (let x = 20; x < 24; x++) wide[y * n + x] = show * 3;
  check('… but a channel four cells wide does', shoreOf(wide).segs.length > 0);

  // § the same traced whole or in blocks (no gaps or doubles at block edges)
  const bumpy = Float32Array.from({ length: N }, (_, i) => { const x = i % n, y = Math.floor(i / n); return show * (1 + Math.sin(x / 3.1) * Math.cos(y / 4.3) + 0.4 * Math.sin((x + y) / 2.2)); });
  const segSet = s => { const a = []; for (let i = 0; i < s.length; i += 4) { const p = key(s[i], s[i + 1]), q = key(s[i + 2], s[i + 3]); a.push(p < q ? p + ' ' + q : q + ' ' + p); } return a.sort().join('|'); };
  const whole = shoreOf(bumpy, n).segs, blocks = shoreOf(bumpy, 16).segs;
  check('the shore is the same traced whole or block by block', whole.length > 0 && segSet(whole) === segSet(blocks), `${whole.length / 4} and ${blocks.length / 4} segments`);

  // § only blocks near a change are retraced
  const sh = S.makeShores(n); S.setWater(sh, bumpy, true); all(sh);
  const before = sh.cache.slice(), moved = bumpy.slice();
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) moved[y * n + x] = show * 4; // the top-left corner floods
  const touched = S.setWater(sh, moved);
  const tracedBefore = sh.traced; let boxes = 0;
  while (sh.queue.length) if (S.stepShores(sh, 1)) boxes++;
  const kept = sh.cache.filter((c, k) => c === before[k]).length;
  check('water changing in one corner retraces only the blocks there', touched === 1 && sh.traced - tracedBefore === 1 && kept === sh.cache.length - 1, `touched ${touched}, traced ${sh.traced - tracedBefore}, kept ${kept} of ${sh.cache.length}`);
  check('… and its changed shore is handed back to redraw', boxes === 1);
  const again = S.setWater(sh, moved.slice());
  check('the same water again retraces nothing', again === 0 && sh.queue.length === 0, `${again} blocks`);

  // § in the game: no errors, shores traced, and drawn on the map at the opening zoom
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { return out.concat([{ name: 'playwright is available', ok: false }]); }
  const srv = await serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(srv.url + '?seed=14&new=1');
    await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 15000 });
    await page.evaluate(() => { window.__ws.game.clock.seasons = 4 * 6 + 0.3; }); // Year 7, spring: lakes have filled
    const segsIn = () => { let k = 0; for (const c of window.__ws.shores.cache) if (c) k += c.length / 4; return k; };
    await page.waitForFunction(`(${segsIn})() > 100`, null, { timeout: 20000 }).catch(() => {});
    const info = await page.evaluate(`({ segs: (${segsIn})() })`);
    check('in the game the lakes get shore lines', info.segs > 100, info.segs + ' segments');
    await page.waitForTimeout(500);
    check('in the game: no errors', errors.length === 0, errors.join(' | '));
    await page.close();
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
