// Sound 2 (docs/systems/sound.md, D-128): the event sounds in Web Audio, made in code once (no files): a fire's
// crackle, a flood's surge, a beaver's tail slap and gnaw, a salmon's splash. Played through a pool of SOUND_SHOT_POOL
// players (filter → gain → pan), so a busy valley never piles sounds up. What plays when: audio/events.js.
import * as C from '../config.js';
import { takeSlot, shotOf } from './events.js';

// § sounds: each a short mono buffer of shaped noise. `r` gives 0 to 1.
const R = Math.random;
function shape(ctx, seconds, fill) {
  const n = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, n, ctx.sampleRate);
  fill(buf.getChannelData(0), ctx.sampleRate); return buf;
}
// A burst of noise at `at` seconds: `rise` and `fall` seconds, peak `amp`; `brown` for a softer, lower grain.
function burst(d, rate, at, rise, fall, amp, brown = false) {
  const i0 = Math.floor(at * rate), n = Math.min(d.length - i0, Math.floor((rise + fall * 5) * rate));
  let last = 0;
  for (let k = 0; k < n; k++) {
    const t = k / rate, env = t < rise ? t / rise : Math.exp(-(t - rise) / fall), w = R() * 2 - 1;
    last = brown ? (last + 0.04 * w) / 1.04 : w;
    d[i0 + k] += (brown ? last * 3 : w) * env * amp;
  }
}
export function makeSounds(ctx) {
  return {
    // many small pops, uneven, over 1.6 s: dry wood in a fire
    crackle: shape(ctx, 1.6, (d, r) => { for (let k = 0; k < 16; k++) burst(d, r, R() * 1.5, 0.0008, 0.002 + R() * 0.006, 0.3 + R() * 0.6); }),
    // a slow swell of low rush over 3.5 s: the river rising
    surge: shape(ctx, 3.5, (d, r) => { let last = 0; for (let i = 0; i < d.length; i++) { const t = i / r, w = R() * 2 - 1; last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5 * Math.sin(Math.PI * Math.min(1, t / 3.5)) ** 2; } }),
    // a sharp slap, then water falling back
    slap: shape(ctx, 0.7, (d, r) => { burst(d, r, 0, 0.001, 0.025, 0.9); burst(d, r, 0.04, 0.02, 0.1, 0.35, true); for (let k = 0; k < 4; k++) burst(d, r, 0.15 + R() * 0.3, 0.001, 0.008, 0.15); }),
    // a small splash and a few drops
    splash: shape(ctx, 0.5, (d, r) => { burst(d, r, 0, 0.004, 0.05, 0.7); for (let k = 0; k < 3; k++) burst(d, r, 0.1 + R() * 0.25, 0.001, 0.006, 0.2); }),
    // six or seven scrapes, a little uneven: teeth on wood
    gnaw: shape(ctx, 1.1, (d, r) => { for (let k = 0, t = 0; k < 7 && t < 1; k++, t += 0.11 + R() * 0.06) burst(d, r, t, 0.02, 0.012, 0.5 + R() * 0.3); }),
  };
}

// § the pool: players made once, each a filter, a gain and (where the browser has one) a stereo pan, into `out`.
export function makePool(ctx, out) {
  const sounds = makeSounds(ctx), slots = [], busy = new Array(C.SOUND_SHOT_POOL).fill(0);
  for (let k = 0; k < C.SOUND_SHOT_POOL; k++) {
    const filter = ctx.createBiquadFilter(), gain = ctx.createGain(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    gain.gain.value = 0; filter.connect(gain);
    if (pan) { gain.connect(pan); pan.connect(out); } else gain.connect(out);
    slots.push({ filter, gain, pan });
  }
  return {
    busy, played: 0,
    // Plays one event (from audio/events.js) if a player is free; returns whether it played.
    play(ev, size) {
      const sh = shotOf(ev, size); if (!sh) return false;
      const buf = sounds[sh.buf], t = ctx.currentTime, k = takeSlot(busy, t, buf.duration / sh.rate + 0.05);
      if (k < 0) return false;
      const p = slots[k], src = ctx.createBufferSource();
      src.buffer = buf; src.playbackRate.value = sh.rate;
      p.filter.type = sh.filter[0]; p.filter.frequency.setValueAtTime(sh.filter[1], t); p.filter.Q.setValueAtTime(sh.filter[2], t);
      p.gain.gain.setValueAtTime(sh.gain, t); if (p.pan) p.pan.pan.setValueAtTime(sh.pan, t);
      src.connect(p.filter); src.start(t);
      src.onended = () => src.disconnect();
      this.played++;
      return true;
    },
  };
}
