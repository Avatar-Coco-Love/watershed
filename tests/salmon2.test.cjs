// Salmon 2 (Build 69, systems/salmon.md § Salmon 2; D-123, Q-035 a, Q-037 a, Q-041 a): red rings where the run nearly
// reaches gravel (a cut-off stream within SALMON_NEAR cells, a step just over the leap); an invite there takes the
// water near it into the way and brings strays the first autumn; spawned-out fish feed the banks (soil, growth); the
// Worker, the save (9 → 10), the Invite tool and the marks carry it. Each fails on Build 68 (no fishRings, no feeding).
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js');
  const Sa = await import('../src/sim/salmon.js');
  const W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js');
  const Sv = await import('../src/sim/save.js');
  const R = await import('../src/render/salmon.js');
  const { makeTreeWork } = await import('../src/ui/treework.js');
  const { makeInvite, ringAt } = await import('../src/ui/invite.js');
  const { makeWaterHost } = await import('../src/sim/worker.js');
  const { NOTES } = await import('../src/ui/key.js');

  // § a synthetic valley (as tests/salmon.test.cjs): N × N falling south to the mouth; a shaded stream down column 20,
  // with a dry `gap` of rows below `cut` (the upper stream is cut off from the lower one, which reaches the mouth).
  const N = 40, cx = 20;
  const valley = ({ cut = -1, gap = 4, step = 0, wood = true } = {}) => {
    const height = new Float32Array(N * N), water = W.makeWater(N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - 0.002 * y + 0.004 * Math.abs(x - cx) + (step && y < 20 ? step : 0);
    for (let y = 0; y < N; y++) { if (cut >= 0 && y >= cut && y < cut + gap) continue; water.fy[y * N + cx] = C.RIVER_FLOW * 2; water.depth[y * N + cx] = 0.005; }
    const forest = Fo.makeForest(N), soil = { depth: new Float32Array(N * N).fill(0.01), siltYear: new Float32Array(N * N) };
    if (wood) forest.cover.fill(1);
    return { height, water, forest, soil };
  };
  const reach = v => Sa.salmonWay(v.water, v.height, v.forest).reduce((s, x) => s + x, 0);
  const rings = v => Sa.fishRings(v.forest, v.soil, v.height, v.water);

  // § rings
  {
    const whole = valley();
    check('no ring where the run already reaches all the gravel', rings(whole).length === 0);
    const cut = valley({ cut: 16, gap: 4 }), r = rings(cut), wayBefore = reach(cut);
    check(`a stream cut off ${4} cells above the way (under SALMON_NEAR ${C.SALMON_NEAR}) shows a ring on the way next to it`,
      r.length === 1 && r[0] % N === cx && Math.floor(r[0] / N) === 20, JSON.stringify(r.map(c => [c % N, Math.floor(c / N)])));
    cut.forest.fishInvite = r[0];
    check('an invite there takes the cut-off stream into the way (it climbs on to its top)', wayBefore === N - 20 && reach(cut) === N - 4, `${wayBefore} → ${reach(cut)}`);
    check('the invited ring is kept while it is still a site', JSON.stringify(rings(cut)) === JSON.stringify(r));
    const far = valley({ cut: 10, gap: C.SALMON_NEAR + 4 });
    check('no ring where the cut-off stream is farther than SALMON_NEAR', rings(far).length === 0);
    const bare = valley({ cut: 16, wood: false });
    check('no ring when the stream above has no gravel (no shade)', rings(bare).length === 0);
    const step = valley({ step: C.SALMON_LEAP + 0.01 });
    const s = rings(step);
    check(`a step just over SALMON_LEAP (under SALMON_STEP ${C.SALMON_STEP}) with gravel above shows a ring at its foot`,
      reach(step) === 20 && s.length === 1 && Math.floor(s[0] / N) === 20, JSON.stringify(s.map(c => [c % N, Math.floor(c / N)])));
    step.forest.fishInvite = s[0];
    check('an invite at the step brings the run over it', reach(step) === N);
    const none = valley({ cut: 30, gap: 10 }); // the way never starts: the stream ends before the mouth
    check('no ring with no way at all', rings(none).length === 0);
  }
  // § the invite brings strays at once
  {
    let seed = 0;
    for (let s = 1; s < 200 && !seed; s++) { const v = valley(); if (Sa.yearSalmon(v.forest, v.soil, v.height, v.water, s, 3) === 0) seed = s; }
    const v = valley(); v.forest.fishInvite = 20 * N + cx;
    const r = Sa.yearSalmon(v.forest, v.soil, v.height, v.water, seed, 3);
    check('an invite brings SALMON_STRAY fish the first autumn there is gravel (no draw)', seed > 0 && r === C.SALMON_STRAY, `seed ${seed}: ${r}`);
    const gap = valley(); gap.forest.fishInvite = 20 * N + cx; gap.forest.salmon = [0, 0, 0, 40, 0];
    check('an invite starts a run; it does not fill a gap in one (Q-040 a)', Sa.yearSalmon(gap.forest, gap.soil, gap.height, gap.water, seed, 4) === 0);
    const cut = valley({ cut: 16 }); cut.forest.fishInvite = 20 * N + cx; cut.forest.salmon = [0, 0, 0, 0, 0]; cut.forest.salmon[3] = 50;
    Sa.yearSalmon(cut.forest, cut.soil, cut.height, cut.water, seed, 7);
    check('once invited, the run spawns on the gravel above the gap too', cut.forest.gravel.length / 2 === N - 4, `${cut.forest.gravel.length / 2}`);
  }
  // § feeding the banks
  {
    const v = valley(), plain = valley();
    for (const f of [v.forest, plain.forest]) { f.cover.fill(0.4); }
    v.forest.salmon = [0, 0, 0, 1000, 0];
    const h0 = Float32Array.from(v.height), s0 = Float32Array.from(v.soil.depth), c0 = Float32Array.from(v.forest.cover);
    Sa.yearSalmon(v.forest, v.soil, v.height, v.water, 1, 7);
    const bank = 20 * N + cx + 1, far = 20 * N + cx + C.SALMON_FEED_R + 1, bed = 20 * N + cx;
    check('a full run feeds a bank: SALMON_FEED_SOIL more soil, the land rising with it', Math.abs(v.soil.depth[bank] - s0[bank] - C.SALMON_FEED_SOIL) < 1e-6 && Math.abs(v.height[bank] - h0[bank] - C.SALMON_FEED_SOIL) < 1e-6,
      `${v.soil.depth[bank] - s0[bank]} ${v.height[bank] - h0[bank]}`);
    check('a fed wood grows: SALMON_FEED_GROW × c(1 − c) more', Math.abs(v.forest.cover[bank] - c0[bank] - C.SALMON_FEED_GROW * 0.4 * 0.6) < 1e-6, `${v.forest.cover[bank] - c0[bank]}`);
    check(`banks beyond SALMON_FEED_R (${C.SALMON_FEED_R}) and the stream bed itself are not fed`, v.soil.depth[far] === s0[far] && v.soil.depth[bed] === s0[bed] && v.forest.cover[far] === c0[far]);
    check('the banks fed are listed for the marks', v.forest.fed.length === N * 2 * C.SALMON_FEED_R && v.forest.fed.includes(bank) && !v.forest.fed.includes(bed), `${v.forest.fed.length}`);
    const part = valley(); part.forest.cover.fill(0.4); part.forest.salmon = [0, 0, 0, 2, 0];
    const p0 = part.soil.depth[bank]; Sa.yearSalmon(part.forest, part.soil, part.height, part.water, 1, 7);
    check('a small run feeds less (by its share of the gravel)', part.soil.depth[bank] - p0 < C.SALMON_FEED_SOIL / 4 && part.soil.depth[bank] > p0);
    const kept = v.forest.fed.length; v.forest.salmon = [0, 0, 0, 0, 0];
    const empty = valley({ wood: false }); Object.assign(empty.forest, { fed: v.forest.fed });
    Sa.yearSalmon(empty.forest, empty.soil, empty.height, empty.water, 1, 9);
    check('an empty autumn keeps the banks the last run fed', empty.forest.fed.length === kept);
  }
  // § the Worker: an invite for salmon, the rings and the banks in its reply
  {
    const host = makeWaterHost(), v = valley();
    host({ type: 'init', size: N, seed: 3, height: v.height, forest: { cover: v.forest.cover, age: v.forest.age, dead: v.forest.dead } });
    host({ type: 'invite', cell: 25 * N + cx, fish: true, seq: 2 });
    const r = host({ type: 'steps', n: C.LAND_SYNC_STEPS });
    check('the Worker keeps a salmon invite apart from the beavers\' and sends rings and fed banks', r.fishInvite === 25 * N + cx && r.invite === -1 && Array.isArray(r.fishRings) && Array.isArray(r.fed), JSON.stringify([r.fishInvite, r.invite]));
  }
  // § saved: round trip and the 9 → 10 upgrade
  {
    const n = 8, terrain = { seed: 5, size: n, height: new Float32Array(n * n).fill(0.3) }, clock = { seasons: 9, speed: 1, paused: false };
    const fo = Fo.makeForest(n); fo.fishInvite = 13;
    check('a salmon invite comes back from a save', Sv.readSave(Sv.makeSave(terrain, clock, null, null, fo)).forest.fishInvite === 13);
    check(`the save format is 10 or later (SAVE_FORMAT ${C.SAVE_FORMAT})`, C.SAVE_FORMAT >= 10);
    const old = JSON.parse(Sv.makeSave(terrain, clock, null, null, fo)); old.format = 9; delete old.forest.fishInvite;
    const up = Sv.readSave(JSON.stringify(old));
    check('a format-9 save loads with no salmon invite, its run kept', !up.error && up.forest.fishInvite === -1 && up.forest.salmon.length === 5, up.error || '');
    check('a new valley has no salmon invite, rings or fed banks', Fo.makeForest(n).fishInvite === -1 && Fo.makeForest(n).fishRings.length === 0 && Fo.makeForest(n).fed.length === 0);
  }
  // § the Invite tool: a red ring takes a salmon invite; a brown one stays the beavers'
  {
    const fo = Fo.makeForest(N), view = { x: 0, y: 0, side: 400 }, k = view.side / N, sent = [], told = [];
    fo.rings = [5 * N + 5]; fo.fishRings = [30 * N + 30];
    const inv = makeInvite(fo, N, { link: { invite: (c, fish) => sent.push([c, fish]) }, tell: w => told.push(w), relines: () => {}, box: () => ({}) });
    const kind = {}, c = ringAt(fo, view, N, 30.5 * k, 30.5 * k, kind);
    check('ringAt finds a red ring and says it is the salmon\'s', c === 30 * N + 30 && kind.fish === true);
    inv.tap(view, 30.5 * k + 3, 30.5 * k);
    check('a tap on a red ring invites salmon there (and tells so)', fo.fishInvite === 30 * N + 30 && fo.invite === -1 && sent[0][1] === true && told[0] === 'fishInvited' && !!NOTES.fishInvited);
    inv.tap(view, 5.5 * k, 5.5 * k);
    check('a tap on a brown ring still invites beavers, the salmon invite kept', fo.invite === 5 * N + 5 && fo.fishInvite === 30 * N + 30 && sent[1][1] === false && told[1] === 'invited');
    const a = inv.next(), b = inv.next();
    check('I steps through both kinds of ring', a && b && (a.x !== b.x || a.y !== b.y));
  }
  // § marks: red rings (the invited one solid) and fed banks, thinned on screen
  {
    const fo = Fo.makeForest(N), view = { x: 0, y: 0, side: 400 };
    fo.fishRings = [3 * N + 3, 30 * N + 30]; fo.fishInvite = 30 * N + 30;
    const m = R.fishRingMarks(fo, view);
    check('each red ring is drawn, the invited one marked', m.length === 2 && !m[0].invited && m[1].invited);
    for (let y = 0; y < N; y++) fo.fed.push(y * N + 21);
    const near = R.fedMarks(fo, view), wide = R.fedMarks(fo, { x: 0, y: 0, side: 80 });
    check(`fed banks: at most one dot in each SALMON_FED_PX (${C.SALMON_FED_PX}) square, fewer zoomed out`, near.length === N && wide.length < near.length && wide.length >= Math.floor(80 / C.SALMON_FED_PX), `${near.length} ${wide.length}`);
    const calls = []; const ctx = new Proxy({}, { get: (t, q) => q in t ? t[q] : (...a) => calls.push(q), set: (t, q, val) => { t[q] = val; return true; } });
    check('dots and rings draw in the salmon ink', R.drawFed(ctx, fo, view, 0, 0, 400, 400) === N && R.drawFishRings(ctx, fo, view, 0, 0, 400, 400) === 2 && ctx.strokeStyle === C.SALMON_INK);
  }
  // § the main thread: rings and fed banks relined; the first of each told once
  {
    const fo = Fo.makeForest(N), lines = []; let rung = 0, fed = 0;
    const tw = makeTreeWork(fo, N, { onScreen: () => true, relines: b => lines.push(b), ringed: () => rung++, fedBanks: () => fed++ });
    tw.fishRings([10 * N + 10], -1);
    check('red rings that came are relined and told once', rung === 1 && tw.queue.length > 0);
    tw.queue.length = 0; tw.add([{ x0: 0, y0: 0, x1: 3, y1: 3 }]); tw.fishRings([20 * N + 20], -1);
    check('a ring that came is relined first, ahead of the queue', tw.queue.length > 1 && tw.queue[0].x0 === 4);
    tw.fishRings([10 * N + 10, 30 * N + 5], 10 * N + 10);
    check('more rings or an invite are not told again', rung === 1 && fo.fishInvite === 10 * N + 10);
    tw.salmon([0, 0, 0, 0, 20], [5 * N + 3, 6], 1, [5 * N + 4]);
    tw.salmon([20, 0, 0, 0, 60], [5 * N + 3, 6], 1, [5 * N + 4, 5 * N + 2]);
    check('fed banks after the first run are told once (the first run has its own note)', fed === 1 && fo.fed.length === 2);
  }
  return out;
}
module.exports = { run };
