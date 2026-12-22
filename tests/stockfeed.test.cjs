// Lake salmon feed the trees on their shore, not its soil (Build 119, D-299, D-303; systems/stocked.md). Headless, on made-up
// valleys: a full lake's trees gain exactly what a full run's bank gains, a half full one's half, and the shore's soil and land stay; water that does not suit them, and salmon
// that joined the run, feed no shore; what the run fed is not fed again; the news of it, once. The note's fit: tests/key.test.cjs.
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok: !!ok, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  const tryIt = (name, f) => { let r; try { r = f(); } catch (e) { r = [false, e.message]; } check(name, ...(Array.isArray(r) ? r : [r])); };
  const C = await import('../src/config.js'), Sa = await import('../src/sim/salmon.js'), W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js'), St = await import('../src/sim/stock.js'), { makeWaterHost } = await import('../src/sim/worker.js'), { NOTES } = await import('../src/ui/key.js');
  const N = 40, cx = 20, at = (x, y) => y * N + x, G = C.SALMON_FEED_GROW * 0.4 * 0.6, near = (a, b) => Math.abs(a - b) < 1e-6;
  // N × N falling south, trees at 0.4 everywhere (or `cover`), a stream down column 20 if `stream`, round lakes [x, y, radius].
  const valley = ({ lakes = [[10, 12, 4]], stream = false, cover = 0.4, deep = 0.05 } = {}) => {
    const height = new Float32Array(N * N), water = W.makeWater(N), forest = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01), siltYear: new Float32Array(N * N) };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[at(x, y)] = 0.4 - 0.002 * y + 0.004 * Math.abs(x - cx);
    if (stream) for (let y = 0; y < N; y++) { water.fy[at(cx, y)] = C.RIVER_FLOW * 2; water.depth[at(cx, y)] = 0.005; }
    for (const [X, Y, r] of lakes) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - X, y - Y) <= r) water.depth[at(x, y)] = deep;
    forest.cover.fill(cover); return { height, water, forest, soil };
  };
  const capOf = v => Math.floor(St.bodyOf(v.water, v.forest, N, at(10, 12)).cells.length * C.STOCK_PER_CELL);
  // One autumn (seed 1); what each cell gained: [soil, height, cover].
  const autumn = (v, year = 7) => { const s = v.soil.depth.slice(), h = v.height.slice(), c = v.forest.cover.slice(); Sa.yearSalmon(v.forest, v.soil, v.height, v.water, 1, year);
    return i => [v.soil.depth[i] - s[i], v.height[i] - h[i], v.forest.cover[i] - c[i]]; };
  const fedOf = (g, k = 1) => near(g[0], C.SALMON_FEED_SOIL * k) && near(g[1], C.SALMON_FEED_SOIL * k) && near(g[2], G * k), none = g => g.every(x => x === 0);
  const trees = (g, k = 1) => g[0] === 0 && g[1] === 0 && near(g[2], G * k); // by a lake: no soil, no higher land
  const any = got => { let k = 0; for (let i = 0; i < N * N; i++) if (!none(got(i))) k++; return k; };

  tryIt('a full lake\'s trees gain what a full run\'s bank gains; its soil and land stay as they were, the bank\'s rise', () => {
    const a = valley(), b = valley({ lakes: [], stream: true }); a.forest.stocks = [at(10, 12), capOf(a)]; b.forest.salmon = [0, 0, 0, 1000, 0];
    const lake = autumn(a), bank = autumn(b), g = lake(at(15, 12)), h = bank(at(21, 12));
    return [b.forest.share === 1 && trees(g) && fedOf(h) && near(g[2], h[2]), [g, h]]; });
  tryIt('two cells out and no farther; not the lake itself', () => { const v = valley(); v.forest.stocks = [at(10, 12), capOf(v)]; const g = autumn(v);
    return [trees(g(at(16, 12))) && none(g(at(17, 12))) && none(g(at(10, 12))) && none(g(at(14, 12))), [g(at(16, 12)), g(at(17, 12))]]; });
  tryIt('nor its marsh, which the salmon count as its water', () => { const v = valley(); v.forest.wet[at(15, 12)] = 255; v.forest.stocks = [at(10, 12), 999]; const g = autumn(v); return [none(g(at(15, 12))) && trees(g(at(17, 12))), [g(at(15, 12)), g(at(17, 12))]]; });
  tryIt('a half full lake feeds half (its fish after the year\'s growth)', () => { const v = valley(), cap = capOf(v), fish = Math.floor(cap / 3); v.forest.stocks = [at(10, 12), fish]; const now = Math.ceil(fish * C.STOCK_GROW), g = autumn(v)(at(15, 12));
    return [now === cap / 2 && v.forest.stocks[1] === now && trees(g, 0.5), [cap, now, g]]; });
  tryIt('two stocks in one lake feed it once', () => { const v = valley(); v.forest.stocks = [at(9, 12), 500, at(11, 12), 500]; const g = autumn(v)(at(15, 12)); return [trees(g), g]; });
  tryIt('a bare lake and a small pond feed nothing', () => { const a = valley({ cover: 0.05 }), b = valley({ lakes: [[10, 12, 1]] }); a.forest.stocks = [at(10, 12), 40]; b.forest.stocks = [at(10, 12), 40];
    const r = [any(autumn(a)), any(autumn(b))]; return [r.join() === '0,0' && a.forest.stocks[1] === 20 && b.forest.stocks[1] === 20, r]; });
  // The lake joined to the stream: its salmon leave with the run, and only the run's gravel feeds the land.
  tryIt('salmon that join the run feed no lake', () => { const v = valley({ stream: true, lakes: [[14, 12, 5.2]], deep: 0.015 }), far = at(8, 12); v.forest.stocks = [at(14, 12), 500]; const g = autumn(v);
    return [v.forest.stocks.length === 0 && v.forest.salmon[4] >= 500 && none(g(far)) && fedOf(g(at(21, 30))), [v.forest.stocks, v.forest.salmon, g(far), g(at(21, 30))]]; });
  tryIt('a bank fed by the run is not fed again by a lake, and the run\'s banks stay the run\'s', () => {
    const v = valley({ stream: true, lakes: [[13, 12, 3]] }); v.forest.stocks = [at(13, 12), 999]; v.forest.salmon = [0, 0, 0, 1000, 0]; const g = autumn(v), both = at(18, 12), lake = at(17, 12);
    return [v.forest.stocks.length === 2 && fedOf(g(both)) && trees(g(lake)) && v.forest.fed.includes(both) && !v.forest.fed.includes(lake), [g(both), g(lake), v.forest.stocks]]; });
  tryIt('in an autumn with no run, the banks the last run fed are fed by the lake', () => { const v = valley({ lakes: [[13, 12, 3]] }); v.forest.stocks = [at(13, 12), 999]; v.forest.fed = [at(17, 12)]; const g = autumn(v); return [trees(g(at(17, 12))) && v.forest.fed.join() === String(at(17, 12)), g(at(17, 12))]; });
  tryIt('no salmon put in: 30 years leave the lake\'s shore as it was', () => { const v = valley(), h = v.height.slice(), c = v.forest.cover.slice(); for (let y = 1; y <= 30; y++) Sa.yearSalmon(v.forest, v.soil, v.height, v.water, 1, y);
    return v.height.every((x, i) => x === h[i]) && v.forest.cover.every((x, i) => x === c[i]) && v.soil.depth.every(x => x === Math.fround(0.01)); });

  // § news
  const news = (v, k) => { const t = []; for (let y = 1; y <= k; y++) { Sa.yearSalmon(v.forest, v.soil, v.height, v.water, 1, y); t.push(v.forest.stockNews); } return t.filter(Boolean).join(); };
  tryIt('a lake that fills among woods says it feeds them, once', () => { const v = valley(); St.addStock(v.forest, at(10, 12)); const a = news(v, 6); v.forest.stocks[1] = 3; const b = news(v, 9); return [a === 'stockFeeds' && b === '', [a, b]]; });
  tryIt('where the run feeds all its woods already, only that it is full', () => { const v = valley({ stream: true, lakes: [[17, 12, 1.5], [17, 14, 1.5]] });
    v.forest.cover.fill(0); for (let y = 0; y < N; y++) for (const x of [18, 19, 21, 22]) v.forest.cover[at(x, y)] = 0.5; // woods on the run's banks alone
    v.forest.stocks = [at(16, 12), 1]; v.forest.salmon = [1000, 1000, 1000, 1000, 0]; const t = []; for (let y = 4; y < 12; y++) { Sa.yearSalmon(v.forest, v.soil, v.height, v.water, 1, y); t.push(v.forest.stockNews); }
    const said = t.filter(Boolean).join(); return [said === 'stockFull', [t, v.forest.stocks]]; });
  check('its words', NOTES.stockFeeds === 'The salmon you added now fill their lake and feed its woods', NOTES.stockFeeds);

  { // The Worker: the same autumn's reply brings the news, and the trees with the lake's shore fed; the land as without salmon.
    const go = fish => {
      const n = 48, h = new Float32Array(n * n), depth = new Float32Array(n * n), cover = new Float32Array(n * n).fill(0.4), age = new Uint8Array(n * n).fill(20);
      for (let i = 0; i < n * n; i++) { h[i] = 0.5 + 0.0004 * Math.hypot(i % n - 24, Math.floor(i / n) - 24) ** 2; depth[i] = Math.max(0, 0.53 - h[i]); }
      const host = makeWaterHost(); host({ type: 'init', size: n, seed: 1, height: h, depth, forest: { cover, age, dead: new Float32Array(n * n), stocks: fish ? [24 * n + 24, 60] : [] } });
      let r; for (let s = 0; s < 2; s++) r = host({ type: 'steps', n: C.WATER_STEPS_PER_SEASON }); return r; };
    tryIt('the Worker brings the news and the fed shore in autumn\'s reply', () => { const a = go(true), b = go(false); let up = 0, thick = 0; for (let i = 0; i < a.height.length; i++) { if (a.height[i] !== b.height[i] || a.soil[i] !== b.soil[i]) up++; if (a.cover[i] > b.cover[i]) thick++; }
      return [a.stockNews === 'stockFeeds' && b.stockNews === '' && up === 0 && thick > 20, [a.stockNews, a.stocks, up, thick]]; });
  }
  return out;
}
module.exports = { run };
