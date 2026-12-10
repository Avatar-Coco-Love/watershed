// The tool bar, clock plate and keyboard: turns taps, clicks and keys into actions on the game state.
import { setSpeed, clockLabel } from '../sim/clock.js';
import { isWetYear, isDryYear } from '../sim/weather.js';

// § wiring. `game` holds { seed, clock, tool, sheet }; `onKeyBrush(dx, dy, held)` moves the keyboard brush.
export function makeHud(game, onKeyBrush) {
  const bar = document.getElementById('bar');
  const pauseBtn = document.getElementById('pause');
  const plate = document.getElementById('clock'), seasonEl = document.getElementById('season'), yearEl = document.getElementById('year');
  const wetEl = document.getElementById('wet'), dryEl = document.getElementById('dry'), fireEl = document.getElementById('fire');
  let shown = '';

  const actions = {
    tool(name) { game.tool = name; sync(); },
    togglePause() { game.clock.paused = !game.clock.paused; sync(); },
    speed(s) { setSpeed(game.clock, s); sync(); },
    // One overlay sheet at a time: pressing the one showing goes back to the map (systems/water.md § the water overlay).
    sheet(name) { game.sheet = game.sheet === name ? 'map' : name; sync(); },
  };

  // § sync: buttons and the clock plate always reflect the state
  function sync() {
    for (const b of bar.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed', String(b.dataset.tool === game.tool));
    for (const b of bar.querySelectorAll('[data-sheet]')) b.setAttribute('aria-pressed', String(b.dataset.sheet === game.sheet));
    for (const b of bar.querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed', String(+b.dataset.speed === game.clock.speed));
    pauseBtn.setAttribute('aria-pressed', String(game.clock.paused));
    pauseBtn.textContent = game.clock.paused ? 'Play' : 'Pause';
    plate.classList.toggle('paused', game.clock.paused);
    updateClock();
  }
  function updateClock() {
    const { season, year } = clockLabel(game.clock), key = season + year;
    if (key === shown) return;
    shown = key; seasonEl.textContent = season; yearEl.textContent = year;
    wetEl.hidden = !isWetYear(game.seed, year - 1); // a wet year (floods.md): the plate says so all year
    dryEl.hidden = !isDryYear(game.seed, year - 1); // a dry year (drought.md): the same place; never both
  }

  // § buttons (touch and mouse)
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) actions.tool(b.dataset.tool);
    else if (b.dataset.speed) actions.speed(+b.dataset.speed);
    else if (b.dataset.sheet) actions.sheet(b.dataset.sheet);
    else if (b === pauseBtn) actions.togglePause();
  });
  // Keep a button press from also painting the map underneath.
  bar.addEventListener('pointerdown', e => e.stopPropagation());

  // § keyboard: R raise, L lower, P plant, W the water sheet, S the soil sheet, F the forest sheet, Space pause, 1/2/3 speeds, arrows move the brush, Enter or E holds it down
  const SPEED_KEYS = { 1: 1, 2: 3, 3: 10 };
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'r' || k === 'R') actions.tool('raise');
    else if (k === 'l' || k === 'L') actions.tool('lower');
    else if (k === 'p' || k === 'P') actions.tool('plant');
    else if (k === 'w' || k === 'W') actions.sheet('water');
    else if (k === 's' || k === 'S') actions.sheet('soil');
    else if (k === 'f' || k === 'F') actions.sheet('forest');
    else if (k === ' ') { if (e.target.closest && e.target.closest('button')) return; actions.togglePause(); }
    else if (SPEED_KEYS[k]) actions.speed(SPEED_KEYS[k]);
    else if (k.startsWith('Arrow')) onKeyBrush(k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0, null);
    else if (k === 'Enter' || k === 'e' || k === 'E') { if (e.target.closest && e.target.closest('button')) return; onKeyBrush(0, 0, true); }
    else return;
    e.preventDefault();
  });
  window.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === 'e' || e.key === 'E') onKeyBrush(0, 0, false); });

  // § fire (systems/fire.md): "Fire" after "Dry year" while any cell burns (fires burn only in dry years).
  function setFire(on) { if (fireEl.hidden === on) fireEl.hidden = !on; }

  sync();
  return { sync, updateClock, actions, setFire };
}
