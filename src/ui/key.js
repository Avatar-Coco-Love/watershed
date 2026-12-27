// The sheet key (Build 56, systems/sheets.md § the sheet key, D-117): while a sheet other than Map is shown and no
// first-minute hint is up, one plate in the hint's place names the sheet and its steps, each as a small swatch of the
// sheet's own colour (read from the render palettes, never copied). The hint wins: the key waits while one shows; only a
// reply to a tap, or news once the hint has been up a while, stands in its place (Build 117, systems/replies.md).
// No button, no tap target: the plate takes no pointer events, so a stroke under it still reaches the map.
import { STEPS as WATER } from '../render/water.js';
import { STEPS as SOIL } from '../render/soil.js';
import { GREENS } from '../render/forest.js';
import { LOST, GAINED } from '../render/change.js';
import * as C from '../config.js';
import { makeViews, introText } from './views.js';
import { makeNeeds, NEEDS, ENDS } from './needs.js';
import { makeFirsts, seen, FIRSTS, MAP_ONLY } from './firsts.js';
import { STOCK_NEWS } from './stockwords.js';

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
export const NOTES = { ...STOCK_NEWS, ...ENDS, ...FIRSTS, beavers: 'Beavers have dammed a stream',
  // Beavers 2: leaving, and the replies of Animals (ui/invite.js; Build 133: each for the animal chosen).
  left: 'Beavers have left their pond', invited: 'Beavers will come here next spring',
  inviteMiss: 'No water here. Tap a lake or river to add salmon', noRed: 'No red circle now. Arrows move the brush, Enter adds salmon',
  brownRing: 'A brown circle is for beavers. Choose Beavers, then tap it', redRing: 'A red circle is for salmon. Choose Salmon, then tap it',
  beaverMiss: 'Beavers come only to a brown dotted circle', beaverWater: 'Beavers come only to a brown dotted circle. For salmon, choose Salmon',
  beaverNone: 'Plant woods beside a small stream: a brown circle shows once they have grown',
  beaverFull: 'No more circles: this valley has all the beavers it can hold',
  // Salmon 1 (systems/salmon.md § look): a valley's first run; Build 128: the next after one died out.
  salmon: 'Salmon are running up the river', back: 'Salmon are back in the river',
  // Salmon 2: the red rings, inviting salmon, and the banks they feed.
  fishRing: 'Red circle: salmon nearly reach clean gravel. Tap it with Animals, or dig a way with Lower',
  fishInvited: 'Salmon will climb here from next autumn',
  // Build 117: a Plant stroke that took nowhere (ui/plant.js miss).
  plantWater: 'No tree takes root in water or marsh. Try drier ground beside it',
  plantRock: 'No tree takes root on bare rock. The Soil view shows where soil is',
  plantFull: 'This ground is full of trees already', plantClear: 'No trees here to clear', fed: 'Salmon feed the banks: woods there grow faster' };
// Replies to the player's own tap: these show at once, for NOTE_SECONDS, even over a sheet's first-time plate (Build 112) or a
// first-minute hint (Build 117).
export const REPLIES = ['invited', 'fishInvited', 'inviteMiss', 'noRed', 'brownRing', 'redRing', 'beaverMiss', 'beaverWater', 'beaverNone', 'beaverFull', 'stocked',
  'plantWater', 'plantRock', 'plantFull', 'plantClear'];
export const swatchColour = c => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;

