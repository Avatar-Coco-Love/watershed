// Fire's marks (moved from main.js § fire, Build 54, nothing changed in play; systems/fire.md). A reply from the Worker
// whose steps changed a fire or a scar brings `burn`. Embers and stumps are redrawn by block; a cell just lit or burned
// loses its tree marks at once (its cover comes back with the season's trees). Mid-stroke too, and in the stroke's copy
// of the trees, so a pinch that takes the stroke back can't bring them back (Build 43). No DOM: tests run it headless.
import * as C from '../config.js';

// What a cell shows: 0 nothing, 1 embers (burning), 2 stumps (a scar younger than FIRE_SCAR_YEARS).
export const fireMark = b => b === 1 ? 1 : b >= 2 && b < 2 + C.FIRE_SCAR_YEARS ? 2 : 0;

// § where a new fire is (Build 136, systems/news.md): the cells just lit, in groups round their first cell, FIRE_NEWS_APART
// cells wide each way; the first cells of the biggest FIRE_NEWS_MARKS groups (a tie: the lower cell).
export function fireSpots(cells, size) {
  const groups = [];
  for (const c of cells) {
    const g = groups.find(g => Math.hypot(g.cell % size - c % size, Math.floor(g.cell / size) - Math.floor(c / size)) < C.FIRE_NEWS_APART);
    if (g) g.n++; else groups.push({ cell: c, n: 1 });
  }
  return groups.sort((a, b) => b.n - a.n || a.cell - b.cell).slice(0, C.FIRE_NEWS_MARKS).map(g => g.cell);
}

// § fire work. `forest` holds the trees shown (`cover`, `burn`); `size` is the map's side in cells.
// `clear(i)` drops cell i's tree marks elsewhere (the marks as drawn, the stroke's copy); `queue(boxes)` asks for those
// blocks to be relined; `setFire(on)` tells the clock plate whether to say "Fire". Build 136: `lit(cell)` hears where a new fire
// is, a spot at a time; `marked()` says whether such a mark is still up, `year()` the clock's year.
export function makeFireWork(forest, size, { clear, queue, setFire, lit = null, marked = () => false, year = () => 0 }) {
  const n = size, ch = C.CONTOUR_CHUNK, per = Math.ceil(n / ch);
  let on = forest.burn.includes(1), litYear = -1, said = null;
  const say = v => { said = v; setFire(v); }, sign = () => on || (year() === litYear && marked());
  const fw = {
    drawn: Uint8Array.from(forest.burn, fireMark), // the marks as last drawn
    // Takes a new burn map; returns the blocks queued and whether anything burns.
    take(now) {
      const was = forest.burn, drawn = fw.drawn, hit = new Uint8Array(per * per);
      const fresh = [];
      let fire = false, known = false; // known: this year's fire was seen before (a cell burning, or burned this year)
      for (let i = 0; i < now.length; i++) { // one pass: only changed cells are looked at again (a 256² scan, no copies)
        const b = now[i];
        if (b === 1) fire = true;
        if (was[i] === 1 || was[i] === 2) known = true;
        else if (b === 1 || b === 2) fresh.push(i);
        if (b === was[i]) continue;
        if (b > 0 && b <= 2) { forest.cover[i] = 0; clear(i); }
        const m = fireMark(b);
        if (m !== drawn[i]) { drawn[i] = m; hit[Math.floor(i / n / ch) * per + Math.floor((i % n) / ch)] = 1; }
      }
      forest.burn = now;
      const boxes = [];
      for (let k = 0; k < hit.length; k++) if (hit[k]) { const x0 = (k % per) * ch, y0 = Math.floor(k / per) * ch; boxes.push({ x0, y0, x1: Math.min(n - 1, x0 + ch - 1), y1: Math.min(n - 1, y0 + ch - 1) }); }
      queue(boxes); on = fire;
      if (lit && !known && fresh.length) { litYear = year(); fireSpots(fresh, n).forEach(lit); }
      say(sign());
      return { boxes, fire };
    },
    // Is anything burning now? (A valley saved mid-fire says so at once.)
    burning: () => on,
    // Once a frame: the plate says "Fire" while any cell burns or the fire's mark is up, within its year; told when that changes.
    sync() { if (sign() !== said) say(sign()); },
  };
  return fw;
}
