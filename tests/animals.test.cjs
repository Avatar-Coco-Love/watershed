// The Animals button and its plate (Build 133, D-318, systems/animals.md). Pure: what the line says, what a tap does for
// each animal, and that the other's rings, which do not show (Build 141), take no tap; I steps the chosen animal's
// rings. Browser: the plate stands in the brush plate's place, 44 px, clear of the bar, the plates, the hint, a reply and the
// sheet key at five sizes; taps pass through its line; G turns it; the bar stays one row at 320 px with letters 7% wider.
// It cannot load on 0.3.133 (no ui/animals.js).
const { serve } = require('./serve.cjs');
const SIZES = [[390, 844, true], [320, 568, true], [568, 320, true], [844, 390, true], [1280, 800, false]];

async function pure(check) {
  const C = await import('../src/config.js'), { makeForest } = await import('../src/sim/forest.js'), { makeInvite } = await import('../src/ui/invite.js');
  const { lineFor, LINES } = await import('../src/ui/animals.js'), { NOTES, REPLIES } = await import('../src/ui/key.js');
  const n = 40, k = 10, view = { x: 0, y: 0, side: n * k }, BROWN = 5 * n + 5, RED = 30 * n + 30, at = c => [(c % n + 0.5) * k, (Math.floor(c / n) + 0.5) * k];
  check('the owner\'s two lines, word for word', LINES.salmon === 'Tap a lake or river to add salmon' && LINES.beavers === 'Tap a brown dotted circle: beavers come next spring');
  const f = (rings, colonies) => ({ rings, beavers: Array(3 * colonies).fill(256) });
  check('Beavers with no ring says why: no woods yet, or as many as the valley holds', [lineFor('salmon', f([], 0)), lineFor('beavers', f([3], 0)), lineFor('beavers', f([], 1)), lineFor('beavers', f([], C.BEAVER_MAX))].join() === 'salmon,beavers,none,full');
  const depth = new Float32Array(n * n); for (let y = 15; y < 25; y++) for (let x = 0; x < 10; x++) depth[y * n + x] = 0.1; // a lake
  const LAKE = 20 * n + 5, DRY = 5 * n + 30;
  const go = (animal, cell, set = {}) => {
    const fo = Object.assign(makeForest(n), { rings: [BROWN], fishRings: [RED] }, set), sent = [], told = [];
    const inv = makeInvite(fo, n, { link: { invite: (c, fish) => sent.push([c, fish]), stock: c => sent.push(c) }, tell: w => told.push(w), relines() {}, box: () => ({}),
      water: () => ({ depth, flow: new Float32Array(n * n), fx: null }), animal: () => animal });
    const got = cell === null ? inv.next() : inv.tap(view, ...at(cell));
    return { got, told: told.join(), sent: JSON.stringify(sent), none: !sent.length && !fo.stocks.length && !fo.invites.length && fo.fishInvite === -1, fo };
  };
  let r = go('salmon', LAKE); check('Salmon: a lake gets salmon', r.told === 'stocked' && r.fo.stocks.length === 2 && r.sent === String(`[${LAKE}]`), JSON.stringify(r.told));
  r = go('salmon', RED); check('Salmon: a red ring takes them there', r.told === 'fishInvited' && r.fo.fishInvite === RED && r.sent === `[[${RED},true]]`, r.sent);
  r = go('salmon', BROWN); check('Salmon: a brown ring does not show, so it takes no tap', r.none && r.told === 'inviteMiss' && r.got === -1, r.told);
  r = go('salmon', DRY); check('Salmon: dry land changes nothing and says so', r.none && r.told === 'inviteMiss', r.told);
  r = go('beavers', BROWN); check('Beavers: a brown ring brings beavers', r.told === 'invited' && r.fo.invites.join() === String(BROWN) && r.sent === `[[${BROWN},false]]`, r.sent);
  r = go('beavers', LAKE); check('Beavers: water gets no salmon, and an answer', r.none && r.told === 'beaverWater', r.told);
  r = go('beavers', RED); check('Beavers: a red ring does not show, so it takes no tap', r.none && r.told === 'beaverMiss', r.told);
  r = go('beavers', DRY); check('Beavers: dry land points to the circles', r.none && r.told === 'beaverMiss', r.told);
  r = go('beavers', DRY, { rings: [] }); check('Beavers: with no circle, how to get one', r.none && r.told === 'beaverNone', r.told);
  r = go('beavers', DRY, { rings: [], beavers: Array(3 * C.BEAVER_MAX).fill(256) }); check('Beavers: with the valley full, that it is', r.none && r.told === 'beaverFull', r.told);
  const both = { rings: [BROWN], fishRings: [BROWN + 1] };
  check('two rings in reach: the chosen animal\'s own takes the tap', go('salmon', BROWN, both).fo.fishInvite === BROWN + 1 && go('beavers', BROWN + 1, both).fo.invites.join() === String(BROWN));
  const s = go('salmon', null).got, b = go('beavers', null).got;
  check('I goes to the chosen animal\'s ring', s.x === 30.5 && s.y === 30.5 && b.x === 5.5 && b.y === 5.5);
  check('I with no ring answers', go('salmon', null, { fishRings: [] }).told === 'noRed' && go('beavers', null, { rings: [] }).told === 'beaverNone');
  const says = ['inviteMiss', 'noRed', 'inviteLost', 'beaverMiss', 'beaverWater', 'beaverNone', 'beaverFull', 'invited', 'fishInvited'];
  check('each answer has words under 80 letters and shows at once', says.every(w => NOTES[w] && NOTES[w].length < 80 && REPLIES.includes(w) === (w !== 'inviteLost')));
}

