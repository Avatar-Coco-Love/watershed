// The camera math (ui/camera.js) and the contour tracer (render/contours.js): pure, no browser.
async function run() {
  const cam = await import('../src/ui/camera.js');
  const ct = await import('../src/render/contours.js');
  const C = await import('../src/config.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

  // § camera
  const c = cam.makeCamera(), fit = { x: 12, y: 200, side: 366 };
  cam.setFit(c, fit);
  let v = cam.viewOf(c);
  check('at zoom 1 the map fills the fit box exactly', v.x === 12 && v.y === 200 && v.side === 366, JSON.stringify(v));
  const before = cam.mapPoint(c, 100, 300);
  cam.zoomAt(c, 100, 300, 4);
  const after = cam.mapPoint(c, 100, 300);
  check('zooming keeps the spot under the cursor in place', c.zoom === 4 && near(before.u, after.u) && near(before.w, after.w),
    `${JSON.stringify(before)} → ${JSON.stringify(after)}`);
  cam.zoomAt(c, 100, 300, 1000);
  check('zoom stops at MAX_ZOOM', c.zoom === C.MAX_ZOOM, String(c.zoom));
  cam.zoomAt(c, 100, 300, 0.01);
  v = cam.viewOf(c);
  check('zoom stops at 1, back to the whole valley', c.zoom === 1 && v.x === 12 && v.y === 200, JSON.stringify(v));
  cam.panBy(c, 50, 50);
  check('at zoom 1 there is nothing to pan', c.x === 12 && c.y === 200);
  cam.zoomAt(c, 195, 383, 3);
  cam.panBy(c, 5000, -5000);
  v = cam.viewOf(c);
  check('panning stops at the map edge: no gap opens in the fit box',
    v.x === fit.x && near(v.y + v.side, fit.y + fit.side), JSON.stringify(v));
  const mid = cam.mapPoint(c, fit.x + fit.side / 2, fit.y + fit.side / 2), z = c.zoom;
  const fit2 = { x: 30, y: 12, side: 300 };
  cam.setFit(c, fit2);
  const mid2 = cam.mapPoint(c, fit2.x + fit2.side / 2, fit2.y + fit2.side / 2);
  check('a resize keeps the zoom and the spot in the middle', c.zoom === z && near(mid.u, mid2.u, 1e-3) && near(mid.w, mid2.w, 1e-3),
    `${JSON.stringify(mid)} → ${JSON.stringify(mid2)}`);
  cam.zoomAt(c, 180, 162, 10);
  cam.keepInView(c, 0.99, 0.01, 20);
  v = cam.viewOf(c);
  const sx = v.x + 0.99 * v.side, sy = v.y + 0.01 * v.side;
  check('keepInView brings a far spot inside the fit box', sx <= fit2.x + fit2.side - 20 + 1e-6 && sy >= fit2.y + 20 - 1e-6, `${sx} ${sy}`);

  // § start view (D-107): a tall box opens zoomed to fill its height, at most START_ZOOM_MAX; no gap inside the box
  const t1 = cam.makeCamera(), box = { x: 12, y: 76, w: 366, h: 635 };
  cam.setFit(t1, cam.fitIn(box), box); cam.startView(t1);
  v = cam.viewOf(t1);
  check('a tall box opens zoomed, at most START_ZOOM_MAX, centred on the valley', t1.zoom === C.START_ZOOM_MAX
    && near(cam.mapPoint(t1, 12 + 183, 76 + 317.5).u, 0.5) && near(cam.mapPoint(t1, 12 + 183, 76 + 317.5).w, 0.5), JSON.stringify(v));
  check('a box a little taller than wide fills its height', near(cam.startZoom({ x: 0, y: 0, w: 300, h: 390 }), 1.3)
    && cam.startZoom({ x: 0, y: 0, w: 300, h: 340 }) === 1 && cam.startZoom({ x: 0, y: 0, w: 700, h: 300 }) === 1);
  cam.panBy(t1, 9999, 9999);
  v = cam.viewOf(t1);
  check('zoomed in a tall box: panning sideways stops at the edge, up and down it stays centred',
    v.x === box.x && near(v.y + v.side / 2, box.y + box.h / 2), JSON.stringify(v));
  cam.zoomAt(t1, 100, 300, 0.01);
  v = cam.viewOf(t1);
  check('pinching out of a tall box shows the whole valley, centred', t1.zoom === 1 && v.x === 12 && near(v.y, 76 + (635 - 366) / 2), JSON.stringify(v));
  cam.zoomAt(t1, 100, 300, 5); cam.keepInView(t1, 0.5, 0.95, 10);
  v = cam.viewOf(t1);
  check('keepInView uses the whole box height', v.y + 0.95 * v.side <= box.y + box.h - 10 + 1e-6 && v.y + 0.95 * v.side > 76 + 635 - 100, String(v.y + 0.95 * v.side));

  // § contours: a ramp rising to the right gives straight up-and-down lines at each level
  const size = 64, height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) height[y * size + x] = x / (size - 1);
  const t = { size, height }, k = ct.makeContours(t, 16);
  let minor = 0, index = 0, wrong = 0;
  for (let cy = 0; cy < k.n; cy++) for (let cx = 0; cx < k.n; cx++) {
    const s = ct.chunkSegments(k, cx, cy);
    for (const [arr, isIndex] of [[s.minor, false], [s.index, true]]) {
      for (let i = 0; i < arr.length; i += 4) {
        const level = (arr[i] - 0.5) / (size - 1) / C.CONTOUR_STEP, lv = Math.round(level);
        if (!near(arr[i], arr[i + 2], 1e-4) || !near(level, lv, 1e-3) || (lv % C.INDEX_EVERY === 0) !== isIndex) wrong++;
      }
      if (isIndex) index += arr.length / 4; else minor += arr.length / 4;
    }
  }
  const levels = Math.floor(1 / C.CONTOUR_STEP + 1e-9);
  check('a ramp traces one straight line per level, each at its height', wrong === 0 && minor + index === levels * (size - 1),
    `${wrong} wrong, ${minor}+${index} segments, want ${levels * (size - 1)}`);
  check('every 5th level is an index line', index === Math.floor(levels / C.INDEX_EVERY) * (size - 1), String(index));
  // A single raised cell gives one closed ring around it.
  const flat = { size: 16, height: new Float32Array(256).fill(0.1) };
  flat.height[8 * 16 + 8] = 0.15;
  const ring = ct.makeContours(flat, 16), seg = ct.chunkSegments(ring, 0, 0).minor, ends = new Map();
  for (let i = 0; i < seg.length; i += 2) { const key = seg[i].toFixed(3) + ',' + seg[i + 1].toFixed(3); ends.set(key, (ends.get(key) || 0) + 1); }
  check('a bump makes a closed ring (every end meets another)', seg.length === 16 && [...ends.values()].every(n => n === 2), `${seg.length / 4} segments`);
  // Changing land forgets only the chunks it touches.
  ct.chunkSegments(k, 0, 0); ct.chunkSegments(k, 3, 3);
  ct.invalidate(k, 2, 2, 4, 4);
  check('a change redraws only the contour blocks it touches', k.cache[0] === null && k.cache[3 * k.n + 3] !== null && k.cache[1] !== null);
  return out;
}
module.exports = { run };
