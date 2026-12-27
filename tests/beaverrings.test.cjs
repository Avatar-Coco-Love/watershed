// Build 141 (systems/beaver-rings.md, D-322, D-323): a brown circle is chosen once a year and stays put through dry and
// wet seasons; a tap on one always brings beavers the next spring, two taps two families; the player's three places are
// theirs (beavers that came by themselves take none); the save keeps circles, invites and who came how (15 → 16); the
// circles show only for the animal chosen, and no hidden one takes a tap. Fails on 0.3.141 (circles chosen afresh each
// season, one invite, one cap for all, always drawn).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), B = await import('../src/sim/beaver.js'), W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js'), Sv = await import('../src/sim/save.js'), { makeWaterHost } = await import('../src/sim/worker.js');
  const R = await import('../src/render/forest.js'), Rs = await import('../src/render/salmon.js'), { makeInvite } = await import('../src/ui/invite.js');
  const { makeTreeWork } = await import('../src/ui/treework.js'), { lineFor, LINES } = await import('../src/ui/animals.js'), { seen, makeFirsts } = await import('../src/ui/firsts.js'), { NOTES } = await import('../src/ui/key.js');
  const N = 40, tryIt = (name, f) => { try { f(); } catch (e) { check(name, false, String(e)); } };
  // The synthetic valley of tests/beaver2.test.cjs: a gentle stream down column 20, woods a little over half ready.
  const valley = (wood = 0.6) => {
    const height = new Float32Array(N * N), water = W.makeWater(N), forest = Fo.makeForest(N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - 0.002 * y + 0.004 * Math.abs(x - 20);
    forest.cover.fill(C.BEAVER_WOOD / 81 * wood);
    const v = { height, water, forest, soil: { depth: new Float32Array(N * N).fill(0.01) } };
    v.flow = (k, deep = 0.005) => { for (let y = 0; y < N; y++) { water.fy[y * N + 20] = C.RIVER_FLOW * k; water.depth[y * N + 20] = deep; } };
    v.year = (y, seed = quiet) => B.yearBeavers(forest, v.soil, height, water, seed, y);
    v.flow(2); return v;
  };
  let quiet = 1; // a seed with no beavers coming by themselves in Years 0 to 29
  { const v = valley(3), base = v.height.slice(); quiet = [...Array(4000).keys()].find(s => { for (let y = 0; y < 30; y++) { const w = { forest: Fo.makeForest(N) }; w.forest.cover.fill(1); if (B.yearBeavers(w.forest, v.soil, base.slice(), v.water, s, y) >= 0) return false; } return true; }); }

  tryIt('a circle stays put', () => {
    const v = valley(); v.year(0); const first = v.forest.rings.join();
    check('circles come with the year, one for each place the player has left', v.forest.rings.length === C.BEAVER_MAX, first);
    let same = true;
    for (let y = 1; y < 12; y++) { v.flow([0.6, 2, 7, 1.5][y % 4], y % 3 ? 0.005 : 0.04); v.forest.cover[(y * 7 % N) * N + 18] = 1; v.year(y); same = same && v.forest.rings.join() === first; }
    check('dry years, floods and growing woods do not move a circle', same, `${first} → ${v.forest.rings.join()}`);
    v.flow(0); let y = 20; for (; y < 40 && v.forest.rings.length; y++) v.year(y);
    check(`a stream gone for ${C.BEAVER_RING_YEARS} years takes its circles`, y - 20 === C.BEAVER_RING_YEARS, String(y - 20));
    const w = valley(); w.year(0); w.forest.cover.fill(0); w.year(1); check('no woods, no circle, the same year', w.forest.rings.length === 0);
  });
  tryIt('a poor circle gives way', () => {
    const v = valley(); v.year(0); const first = v.forest.rings.slice();
    for (let y = 1; y <= 9; y++) { v.forest.cover.fill(C.BEAVER_WOOD / 81 * 0.6); for (let i = 0; i < N * N; i++) if (Math.abs(Math.floor(i / N) - 10) < 2) v.forest.cover[i] = 1; v.year(y); }
    const early = v.forest.rings.join() === first.join();
    for (let y = 10; y <= 12; y++) v.year(y);
    check(`a circle whose woods never grew gives way to a ready stream, and only after ${C.BEAVER_RING_STAY} years`, early && v.forest.rings.join() !== first.join() && v.forest.rings.some(c => B.woodNear(v.forest.cover, N, c) >= C.BEAVER_WOOD), `${first} → ${v.forest.rings}`);
  });
  tryIt('a tap always works', () => {
    const v = valley(); v.year(0); const [a, b] = v.forest.rings;
    v.forest.invites = [a, b]; v.flow(0.2, 0.05); v.year(1); // a drought right after the taps
    const homes = v.forest.beavers.filter((_, q) => q % 3 === 0);
    check('two circles tapped bring two families the next spring, though the stream ran low', homes.includes(a) && homes.includes(b) && !v.forest.invites.length, homes.join());
    check('... marked as the player\'s, their circles gone, one place left', B.invitedHomes(v.forest) === 2 && B.placesLeft(v.forest) === C.BEAVER_MAX - 2 && v.forest.rings.length <= 1 && !v.forest.rings.includes(a));
    const w = valley(); w.year(0); const c = w.forest.rings[0]; w.flow(0); for (let y = 1; y < C.BEAVER_RING_YEARS; y++) w.year(y);
    w.forest.invites = [c]; w.year(9); check('a circle in its last year still brings them', w.forest.beavers[0] === c);
  });
  tryIt('only yours count', () => {
    const v = valley(); v.forest.beavers = [5, 18, 31].flatMap(y => [y * N + 20, 0, 1]); v.forest.cover.fill(1); v.flow(2);
    v.year(0); check('three families that came by themselves leave the player every place', B.placesLeft(v.forest) === C.BEAVER_MAX && lineFor('beavers', { ...v.forest, rings: [] }) === 'none');
    const full = { ...Fo.makeForest(N), beavers: [5, 18, 31].flatMap(y => [y * N + 20, 0, 1 | 256]) };
    check('three the player placed fill them, and the plate says so plainly', B.placesLeft(full) === 0 && lineFor('beavers', full) === 'full' && LINES.full.startsWith(`All ${C.BEAVER_MAX} of your`) && B.ringSites(full, v.water, v.height).length === 0);
    // Beavers still come by themselves beside the player's three, and no more than three of them.
    const w = valley(3); w.forest.cover.fill(1); let most = 0; w.year(0); w.forest.invites = [w.forest.rings[0]];
    for (let y = 1; y < 150; y++) { w.forest.cover.fill(1); w.year(y, 7); most = Math.max(most, B.colonies(w.forest) - B.invitedHomes(w.forest)); }
    check('beavers still come by themselves', most > 0 && most <= C.BEAVER_MAX && B.invitedHomes(w.forest) === 1, String(most));
  });
  tryIt('the Worker', () => {
    const n = 32, host = makeWaterHost(), height = new Float32Array(n * n), forest = Fo.makeForest(n);
    for (let i = 0; i < n * n; i++) height[i] = 0.5 - 0.002 * Math.floor(i / n) + 0.004 * Math.abs(i % n - 16);
    forest.cover.fill(0.5); forest.age.fill(20); host({ type: 'init', size: n, seed: 3, height, steps: 0, forest });
    let turns = 0, was = null; const at = [];
    for (let s = 0; s < 40; s++) { const r = host({ type: 'steps', n: C.WATER_STEPS_PER_SEASON }); if (was !== null && r.rings.join() !== was) { turns++; at.push(s % 4); } was = r.rings.join(); }
    check('circles change only as a year turns, never with a season', turns > 0 && at.every(s => s === 3), at.join());
  });
  tryIt('the save', () => {
    const f = Fo.makeForest(N), t = { seed: 1, size: N, land: 1, height: new Float32Array(N * N).fill(0.3) }, clock = { seasons: 8, speed: 1, paused: true };
    Object.assign(f, { beavers: [10, 4, 37 | 256, 50, 5, 37], rings: [820, 100], ringAge: [3, 1, 7, 0], invites: [100] });
    const b = Sv.readSave(Sv.makeSave(t, clock, null, null, f)).forest, g = Fo.makeForest(N, b);
    check('a save keeps the circles, their years, the invites and whose each family is', [b, g].every(x => x.rings.join() === '820,100' && x.ringAge.join() === '3,1,7,0' && x.invites.join() === '100' && B.invitedHomes(x) === 1 && x.beavers.length === 6));
    const v = valley(), wt = { steps: 240, depth: v.water.depth, fx: v.water.fx, fy: v.water.fy };
    v.forest.beavers = [5 * N + 20, 0, 1];
    const old = JSON.parse(Sv.makeSave({ ...t, height: v.height }, clock, wt, null, v.forest)); old.format = 15; delete old.forest.rings; delete old.forest.ringAge; delete old.forest.invites;
    old.forest.invite = 20 * N + 20;
    const up = Sv.readSave(JSON.stringify(old)).forest;
    check('a 0.3.141 save opens with its invite kept, circles at once, and its beavers counted as come by themselves', up && up.invites.join() === String(20 * N + 20) && up.rings.length === 2 && up.rings.includes(20 * N + 20) && B.placesLeft(up) === C.BEAVER_MAX && B.colonies(up) === 1, up && up.rings.join());
    old.forest.rings = 'x'; old.forest.invite = 1e9; const bad = Sv.readSave(JSON.stringify(old)); check('an invite off the map is dropped', !!bad.forest && !bad.forest.invites.length);
  });
  tryIt('what shows', () => {
    const f = Fo.makeForest(N), view = { x: 0, y: 0, side: 400 }; Object.assign(f, { rings: [820, 100], invites: [], fishRings: [500] });
    const shows = c => { f.calling = c; return `${R.ringMarks(f, view).length}${Rs.fishRingMarks(f, view).length}`; };
    check('circles show only for the animal chosen; with no tool set (the signs) both', shows('') === '00' && shows('beavers') === '20' && shows('salmon') === '01' && shows(undefined) === '21');
    f.invites = [100]; check('a place invited keeps its lodge mark whatever is chosen', shows('') === '10' && shows('salmon') === '11');
    const lined = [], lost = [], tw = makeTreeWork(f, N, { onScreen: () => true, relines: b => lined.push(b), lost: c => lost.push(c) });
    tw.calling('beavers'); const q = tw.queue.length; tw.calling('beavers'); check('choosing Beavers relines the circles, once', q >= 1 && tw.queue.length === q);
    { const g = Fo.makeForest(48), w = makeTreeWork(g, 48, { onScreen: () => true, relines() {} }); g.rings = [16 * 48 + 16]; w.add([{ x0: 0, y0: 0, x1: 15, y1: 15, trees: true }]); w.calling('beavers');
      check('... whole, though a block of trees waits at its corner (B-039)', w.queue[0].x1 === 32 && w.queue.length === 2, JSON.stringify(w.queue));
      g.rings = [20 * 48 + 20]; w.add([{ x0: 32, y0: 32, x1: 47, y1: 47 }, w.box(g.rings[0])]); w.calling(''); check('... and first, though it already waited at the end', w.queue[0].x0 === 4, JSON.stringify(w.queue)); }
    tw.rings([820], []); check('an invite that brought none (its woods gone) is told', lost.join() === '100' && !!NOTES.inviteLost);
    f.invites = [820]; f.beavers = [820, 1, 257]; tw.rings([], []); check('... and one that did is not', lost.length === 1);
    const told = []; let animal = 'salmon'; Object.assign(f, { rings: [820], invites: [], beavers: [], stocks: [] });
    const inv = makeInvite(f, N, { link: { invite() {}, stock() {} }, tell: w => told.push(w), relines() {}, box: () => ({}), animal: () => animal });
    inv.tap(view, 205, 205); check('a hidden brown circle takes no tap meant for salmon', told.join() === 'inviteMiss' && !f.invites.length, told.join());
    animal = 'beavers'; inv.tap(view, 205, 205); f.rings.push(100); inv.tap(view, 205, 25); check('a second circle tapped keeps the first', f.invites.join() === '820,100', f.invites.join());
    f.calling = ''; check('the first circle is told once, with where to look', seen({}, null, f)('circle') && makeFirsts().pick({ years: 3, sheet: 'map', there: k => k === 'circle' && seen({}, null, f)(k), busy: false }) === 'circle' && !seen({}, null, { ...f, rings: [] })('circle'));
  });
  return out;
}
module.exports = { run };
