// How to play (Build 57, systems/help.md, D-117): a plate in the menu that lists how to play with touch, mouse and
// keys, the device's own input first (a coarse pointer puts touch first). Key H or ? opens the menu straight onto it.
// The wording is a Claude-led pick (change any line with one line). Every key named here does something
// (tests/help.test.cjs presses each one listed in `press`).

// § wording. Each row: [what you do, what it does]. Key rows also carry `press`, the keys the test presses.
export const HELP = {
  touch: { name: 'Touch', rows: [
    ['Hold a finger', 'to shape the land'],
    ['Raise, Lower or Plant', 'picks what it does'],
    ['Two fingers', 'pinch to zoom, drag to move'],
    ['The sheet button', 'steps Map, Water, Soil, Forest, Change'],
    ['The speed button', 'steps 1×, 3×, 10×'],
  ] },
  mouse: { name: 'Mouse', rows: [
    ['Hold the left button', 'to shape (the right button lowers)'],
    ['The wheel', 'zooms'],
    ['Middle button or Alt + drag', 'moves the map'],
  ] },
  keys: { name: 'Keys', rows: [
    ['R, L, P', 'Raise, Lower, Plant', ['r', 'l', 'p']],
    ['W, S, F, C', 'Water, Soil, Forest, Change sheets', ['w', 's', 'f', 'c']],
    ['Space', 'pause or play', [' ']],
    ['1, 2, 3', 'speeds 1×, 3×, 10×', ['1', '2', '3']],
    ['Arrows', 'move the brush', ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']],
    ['Enter or E', 'hold the brush down', ['Enter', 'e']],
    ['+ and −', 'zoom; 0 fits the valley', ['+', '-', '0']],
    ['M or Esc', 'the menu', ['m', 'Escape']],
    ['H or ?', 'this page', ['h', '?']],
  ] },
  goal: 'Plant woods to hold the soil; watch the water, the floods, the dry years and the fires shape the valley.',
};

// § order: the input this device has comes first.
export function helpOrder(coarse) { return coarse ? ['touch', 'mouse', 'keys'] : ['mouse', 'keys', 'touch']; }
export function coarsePointer() { try { return matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } }

// § fill: writes the sections into `box` (once per open, so a phone turned or a mouse plugged in is followed).
export function fillHelp(box, coarse = coarsePointer()) {
  box.textContent = '';
  for (const id of helpOrder(coarse)) {
    const part = HELP[id], sec = document.createElement('section');
    sec.className = 'help-part'; sec.dataset.part = id;
    const h = document.createElement('h3'); h.textContent = part.name; sec.appendChild(h);
    const ul = document.createElement('ul');
    for (const [what, does] of part.rows) {
      const li = document.createElement('li'), b = document.createElement('b');
      b.textContent = what; li.append(b, ' ' + does); ul.appendChild(li);
    }
    sec.appendChild(ul); box.appendChild(sec);
  }
  const p = document.createElement('p'); p.className = 'help-goal'; p.textContent = HELP.goal; box.appendChild(p);
}
