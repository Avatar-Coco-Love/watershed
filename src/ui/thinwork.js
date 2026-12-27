// Lines left thin by a held brush (Build 139, B-035; D-218, D-320). While a brush is held every line is stroked as a
// one-pixel draft, a tree or shore far from the finger too. This keeps the blocks where that happened, until their lines are
// stroked at full width again: by a block of their own here, or by any other work that covers them. No DOM: tests run it headless.
import * as C from '../config.js';

// § thin work. `size` is the map's side in cells; `onScreen(box)` says whether a box of cells shows; `relines(box)`
// redraws the lines over a box; `near()` gives the brush's cell { x, y }: the block nearest it goes first.
export function makeThinWork(size, { onScreen, relines, near }) {
  const CH = C.CONTOUR_CHUNK, per = Math.ceil(size / CH), thin = new Set();
  let turn = 0;
  const boxOf = (bx, by) => ({ x0: bx * CH, y0: by * CH, x1: Math.min(size, (bx + 1) * CH) - 1, y1: Math.min(size, (by + 1) * CH) - 1 });
  const tw = {
    get left() { return thin.size; }, // blocks still thin
    // The line layer was stroked over a box of cells (null: all of it), as drafts or at full width. A draft leaves every
    // block it touches thin; full width puts right only the blocks it covers whole.
    stroked(box, draft) {
      if (!box) return thin.clear();
      for (let by = Math.floor(box.y0 / CH); by <= Math.floor(box.y1 / CH); by++) for (let bx = Math.floor(box.x0 / CH); bx <= Math.floor(box.x1 / CH); bx++) {
        const b = boxOf(bx, by);
        if (draft) thin.add(by * per + bx);
        else if (box.x0 <= b.x0 && box.y0 <= b.y0 && box.x1 >= b.x1 && box.y1 >= b.y1) thin.delete(by * per + bx);
      }
    },
    // Thin lines take every THIN_TURN_EVERY-th free frame, however long the other queues are.
    turn() { return thin.size > 0 && ++turn % C.THIN_TURN_EVERY === 0; },
    // One frame: the block nearest the brush, with those beside it that are thin too (2 a side at most). A block off
    // screen is dropped: the view moving there strokes every line whole.
    move() {
      const at = near(), d = k => { const b = boxOf(k % per, Math.floor(k / per)); return Math.hypot((b.x0 + b.x1) / 2 - at.x, (b.y0 + b.y1) / 2 - at.y); };
      let best = -1, least = Infinity;
      for (const k of thin) {
        if (!onScreen(boxOf(k % per, Math.floor(k / per)))) { thin.delete(k); continue; }
        const v = d(k); if (v < least) { least = v; best = k; }
      }
      if (best < 0) return;
      const bx = best % per, by = Math.floor(best / per), has = (x, y) => x < per && y < per && thin.has(y * per + x);
      const wide = has(bx + 1, by) ? 1 : 0, tall = has(bx, by + 1) && (!wide || has(bx + 1, by + 1)) ? 1 : 0;
      const a = boxOf(bx, by), z = boxOf(bx + wide, by + tall);
      relines({ x0: a.x0, y0: a.y0, x1: z.x1, y1: z.y1 }); // `stroked` hears of it when the frame is drawn
    },
  };
  return tw;
}