// Salmon 1: while the run's chevrons show (autumn), the Water sheet's note ends with the run, so no hidden number decides.
// Build 106: the run takes the dashes' place (all three do not fit two lines at 320 px; the other seasons name them).
export const salmonNote = (note, run) => `${note.split(' · dashes')[0]} · salmon: ${run}`;
// § wiring. sync() is called every frame and after layout; it touches the page only when the key or its spot changes.
// `run()` gives the salmon run to show on the Water sheet, or 0 for none; `fish()` the salmon's { need, salmon, ring } (Build 108, 128);
// `land()` what a first-time line may name: { signs, water, forest, covered } (seen, ui/firsts.js), covered while the menu or the time-lapse hides the plate (Build 129).
export function makeKey(game, hint, run = () => 0, fish = () => null, land = () => null) {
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
  // Build 117 (systems/replies.md): cover: the note stands in a first-minute hint's place; held: news told while a reply
  // is up, or cut short by one: it is told again when the reply ends.
  let cover = false, held = null, later = null; // later: news that gives way to all other notes (Build 118: news())
  let first = null; // Build 129: the first-time line up (ui/firsts.js), a note that is dropped, never held, when anything else comes
  const needs = makeNeeds(), firsts = makeFirsts(), views = makeViews(), bar = document.getElementById('bar');
  const coarse = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  function uncover(now) { if (over !== null && intro) { intro.from += now - over; intro.until += now - over; } over = null; }
  function setNote(text, isReply = false) {
    const now = performance.now();
    if (note && reply && !isReply) { held = text; return; }
    if (note && !reply && isReply && !first && (waits || unread(now))) held = note;
    uncover(now); first = null;
    note = text; noteUntil = game.clock.seasons + 1; noteFrom = null; waits = false; reply = isReply;
    if (reply && intro) over = now;
  }
  const unread = now => noteFrom === null || now - noteFrom < C.NOTE_SECONDS * 1000;
  // Is the note over? News: a season and NOTE_SECONDS. A reply: NOTE_SECONDS, also while paused.
  const isOver = now => !waits && !(noteFrom !== null && unread(now)) && ((reply && noteFrom !== null) || game.clock.seasons >= noteUntil);
  // A hidden page stops what the plate is counting: nobody is reading.
  let hidAt = null;
  document.addEventListener('visibilitychange', () => {
    const now = performance.now();
    if (document.hidden) { hidAt = now; return; }
    const d = hidAt === null ? 0 : now - hidAt; hidAt = null;
    if (noteFrom !== null) noteFrom += d;
    if (over !== null) over += d;
    if (intro) { intro.from += d; intro.until += d; }
  });
  function sync() {
    const spot = hint.spot, hinting = hint.showing, room = !!spot && !hinting, now = performance.now(), l = land();
    if (first) {
      const plateDue = intro || (KEYS[game.sheet] && !views.seen(game.sheet)), gone = MAP_ONLY.includes(first) && game.sheet !== 'map';
      if (noteFrom !== null) firsts.up(first, now - noteFrom);
      if (!room || plateDue || gone || (l && l.covered)) first = note = null;
    }
    if (note && isOver(now)) { note = first = null; reply = false; uncover(now); if (held) { const h = held; held = null; setNote(h); } }
    if (later && !note) { setNote(later); later = null; }
    if (note && hinting && !cover) { // under a first-minute hint: a reply goes over it, news waits its turn
      if (reply || hint.givesWay) cover = true; else { waits = true; noteFrom = null; }
    }
    if (!note || !hinting) cover = false;
    hint.cover(cover);
    if (intro && (intro.sheet !== game.sheet || (over === null && now >= intro.until))) { intro = null; over = null; }
    if (!intro && room && KEYS[game.sheet] && !views.seen(game.sheet)) { // first time on this sheet, and the plate can show
      views.mark(game.sheet);
      intro = { sheet: game.sheet, text: introText(game.sheet, bar.classList.contains('compact'), coarse()), from: now, until: now + C.VIEW_INTRO_SECONDS * 1000 };
    }
    if (note && intro && room && !reply && unread(now)) { waits = true; noteFrom = null; } // its season starts when it shows
    if (waits && intro && now - intro.from >= C.NOTE_SECONDS * 1000) intro = null; // the plate gives way
    const f = fish(), whole = Math.floor(game.clock.seasons + 1e-9); // Build 108, 128: a salmon need, a red ring or a run's end, when nothing else holds the plate
    if (f) { const w = needs.pick({ year: Math.floor(whole / 4) + 1, season: whole % 4, need: f.need, salmon: f.salmon, ring: f.ring, busy: !room || !!note || !!intro });
      if (w) setNote(NOTES[w] || NEEDS[w]); }
    if (l) { const w = firsts.pick({ years: game.clock.seasons / 4, sheet: game.sheet, there: seen(l.signs, l.water, l.forest), busy: !room || !!note || !!intro || l.covered });
      if (w) { setNote(FIRSTS[w]); first = w; } }
    const runs = !intro && !note && game.sheet === 'water' ? run() : 0, plate = intro && over === null && !cover, says = plate ? intro.text : note;
    const k = says ? { name: says, steps: [], note: '' } : runs ? { ...KEYS.water, note: salmonNote(KEYS.water.note, runs) } : KEYS[game.sheet];
    const on = !!k && (room || cover);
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
  function tell(which, text = NOTES[which] || NEEDS[which]) { setNote(text, REPLIES.includes(which)); sync(); }
  // A run in a valley that had none (ui/treework.js `ran`): the first, or back after it died out (Build 128). Returns its note.
  function ran() { const which = needs.ran(); tell(which); return which; }
  // News that waits until no other note is up, and is then told as any news; a newer one takes its place.
  function news(which) { later = NOTES[which]; }
  // again(): How to play's "Show the first hints again" brings the sheets' first-time plates and the first-time lines back too.
  function again() { views.again(); firsts.again(); if (first) first = note = null; intro = null; over = null; cover = false; sync(); }
  return { sync, tell, ran, news, again, needs, firsts, get first() { return first; }, get note() { return note; }, get intro() { return intro && intro.sheet; },
    get sheet() { return shown && !note && !intro ? shown.split(' ')[0] : null; } };
}
