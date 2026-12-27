// The time-lapse (systems/timelapse.md, Build 87, D-264): the frames' store beside the save, the plate that plays them,
// and the share picture. Every 10 years, as Autumn begins, the valley is noted as a small frame (sim/lapse.js); from the
// Menu, Time-lapse plays Year 1 to today in a few seconds, cross-fading frame to frame: the valley as it stands when the
// plate opens is the last frame (Build 137, systems/valley-now.md), in memory only. At Year 500 it opens by itself,
// once, and plays; play goes on after. Share makes one picture (render/lapse.js) to post or save.
// Opening pauses the clock; closing restores the pause from before (as the menu does). Every storage access is wrapped.
import * as C from '../config.js';
import { takeFrame, frameDue, thinYears } from '../sim/lapse.js';
import { allMarks, frameAt, groupMarks, groupAt, spanEvents, stripMarked, markLine, bigFire, WORDS, FIRE, DAM, RUN } from '../sim/lapsemarks.js';
import { colonies } from '../sim/beaver.js';
import { runOf } from '../sim/salmon.js';
import { makeSoil } from '../sim/soil.js';
import { clockLabel } from '../sim/clock.js';
import { frameCanvas, drawFrame, SHEETS } from '../render/lapse.js';

// § store: one key a frame, base64, and the index. A store from another seed, or a New valley, is cleared.
const frameKey = y => C.LAPSE_KEY + '.' + y;
const toB64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 4096) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 4096)); return btoa(s); };
const fromB64 = t => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
function get(k) { try { return window.localStorage.getItem(k); } catch (_) { return null; } }
function set(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (_) { return false; } }
function drop(k) { try { window.localStorage.removeItem(k); } catch (_) { /* nothing kept */ } }
function dropAll() {
  try {
    const ls = window.localStorage, keys = [];
    for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith(C.LAPSE_KEY + '.')) keys.push(k); }
    keys.forEach(k => ls.removeItem(k)); ls.removeItem(C.LAPSE_KEY);
  } catch (_) { /* nothing kept */ }
}
// Format 2 (Build 88) adds `marks` ([year, kind] pairs: fires, the first dam, the first run) and `seen` ({ dam, run },
// set on the first look, so a valley that had beavers before its marks were kept never marks them late).
const blank = seed => ({ format: 2, seed, years: [], every: C.LAPSE_EVERY, shown500: false, marks: [] });
export function loadStore(seed, fresh = false) {
  let meta = null;
  try { meta = JSON.parse(get(C.LAPSE_KEY) || 'null'); } catch (_) { meta = null; }
  const frames = new Map();
  if (fresh || !meta || (meta.format !== 1 && meta.format !== 2) || meta.seed !== seed || !Array.isArray(meta.years)) { dropAll(); return { meta: blank(seed), frames }; }
  for (const y of meta.years) {
    const t = get(frameKey(y));
    try { const b = t && fromB64(t); if (b && b.length === 2 * C.LAPSE_SIZE * C.LAPSE_SIZE) frames.set(y, b); } catch (_) { /* a broken frame is skipped */ }
  }
  meta.years = meta.years.filter(y => frames.has(y));
  meta.every = meta.every || C.LAPSE_EVERY;
  if (meta.format === 1) { meta.format = 2; delete meta.seen; } // a format-1 store reads with no marks
  meta.marks = Array.isArray(meta.marks) ? meta.marks.filter(m => Array.isArray(m) && Number.isInteger(m[0]) && WORDS[m[1]]) : [];
  return { meta, frames };
}

// The store can be ahead of the save (a frame is written at once, the save up to 15 s later: 4 years at 10×), and a page that
// died in between opens on the older year. What was noted after it never happened in this valley (B-037, Audit 140): dropped,
// so those years are noted again as they come.
export function dropAfter(meta, frames, year) {
  const late = meta.years.filter(y => y > year), marks = meta.marks.filter(m => m[0] <= year);
  if (!late.length && marks.length === meta.marks.length) return;
  for (const y of late) { frames.delete(y); drop(frameKey(y)); }
  for (const [kind, seen] of [[DAM, 'dam'], [RUN, 'run']]) if (meta.seen && meta.marks.some(m => m[1] === kind) && !marks.some(m => m[1] === kind)) meta.seen[seen] = false;
  meta.years = meta.years.filter(y => y <= year); meta.marks = marks;
  set(C.LAPSE_KEY, JSON.stringify(meta));
}

