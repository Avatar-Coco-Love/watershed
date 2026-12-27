// Lines left thin by a held brush (ui/thinwork.js, Build 139, B-035). Headless: which blocks count as thin, whose turn it
// is, what is redrawn first. Then in the browser: with tree marks waiting every frame, two strokes end at full width.
async function run() {
  const C = await import('../src/config.js');
  const { makeThinWork } = await import('../src/ui/thinwork.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const n = 128, CH = C.CONTOUR_CHUNK, all = (n / CH) ** 2, whole = { x0: 0, y0: 0, x1: n - 1, y1: n - 1 };
  const block = (x, y, w = 1, h = 1) => ({ x0: x * CH, y0: y * CH, x1: (x + w) * CH - 1, y1: (y + h) * CH - 1 });
  const make = (at = { x: 0, y: 0 }, onScreen = () => true) => { const boxes = [], t = makeThinWork(n, { onScreen, near: () => at, relines: b => boxes.push(b) }); return { t, boxes }; };
  {
    const { t } = make();
    check('nothing is thin at first, and no turn is asked for', t.left === 0 && !t.turn());
    t.stroked({ x0: CH - 1, y0: 3, x1: CH, y1: 4 }, true);
    check('a draft leaves each block it touches thin', t.left === 2, `${t.left}`);
    t.stroked({ x0: 0, y0: 0, x1: CH - 2, y1: CH - 1 }, false);
    check('full width over part of a block does not put it right', t.left === 2);
    t.stroked(block(0, 0), false);
    check('full width over all of it does, whoever drew it', t.left === 1);
    t.stroked(block(5, 5), true);
    check('a second stroke keeps what the first left', t.left === 2);
    t.stroked(null, false);
    check('the whole layer stroked: none left', t.left === 0);
  }
  {
    const { t } = make(); t.stroked(whole, true);
    let turns = 0; for (let k = 0; k < 40; k++) if (t.turn()) turns++;
    check('thin lines get one free frame in THIN_TURN_EVERY', turns === Math.floor(40 / C.THIN_TURN_EVERY), `${turns}`);
  }
  {
    const { t, boxes } = make({ x: 5.5 * CH, y: 5.5 * CH }); t.stroked(whole, true);
    t.move();
    check('the block under the brush goes first, at most 2 blocks a side', JSON.stringify(boxes[0]) === JSON.stringify(block(5, 5, 2, 2)), JSON.stringify(boxes[0]));
    check('a block stays thin until it is stroked', t.left === all);
    t.stroked(boxes[0], false);
    let frames = 1; while (t.left && frames < 200) { t.move(); t.stroked(boxes[boxes.length - 1], false); frames++; }
    check('every block gets its turn', t.left === 0 && frames <= all, `${frames} frames, ${t.left} left`);
    check('no box is wider than 2 blocks or off the map', boxes.every(b => b.x1 - b.x0 < 2 * CH && b.y1 - b.y0 < 2 * CH && b.x1 < n && b.y1 < n));
  }
  {
    const { t, boxes } = make({ x: 0, y: 0 }, b => b.x0 >= n / 2); t.stroked(whole, true); t.move();
    check('blocks off screen are dropped, not redrawn', t.left === all / 2 && boxes.length === 1 && boxes[0].x0 >= n / 2, `${t.left}`);
  }

  // § in the browser
  const { chromium } = require('playwright');
  const srv = await require('./serve.cjs').serve(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + '/?seed=3');
    await page.waitForFunction(() => window.__ws && window.__ws.water);
    // Paused, with a block of tree marks at the map's top edge waiting again every frame, as a grown wood at 30× has.
    const v = await page.evaluate(() => {
      const ws = window.__ws; ws.game.clock.paused = true; ws.hud.updateClock();
      const busy = () => { ws.treeWork.add([{ x0: 112, y0: 0, x1: 127, y1: 15 }]); requestAnimationFrame(busy); }; busy();
      return { paused: ws.game.clock.paused, x: ws.view.x, y: ws.view.y, side: ws.view.side };
    });
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 0 })) });
    for (const fy of [0.4, 0.65]) { // the second stroke begins before the first's lines are all redrawn
      const at = i => [195 + 45 * Math.sin(i / 4), v.y + v.side * fy + 25 * Math.cos(i / 5)];
      await touch('touchStart', [at(0)]);
      for (let i = 1; i < 30; i++) { await touch('touchMove', [at(i)]); await page.waitForTimeout(20); }
      await touch('touchEnd', []); await page.waitForTimeout(30);
    }
    await page.waitForTimeout(3000);
    const r = await page.evaluate(async () => {
      const ws = window.__ws, c = document.getElementById('map'), g = c.getContext('2d'), grab = () => g.getImageData(0, 0, c.width, c.height).data;
      const two = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      ws.brush.visible = false; ws.draw(); await two();
      const a = grab(), left = ws.thinLines; ws.relines(); await two();
      const b = grab(); let count = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 8) count++;
      return { count, drafts: ws.drafts, trees: ws.treeQueue, left };
    });
    check('paused, with two strokes drawn as drafts', v.paused && r.drafts > 4, JSON.stringify([v, r]));
    check('3 s after two strokes, tree marks always waiting, every line is at full width (B-035)', r.count < 400 && r.left === 0, JSON.stringify(r));
    check('no errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  return out;
}
module.exports = { run };
