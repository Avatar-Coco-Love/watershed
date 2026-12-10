// Seasons on the map (systems/seasons.md, D-109): how strongly spring, autumn and winter show at a moment of the year, from the
// clock alone (pure: no DOM, the same at every speed). render/water.js paints them on the map sheet.
import * as C from '../config.js';

// § ramp: 0 before a, rising to 1 at b, 1 until c, falling to 0 at d (all in seasons from the start of spring).
export function ramp(p, [a, b, c, d]) {
  if (p <= a || p >= d) return 0;
  return p < b ? (p - a) / (b - a) : p <= c ? 1 : (d - p) / (d - c);
}
// § look: { spring, autumn, frost } (each 0..1) at `seasons` since the valley began. A look that runs past the year's end
// (frost into the next spring) is read at the phase and at the phase plus a year.
export function seasonLook(seasons) {
  const p = ((seasons % 4) + 4) % 4, at = s => Math.max(ramp(p, s), ramp(p + 4, s));
  return { spring: at(C.SPRING_SHOW), autumn: at(C.AUTUMN_SHOW), frost: at(C.FROST_SHOW) };
}