// § wiring. hooks: hud (sync), layers() → { land, water, forest, soil } or null, base() → the start land or null (asked
// of the Worker; gotBase brings it), busy() (the menu is open), opened() (end a held brush), card(canvas) (the picture).
export function makeLapse(game, hooks, fresh = false) {
  const $ = id => document.getElementById(id);
  const root = $('lapse'), plate = root.querySelector('.lapse-plate'), view = $('lapse-view'), vctx = view.getContext('2d');
  const yearLine = $('lapse-year'), scrub = $('lapse-scrub'), knob = scrub.querySelector('.knob'), play = $('lapse-play');
  const ticks = scrub.querySelector('.ticks'), shareBtn = $('lapse-share'), pic = $('lapse-card'), note = $('lapse-note');
  const { meta, frames } = loadStore(game.seed, fresh);
  dropAfter(meta, frames, clockLabel(game.clock).year);
  let unsaved = [], open = false, wasPaused = false, playing = false, t = 0, last = 0, seenYear = 0, pending = false, side = 0, showingCard = false;
  const canvases = new Map(); // year → its frame drawn small on the shown sheet, kept while the plate is open
  const sheetBtns = SHEETS.map(k => $('lapse-' + k));
  let sheet = 'map'; // Build 89: Map / Forest / Water, kept for the visit (not stored); the share picture stays the Map
  const writeMeta = () => set(C.LAPSE_KEY, JSON.stringify(meta));
  const noted = () => { const y = meta.years.slice(); if (!y.includes(1) && frames.has(1)) y.unshift(1); return y; };
  // § today (Build 137): { year, bytes } while the plate is open, else null; never stored, in no list but this one. It is always
  // the last: it takes the place of this year's noted frame, and of any after it (a store written later than the save).
  let today = null;
  const years = () => today ? noted().filter(y => y < today.year).concat(today.year) : noted();
  const frameOf = y => today && y === today.year ? today.bytes : frames.get(y);
  const nameOf = y => 'Year ' + y + (today && y === today.year ? ', today' : '');

  // § noting a frame (main thread, from the season's synced layers). Written on a later free frame, never with a save slice.
  function note1(year, bytes) {
    frames.set(year, bytes);
    if (!meta.years.includes(year)) { meta.years.push(year); meta.years.sort((a, b) => a - b); }
    const kept = thinYears(meta.years);
    if (kept.length < meta.years.length) {
      for (const y of meta.years) if (!kept.includes(y)) { frames.delete(y); canvases.delete(y); drop(frameKey(y)); }
      meta.years = kept; meta.every *= 2;
    }
    unsaved.push(year);
  }
  function tick(free) {
    const s = game.clock.seasons, y = frameDue(s, meta.every), now = clockLabel(game.clock).year;
    if (y && !frames.has(y)) { const l = hooks.layers(); if (l) note1(y, takeFrame(l.land, l.water, l.forest, l.soil)); }
    noteEvents(s, now);
    if (!seenYear) seenYear = now;
    if (seenYear < C.LAPSE_OPEN_YEAR && now >= C.LAPSE_OPEN_YEAR && !meta.shown500) { pending = true; meta.shown500 = true; unsaved.push(0); }
    seenYear = now;
    if (pending && !open && !hooks.busy()) { pending = false; openPlate(true); }
    if (free && unsaved.length) { // one key a frame; a full store keeps the frames in memory for this visit
      const k = unsaved.shift();
      if (k && frames.has(k)) set(frameKey(k), toB64(frames.get(k)));
      writeMeta();
    }
  }
  // § the years that mattered (Build 88): a big fire as each Winter begins (the fire is out by then), the first dam and
  // the first run as soon as they show. Kept in the store's index, written with it.
  let fireYear = 0;
  function noteEvents(s, now) {
    const l = hooks.layers();
    if (!l) return; // the valley's layers not here yet: nothing to look at
    const f = l.forest, dam = colonies(f) > 0, run = runOf(f) > 0;
    if (!meta.seen) { meta.seen = { dam, run }; return; } // the first look: what is already there is not news
    const mark = k => { meta.marks.push([now, k]); unsaved.push(0); };
    if (dam && !meta.seen.dam) { meta.seen.dam = true; mark(DAM); }
    if (run && !meta.seen.run) { meta.seen.run = true; mark(RUN); }
    const whole = Math.floor(s + 1e-9);
    if (whole % 4 === 3 && fireYear !== now) { fireYear = now; if (f.burn && bigFire(f.burn) && !meta.marks.some(m => m[0] === now && m[1] === FIRE)) mark(FIRE); }
  }
  // An older save has no Year 1: it is made again from the seed's start land, with no water or woods yet.
  function gotBase(h) {
    if (frames.has(1) || !h) return;
    const size = Math.round(Math.sqrt(h.length));
    frames.set(1, takeFrame({ size, height: h }, null, null, makeSoil(h, size).depth));
    if (open) { t = Math.min(t + 1, years().length - 1); drawTicks(); show(); }
  }

  // § the plate
  function fit() {
    const w = window.innerWidth, h = window.innerHeight, wide = w > h * 1.2;
    plate.classList.toggle('wide', wide);
    side = Math.floor(Math.max(120, Math.min(480, wide ? h - 56 : w - 56, wide ? w - 280 : h - 286)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.style.width = view.style.height = pic.style.maxWidth = side + 'px';
    pic.style.maxHeight = side + 'px';
    view.width = view.height = Math.round(side * dpr);
    drawTicks(); show();
  }
  const canvasOf = y => { if (!canvases.has(y)) canvases.set(y, frameCanvas(frameOf(y), sheet)); return canvases.get(y); };
  // § the sheet switch (Build 89): the pressed button is the sheet shown; a frame is drawn again on the new sheet.
  function setSheet(k) {
    if (!SHEETS.includes(k)) return;
    if (k !== sheet) { sheet = k; canvases.clear(); }
    sheetBtns.forEach((b, j) => { if (b) b.setAttribute('aria-pressed', String(SHEETS[j] === sheet)); });
    cardOff(); show();
  }
  function show() {
    const ys = years(), n = ys.length;
    if (!open) return;
    vctx.fillStyle = '#e9e2cf'; vctx.fillRect(0, 0, view.width, view.height);
    if (!n) { yearLine.textContent = 'No years noted yet'; return; }
    t = Math.max(0, Math.min(n - 1, t));
    const i = Math.floor(t), f = t - i;
    drawFrame(vctx, canvasOf(ys[i]), 0, 0, view.width);
    if (f > 0 && i + 1 < n) drawFrame(vctx, canvasOf(ys[i + 1]), 0, 0, view.width, f);
    const at = ys[Math.round(t)], ev = spanEvents(ys, Math.round(t), meta.marks);
    yearLine.textContent = said && said.t === t ? said.text : ev.length ? `${nameOf(at)} · ${WORDS[ev[0][1]]}` : nameOf(at);
    const k = n > 1 ? t / (n - 1) : 1;
    knob.style.left = `calc(${(k * 100).toFixed(2)}% - ${(k * 22).toFixed(1)}px)`;
    scrub.setAttribute('aria-valuenow', String(at)); scrub.setAttribute('aria-valuetext', nameOf(at));
  }
  function scrubTo(v) { t = v; said = null; show(); }
  // § ticks: drawn on the scrub bar's own canvas; ticks closer than a finger share one target (sim/lapsemarks.js).
  let groups = [], said = null;
  const TICK = { 1: ['#a8432c', 22], 2: ['#6b4a2b', 22], 3: ['#7d8791', 22], 4: ['#b8862e', 12], 5: ['#4f7fb0', 12] };
  function drawTicks() {
    const w = scrub.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2), ys = years();
    ticks.width = Math.round(w * dpr); ticks.height = Math.round(44 * dpr); ticks.style.width = w + 'px';
    const c = ticks.getContext('2d'), marks = allMarks(game.seed, ys, meta.marks);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, 44);
    groups = groupMarks(marks, ys, w);
    const n = ys.length, span = Math.max(1, w - 22);
    for (const k of [5, 4, 3, 2, 1]) for (const [y, kind] of marks) { // the most telling drawn last, on top
      if (kind !== k) continue;
      const [col, h] = TICK[k], x = Math.round(11 + (n > 1 ? frameAt(ys, y) / (n - 1) : 1) * span) + 0.5;
      c.strokeStyle = col; c.lineWidth = k <= 3 ? 2.5 : 1.5; c.beginPath(); c.moveTo(x, 22 - h / 2); c.lineTo(x, 22 + h / 2); c.stroke();
    }
  }
  function jumpTo(g) { setPlaying(false); cardOff(); t = g.at; said = { t, text: markLine(g.year, g.kind) }; show(); }
  const jumpMark = d => { // Shift+← → : the mark before or after
    const r = Math.round(t), g = d > 0 ? groups.find(q => q.at > r) : [...groups].reverse().find(q => q.at < r);
    if (g) jumpTo(g);
  };
  function setPlaying(on) {
    const n = years().length;
    if (on && t >= n - 1) t = 0; // Play at the end starts again from Year 1
    playing = on && n > 1; if (playing) said = null; play.textContent = playing ? 'Pause' : 'Play'; play.setAttribute('aria-pressed', String(playing));
    last = performance.now();
    if (playing) requestAnimationFrame(step);
  }
  function step(now) {
    if (!playing || !open) return;
    const dt = Math.min(C.MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000)); last = now;
    const n = years().length;
    t += dt * C.LAPSE_FPS;
    if (t >= n - 1) { t = n - 1; show(); return setPlaying(false); } // stops on the last
    show(); requestAnimationFrame(step);
  }
  function openPlate(auto = false) {
    if (!open) {
      open = true; wasPaused = game.clock.paused; game.clock.paused = true; hooks.hud.sync();
      root.hidden = false; hooks.opened();
      const l = hooks.layers(); // none yet (the water has not come): no frame for today
      if (l) today = { year: clockLabel(game.clock).year, bytes: takeFrame(l.land, l.water, l.forest, l.soil) };
    }
    cardOff();
    if (!frames.has(1)) { const h = hooks.base(); if (h) gotBase(h); }
    fit();
    t = auto ? 0 : years().length - 1; show();
    setPlaying(auto);
    play.focus({ preventScroll: true });
  }
  function close() {
    if (!open) return;
    if (showingCard) return cardOff();
    open = false; playing = false; root.hidden = true; canvases.clear(); today = null;
    game.clock.paused = wasPaused; hooks.hud.sync();
    if (document.activeElement) document.activeElement.blur(); // no hidden button keeps Space (B-025)
  }
  const sync = () => { const b = $('menu-lapse'); if (b) b.hidden = clockLabel(game.clock).year < 2; }; // from Year 2: Year 1 and today are two frames

  // § share: the system's share sheet where it takes files; else a download; in a frame that allows neither (the
  // playtest Artifact), the picture opens in the plate to press and hold.
  function card(canvas = document.createElement('canvas')) {
    const ys = noted(), now = clockLabel(game.clock).year; // the valley now is the picture above its strip
    return hooks.card(canvas, stripMarked(ys, meta.marks).map(y => ({ year: y, bytes: frames.get(y) })), now);
  }
  function cardOn(url) {
    showingCard = true; pic.src = url; pic.hidden = false; note.hidden = false; view.hidden = true; scrub.hidden = true; yearLine.hidden = true;
  }
  function cardOff() { showingCard = false; pic.hidden = true; note.hidden = true; view.hidden = false; scrub.hidden = false; yearLine.hidden = false; }
  let inFrame = false;
  try { inFrame = window.self !== window.top; } catch (_) { inFrame = true; }
  async function share() {
    setPlaying(false);
    const c = card(), name = `watershed-${game.seed}-year-${clockLabel(game.clock).year}.png`;
    const blob = await new Promise(r => { try { c.toBlob(r, 'image/png'); } catch (_) { r(null); } });
    try {
      const file = blob && new File([blob], name, { type: 'image/png' });
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Watershed' }); return 'shared'; }
    } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    if (!inFrame && blob) {
      try {
        const a = document.createElement('a'), url = URL.createObjectURL(blob);
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000); return 'downloaded';
      } catch (_) { /* fall through to the picture */ }
    }
    try { cardOn(c.toDataURL('image/png')); } catch (_) { /* nothing more to try */ }
    return 'shown';
  }

  // § controls: touch, mouse and keys reach each one
  play.addEventListener('click', () => { if (showingCard) cardOff(); setPlaying(!playing); });
  shareBtn.addEventListener('click', share);
  sheetBtns.forEach((b, j) => { if (b) b.addEventListener('click', () => setSheet(SHEETS[j])); });
  $('lapse-close').addEventListener('click', close);
  root.addEventListener('click', e => { if (e.target === root) close(); });
  root.addEventListener('pointerdown', e => e.stopPropagation());
  let dragging = null;
  const scrubAt = e => { const r = scrub.getBoundingClientRect(), n = years().length; setPlaying(false); scrubTo(Math.max(0, Math.min(1, (e.clientX - r.left - 11) / Math.max(1, r.width - 22))) * (n - 1)); };
  let downX = 0;
  scrub.addEventListener('pointerdown', e => { dragging = e.pointerId; downX = e.clientX; try { scrub.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } scrubAt(e); });
  scrub.addEventListener('pointermove', e => { if (dragging === e.pointerId) scrubAt(e); });
  const lift = e => {
    if (dragging !== e.pointerId) return;
    dragging = null;
    const x = e.clientX - scrub.getBoundingClientRect().left, near = Math.abs(e.clientX - downX) < 8 && groupAt(groups, x);
    if (near) jumpTo(near); else { t = Math.round(t); show(); } // a tap on a tick jumps to its frame and says what happened
  };
  scrub.addEventListener('pointerup', lift); scrub.addEventListener('pointercancel', lift);
  const stepBy = d => { setPlaying(false); cardOff(); scrubTo(Math.round(t) + d); };
  // A capture listener made before the menu's, so while open no other sees a key.
  window.addEventListener('keydown', e => {
    if (!open) return;
    e.stopImmediatePropagation();
    const k = e.key, plain = !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!plain) return;
    if (k === 'Escape') { e.preventDefault(); close(); }
    else if (k === ' ') { e.preventDefault(); if (!e.repeat) { cardOff(); setPlaying(!playing); } }
    else if ((k === 'ArrowLeft' || k === 'ArrowRight') && e.shiftKey) { e.preventDefault(); jumpMark(k === 'ArrowLeft' ? -1 : 1); }
    else if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); stepBy(k === 'ArrowLeft' ? -1 : 1); }
    else if (k === 's' || k === 'S') { e.preventDefault(); if (!e.repeat) share(); }
    else if ('fFwWmM'.includes(k) && k.length === 1) { // F, W: the Forest or Water sheet (again: back to the Map); M: the Map
      e.preventDefault(); const want = { f: 'forest', w: 'water', m: 'map' }[k.toLowerCase()]; if (!e.repeat) setSheet(want === sheet ? 'map' : want);
    }
    else if (k === 'Tab') { // Tab stays inside the plate
      const list = [...root.querySelectorAll('button, [tabindex="0"]')].filter(b => !b.hidden && !b.closest('[hidden]'));
      const i = list.indexOf(document.activeElement), n = list.length;
      e.preventDefault(); list[((i < 0 ? (e.shiftKey ? 0 : -1) : i) + (e.shiftKey ? -1 : 1) + n) % n].focus();
    } else if (k !== 'Enter') e.preventDefault();
  }, true);
  window.addEventListener('keyup', e => { if (open) e.stopImmediatePropagation(); }, true);
  window.addEventListener('resize', () => { if (open) fit(); });
  document.addEventListener('visibilitychange', () => { last = performance.now(); if (!document.hidden && open) show(); }); // a canvas handed back blank

  return {
    tick, gotBase, sync, close, card, share,
    open: () => openPlate(false),
    get isOpen() { return open; }, get playing() { return playing; }, get at() { return t; },
    get frames() { return frames; }, get sheet() { return sheet; }, setSheet, get groups() { return groups; }, get line() { return yearLine.textContent; }, get years() { return years(); }, get meta() { return meta; },
  };
}
