// Beavers 2 (Build 67, systems/beavers.md § Beavers 2; Q-033 a, Q-035 a as Proposed): a colony eats the wood nearest
// its dam (left as deadwood), leaves when the wood near runs low and its dam is kept no more; sites close to ready show
// rings, spaced, none when the cap is full; an invite brings a colony the next spring (and only where it can); the
// Worker carries rings and the invite; the save keeps the invite (7 → 8); rings and the invited ring are drawn; a tap
// within BEAVER_HIT_PX of a ring invites (ui/invite.js). In the browser: the Animals button, a tap, I and Enter.
// Each fails on Build 66 (no eatWood, ringSites, canInvite, SAVE_FORMAT 7, no such button).
const { serve } = require('./serve.cjs');
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), B = await import('../src/sim/beaver.js'), W = await import('../src/sim/water.js');
  const Fo = await import('../src/sim/forest.js'), Sv = await import('../src/sim/save.js'), R = await import('../src/render/forest.js');
  const I = await import('../src/ui/invite.js'), { makeWaterHost } = await import('../src/sim/worker.js');
  // § the same synthetic valley as tests/beaver.test.cjs: a gentle stream down column cx, its sides rising.
  const valley = ({ N = 40, M = 40, fall = 0.002, side = 0.004, cx = 20, flow = 2, deep = 0.005 } = {}) => {
    const height = new Float32Array(N * M), water = W.makeWater(N);
    for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.4 - fall * y + side * Math.abs(x - cx);
    for (let y = 0; y < M; y++) { water.fy[y * N + cx] = C.RIVER_FLOW * flow; water.depth[y * N + cx] = deep; }
    return { N, height, water, forest: Fo.makeForest(N), soil: { depth: new Float32Array(N * M).fill(0.01) } };
  };
  const site = 20 * 40 + 20;

  // § eating: nearest first, kept exactly as deadwood
  {
    const v = valley(); v.forest.cover.fill(0.6);
    const ate = B.eatWood(v.forest, 40, site, 1);
    let lost = 0, dead = 0; for (let i = 0; i < 1600; i++) { lost += 0.6 - v.forest.cover[i]; dead += v.forest.dead[i]; }
    check('a colony fells the amount asked, all of it left as deadwood', Math.abs(ate - 1) < 1e-6 && Math.abs(lost - 1) < 1e-4 && Math.abs(dead - C.FOREST_WOOD) < 1e-6, `${ate} ${lost} ${dead}`);
    const ring1 = [site - 40, site - 1, site + 1, site + 40].filter(i => v.forest.cover[i] < Math.fround(0.6)).length;
    let farther = 0; for (let i = 0; i < 1600; i++) if (Math.abs(i % 40 - 20) + Math.abs(Math.floor(i / 40) - 20) >= 2 && v.forest.cover[i] < Math.fround(0.6)) farther++;
    check('the trees nearest the dam go first (its own cell, then one beside it; none farther)', v.forest.cover[site] === 0 && ring1 === 1 && farther === 0, `${ring1} beside, ${farther} farther`);
    const w = valley(); w.forest.cover.fill(0.6); B.eatWood(w.forest, 40, site, 0.595);
    check('a cell left under FOREST_GONE is felled whole', w.forest.cover[site] === 0);
  }
  // § leaving: the wood runs low, the colony goes, its dam is kept no more
  {
    const v = valley(); v.forest.cover.fill(1); v.forest.beavers = [site, 0, B.layDam(v.water, v.height, site)];
    const here = () => v.forest.beavers.some((c, q) => q % 3 === 0 && c === site);
    let y = 0; for (; y < 100 && here(); y++) B.yearBeavers(v.forest, v.soil, v.height, v.water, 99, y);
    const wood = B.woodNear(v.forest.cover, 40, site), want = Math.ceil((81 - C.BEAVER_WOOD * C.BEAVER_LEAVE) / C.BEAVER_EAT);
    check(`with no regrowth a colony on a closed wood leaves in about ${want} years, its wood near under BEAVER_LEAVE × BEAVER_WOOD`, Math.abs(y - want) <= 1 && wood < C.BEAVER_WOOD * C.BEAVER_LEAVE, `year ${y}, wood ${wood.toFixed(2)}`);
    const before = v.height[site]; v.height[site] -= 0.01; v.forest.cover.fill(0); // no wood: no colony comes back
    B.yearBeavers(v.forest, v.soil, v.height, v.water, 99, 500);
    check('a dam left behind is not topped up', v.height[site] === Math.fround(before - 0.01) && !here());
  }
  // § rings: close sites, spaced, none when full or without woods
  {
    const v = valley(); v.forest.cover.fill(C.BEAVER_WOOD / 81 * 0.6); // a little over half of BEAVER_WOOD: close, not ready
    const r = B.ringSites(v.forest, v.water, v.height);
    let apart = true; for (let p = 0; p < r.length; p++) for (let q = p + 1; q < r.length; q++) if ((r[p] % 40 - r[q] % 40) ** 2 + (Math.floor(r[p] / 40) - Math.floor(r[q] / 40)) ** 2 < C.BEAVER_APART ** 2) apart = false;
    check('a close stream shows rings, BEAVER_APART apart, no more than BEAVER_MAX', r.length >= 2 && r.length <= C.BEAVER_MAX && apart && r.every(c => c % 40 === 20), r.join(' '));
    const bare = valley();
    check('no rings without woods', B.ringSites(bare.forest, bare.water, bare.height).length === 0);
    v.forest.beavers = [5 * 40 + 20, 0, 256, 18 * 40 + 20, 0, 256, 34 * 40 + 20, 0, 256];
    check('no rings when the player has placed BEAVER_MAX colonies', B.ringSites(v.forest, v.water, v.height).length === 0);
    v.forest.beavers = [18 * 40 + 20, 0, 0];
    check('a ring keeps BEAVER_APART from every colony', B.ringSites(v.forest, v.water, v.height).every(c => Math.abs(Math.floor(c / 40) - 18) >= C.BEAVER_APART));
  }
  // § inviting: the next year's end brings them, and only where they can come
  {
    const seedNoDraw = [...Array(200).keys()].find(s => { const v = valley(); v.forest.cover.fill(1); return B.yearBeavers(v.forest, v.soil, v.height, v.water, s, 0) < 0; });
    const v = valley(); v.forest.cover.fill(C.BEAVER_WOOD / 81 * 0.6); v.forest.invites = [site];
    check('an invited close site can take a colony', B.canInvite(v.forest, v.water, v.height, site));
    const came = B.yearBeavers(v.forest, v.soil, v.height, v.water, seedNoDraw, 0);
    check('an invite brings a colony at the year\'s end, though the arrival draw did not fall', came === site && B.colonies(v.forest) === 1 && !v.forest.invites.length, `came ${came}, seed ${seedNoDraw}`);
    const bare = valley(); bare.forest.invites = [site]; B.yearBeavers(bare.forest, bare.soil, bare.height, bare.water, seedNoDraw, 0);
    check('an invite where the land is not close brings none, and is cleared', B.colonies(bare.forest) === 0 && !bare.forest.invites.length);
    const off = valley(); off.forest.cover.fill(1); off.forest.invites = [20 * 40 + 5];
    check('an invite off the stream brings none', !B.canInvite(off.forest, off.water, off.height, off.forest.invites[0]) && B.yearBeavers(off.forest, off.soil, off.height, off.water, seedNoDraw, 0) < 0);
  }
  // § the Worker: an invite message, and rings with the season's trees
  {
    const N = 32, host = makeWaterHost(), height = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) height[y * N + x] = 0.5 - 0.002 * y + 0.004 * Math.abs(x - 16);
    host({ type: 'init', size: N, seed: 3, height, steps: 0 });
    host({ type: 'invite', cell: 16 * N + 16, seq: 4 });
    const r = host({ type: 'steps', n: C.LAND_SYNC_STEPS });
    check('the Worker takes an invite and its replies carry it, with rings at each season', r.invites.join() === String(16 * N + 16) && Array.isArray(r.rings) && r.seq === 4, JSON.stringify({ invites: r.invites, rings: r.rings, seq: r.seq }));
  }
  // § saved: the invite round-trips; format 7 → 8; a broken invite reads as none
  {
    const N = 8, terrain = { seed: 5, size: N, height: new Float32Array(N * N).fill(0.3) }, clock = { seasons: 9, speed: 1, paused: false };
    const fo = Fo.makeForest(N); fo.beavers = [10, 4, 37]; fo.invites = [50];
    const text = Sv.makeSave(terrain, clock, null, null, fo), back = Sv.readSave(text);
    check(`the save is format 8 or later (SAVE_FORMAT ${C.SAVE_FORMAT}) and keeps the invite`, C.SAVE_FORMAT >= 8 && JSON.parse(text).format === C.SAVE_FORMAT && back.forest.invites.join() === '50' && back.forest.beavers.join() === '10,4,37');
    const old = JSON.parse(text); old.format = 7; delete old.forest.invites;
    const up = Sv.readSave(JSON.stringify(old));
    check('a format-7 save loads with no invite, its colonies kept', !up.error && !up.forest.invites.length && up.forest.beavers.join() === '10,4,37', up.error || '');
    const bad = JSON.parse(text); bad.forest.invites = [9999];
    check('an invite off the map reads as none', Sv.readSave(JSON.stringify(bad)).forest.invites.length === 0);
    check('a new valley has no invite and no rings', Fo.makeForest(N).invites.length === 0 && Fo.makeForest(N).rings.length === 0);
  }
  // § drawn: a dotted ring; the invited one solid with a lodge; a tap's reach
  {
    const fo = Fo.makeForest(40); fo.rings = [site, 5 * 40 + 20]; fo.invites = [site];
    const view = { x: 0, y: 0, side: 400 }, m = R.ringMarks(fo, view);
    check('one ring mark a site, the invited one marked', m.length === 2 && m[0].invited && !m[1].invited && m[0].x === 205);
    const dashes = []; const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'setLineDash' ? d => dashes.push(d.join('-')) : () => {}, set: (t, k, val) => { t[k] = val; return true; } });
    check('drawn: one dotted ring, one solid', R.drawRings(ctx, fo, view, 0, 0, 400, 400) === 2 && dashes.filter((_, i) => i % 2 === 0).join() === ',2-3', dashes.join());
    check('a tap within BEAVER_HIT_PX of a ring finds it; one just past does not', I.ringAt(fo.rings, view, 40, 205 + C.BEAVER_HIT_PX - 1, 205) === site && I.ringAt(fo.rings, view, 40, 205 + C.BEAVER_HIT_PX + 1, 205) === -1);
    const sent = [], told = [], lined = [];
    fo.invites = [];
    const inv = I.makeInvite(fo, 40, { link: { invite: c => sent.push(c) }, tell: w => told.push(w), relines: b => lined.push(b), box: c => ({ c }), animal: () => 'beavers' });
    inv.tap(view, 300, 300); inv.tap(view, 206, 203);
    check('a tap off every ring says how; on one it invites, tells the Worker and relines it', told.join() === 'beaverMiss,invited' && sent.join() === String(site) && fo.invites.join() === String(site) && lined.length === 1, told.join() + ' ' + sent.join());
    const a = inv.next(), b = inv.next(), c = inv.next();
    check('I steps from ring to ring, round again', a.x === 20.5 && a.y === 20.5 && b.y === 5.5 && c.y === 20.5, JSON.stringify([a, b, c]));
  }
  // § the browser: the Animals button (44 px at 390×844), a tap on a ring, I then Enter, a mouse click
  {
    let chromium;
    try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
    const srv = await serve(), browser = await chromium.launch();
    try {
      for (const [w, h, touch] of [[390, 844, true], [1280, 800, false]]) {
        const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.goto(srv.url + '?seed=3'); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 20000 });
        await page.evaluate(() => { window.__ws.game.clock.paused = true; window.__ws.hud.sync(); }); await page.waitForTimeout(300); // no replies replace the rings
        const btn = await page.evaluate(() => { const b = document.querySelector('[data-tool="invite"]').getBoundingClientRect(); return { w: b.width, h: b.height }; });
        check(`${w}×${h}: an Animals button of 44 px or more`, btn.w >= 44 && btn.h >= 44, JSON.stringify(btn));
        // Two rings put in place of the Worker's (a fresh valley has none), then the Worker's own invite is read back.
        const at = await page.evaluate(() => { const ws = window.__ws, n = ws.terrain.size, v = ws.view, k = v.side / n; ws.forest.rings = [100 * n + 100, 160 * n + 60];
          return ws.forest.rings.map(c => ({ c, x: v.x + (c % n + 0.5) * k, y: v.y + (Math.floor(c / n) + 0.5) * k })); });
        if (touch) { await page.tap('[data-tool="invite"]'); await page.tap('[data-animal="beavers"]'); await page.touchscreen.tap(at[0].x + 15, at[0].y + 10); }
        else { await page.click('[data-tool="invite"]'); await page.click('[data-animal="beavers"]'); await page.mouse.click(at[0].x + 15, at[0].y + 10); }
        const s1 = await page.evaluate(() => ({ tool: window.__ws.game.tool, invite: window.__ws.forest.invites.slice(-1)[0], note: window.__ws.key.note }));
        check(`${w}×${h}: ${touch ? 'a tap' : 'a click'} 18 px from a ring's centre invites it`, s1.tool === 'invite' && s1.invite === at[0].c && /Beavers will come here/.test(s1.note || ''), JSON.stringify(s1));
        await page.evaluate(() => document.activeElement && document.activeElement.blur()); // Enter on a focused button presses it (B-004)
        await page.keyboard.press('r'); await page.keyboard.press('i'); await page.keyboard.press('i'); await page.keyboard.press('Enter'); await page.keyboard.up('Enter');
        const s2 = await page.evaluate(() => ({ tool: window.__ws.game.tool, invite: window.__ws.forest.invites.slice(-1)[0], land: window.__ws.terrain.height[100 * 256 + 100] }));
        check(`${w}×${h}: I chooses Animals and steps the brush to the next ring; Enter invites it`, s2.tool === 'invite' && s2.invite === at[1].c, JSON.stringify(s2));
        check(`${w}×${h}: no errors`, errors.length === 0, errors.join(' | '));
        await page.close();
      }
    } finally { await browser.close(); srv.close(); }
  }
  return out;
}
module.exports = { run };
