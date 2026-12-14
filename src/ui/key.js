// The sheet key (Build 56, systems/sheets.md § the sheet key, D-117): while a sheet other than Map is shown and no
// first-minute hint is up, one plate in the hint's place names the sheet and its steps, each as a small swatch of the
// sheet's own colour (read from the render palettes, never copied). The hint wins: the key waits while one shows.
// No button, no tap target: the plate takes no pointer events, so a stroke under it still reaches the map.
import { STEPS as WATER } from '../render/water.js';
import { STEPS as SOIL } from '../render/soil.js';
import { GREENS } from '../render/forest.js';
import { LOST, GAINED } from '../render/change.js';

// § wording (Claude-led; change any with one line). Two lines at most at 320 px (tests/key.test.cjs).
export const KEYS = {
  water: { name: 'Water', steps: [['Damp', WATER[0]], ['Pooled', WATER[1]], ['Deep', WATER[2]]],
    note: 'arrows: flow · dashes: this year’s high water' },
  soil: { name: 'Soil', steps: [['Bare rock', SOIL[0]], ['Thin', SOIL[1]], ['Deep', SOIL[2]]], note: 'darker where wet' },
  forest: { name: 'Forest', steps: [['Young', GREENS[0]], ['Grown', GREENS[1]], ['Old', GREENS[2]]],
    note: 'brown hatch: deadwood · dark hatch: burned' },
  change: { name: 'Change since Year 1', steps: [['Lost', LOST[1]], ['Gained', GAINED[1]]], note: 'darker: more' },
};
// A note (Beavers 1, systems/beavers.md § look): one line in the key's place for one season, on any sheet, then the key.
export const NOTES = { beavers: 'Beavers have dammed a stream',
  // Beavers 2: leaving, and the Invite tool (ui/invite.js).
  left: 'Beavers have left their pond', invited: 'Invited: beavers come next spring',
  inviteMiss: 'Tap a dotted ring by a stream to invite beavers', inviteNone: 'No stream is close yet: plant woods by a gentle stream' };
export const swatchColour = c => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;

// § wiring. sync() is called every frame and after layout; it touches the page only when the key or its spot changes.
export function makeKey(game, hint) {
  const el = document.getElementById('key');
  let shown = null;
  function build(k) {
    const head = document.createElement('span'), note = document.createElement('span');
    head.className = 'key-steps'; note.className = 'key-note';
    const name = document.createElement('b'); name.textContent = k.name; head.append(name);
    for (const [label, c] of k.steps) {
      const step = document.createElement('span'), sw = document.createElement('i');
      step.className = 'key-step'; sw.style.background = swatchColour(c);
      step.append(sw, label); head.append(step);
    }
    note.textContent = k.note; note.hidden = !k.note;
    el.firstElementChild.replaceChildren(head, note);
  }
  let note = null, noteUntil = 0;
  function sync() {
    if (note && !(game.clock.seasons < noteUntil)) note = null;
    const k = note ? { name: note, steps: [], note: '' } : KEYS[game.sheet], spot = hint.spot, on = !!k && !!spot && !hint.showing;
    const id = on ? `${note ? 'note' : game.sheet} ${spot.x} ${spot.y} ${spot.w}` : '';
    if (id === shown) return;
    shown = id; el.hidden = !on;
    if (!on) return;
    build(k);
    Object.assign(el.style, { left: spot.x + 'px', top: spot.y + 'px', width: spot.w + 'px' });
  }
  // Show NOTES[which] from now until a season has passed on the clock.
  function tell(which) { note = NOTES[which]; noteUntil = game.clock.seasons + 1; sync(); }
  return { sync, tell, get note() { return note; }, get sheet() { return shown && !note ? shown.split(' ')[0] : null; } };
}
