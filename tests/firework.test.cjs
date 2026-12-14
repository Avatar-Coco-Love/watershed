// Fire's marks (ui/firework.js, Build 54: moved out of main.js with no change in play). Headless: a new burn map clears
// the tree marks of cells just lit or burned (in the forest, the marks drawn and the stroke's copy), queues only the
// blocks whose embers or stumps changed, and says whether anything burns. The browser path is in fire.test and scar.test.
async function run() {
  const C = await import('../src/config.js');
  const { makeFireWork, fireMark } = await import('../src/ui/firework.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const n = 64, N = n * n, ch = C.CONTOUR_CHUNK;
  const forest = { cover: new Float32Array(N).fill(0.8), burn: new Uint8Array(N) };
  const old = 3 * n + 3; forest.burn[old] = 2 + C.FIRE_SCAR_YEARS; // a scar too old to show
  const cleared = [], queued = [], fires = [];
  const fw = makeFireWork(forest, n, { clear: i => cleared.push(i), queue: b => queued.push(b), setFire: f => fires.push(f) });
  check('marks: embers 1, young stumps 2, else 0', fireMark(0) === 0 && fireMark(1) === 1 && fireMark(2) === 2 && fireMark(1 + C.FIRE_SCAR_YEARS) === 2 && fireMark(2 + C.FIRE_SCAR_YEARS) === 0);
  check('nothing burns or shows at first', !fw.burning() && fw.drawn.every(v => v === 0));
  // A fire lights one cell and leaves a fresh scar in a far block; a cell gets a mark-less change (old scar ageing).
  const now = forest.burn.slice(), lit = 5 * n + 5, scar = (n - 2) * n + (n - 2);
  now[lit] = 1; now[scar] = 2; now[old] = 3 + C.FIRE_SCAR_YEARS;
  const r = fw.take(now);
  check('cells just lit or burned lose their trees', forest.cover[lit] === 0 && forest.cover[scar] === 0 && forest.cover[old] > 0);
  check('their marks are cleared elsewhere too', cleared.length === 2 && cleared.includes(lit) && cleared.includes(scar), JSON.stringify(cleared));
  const blockOf = i => Math.floor(i / n / ch) * ch * 1000 + Math.floor((i % n) / ch) * ch;
  const want = new Set([blockOf(lit), blockOf(scar)]);
  check('only blocks whose marks changed are queued', r.boxes.length === want.size && r.boxes.every(b => want.has(b.y0 * 1000 + b.x0) && b.x1 === Math.min(n - 1, b.x0 + ch - 1)), JSON.stringify(r.boxes));
  check('the queue and the bar hear of it', queued.length === 1 && queued[0] === r.boxes && fires[0] === true && r.fire);
  check('the new burn map is kept and drawn', forest.burn === now && fw.drawn[lit] === 1 && fw.drawn[scar] === 2 && fw.burning());
  // The fire goes out: the lit cell becomes a scar (no new clear of a burning cell's marks: it changed, so cleared again).
  const later = now.slice(); later[lit] = 2;
  const r2 = fw.take(later);
  check('a fire going out is told and redrawn', !r2.fire && fires[1] === false && r2.boxes.length === 1 && r2.boxes[0].y0 * 1000 + r2.boxes[0].x0 === blockOf(lit) && !fw.burning());
  const r3 = fw.take(later.slice());
  check('the same burn map again queues nothing', r3.boxes.length === 0 && !r3.fire);
  return out;
}
module.exports = { run };
