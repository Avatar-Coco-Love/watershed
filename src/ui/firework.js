// Fire's marks (moved from main.js § fire, Build 54, nothing changed in play; systems/fire.md). A reply from the Worker
// whose steps changed a fire or a scar brings `burn`. Embers and stumps are redrawn by block; a cell just lit or burned
// loses its tree marks at once (its cover comes back with the season's trees). Mid-stroke too, and in the stroke's copy
// of the trees, so a pinch that takes the stroke back can't bring them back (Build 43). No DOM: tests run it headless.
import * as C from '../config.js';

// What a cell shows: 0 nothing, 1 embers (burning), 2 stumps (a scar younger than FIRE_SCAR_YEARS).
export const fireMark = b => b === 1 ? 1 : b >= 2 && b < 2 + C.FIRE_SCAR_YEARS ? 2 : 0;

// § fire work. `forest` holds the trees shown (`cover`, `burn`); `size` is the map's side in cells.
// `clear(i)` drops cell i's tree marks elsewhere (the marks as drawn, the stroke's copy); `queue(boxes)` asks for those
// blocks to be relined; `setFire(on)` tells the bar whether anything burns.
export function makeFireWork(forest, size, { clear, queue, setFire }) {
  const n = size, ch = C.CONTOUR_CHUNK, per = Math.ceil(n / ch);
  const fw = {
    drawn: Uint8Array.from(forest.burn, fireMark), // the marks as last drawn
    // Takes a new burn map; returns the blocks queued and whether anything burns.
    take(now) {
      const was = forest.burn, drawn = fw.drawn, hit = new Uint8Array(per * per);
      let fire = false;
      for (let i = 0; i < now.length; i++) { // one pass: only changed cells are looked at again (a 256² scan, no copies)
        const b = now[i];
        if (b === 1) fire = true;
        if (b === was[i]) continue;
        if (b > 0 && b <= 2) { forest.cover[i] = 0; clear(i); }
        const m = fireMark(b);
        if (m !== drawn[i]) { drawn[i] = m; hit[Math.floor(i / n / ch) * per + Math.floor((i % n) / ch)] = 1; }
      }
      forest.burn = now;
      const boxes = [];
      for (let k = 0; k < hit.length; k++) if (hit[k]) { const x0 = (k % per) * ch, y0 = Math.floor(k / per) * ch; boxes.push({ x0, y0, x1: Math.min(n - 1, x0 + ch - 1), y1: Math.min(n - 1, y0 + ch - 1) }); }
      queue(boxes); setFire(fire);
      return { boxes, fire };
    },
    // Is anything burning now, by the marks drawn? (A valley saved mid-fire says so at once.)
    burning: () => fw.drawn.includes(1),
  };
  return fw;
}
