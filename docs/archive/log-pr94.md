# Log: PR 94 (moved word for word from LOG.md in Build 97)

## PR 94 · v0.3.94 · Build: the wheel and mouse pan glide like the pinch (2026-12-16)
- **What:** `ui/input.js` § glide: a set of what is moving the view (two fingers, a mouse pan, the wheel); the frame's
  glide (`render/frame.js` § glide, D-237) starts with the first and ends with the last. A wheel has no lift: it ends
  `WHEEL_REST_MS` (150) after the last notch. `npm run perf` gains "wheel and mouse pan". Closes the Debt line (moved
  word for word to `archive/roadmap-done.md`). CHANGELOG 0.3.78 to 0.3.80 and LOG PR 91 archived word for word.
- **Observed** (`npm run perf`, 4×, 390×844 at 2×, 3 runs, medians): wheel and pan 42.2 → 59.0 fps, gap p95 42.6 →
  19.5 ms, work p95 11.4 → 6.7 ms; the pinch unchanged (59.4 fps). Keys still jump and draw once.
- **Tests:** `budget.test` +3 (wheel and pan fail on 0.3.93: 9 and 6 draws, no transform). 1382 in all.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-274):** the wheel rests 150 ms (the same as the lines' settle);
  + / − / 0 keys not glided (one jump, one draw); a wheel during a pinch keeps one glide. No Shared or owner
  question. Next up Design 95.
