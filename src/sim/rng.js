// Seeded randomness (CLAUDE.md: a separate salt per draw, so draws never depend on each other).
// § hash
export function hash32(...ints) {
  let h = 0x811c9dc5;
  for (const n of ints) {
    h ^= n | 0;
    h = Math.imul(h, 0x01000193);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  }
  return h >>> 0;
}
// A float in [0, 1) for (seed, salt, x, y): the same inputs always give the same value.
export function rand01(seed, salt, x = 0, y = 0) {
  return hash32(seed, salt, x, y) / 4294967296;
}
