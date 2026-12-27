// The main menu (systems/menu.md, D-106): a Menu button (or Esc / M) opens a plate with Continue and New valley; New
// valley asks once, then starts over on a fresh seed. A `?seed=` link for another valley asks the same way first.
// While open the menu is modal: the clock is paused, the map and the bar take nothing, Tab stays inside the plate.
// How to play (Build 57, systems/help.md) is a third step of the same plate: its button, or H or ? from the map.
// Today's valley (Build 102, systems/today.md) starts the day's shared survey sheet after the same confirm step.
import * as C from '../config.js';
import { todaySeed, dayLabel } from './today.js';
import { fillHelp, followHelp } from './help.js';
import { clockLabel } from '../sim/clock.js';

// § seed: a random whole number from 1 to NEW_SEED_MAX, never the current one. Not part of the simulation (no salt).
export function newSeed(current, rand = randomInt) {
  for (let i = 0; i < 20; i++) { const n = 1 + rand(C.NEW_SEED_MAX); if (n !== current) return n; }
  return current % C.NEW_SEED_MAX + 1;
}
function randomInt(n) {
  try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (_) { return Math.floor(Math.random() * n); }
}

// § address (moved from main.js, Build 42). After a start the address goes back to the plain page, so a reload resumes
// the save, not the link. With no storage the seed stays in the address, so a reload still finds the same valley.
export function tidyAddress(query) {
  try { if (location.search !== query) history.replaceState(null, '', location.pathname + query + location.hash); } catch (_) { /* no history */ }
}
// New valley: load the page again on the new seed. Until it starts, the old save stays (a failed load keeps it).
function startSeed(n) { try { location.replace(location.pathname + '?seed=' + n + '&new=1'); } catch (_) { /* nothing to do */ } }

