// Sound 2 (docs/systems/sound.md, D-128). Nobody can hear a test, so which sound each happening on the map makes, and
// how often, is checked headless (audio/events.js): a flood's surge, a new dam's slap, a beaver's gnaw, the salmon run's
// splash, a fire's crackle; the rate limits and the pool keep 10× as calm as 1×. The browser part checks the volume
// (Quieter and Louder in the menu: ≥ 44 px, touch, mouse and keys, remembered, blocked storage harmless) and that an
// event on the map is heard while the clock runs and not while paused.
const { serve } = require('./serve.cjs');

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const E = await import('../src/audio/events.js'), C = await import('../src/config.js'), S = await import('../src/audio/sound.js');
  const L = await import('../src/audio/levels.js');
  const size = 64, seq = (a) => { let k = 0; return () => a[k++ % a.length]; };
  const yes = () => 0, no = () => 0.999; // rand: every chance taken, none taken
  const base = { size, seasons: 2.5 }; // autumn
  const lookAt = o => E.look({ ...base, ...o });

  // § mapping: each happening and its sound
  check('the first look only learns the valley (a loaded valley\'s dams are not news)', E.notice(null, lookAt({ beavers: [100, 1, 0] }), yes).length === 0);
  const kinds = (was, now, r = no) => E.notice(was, now, r).map(e => e.kind);
  let w = lookAt({}); E.notice(null, w);
  check('a quiet valley makes no event sound', kinds(w, lookAt({}), yes).length === 0);
  check('a new dam slaps once', kinds(w, lookAt({ beavers: [100, 1, 0] })).join() === 'dam');
  const dam1 = lookAt({ beavers: [100, 1, 0] }); E.notice(w, dam1);
  check('an old dam does not slap again', !kinds(dam1, lookAt({ beavers: [100, 1, 0] })).includes('dam'));
  check('a colony gnaws now and then, not in winter', kinds(dam1, lookAt({ beavers: [100, 1, 0] }), yes).includes('gnaw')
    && !kinds(dam1, E.look({ size, seasons: 3.5, beavers: [100, 1, 0] }), yes).includes('gnaw'));
  const run = { salmon: [0, 0, 0, 0, 40], gravel: [300, 2, 301, 2] };
  check('the salmon run splashes in autumn, on its gravel', kinds(w, lookAt(run), yes).includes('salmon'));
  check('no splash outside autumn or with no run', !kinds(w, E.look({ size, seasons: 1.5, ...run }), yes).includes('salmon')
    && !kinds(w, lookAt({ salmon: [0, 0, 0, 0, 0], gravel: [] }), yes).includes('salmon'));
  const burn = new Uint8Array(size * size); for (let i = 0; i < 400; i++) burn[2000 + i] = 1;
  const fire = lookAt({ fire: true, burn });
  check('a burning fire crackles, with its middle cell and size read from the map', kinds(w, fire, yes).includes('crackle') && fire.fireAt >= 2000 && fire.fireAt < 2400 && fire.fireShare > 0, JSON.stringify([fire.fireAt, fire.fireShare]));
  check('no fire, no crackle', !kinds(w, lookAt({ burn }), yes).includes('crackle'));
  // flood: once as it rises past SOUND_SURGE_FROM, not again until it has fallen under SOUND_SURGE_RESET
  let prev = lookAt({ flood: 0 }); E.notice(null, prev); const surges = [];
  for (const f of [0.1, 0.6, 0.9, 0.7, 0.4, 0.6, 0.1, 0.8]) { const now = lookAt({ flood: f }); surges.push(E.notice(prev, now, no).some(e => e.kind === 'surge') ? 1 : 0); prev = now; }
  check('a flood surges once as it rises, again only after it has fallen back', surges.join('') === '01000001', surges.join(''));
  const loaded = lookAt({ flood: 0.9 }); E.notice(null, loaded);
  check('a valley loaded mid-flood does not surge at once', !kinds(loaded, lookAt({ flood: 0.95 })).includes('surge'));
  // shots
  const evs = E.SHOT_KINDS.map(kind => ({ kind, at: kind === 'surge' ? -1 : 5, level: 1 }));
  const shots = evs.map(e => E.shotOf(e, size, () => 0.5));
  check('every happening has its own sound', new Set(shots.map(s => s.buf)).size === E.SHOT_KINDS.length, shots.map(s => s.buf).join());
  check('every event sound is gentle (gain ≤ 1, under a bus ≤ 0.75)', shots.every(s => s.gain > 0 && s.gain <= 1) && C.SOUND_SHOT_BUS <= 0.75);
  check('an event on the west of the map sounds on the left, east on the right, a flood in the middle',
    E.shotOf({ kind: 'dam', at: 0 }, size).pan === -C.SOUND_PAN && E.shotOf({ kind: 'dam', at: size - 1 }, size).pan === C.SOUND_PAN && E.shotOf({ kind: 'surge', at: -1, level: 1 }, size).pan === 0);
  check('a bigger fire crackles louder', E.shotOf({ kind: 'crackle', at: 5, level: 1 }, size, () => 0.5).gain > E.shotOf({ kind: 'crackle', at: 5, level: 0.1 }, size, () => 0.5).gain);
  check('an unknown happening makes no sound', E.shotOf({ kind: 'thunder', at: 1 }, size) === null);

  // § rate limits and the pool
  let lim = E.makeLimiter();
  check('two crackles closer than their gap: the second is dropped', E.allow(lim, 'crackle', 10) && !E.allow(lim, 'crackle', 11) && E.allow(lim, 'crackle', 10 + C.SOUND_SHOT_GAP.crackle));
  lim = E.makeLimiter(); const kindsAll = ['surge', 'dam', 'salmon', 'gnaw', 'crackle'];
  const passed = kindsAll.filter(k => E.allow(lim, k, 50)).length;
  check('at most SOUND_SHOT_MAX sounds start together, whatever their kinds', passed === C.SOUND_SHOT_MAX, String(passed));
  check('an unknown kind is never allowed', !E.allow(E.makeLimiter(), 'thunder', 0));
  const busy = [0, 0, 0];
  const got = [E.takeSlot(busy, 1, 2), E.takeSlot(busy, 1, 2), E.takeSlot(busy, 1, 2), E.takeSlot(busy, 1.5, 2)];
  check('the pool plays three at once and drops a fourth', got.join() === '0,1,2,-1', got.join());
  check('a player is free again once its sound ends', E.takeSlot(busy, 3.01, 1) === 0);
  // § 10×: a minute of real time with a fire always burning, a salmon autumn, colonies and a new dam every second, and a
  // flood rising and falling every few seconds: what passes the limits (rand always says yes).
  const minute = speedUp => {
    const lm = E.makeLimiter(), count = {}; let was = null, total = 0;
    for (let t = 0; t < 60; t++) {
      const now = E.look({ size, seasons: 2.5 + t * speedUp / 100, fire: true, burn, flood: t % 4 < 2 ? 0 : 0.9,
        beavers: Array.from({ length: 3 * (1 + t) }, (_, q) => q % 3 ? 0 : 50 + q), salmon: [0, 0, 0, 0, 9], gravel: [300, 2] });
      for (const ev of E.notice(was, now, yes)) if (E.allow(lm, ev.kind, t)) { count[ev.kind] = (count[ev.kind] || 0) + 1; total++; }
      was = now;
    }
    return { count, total };
  };
  const m = minute(0);
  check('a busy valley stays sparse: at most 30 event sounds a real minute', m.total <= 30, JSON.stringify(m));
  check('... a flood surges at most twice a minute, a new dam slaps at most 8 times', (m.count.surge || 0) <= 2 && (m.count.dam || 0) <= 8, JSON.stringify(m.count));
  const fast = (() => { const lm = E.makeLimiter(); let n = 0; for (let k = 0; k < 600; k++) if (E.allow(lm, 'crackle', k / 10)) n++; return n; })();
  check('looks ten times as often (as at 10×) are no busier: crackles in a minute', fast <= Math.ceil(60 / C.SOUND_SHOT_GAP.crackle), String(fast));

  // § volume
  check('volume: five steps, the first visit at step 4', C.SOUND_VOLUMES.length === 5 && S.readVolume(null) === 4 && S.readVolume('2') === 2);
  check('volume: anything unreadable is the first-visit step', ['0', '6', 'loud', '2.5', ''].every(t => S.readVolume(t) === C.SOUND_VOLUME_START));
  check('volume: each step louder, the top one Sound 1\'s level', C.SOUND_VOLUMES.every((v, k) => k === 0 || v > C.SOUND_VOLUMES[k - 1]) && C.SOUND_VOLUMES[4] === 1);
  const loud = { trees: 1, ridge: 1, rain: 1, river: 1, flood: 1 };
  check('volume scales the whole mix; off is still silent', L.soundGains(loud, true, 0, 0.25).master === C.SOUND_MASTER * 0.25 && L.soundGains(loud, false, 0, 1).master === 0);

  // § browser
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch(), errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '?seed=1');
    await page.waitForFunction(() => window.__ws && window.__ws.sound, null, { timeout: 10000 });
    const st = () => page.evaluate(() => { const s = window.__ws.sound; return { volume: s.volume, master: s.gains && s.gains.master, on: s.on, heard: { ...s.heard },
      line: document.getElementById('menu-volume').textContent, pool: !!s.pool }; });
    await page.touchscreen.tap(160, 120); await page.waitForTimeout(1500);
    let s = await st();
    check('the first visit plays at volume 4 of 5', s.volume === 4 && Math.abs(s.master - C.SOUND_MASTER * C.SOUND_VOLUMES[3]) < 1e-9 && s.pool, JSON.stringify(s));
    // an event on the map: a new dam (as a Worker reply would bring it) is heard within a couple of seconds
    // (a Worker reply once a season may bring its own list first: the dam is put back until a look has seen it)
    await page.waitForFunction(() => { const f = window.__ws.forest, s = window.__ws.sound, c = 256 * 128 + 200;
      if (!(f.beavers || []).includes(c)) f.beavers = [...(f.beavers || []), c, 1, 0];
      return s.seen && s.seen.dams.includes(c); }, null, { timeout: 6000, polling: 100 });
    await page.waitForTimeout(100); s = await st();
    check('a new dam on the map is heard while the clock runs', s.heard.dam === 1, JSON.stringify(s.heard));
    await page.keyboard.press(' ');
    await page.evaluate(() => { const f = window.__ws.forest; f.beavers = [...f.beavers, 256 * 60 + 20, 1, 0]; });
    await page.waitForTimeout(2300); s = await st();
    check('paused: a new dam is not heard (and not kept for later)', s.heard.dam === 1 && !s.on, JSON.stringify(s));
    await page.keyboard.press(' '); await page.waitForTimeout(2300); s = await st();
    check('... nor heard when play goes on', s.heard.dam === 1, JSON.stringify(s.heard));
    // the volume in the menu
    await page.keyboard.press('m');
    const boxes = await page.evaluate(() => ['menu-quieter', 'menu-louder'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return { w: r.width, h: r.height, x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
    check('Quieter and Louder are at least 44 px, on a 320 px phone', boxes.every(b => b.w >= 44 && b.h >= 44), JSON.stringify(boxes));
    const line = await page.evaluate(() => { const r = document.getElementById('menu-volume').getBoundingClientRect(), s = document.getElementById('menu-sound').getBoundingClientRect(); return { w: r.width, top: r.top, sound: s.bottom }; });
    check('the volume sits just under Sound', line.top >= line.sound && line.top - line.sound < 40 && line.w > 60, JSON.stringify(line));
    await page.touchscreen.tap(boxes[0].x, boxes[0].y); s = await st();
    check('a tap on Quieter: one step down, shown', s.volume === 3 && s.line === 'Volume 3 of 5', JSON.stringify(s));
    await page.mouse.click(boxes[1].x, boxes[1].y); await page.mouse.click(boxes[1].x, boxes[1].y); await page.mouse.click(boxes[1].x, boxes[1].y); s = await st();
    check('clicks on Louder go up and stop at 5', s.volume === 5 && s.line === 'Volume 5 of 5', JSON.stringify(s));
    await page.focus('#menu-quieter'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); s = await st();
    check('Enter on a focused Quieter steps down', s.volume === 3, JSON.stringify(s));
    check('silent in the menu, whatever the volume', !s.on && s.master === 0);
    await page.keyboard.press('Escape'); await page.waitForTimeout(1500); s = await st();
    check('the menu closed: it plays at the new volume', s.on && Math.abs(s.master - C.SOUND_MASTER * C.SOUND_VOLUMES[2]) < 1e-9, JSON.stringify(s));
    await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.sound, null, { timeout: 10000 }); s = await st();
    check('the volume is kept across a reload', s.volume === 3 && s.line === 'Volume 3 of 5', JSON.stringify(s));
    await ctx.close();
    const ctx2 = await browser.newContext({ viewport: { width: 320, height: 568 } });
    await ctx2.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
    const p2 = await ctx2.newPage(); p2.on('pageerror', e => errors.push('blocked: ' + e.message));
    await p2.goto(srv.url + '?seed=2'); await p2.waitForFunction(() => window.__ws && window.__ws.sound, null, { timeout: 10000 });
    await p2.keyboard.press('m'); await p2.click('#menu-louder');
    check('blocked storage: the volume still steps, no error', await p2.evaluate(() => window.__ws.sound.volume === 5));
    await ctx2.close();
    check('no page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close && srv.close(); }
  return out;
}
module.exports = { run };
