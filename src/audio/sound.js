// Sound 1 (docs/systems/sound.md, D-127): the valley's ambient sound in Web Audio, made in code (no files): wind in the
// trees, wind over the open heights, rain and the river, each a loop of noise through a filter and a gain. The levels
// come from audio/levels.js; this file only plays them. It reads the valley and never changes it (sim/DOM split).
// Nothing is made before a tap, click or key (browsers allow sound only after one); muted, nothing is made at all.
// Sound 2 (D-128): short event sounds when something happens on the map (audio/events.js, audio/shots.js), and a volume.
import * as C from '../config.js';
import { survey, followUsual, soundLevels, soundGains, soundOn } from './levels.js';
import { look, notice, makeLimiter, allow } from './events.js';
import { makePool } from './shots.js';
import { loadFlag, saveFlag } from '../ui/store.js';

// § volume: a step from 1 to SOUND_VOLUMES.length, kept under its own key; anything unreadable is the first-visit step.
export function readVolume(text) {
  const k = Number(text);
  return Number.isInteger(k) && k >= 1 && k <= C.SOUND_VOLUMES.length ? k : C.SOUND_VOLUME_START;
}

// § noise: two seconds of white, pink or brown noise, looped. Pink (Kellet's filter) and brown are softer than white.
function noise(ctx, kind) {
  const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w * 0.5;
    else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    else {
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
  }
  return buf;
}
// A voice: looped noise → filters → gain → the master.
function voice(ctx, buf, out, filters) {
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const gain = ctx.createGain(); gain.gain.value = 0;
  let at = src;
  const nodes = filters.map(([type, f, q]) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; at.connect(b); at = b; return b; });
  at.connect(gain); gain.connect(out);
  src.start(0, Math.random() * 2);
  return { gain, nodes };
}

// § the sound. `read()` gives { size, height, cover, age, flow, seed, seasons, paused }, the valley as it is now, and for
// the event sounds { fire, burn, beavers, salmon, gravel } (audio/events.js § looking).
export function makeSound(read, AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
  const s = {
    ctx: null, muted: loadFlag(C.SOUND_KEY) === 'off', hidden: false, started: false,
    levels: { trees: 0, ridge: 0, rain: 0, river: 0, flood: 0 }, gains: null, usual: 0, surveyed: -1e9, seasonsAt: null, voices: null, quiet: 0, sleep: 0, wasOn: false,
    volume: readVolume(loadFlag(C.SOUND_VOLUME_KEY)), seen: null, limiter: makeLimiter(), pool: null, heard: {},
    // A tap, click or key: the sound may start (not when muted). Called from inside the event, as browsers need.
    wake() {
      if (s.muted || !AudioCtx) return;
      if (!s.ctx) { try { build(); } catch (_) { s.ctx = null; return; } }
      s.started = true;
      if (s.ctx.state !== 'running' && !s.hidden) s.ctx.resume().catch(() => {});
    },
    setMuted(m) {
      s.muted = !!m; saveFlag(C.SOUND_KEY, s.muted ? 'off' : 'on');
      if (!s.muted) s.wake(); else apply(true);
    },
    toggle() { s.setMuted(!s.muted); return s.muted; },
    // The menu's Quieter and Louder: one step, kept (muted too: the step waits for when sound comes back).
    setVolume(k) { s.volume = Math.min(C.SOUND_VOLUMES.length, Math.max(1, Math.round(k))); saveFlag(C.SOUND_VOLUME_KEY, String(s.volume)); apply(true); return s.volume; },
    setHidden(h) { s.hidden = !!h; if (h && s.ctx && s.ctx.state === 'running') s.ctx.suspend().catch(() => {}); if (!h) apply(true); },
    get on() { return soundOn({ started: s.started, muted: s.muted, paused: read().paused, hidden: s.hidden }); },
    // Once a frame: re-read the valley at most once a SOUND_SURVEY_SECONDS, and set the voices a few times a second.
    tick(now) {
      if (!s.ctx) return;
      const v = read();
      if (now - s.surveyed >= C.SOUND_SURVEY_SECONDS * 1000 && v.height) {
        s.surveyed = now;
        const sv = survey(v);
        s.usual = followUsual(s.usual, sv.river, s.seasonsAt === null ? 0 : v.seasons - s.seasonsAt); s.seasonsAt = v.seasons;
        s.levels = soundLevels(sv, v.seed, v.seasons, s.usual);
        events(v, now / 1000);
      }
      const on = s.on; // pause, the menu or mute: silent at once, not at the next quarter second
      if (on !== s.wasOn || now - s.quiet >= 250) { s.wasOn = on; s.quiet = now; apply(false, now); }
    },
  };
  function build() {
    const ctx = s.ctx = new AudioCtx();
    const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const pink = noise(ctx, 'pink'), white = noise(ctx, 'white'), brown = noise(ctx, 'brown');
    s.voices = { master,
      trees: voice(ctx, pink, master, [['lowpass', 520, 0.5], ['highpass', 120, 0.5]]),
      ridge: voice(ctx, pink, master, [['bandpass', 900, 0.9]]),
      rain: voice(ctx, white, master, [['highpass', 1200, 0.5], ['lowpass', 4500, 0.5]]),
      river: voice(ctx, brown, master, [['lowpass', 700, 0.6], ['highpass', 160, 0.5]]) };
    const bus = ctx.createGain(); bus.gain.value = C.SOUND_SHOT_BUS; bus.connect(master);
    s.pool = makePool(ctx, bus);
  }
  // § events (Sound 2): once a real second, what is new on the map; while sound is on, each through the rate limits and
  // the pool. Off (paused, the menu, hidden, muted), news is still taken in but dropped: nothing waits to burst out.
  function events(v, t) {
    const now = look({ ...v, flood: s.levels.flood }), list = notice(s.seen, now);
    s.seen = now;
    if (!s.on || !s.pool) return;
    for (const ev of list) if (allow(s.limiter, ev.kind, t) && s.pool.play(ev, v.size)) s.heard[ev.kind] = (s.heard[ev.kind] || 0) + 1;
  }
  // § apply: glide every gain to its target (SOUND_FADE; SOUND_STOP_FADE to silence). Silent for a while: suspended.
  function apply(soon, now = performance.now()) {
    if (!s.ctx || !s.voices) return;
    const on = s.on, g = s.gains = soundGains(s.levels, on, now / 1000, C.SOUND_VOLUMES[s.volume - 1]), t = s.ctx.currentTime, V = s.voices;
    const tau = on && !soon ? C.SOUND_FADE : C.SOUND_STOP_FADE;
    V.master.gain.setTargetAtTime(g.master, t, on ? C.SOUND_FADE / 2 : C.SOUND_STOP_FADE);
    for (const k of ['trees', 'ridge', 'rain', 'river']) V[k].gain.gain.setTargetAtTime(g[k], t, tau);
    V.ridge.nodes[0].frequency.setTargetAtTime(800 + 250 * Math.sin(now / 2300), t, 1.5); // the ridge wind's pitch wanders
    V.river.nodes[0].frequency.setTargetAtTime(700 + 900 * g.bright, t, C.SOUND_FADE); // a flood rushes brighter
    if (on && s.ctx.state === 'suspended' && !s.hidden) s.ctx.resume().catch(() => {});
    if (!on && s.ctx.state === 'running' && !s.sleep) s.sleep = setTimeout(() => { s.sleep = 0; if (!s.on && s.ctx.state === 'running') s.ctx.suspend().catch(() => {}); }, 600);
  }
  return s;
}
