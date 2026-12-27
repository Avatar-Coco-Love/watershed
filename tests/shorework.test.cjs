// When lake shores move (ui/shorework.js, Build 44: moved out of main.js with no change in play). Headless: a pond
// grows on a dry valley; the browser path is in shores.test.cjs.
async function run() {
  const C = await import('../src/config.js');
  const { makeShores } = await import('../src/render/shores.js');
  const { makeShoreWork } = await import('../src/ui/shorework.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const n = C.MAP_SIZE, pond = r => { // a round pond of radius r in the middle
    const depth = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x - n / 2) ** 2 + (y - n / 2) ** 2 < r * r) depth[y * n + x] = 0.2;
    return { depth, flow: null, fx: null, fy: null };
  };
  let ms = 0, fulls = 0, paused = false; const boxes = [];
  const sh = makeShores(n);
  const sw = makeShoreWork(sh, { onScreen: () => true, relines: b => boxes.push(b), full: () => fulls++, still: () => paused, now: () => ms });
  check('nothing is due at first', !sw.due && !sw.turn());
  sw.give(pond(10));
  check('a water given is due', sw.due);
  sw.move();
  check("the visit's first water is taken whole at once, with a full redraw", sh.filled && fulls === 1 && !sw.due, JSON.stringify({ fulls, due: sw.due }));
  sw.give(pond(30));
  let moves = 0; while (sh.filled && moves < 100) { sw.move(); moves++; if (!sh.queue.length && !sw.due) break; if (sh.queue.length) break; }
  check('a later water is taken SHORE_TAKE_ROWS rows a frame', moves === Math.ceil(n / C.SHORE_TAKE_ROWS) && sh.queue.length > 0, JSON.stringify({ moves, queued: sh.queue.length }));
  sw.give(pond(20)); ms += 10;
  sw.move();
  check('a new water waits while blocks are queued, under SHORE_TAKE_GAP_MS', sw.due && boxes.length > 0, JSON.stringify({ boxes: boxes.length }));
  let turns = 0; for (let k = 0; k < 4; k++) if (sw.turn()) turns++;
  check('shores take every other turn while due', turns === 2);
  let guard = 0; while (sw.due && guard++ < 2000) { if (guard === 5) ms += C.SHORE_TAKE_GAP_MS; sw.move(); }
  check('all the work ends, the waiting water taken too', !sw.due && guard < 2000 && boxes.length > 1, JSON.stringify({ guard, boxes: boxes.length }));
  check('relined boxes lie in the valley', boxes.every(b => b.x0 >= 0 && b.y0 >= 0 && b.x1 < n && b.y1 < n && b.x0 <= b.x1));
  sw.give(pond(5)); sw.setNow(pond(25));
  check('setNow drops the waiting water and redraws whole', !sw.due && fulls === 2, JSON.stringify({ due: sw.due, fulls }));
  // Audit 140: paused, with nothing left to retrace, the rivers' own relines take every shore turn (old ink stood up to 14 s).
  const drain = () => { for (const k of [3, 40, 77, 101, 150]) if (!sh.staleAt[k]) { sh.staleAt[k] = 1; sh.stale.push(k); } let m = 0; const b = boxes.length; while (sh.stale.length && m < 100) { sw.move(); m++; } return [m, boxes.length - b]; };
  const [slow] = drain(); paused = true; const [quick, drew] = drain();
  check('five blocks of old river ink: paused, relined in five turns; running, every RIVER_RELINE_EVERY', quick === 5 && drew === 5 && slow > 5 * (C.RIVER_RELINE_EVERY - 1), JSON.stringify({ quick, drew, slow }));
  return out;
}
module.exports = { run };
