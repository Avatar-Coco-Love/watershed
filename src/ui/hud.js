// The tool bar, clock plate and keyboard: turns taps, clicks and keys into actions on the game state.
import { setSpeed, clockLabel } from '../sim/clock.js';
import { isWetYear, isDryYear, winterKind } from '../sim/weather.js';
import * as C from '../config.js';

// § compact bar (D-113): where the full bar would wrap (a portrait phone), the three sheet buttons fold into one that
// steps through the sheets, and the speeds into one that steps through the speeds. Labels: Claude-led picks.
const SHEETS = ['map', 'water', 'soil', 'forest', 'change'];
const LAND = { raise: 'lower', lower: 'raise' }; // the tight bar's one land button turns between these
const SHEET_LABEL = { map: 'Map', water: 'Water', soil: 'Soil', forest: 'Forest', change: 'Change' };

// § wiring. `game` holds { seed, clock, tool, sheet }; `onKeyBrush(dx, dy, held)` moves the keyboard brush.
export function makeHud(game, onKeyBrush) {
  const bar = document.getElementById('bar');
  const pauseBtn = document.getElementById('pause');
  const sheetBtn = document.getElementById('sheet-step'), speedBtn = document.getElementById('speed-step');
  const plate = document.getElementById('clock'), seasonEl = document.getElementById('season'), yearEl = document.getElementById('year');
  const wetEl = document.getElementById('wet'), dryEl = document.getElementById('dry'), fireEl = document.getElementById('fire');
  const winterEl = document.getElementById('winter');
  let shown = '';

  const actions = {
    tool(name) { game.tool = name; game.clearing = false; sync(); }, // Plant always starts on Planting (ui/brush.js, Build 117)
    togglePause() { game.clock.paused = !game.clock.paused; sync(); },
    speed(s) { setSpeed(game.clock, s); sync(); },
    // One overlay sheet at a time: pressing the one showing goes back to the map (systems/water.md § the water overlay).
    sheet(name) { game.sheet = game.sheet === name ? 'map' : name; sync(); },
    nextSheet() { game.sheet = SHEETS[(SHEETS.indexOf(game.sheet) + 1) % SHEETS.length]; sync(); },
    nextSpeed() { setSpeed(game.clock, C.SPEEDS[(C.SPEEDS.indexOf(game.clock.speed) + 1) % C.SPEEDS.length]); sync(); },
  };

  // § sync: buttons and the clock plate always reflect the state
  function sync() {
    for (const b of bar.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed', String(b.dataset.tool === game.tool));
    bar.classList.toggle('lowering', game.tool === 'lower'); // the tight bar shows Lower in Raise's place
    for (const b of bar.querySelectorAll('[data-sheet]')) b.setAttribute('aria-pressed', String(b.dataset.sheet === game.sheet));
    for (const b of bar.querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed', String(+b.dataset.speed === game.clock.speed));
    sheetBtn.textContent = SHEET_LABEL[game.sheet] || 'Map';
    sheetBtn.setAttribute('aria-pressed', String(game.sheet !== 'map'));
    speedBtn.textContent = game.clock.speed + '×';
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
    const kind = season === 'Winter' ? winterKind(game.seed, year - 1) : 0; // a snowy or thin winter (snowmelt.md, Snowmelt 4): winter only
    winterEl.hidden = !kind; winterEl.textContent = kind > 0 ? 'Snowy winter' : kind < 0 ? 'Thin winter' : '';
  }

  // § buttons (touch and mouse)
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool && bar.classList.contains('tight') && b.dataset.tool === game.tool && LAND[game.tool]) actions.tool(LAND[game.tool]);
    else if (b.dataset.tool) actions.tool(b.dataset.tool);
    else if (b.dataset.speed) actions.speed(+b.dataset.speed);
    else if (b.dataset.sheet) actions.sheet(b.dataset.sheet);
    else if (b === pauseBtn) actions.togglePause();
    else if (b === sheetBtn) actions.nextSheet();
    else if (b === speedBtn) actions.nextSpeed();
    if (e.detail) b.blur(); // a tap or click never keeps Space or Enter on this button (B-025); a key's click (detail 0) does
  });
  // One row or compact: called by layout() in ui/layout.js once the Menu button is placed. True if compact.
  // Still two rows (the narrowest phones, 320 px): the groups join into one plate, inked rules between them (Build 41).
  // Still two rows (the Animals tool, Build 67): Raise and Lower show as one button, the land tool in use; a tap on it
  // while it is chosen turns it to the other (keys R and L, and the right button or Shift, still work).
  function fitBar() {
    bar.classList.remove('compact', 'joined', 'tight');
    const rows = () => new Set([...bar.children].map(c => Math.round(c.getBoundingClientRect().top))).size;
    if (rows() > 1) bar.classList.add('compact');
    if (rows() > 1) bar.classList.add('joined');
    if (rows() > 1) bar.classList.add('tight'); // Beavers 2: eight targets at 320 px; Raise and Lower share one (D-243)
    return bar.classList.contains('compact');
  }
  // Keep a button press from also painting the map underneath.
  bar.addEventListener('pointerdown', e => e.stopPropagation());

  // § keyboard: R raise, L lower, P plant, I animals, W the water sheet, S the soil sheet, F the forest sheet, C the change sheet, Space pause, 1 to 4 speeds, arrows move the brush, Enter or E holds it down
  const SPEED_KEYS = Object.fromEntries(C.SPEEDS.map((s, i) => [i + 1, s]));
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (e.repeat && /^[rlpiwsfc]$/i.test(k)) return; // a held letter acts once: a sheet no longer flickers (B-030)
    if (k === 'r' || k === 'R') actions.tool('raise');
    else if (k === 'l' || k === 'L') actions.tool('lower');
    else if (k === 'p' || k === 'P') actions.tool('plant');
    else if (k === 'i' || k === 'I') actions.tool('invite'); // Animals (main.js steps the brush to a ring)
    else if (k === 'w' || k === 'W') actions.sheet('water');
    else if (k === 's' || k === 'S') actions.sheet('soil');
    else if (k === 'f' || k === 'F') actions.sheet('forest');
    else if (k === 'c' || k === 'C') actions.sheet('change');
    else if (k === ' ') { if (e.target.closest && e.target.closest('button')) return; if (!e.repeat) actions.togglePause(); }
    else if (SPEED_KEYS[k]) actions.speed(SPEED_KEYS[k]);
    else if (k.startsWith('Arrow')) onKeyBrush(k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0, null);
    else if (k === 'Enter' || k === 'e' || k === 'E') { if (e.target.closest && e.target.closest('button')) return; if (!e.repeat) onKeyBrush(0, 0, true); }
    else return;
    e.preventDefault();
  });
  window.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === 'e' || e.key === 'E') onKeyBrush(0, 0, false); });

  // § fire (systems/fire.md): "Fire" after "Dry year" while any cell burns or its mark is up (ui/firework.js; fires burn only in dry years).
  function setFire(on) { if (fireEl.hidden === on) fireEl.hidden = !on; }

  sync();
  return { sync, updateClock, actions, setFire, fitBar, get signs() { return { wet: !wetEl.hidden, dry: !dryEl.hidden, fire: !fireEl.hidden }; }, get compact() { return bar.classList.contains('compact'); } };
}
