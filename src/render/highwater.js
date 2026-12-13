// The year's high water (systems/sheets.md, Build 48): on the Water sheet, a dashed line where water stood this year at
// its highest. render/shores.js keeps the field and traces it; this joins the traced pieces into lines and draws them.
// Pure (no DOM) so tests can run it.
import * as C from '../config.js';

// § joining. The tracer gives one piece per square (x0, y0, x1, y1); two squares meeting at an edge give that point to
// the bit, so pieces are joined end to end into lines, kept as x, y pairs with NaN, NaN between lines. A dash pattern
// starts again with each line drawn, and a piece is under a cell long: unjoined, every piece would start on a dash and
// the line would look solid.
export function chain(segs) {
  const m = segs.length / 4;
  if (!m) return segs;
  const ends = new Map(), used = new Uint8Array(m), key = (x, y) => x + ',' + y;
  for (let i = 0; i < m; i++) for (const e of [0, 2]) {
    const k = key(segs[i * 4 + e], segs[i * 4 + e + 1]);
    const l = ends.get(k); if (l) l.push(i); else ends.set(k, [i]);
  }
  // The next unused piece at a point, and its far end.
  const next = (x, y) => {
    for (const j of ends.get(key(x, y)) || []) {
      if (used[j]) continue;
      used[j] = 1;
      const a = j * 4;
      return segs[a] === x && segs[a + 1] === y ? [segs[a + 2], segs[a + 3]] : [segs[a], segs[a + 1]];
    }
    return null;
  };
  const out = [];
  for (let i = 0; i < m; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const fwd = [segs[i * 4 + 2], segs[i * 4 + 3]], back = [];
    for (let p = next(fwd[0], fwd[1]); p; p = next(p[0], p[1])) fwd.push(p[0], p[1]);
    for (let p = next(segs[i * 4], segs[i * 4 + 1]); p; p = next(p[0], p[1])) back.unshift(p[0], p[1]);
    if (out.length) out.push(NaN, NaN);
    for (let b = 0; b < back.length; b += 2) out.push(back[b], back[b + 1]); // `back` built from the start outward, kept in order
    out.push(segs[i * 4], segs[i * 4 + 1], ...fwd);
  }
  return Float32Array.from(out);
}

// § drawing: the lines of the blocks cx0..cx1, cy0..cy1, dashed, HIGH_WATER_LINE wide (CSS px) whatever the zoom; `hair`
// draws them that wide instead (the held brush's draft). Under the shore lines, so where the water stands at its
// highest now the solid shore covers the dashes.
export function drawHighWater(ctx, linesOf, view, k, cx0, cx1, cy0, cy1, hair = 0) {
  const L = C.HIGH_WATER_LINE;
  ctx.beginPath();
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
    const s = linesOf(cx, cy);
    let start = true;
    for (let i = 0; i < s.length; i += 2) {
      if (s[i] !== s[i]) { start = true; continue; }
      const x = view.x + s[i] * k, y = view.y + s[i + 1] * k;
      if (start) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      start = false;
    }
  }
  ctx.strokeStyle = L.color; ctx.lineWidth = hair || L.width; ctx.setLineDash(L.dash); ctx.lineCap = 'butt';
  ctx.stroke();
  ctx.setLineDash([]);
}