// § wiring. `game` holds the seed and clock; hooks: hud (sync), opened() (save, end a held brush), hintsAgain() (How
// to play's last button, Build 58: the first hints start over, then the menu closes), and optionally start(seed)
// (default: load the page again on that seed, as a new valley) and kept() (a link was refused; default: tidy the
// address), facts() (how the valley fares, ui/facts.js: read as the first step shows), now() (the time Today's valley reads, default Date.now).
export function makeMenu(game, hooks) {
  hooks = { start: startSeed, kept: () => tidyAddress(''), now: () => Date.now(), ...hooks };
  const $ = id => document.getElementById(id);
  const btn = $('menu-btn'), root = $('menu'), main = $('menu-main'), confirm = $('menu-confirm');
  const ask = $('menu-ask'), go = $('menu-go'), help = $('menu-help'), plate = root.querySelector('.menu-plate');
  const today = $('menu-today');
  let open = false, step = 'main', wasPaused = false, linkSeed = 0, dayAsked = 0, byKey = false;
  $('menu-version').textContent = 'v' + C.VERSION;
  followHelp($('help-list'), () => open && step === 'help'); // a phone turned while it shows (Build 92)

  const sheet = () => { const { year } = clockLabel(game.clock); return { name: 'Survey sheet No. ' + game.seed, year }; };
  function show(to, focus = 'menu-continue') {
    step = to;
    main.hidden = to !== 'main'; confirm.hidden = !['confirm', 'link', 'today'].includes(to); help.hidden = to !== 'help';
    plate.scrollTop = 0;
    const s = sheet(), t = hooks.now(), day = todaySeed(t);
    if (to === 'main') {
      // The day's sheet is read each time the menu shows, so a menu left open past 00:00 UTC offers the new one.
      const isToday = game.seed === day;
      $('menu-line').textContent = `${s.name} · Year ${s.year}` + (isToday ? ' · Today\'s valley' : '');
      // A line breaks between two facts, never inside one.
      $('menu-facts').textContent = hooks.facts().replace(/ /g, '\u00a0').replace(/·\u00a0/g, '· ');
      today.hidden = isToday; if (isToday && focus === 'menu-today') focus = 'menu-continue';
      $(focus).focus(); return;
    }
    if (to === 'help') { fillHelp($('help-list')); $('help-back').focus({ preventScroll: true }); return; }
    if (to === 'today') dayAsked = day;
    ask.textContent = to === 'link'
      ? `Start survey sheet No. ${linkSeed}? ${s.name} (Year ${s.year}) will be gone.`
      : to === 'today' ? `Start today's valley (${dayLabel(t)}), survey sheet No. ${day}? ${s.name} (Year ${s.year}) will be gone.`
      : `Start a new valley? ${s.name} (Year ${s.year}) will be gone.`;
    go.textContent = to === 'link' ? 'Start No. ' + linkSeed : to === 'today' ? 'Today\'s valley' : 'New valley';
    $('menu-keep').focus();
  }
  function openMenu(to = 'main', key = false) {
    if (!open) {
      open = true; byKey = key; wasPaused = game.clock.paused; game.clock.paused = true; hooks.hud.sync();
      root.hidden = false; btn.setAttribute('aria-expanded', 'true');
      hooks.opened();
    }
    show(to);
  }
  // The keyboard gets its place back on the Menu button; a tap or click anywhere on the way leaves no button focused,
  // so the next Space pauses (B-025). `e` is the click that closes, if one does; a key's click has detail 0.
  function close(e) {
    if (!open) return;
    open = false; root.hidden = true; btn.setAttribute('aria-expanded', 'false');
    game.clock.paused = wasPaused; hooks.hud.sync();
    if (step === 'link') hooks.kept();
    step = 'main';
    if (byKey && !(e && e.detail)) btn.focus({ preventScroll: true });
    else if (document.activeElement) document.activeElement.blur();
  }
  // Esc, M, Keep this one, Back and a tap outside: one step back (the confirm and help steps go back to the menu; a
  // link's confirm and the menu itself close).
  function back(e) {
    if (step === 'confirm') show('main'); else if (step === 'today') show('main', 'menu-today'); else if (step === 'help') show('main', 'menu-help-btn'); else close(e);
  }

  // § buttons (touch, mouse, and Enter or Space on a focused button)
  btn.addEventListener('click', e => open ? close(e) : openMenu('main', !e.detail));
  $('menu-continue').addEventListener('click', close);
  $('menu-new').addEventListener('click', () => show('confirm'));
  today.addEventListener('click', () => show('today'));
  $('menu-keep').addEventListener('click', back);
  $('menu-help-btn').addEventListener('click', () => show('help'));
  $('help-back').addEventListener('click', back);
  $('help-hints').addEventListener('click', e => { if (hooks.hintsAgain) hooks.hintsAgain(); close(e); });
  go.addEventListener('click', () => hooks.start(step === 'link' ? linkSeed : step === 'today' ? dayAsked : newSeed(game.seed)));
  root.addEventListener('click', e => { if (e.target === root) close(e); });
  root.addEventListener('pointerdown', e => e.stopPropagation());
  btn.addEventListener('pointerdown', e => e.stopPropagation());

  // § keys. A capture listener runs before the bar's and the map's, so while open none of theirs see a key.
  // H or ? opens it straight onto How to play (from the menu's main step too). Arrow and page keys scroll that page.
  const SCROLL = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
  window.addEventListener('keydown', e => {
    const k = e.key, plain = !e.ctrlKey && !e.metaKey && !e.altKey;
    const toggle = plain && (k === 'Escape' || k === 'm' || k === 'M'), helpKey = plain && (k === 'h' || k === 'H' || k === '?');
    if (!open) {
      if (toggle || helpKey) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) openMenu(helpKey ? 'help' : 'main', true); }
      return;
    }
    e.stopImmediatePropagation();
    if (toggle) { e.preventDefault(); if (!e.repeat) back(); } // a held key steps once (B-030)
    else if (helpKey) { e.preventDefault(); if (step === 'main') show('help'); }
    else if (step === 'help' && SCROLL.includes(k)) { /* the page scrolls itself */ }
    else if (k === 'Tab') { // keep Tab inside the plate's buttons
      const list = [...root.querySelectorAll('button')].filter(b => !b.closest('[hidden]'));
      const i = list.indexOf(document.activeElement), n = list.length;
      e.preventDefault(); list[((i < 0 ? (e.shiftKey ? 0 : -1) : i) + (e.shiftKey ? -1 : 1) + n) % n].focus();
    } else if (!(k === 'Enter' || k === ' ')) e.preventDefault();
  }, true);
  window.addEventListener('keyup', e => { if (open) e.stopImmediatePropagation(); }, true);

  // § place: just right of the title plate, level with it, or at the end of the tool bar. layout() in ui/layout.js tries both
  // and keeps the one that leaves the bigger map; the top needs room left for the clock plate's widest year.
  function place(where) {
    const t = $('title').getBoundingClientRect(), c = $('clock').getBoundingClientRect();
    if (where === 'top' && c.left - C.CLOCK_GROWTH_PX - t.right < C.MENU_BUTTON_GAP_PX) return false;
    btn.classList.toggle('in-bar', where !== 'top');
    if (where !== 'top') { btn.style.cssText = ''; $('bar').appendChild(btn); return true; }
    document.body.insertBefore(btn, $('clock'));
    Object.assign(btn.style, { left: t.right + 8 + 'px', top: t.top + 'px', height: Math.max(48, t.height) + 'px' });
    return true;
  }
  const placed = () => btn.classList.contains('in-bar') ? null : btn.getBoundingClientRect();

  return {
    get open() { return open; }, get step() { return step; },
    openMenu, close, place, placed,
    // A link for another valley than the save: ask first (systems/menu.md § what happens on New valley).
    askLink(seed) { linkSeed = seed; openMenu('link'); },
  };
}
