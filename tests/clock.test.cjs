// The season clock (D-103): real time with pause and 1× / 3× / 10× / 30× speed.
async function run() {
  const { makeClock, tickClock, clockLabel, setSpeed, SEASONS } = await import('../src/sim/clock.js');
  const C = await import('../src/config.js');
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const c = makeClock();
  check('starts in spring of year 1', clockLabel(c).season === 'Spring' && clockLabel(c).year === 1, JSON.stringify(clockLabel(c)));
  tickClock(c, C.SEASON_SECONDS);
  check('one season passes in SEASON_SECONDS at 1×', clockLabel(c).season === 'Summer', JSON.stringify(clockLabel(c)));
  tickClock(c, C.SEASON_SECONDS * 3);
  check('after four seasons it is spring of year 2', clockLabel(c).season === 'Spring' && clockLabel(c).year === 2, JSON.stringify(clockLabel(c)));
  // Build 142 (D-324): a year at 1× is two minutes, and the fastest speed runs as the old 10× did, a season a second.
  check('a year at 1× is 2 minutes; at 30×, 4 seconds', C.SEASON_SECONDS * 4 === 120 && C.SPEEDS.join() === '1,3,10,30' && C.SEASON_SECONDS / 30 === 1, C.SEASON_SECONDS + ' ' + C.SPEEDS);
  const p = makeClock(); p.paused = true; tickClock(p, 999);
  check('paused, no time passes', p.seasons === 0);
  for (const s of C.SPEEDS) {
    const k = makeClock(); setSpeed(k, s); tickClock(k, 1);
    check(`${s}× runs ${s} times as fast`, Math.abs(k.seasons - s / C.SEASON_SECONDS) < 1e-9, k.seasons);
  }
  const bad = makeClock(); setSpeed(bad, 7);
  check('only the allowed speeds can be set', bad.speed === 1);
  const sp = makeClock(); sp.paused = true; setSpeed(sp, 3);
  check('picking a speed while paused also unpauses', !sp.paused && sp.speed === 3);
  // Many small frames add up to the same time as one big one (no drift from frame rate).
  const a = makeClock(), b = makeClock();
  for (let i = 0; i < 600; i++) tickClock(a, 1 / 60);
  tickClock(b, 10);
  check('frame rate does not change the pace', Math.abs(a.seasons - b.seasons) < 1e-9);
  const late = makeClock(); late.seasons = 4 * 499 + 3.5;
  check('year 500 winter reads right', clockLabel(late).year === 500 && clockLabel(late).season === 'Winter', JSON.stringify(clockLabel(late)));
  check('four seasons', SEASONS.length === 4);
  return out;
}
module.exports = { run };
