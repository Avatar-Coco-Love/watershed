// The sheet key (Build 56, systems/sheets.md § the sheet key, D-117): while a sheet other than Map is shown and no
// first-minute hint is up, one plate in the hint's place names the sheet and its steps, each as a small swatch of the
// sheet's own colour (read from the render palettes, never copied). The hint wins: the key waits while one shows.
// No button, no tap target: the plate takes no pointer events, so a stroke under it still reaches the map.
import { STEPS as WATER } from '../render/water.js';
import { STEPS as SOIL } from '../render/soil.js';
import { GREENS } from '../render/forest.js';
import { LOST, GAINED } from '../render/change.js';
import * as C from '../config.js';
import { makeViews, introText } from './views.js';
import { makeNeeds, NEEDS } from './needs.js';

// § wording (Claude-led; change any with one line). Two lines at most at 320 px (tests/key.test.cjs).
export const KEYS = {
  water: { name: 'Water', steps: [['Damp', WATER[0]], ['Pooled', WATER[1]], ['Deep', WATER[2]]],
    note: 'dark arrows: to the sea · dashes: high water' },
  soil: { name: 'Soil', steps: [['Bare rock', SOIL[0]], ['Thin', SOIL[1]], ['Deep', SOIL[2]]], note: 'darker where wet' },
  forest: { name: 'Forest', steps: [['Young', GREENS[0]], ['Grown', GREENS[1]], ['Old', GREENS[2]]],
    note: 'brown hatch: deadwood · dark hatch: burned' },
  change: { name: 'Change since Year 1', steps: [['Lost', LOST[1]], ['Gained', GAINED[1]]], note: 'darker: more' },
};
// A note (Beavers 1, systems/beavers.md § look): one line in the key's place for one season
// (NOTE_SECONDS at least, B-024: at 10× a season is a second), on any sheet, then the key.
export const NOTES = { beavers: 'Beavers have dammed a stream',
  // Beavers 2: leaving, and the Invite tool (ui/invite.js).
  left: 'Beavers have left their pond', invited: 'Invited: beavers come next spring',
  inviteMiss: 'Tap a lake or river to add salmon, or a brown ring to invite beavers', 
  stockedRun: 'Salmon added: next autumn they run upstream if there is clean, shaded gravel',
  stockedLake: 'Salmon added: they stay if this lake keeps its water and has trees on its shore',
  // Salmon 1 (systems/salmon.md § look): a valley's first run.
  salmon: 'Salmon are running up the river',
  // Salmon 2: the red rings, inviting salmon, and the banks they feed.
  fishRing: 'Red ring: salmon nearly reach clean gravel. Invite them there, or dig a way with Lower',
  fishInvited: 'Invited: salmon climb here from next autumn', fed: 'Salmon feed the banks: woods there grow faster' };
// Replies to the player's own tap: these show at once, even over a sheet's first-time plate (Build 112).
const REPLIES = ['invited', 'fishInvited', 'inviteMiss', 'stockedRun', 'stockedLake'];
export const swatchColour = c => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;

// Salmon 1: while the run's chevrons show (autumn), the Water sheet's note ends with the run, so no hidden number decides.
// Build 106: the run takes the dashes' place (all three do not fit two lines at 320 px; the other seasons name them).
export const salmonNote = (note, run) => `${note.split(' · dashes')[0]} · salmon: ${run}`;
// § wiring. sync() is called every frame and after layout; it touches the page only when the key or its spot changes.
// `run()` gives the salmon run to show on the Water sheet, or 0 for none; `fish()` the salmon's { need, salmon } (Build 108).
export function makeKey(game, hint, run = () => 0, fish = () => null) {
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
  let note = null, noteUntil = 0, noteFrom = null, intro = null; // noteFrom: when the note first showed (null: not yet)
  // intro: a sheet's first-time plate (ui/views.js), { sheet, text, from, until }
  // Build 112 (systems/views.md, last section): waits: the note waits for the plate; reply: it answers a tap, so it never
  // waits; over: when a reply went up over the plate, whose time stands still meanwhile (null: none is).
  let waits = false, reply = false, over = null;
  const needs = makeNeeds(), views = makeViews(), bar = document.getElementById('bar');
  const coarse = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  function uncover(now) { if (over !== null && intro) { intro.from += now - over; intro.until += now - over; } over = null; }
  function setNote(text, isReply = false) {
    const now = performance.now(); uncover(now);
    note = text; noteUntil = game.clock.seasons + 1; noteFrom = null; waits = false; reply = isReply;
    if (reply && intro) over = now;
  }
  function sync() {
    const spot = hint.spot, room = !!spot && !hint.showing, now = performance.now();
    const unread = noteFrom === null || now - noteFrom < C.NOTE_SECONDS * 1000;
    if (note && !waits && !(game.clock.seasons < noteUntil) && !(noteFrom !== null && unread)) { note = null; uncover(now); }
    if (intro && (intro.sheet !== game.sheet || (over === null && now >= intro.until))) { intro = null; over = null; }
    if (!intro && room && KEYS[game.sheet] && !views.seen(game.sheet)) { // first time on this sheet, and the plate can show
      views.mark(game.sheet);
      intro = { sheet: game.sheet, text: introText(game.sheet, bar.classList.contains('compact'), coarse()), from: now, until: now + C.VIEW_INTRO_SECONDS * 1000 };
    }
    if (note && intro && room && !reply && unread) { waits = true; noteFrom = null; } // its season starts when it shows
    if (waits && intro && now - intro.from >= C.NOTE_SECONDS * 1000) intro = null; // the plate gives way
    const f = fish(), whole = Math.floor(game.clock.seasons + 1e-9); // Build 108: a salmon need, when nothing else holds the plate
    if (f) { const w = needs.pick({ year: Math.floor(whole / 4) + 1, season: whole % 4, need: f.need, salmon: f.salmon, busy: !room || !!note || !!intro });
      if (w) setNote(NEEDS[w]); }
    const runs = !intro && !note && game.sheet === 'water' ? run() : 0, plate = intro && over === null, says = plate ? intro.text : note;
    const k = says ? { name: says, steps: [], note: '' } : runs ? { ...KEYS.water, note: salmonNote(KEYS.water.note, runs) } : KEYS[game.sheet];
    const on = !!k && room;
    if (on && note && !plate && noteFrom === null) { noteFrom = now; if (waits) { waits = false; noteUntil = game.clock.seasons + 1; } }
    const id = on ? `${says ? 'note ' + says : game.sheet} ${runs} ${spot.x} ${spot.y} ${spot.w}` : '';
    if (id === shown) return;
    shown = id; el.hidden = !on;
    if (!on) return;
    build(k);
    Object.assign(el.style, { left: spot.x + 'px', top: spot.y + 'px', width: spot.w + 'px' });
  }
  // Show NOTES[which] (or a salmon need, NEEDS[which]) from now until a season has passed on the clock
  // and it has been up for NOTE_SECONDS; a newer note takes its place at once. While a sheet's first-time plate shows
  // it waits (Build 112), unless it is a reply.
  function tell(which) { setNote(NOTES[which] || NEEDS[which], REPLIES.includes(which)); sync(); }
  // again(): How to play's "Show the first hints again" brings the sheets' first-time plates back too.
  function again() { views.again(); intro = null; over = null; sync(); }
  return { sync, tell, again, needs, get note() { return note; }, get intro() { return intro && intro.sheet; },
    get sheet() { return shown && !note && !intro ? shown.split(' ')[0] : null; } };
}
