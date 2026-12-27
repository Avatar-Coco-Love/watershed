// How to play (Build 57, systems/help.md, D-117): a plate in the menu that lists how to play with touch, mouse and
// keys, the device's own input first (a coarse pointer puts touch first). Key H or ? opens the menu straight onto it.
// The wording is a Claude-led pick (change any line with one line). Every key named here does something
// (tests/help.test.cjs presses each one listed in `press`). After the device's own rows: the map's signs (Build 134).
import { SIGNS, drawSign } from '../render/signs.js';

// § wording. Each row: [what you do, what it does]. Key rows also carry `press`, the keys the test presses.
export const HELP = {
  touch: { name: 'Touch', rows: [
    ['Hold a finger', 'to shape the land'],
    ['Raise, Lower or Plant', 'picks what it does'],
    ['− and + over the bar', 'brush size; Plant at its smallest sets 1 tree'],
    ['Gentle, Steady, Strong', 'how fast land rises or falls'],
    ['Planting, Clearing', 'with Plant: sets trees or takes them away'],
    ['Animals, then Salmon', 'tap a lake or river to add them; a red circle: they climb there'],
    ['Animals, then Beavers', 'tap a brown dotted circle: they come next spring'],
    ['Two fingers', 'pinch to zoom, drag to move'],
  ],
  // The bar's own buttons, as this screen shows them (Audit 60): the compact bar (D-113) folds the sheets and the
  // speeds into one button each; the full bar (a landscape phone, a tablet) shows every one.
  compact: [
    ['The sheet button', 'steps Map, Water, Soil, Forest, Change'],
    ['The speed button', 'steps 1×, 3×, 10×, 30×'],
  ],
  full: [
    ['Water, Soil, Forest, Change', 'show a sheet; tap it again for the map'],
    ['1×, 3×, 10×, 30×', 'set the speed'],
  ] },
  mouse: { name: 'Mouse', rows: [
    ['Hold the left button', 'to shape (the right button lowers or clears)'],
    ['The wheel', 'zooms'],
    ['Middle button or Alt + drag', 'moves the map'],
  ] },
  keys: { name: 'Keys', rows: [
    ['R, L, P', 'Raise, Lower, Plant', ['r', 'l', 'p']],
    ['I', 'Animals: steps between circles; Enter adds the animal', ['i']],
    ['W, S, F, C', 'Water, Soil, Forest, Change sheets', ['w', 's', 'f', 'c']],
    ['Space', 'pause or play', [' ']],
    ['1, 2, 3, 4', 'speeds 1×, 3×, 10×, 30×', ['1', '2', '3', '4']],
    ['[ and ]', 'brush size', ['[', ']']],
    ['G', 'land speed; Plant: Clearing; Animals: Salmon or Beavers', ['g']],
    ['Arrows', 'move the brush', ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']],
    ['Enter or E', 'hold the brush down', ['Enter', 'e']],
    ['+ and −', 'zoom; 0 fits the valley', ['+', '-', '0']],
    ['N', 'sound on or off', ['n']],
    ['M or Esc', 'the menu', ['m', 'Escape']],
    ['H or ?', 'this page', ['h', '?']],
  ] },
  goal: 'Plant woods to hold the soil; watch the water, the floods, the dry years and the fires shape the valley.',
};

// § order: the input this device has comes first, then the map's signs, then the rest.
export function helpOrder(coarse) { return coarse ? ['touch', 'signs', 'mouse', 'keys'] : ['mouse', 'keys', 'signs', 'touch']; }
export function coarsePointer() { try { return matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } }
export function barCompact() { const b = document.getElementById('bar'); return !!b && b.classList.contains('compact'); }
// The rows of one part; the touch part names the bar's buttons as this screen shows them.
export function helpRows(id, compact) {
  const part = HELP[id];
  return id === 'touch' ? [...part.rows, ...(compact ? part.compact : part.full)] : part.rows;
}

// § signs (systems/happenings.md § Build 134): a small drawing and a few words for each sign on the Map sheet, by the map's
// own code (render/signs.js). Drawn when the page first opens and kept, so later openings cost nothing. A canvas a phone
// took away and hands back blank (B-013) is drawn again.
let signs = null;
function signsPart() {
  if (signs) return signs;
  signs = partOf('signs', 'Signs on the map');
  for (const sign of SIGNS) {
    const li = document.createElement('li'), c = document.createElement('canvas'), words = document.createElement('span');
    c.setAttribute('aria-hidden', 'true'); c.dataset.sign = sign[0]; drawSign(c, sign);
    c.addEventListener('contextrestored', () => drawSign(c, sign));
    words.textContent = sign[1]; li.append(c, words); signs.lastChild.append(li);
  }
  return signs;
}
function partOf(id, name) {
  const sec = document.createElement('section'), h = document.createElement('h3');
  sec.className = 'help-part'; sec.dataset.part = id; h.textContent = name; sec.append(h, document.createElement('ul'));
  return sec;
}

// § fill: writes the sections into `box` on each open, and again while it shows if the bar or the pointer changes.
export function fillHelp(box, coarse = coarsePointer(), compact = barCompact()) {
  box.textContent = ''; box.dataset.fit = (coarse ? 'coarse' : 'fine') + (compact ? ' compact' : ' full');
  for (const id of helpOrder(coarse)) {
    if (id === 'signs') { box.appendChild(signsPart()); continue; }
    const sec = partOf(id, HELP[id].name);
    for (const [what, does] of helpRows(id, compact)) {
      const li = document.createElement('li'), b = document.createElement('b');
      b.textContent = what; li.append(b, ' ' + does); sec.lastChild.appendChild(li);
    }
    box.appendChild(sec);
  }
  const p = document.createElement('p'); p.className = 'help-goal'; p.textContent = HELP.goal; box.appendChild(p);
}

// § follow (Build 92, D-272): a phone turned while How to play shows folds or opens the bar (layout() in ui/layout.js runs
// fitBar on resize); the rows follow at once, not at the next opening. `shown()` says whether the page is up. A pointer
// that changes (a mouse plugged into a tablet) is followed the same way. The plate keeps its scroll and focus.
export function followHelp(box, shown) {
  const refresh = () => {
    if (!shown()) return;
    const coarse = coarsePointer(), compact = barCompact();
    if (box.dataset.fit === (coarse ? 'coarse' : 'fine') + (compact ? ' compact' : ' full')) return;
    const plate = box.closest('.menu-plate'), top = plate ? plate.scrollTop : 0;
    fillHelp(box, coarse, compact);
    if (plate) plate.scrollTop = top;
  };
  const bar = document.getElementById('bar');
  try { if (bar) new MutationObserver(refresh).observe(bar, { attributes: true, attributeFilter: ['class'] }); } catch (_) { /* no observer */ }
  try { matchMedia('(pointer: coarse)').addEventListener('change', refresh); } catch (_) { /* old browser */ }
  return refresh;
}
