# Log: PR 99 (moved word for word from LOG.md in Build 102)

## PR 99 · v0.3.99 · Build: the autosave saves less (2026-12-17)
- **What:** `ui/saver.js` keeps the text it last wrote and never writes the same save twice (a key or button that
  changed nothing used to cost a storage write); at the fastest speed the running clock saves every
  `AUTOSAVE_FAST_SECONDS` (15) instead of `AUTOSAVE_SECONDS` (5). Hiding or closing the page still saves at once.
  The Debt line on the storage write moved word for word to `archive/roadmap-done.md`; LOG PR 96 archived word for word.
- **Observed** (Playwright, 390×844 touch, 4× throttle, seed 1, 30 s each, writes over 10 KB; before → after):
  running 1× 14 → 14 writes a minute; running 10× 12 → 4 (339 → 119 ms a minute in the write, each write 24–35 ms);
  paused with a key each second 60 → 2 (1545 → 48 ms a minute). No console error.
- **Tests:** `saver.test` +4 (the same save not written twice, a changed one written, 10× not due at 5 s, due at
  15 s; all four fail on 0.3.98); `save.test`'s sliced-autosave check runs at 3×. 1399 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-280):** 15 s at 10× (1× and 3× keep 5 s); compare the whole text
  rather than a hash (one extra copy of the save held, ~1.4 MB); a stroke still saves 0.5 s after it lifts at every
  speed. No Shared or owner question. Next up Audit 100.
