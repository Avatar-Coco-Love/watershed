// The time-lapse (systems/timelapse.md, Build 87, D-264): the frames' store beside the save, the plate that plays them,
// and the share picture. Every 10 years, as Autumn begins, the valley is noted as a small frame (sim/lapse.js); from the
// Menu, Time-lapse plays Year 1 to now in a few seconds, cross-fading frame to frame. At Year 500 it opens by itself,
// once, and plays; play goes on after. Share makes one picture (render/lapse.js) to post or save.
// Opening pauses the clock; closing restores the pause from before (as the menu does). Every storage access is wrapped.
import * as C from '../config.js';
import { takeFrame, frameDue, thinYears, stripYears } from '../sim/lapse.js';
import { makeSoil } from '../sim/soil.js';
import { clockLabel } from '../sim/clock.js';
import { frameCanvas, drawFrame, drawCard } from '../render/lapse.js';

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
const blank = seed => ({ format: 1, seed, years: [], every: C.LAPSE_EVERY, shown500: false });
export function loadStore(seed, fresh = false) {
  let meta = null;
  try { meta = JSON.parse(get(C.LAPSE_KEY) || 'null'); } catch (_) { meta = null; }
  const frames = new Map();
  if (fresh || !meta || meta.format !== 1 || meta.seed !== seed || !Array.isArray(meta.years)) { dropAll(); return { meta: blank(seed), frames }; }
  for (const y of meta.years) {
    const t = get(frameKey(y));
    try { const b = t && fromB64(t); if (b && b.length === 2 * C.LAPSE_SIZE * C.LAPSE_SIZE) frames.set(y, b); } catch (_) { /* a broken frame is skipped */ }
  }
  meta.years = meta.years.filter(y => frames.has(y));
  meta.every = meta.every || C.LAPSE_EVERY;
  return { meta, frames };
}

// § wiring. hooks: hud (sync), layers() → { land, water, forest, soil } or null, base() → the start land or null (asked
// of the Worker; gotBase brings it), busy() (the menu is open), opened() (end a held brush), card(canvas) (the picture).
export function makeLapse(game, hooks, fresh = false) {
  const $ = id => document.getElementById(id);
  const root = $('lapse'), plate = root.querySelector('.lapse-plate'), view = $('lapse-view'), vctx = view.getContext('2d');
  const yearLine = $('lapse-year'), scrub = $('lapse-scrub'), knob = scrub.querySelector('.knob'), play = $('lapse-play');
  const shareBtn = $('lapse-share'), pic = $('lapse-card'), note = $('lapse-note');
  const { meta, frames } = loadStore(game.seed, fresh);
  let unsaved = [], open = false, wasPaused = false, playing = false, t = 0, last = 0, seenYear = 0, pending = false, side = 0, showingCard = false;
  const canvases = new Map(); // year → its frame drawn small, kept while the plate is open
  const writeMeta = () => set(C.LAPSE_KEY, JSON.stringify(meta));
  const years = () => { const y = meta.years.slice(); if (!y.includes(1) && frames.has(1)) y.unshift(1); return y; };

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
  // An older save has no Year 1: it is made again from the seed's start land, with no water or woods yet.
  function gotBase(h) {
    if (frames.has(1) || !h) return;
    const size = Math.round(Math.sqrt(h.length));
    frames.set(1, takeFrame({ size, height: h }, null, null, makeSoil(h, size).depth));
    if (open) { t = Math.min(t + 1, years().length - 1); show(); }
  }

  // § the plate
  function fit() {
    const w = window.innerWidth, h = window.innerHeight, wide = w > h * 1.2;
    plate.classList.toggle('wide', wide);
    side = Math.floor(Math.max(120, Math.min(480, wide ? h - 56 : w - 56, wide ? w - 280 : h - 230)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.style.width = view.style.height = pic.style.maxWidth = side + 'px';
    pic.style.maxHeight = side + 'px';
    view.width = view.height = Math.round(side * dpr);
    show();
  }
  const canvasOf = y => { if (!canvases.has(y)) canvases.set(y, frameCanvas(frames.get(y))); return canvases.get(y); };
  function show() {
    const ys = years(), n = ys.length;
    if (!open) return;
    vctx.fillStyle = '#e9e2cf'; vctx.fillRect(0, 0, view.width, view.height);
    if (!n) { yearLine.textContent = 'No years noted yet'; return; }
    t = Math.max(0, Math.min(n - 1, t));
    const i = Math.floor(t), f = t - i;
    drawFrame(vctx, canvasOf(ys[i]), 0, 0, view.width);
    if (f > 0 && i + 1 < n) drawFrame(vctx, canvasOf(ys[i + 1]), 0, 0, view.width, f);
    const at = ys[Math.round(t)];
    yearLine.textContent = 'Year ' + at;
    const k = n > 1 ? t / (n - 1) : 1;
    knob.style.left = `calc(${(k * 100).toFixed(2)}% - ${(k * 22).toFixed(1)}px)`;
    scrub.setAttribute('aria-valuenow', String(at)); scrub.setAttribute('aria-valuetext', 'Year ' + at);
  }
  function scrubTo(v) { t = v; show(); }
  function setPlaying(on) {
    const n = years().length;
    if (on && t >= n - 1) t = 0; // Play at the end starts again from Year 1
    playing = on && n > 1; play.textContent = playing ? 'Pause' : 'Play'; play.setAttribute('aria-pressed', String(playing));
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
    open = false; playing = false; root.hidden = true; canvases.clear();
    game.clock.paused = wasPaused; hooks.hud.sync();
  }
  const sync = () => { const b = $('menu-lapse'); if (b) b.hidden = !meta.years.some(y => y > 1); };

  // § share: the system's share sheet where it takes files; else a download; in a frame that allows neither (the
  // playtest Artifact), the picture opens in the plate to press and hold.
  function card(canvas = document.createElement('canvas')) {
    const ys = years(), now = clockLabel(game.clock).year;
    return hooks.card(canvas, stripYears(ys).map(y => ({ year: y, bytes: frames.get(y) })), now);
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
  $('lapse-close').addEventListener('click', close);
  root.addEventListener('click', e => { if (e.target === root) close(); });
  root.addEventListener('pointerdown', e => e.stopPropagation());
  let dragging = null;
  const scrubAt = e => { const r = scrub.getBoundingClientRect(), n = years().length; setPlaying(false); scrubTo(Math.max(0, Math.min(1, (e.clientX - r.left - 11) / Math.max(1, r.width - 22))) * (n - 1)); };
  scrub.addEventListener('pointerdown', e => { dragging = e.pointerId; try { scrub.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } scrubAt(e); });
  scrub.addEventListener('pointermove', e => { if (dragging === e.pointerId) scrubAt(e); });
  const lift = e => { if (dragging === e.pointerId) { dragging = null; t = Math.round(t); show(); } };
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
    else if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); stepBy(k === 'ArrowLeft' ? -1 : 1); }
    else if (k === 's' || k === 'S') { e.preventDefault(); if (!e.repeat) share(); }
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
    get frames() { return frames; }, get years() { return years(); }, get meta() { return meta; },
  };
}