async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  await pure(check);
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (_) { out.push({ name: 'playwright is available', ok: false, detail: 'npm i --no-save playwright' }); return out; }
  const srv = await serve(), browser = await chromium.launch();
  const frame = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const look = page => page.evaluate(() => {
    const box = e => e && !e.hidden && getComputedStyle(e).visibility !== 'hidden' ? e.getBoundingClientRect() : null, q = id => box(document.getElementById(id));
    const words = id => { const e = document.getElementById(id); return e.hidden ? null : e.firstElementChild.getBoundingClientRect(); };
    const p = q('animals'), l = q('animals-line'), hit = b => p && b && p.left < b.right - 0.5 && p.right > b.left + 0.5 && p.top < b.bottom - 0.5 && p.bottom > b.top + 0.5;
    if (!p) return { on: false, brush: !!q('brush') };
    const at = document.elementFromPoint(l.left + l.width / 2, l.top + l.height / 2);
    return { on: true, brush: !!q('brush'), line: document.getElementById('animals-line').textContent, chosen: [...document.querySelectorAll('#animals [aria-pressed="true"]')].map(b => b.textContent).join(),
      rows: Math.round((l.height - 8) / 17), through: at.id === 'map', key: document.getElementById('key').hidden ? '' : document.getElementById('key').textContent,
      over: ['bar', 'title', 'clock', 'menu-btn'].filter(id => hit(q(id))).concat(['hint', 'key'].filter(id => hit(words(id)))),
      small: [...document.querySelectorAll('#animals button')].filter(b => b.offsetWidth < 44 || b.offsetHeight < 44).length, inside: p.left >= 0 && p.right <= innerWidth && p.top >= 0 };
  });
  const good = s => s.on && !s.brush && !s.over.length && !s.small && s.inside && s.through;
  try {
    for (const [w, h, touch] of SIZES) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(srv.url + '?seed=3'); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 20000 });
      await page.evaluate(() => { window.__ws.game.clock.paused = true; window.__ws.hud.sync(); }); await page.waitForTimeout(300); // no replies replace the rings
      const press = s => touch ? page.tap(s) : page.click(s), name = `${w}×${h}`;
      check(`${name}: the button reads Animals; its plate is shut and the brush plate open`, (await page.textContent('[data-tool="invite"]')) === 'Animals' && !(await look(page)).on);
      await press('[data-tool="invite"]'); await frame(page);
      let s = await look(page);
      check(`${name}: it opens on Salmon with its line, over a first-minute hint, covering nothing`, good(s) && s.chosen === 'Salmon' && s.line === 'Tap a lake or river to add salmon', s);
      await press('[data-animal="beavers"]'); await page.evaluate(() => { window.__ws.forest.rings = []; }); await frame(page); s = await look(page);
      check(`${name}: Beavers with no circle on the map says what they need`, good(s) && s.chosen === 'Beavers' && s.line.startsWith('No brown circle yet'), s);
      await page.evaluate(() => { window.__ws.forest.rings = [100 * 256 + 100]; }); await frame(page); s = await look(page);
      check(`${name}: a circle comes: its line, at once${w < h ? ', in one row' : ''}`, good(s) && s.line.startsWith('Tap a brown dotted circle') && (w > h || s.rows === 1), s);
      const tap = await page.evaluate(() => { const ws = window.__ws, n = ws.terrain.size, v = ws.view, d = ws.water.depth; // a lake set by hand in the middle: a new valley is dry
        for (let y = 118; y < 139; y++) for (let x = 118; x < 139; x++) d[y * n + x] = 0.1;
        return { x: v.x + 128.5 * v.side / n, y: v.y + 128.5 * v.side / n }; });
      if (touch) await page.touchscreen.tap(tap.x, tap.y); else await page.mouse.click(tap.x, tap.y);
      await frame(page); s = await look(page);
      check(`${name}: a tap on water with Beavers adds no salmon and answers, clear of the plate`, good(s) && s.key.endsWith('For salmon, choose Salmon') && await page.evaluate(() => !window.__ws.forest.stocks.length), s);
      await page.keyboard.press('g'); await frame(page); s = await look(page);
      check(`${name}: G turns it to Salmon`, s.chosen === 'Salmon', s);
      if (touch) await page.touchscreen.tap(tap.x, tap.y); else await page.mouse.click(tap.x, tap.y);
      await frame(page); s = await look(page);
      check(`${name}: now the same tap adds salmon`, good(s) && s.key.startsWith('Salmon added') && await page.evaluate(() => window.__ws.forest.stocks.length === 2), s);
      await press('[data-tool="plant"]'); await frame(page); s = await look(page); check(`${name}: Plant brings the brush plate back`, !s.on && s.brush, s);
      await page.evaluate(() => window.__ws.game.animal = 'beavers'); await page.keyboard.press('i'); await frame(page);
      check(`${name}: the choice is kept; I opens the plate on it`, (await look(page)).chosen === 'Beavers');
      // the sheet key, once the hints have ended
      await page.evaluate(() => { localStorage.setItem('watershed.hints', 'all'); localStorage.setItem('watershed.views', 'water soil forest change'); });
      await page.reload(); await page.waitForFunction(() => window.__ws && window.__ws.water, null, { timeout: 20000 });
      await page.keyboard.press('i'); await page.waitForTimeout(5300); await page.keyboard.press('w'); await frame(page); s = await look(page); // I's own answer ends first
      check(`${name}: the Water sheet's key stands clear of the plate`, good(s) && s.key.startsWith('Water'), s);
      if (w === 320) {
        const bar = await page.evaluate(() => { const st = document.createElement('style'); st.textContent = '#bar button { letter-spacing: 0.4px }'; document.head.append(st);
          document.getElementById('sheet-step').textContent = 'Change'; document.getElementById('speed-step').textContent = '10×'; window.__ws.hud.fitBar();
          return new Set([...document.getElementById('bar').children].map(c => Math.round(c.getBoundingClientRect().top))).size; });
        check('320×568: one row still with letters 7% wider (Georgia is wider than the test machine\'s serif)', bar === 1, `${bar} rows`);
      }
      check(`${name}: no errors`, !errors.length, errors.join(' | '));
      await ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
