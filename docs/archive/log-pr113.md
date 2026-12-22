# Log, PR 113 (moved word for word from `LOG.md` in Build 116)

## PR 113 · v0.3.113 · Build: a finer brush, and trees where you put them (2026-12-22)
- **What:** from the owner's report of a real player. `ui/brush.js`: five sizes, three speeds, a tap that is only a tap,
  drags with no gaps; Plant fills its ring, down to one tree; tree marks one a square, sized by cover (D-294).
- **Observed:** 390×844: six taps give six trees, a drag a line; 1.2 s held at size 1 on Gentle makes small points. `npm
  run touch` (now with the plate): no overlap, nothing under 44 px at 7 sizes. `npm run perf` once each on 0.3.112 and this,
  work p95: brush held 13.0 → 10.6 ms, growing wood 20.7 → 15.6, 10× 10.0 → 10.3, wheel 8.0 → 10.7 (single runs).
- **Tests:** new `brushsize.test`, 27; `forest`, `toy` and `help` follow the new rules.
- **Picks (Claude-led, change any with one line):** the plate's place and words, keys [ ] G, sizes remembered; the map
  gives up 46 px for the plate on upright phones; an upright box 4% taller than wide opens zoomed (was 15%).
- **Fixed (B-026):** `lapse3.test`'s "Forest is greener than Water" failed at random, on 0.3.112 too: no wood in its
  valley, so it compared two pale lands. It plants woods now; 6 of 6 runs pass, 3 at a time. B-025 waits a PR.
- **Questions:** Q-052 (salmon placed by hand), Q-053 (the red dots), Q-054 (planted woods that spread).

## PR 113, second part · v0.3.114 · Build: salmon put in by hand, fish for dots, Clear (2026-12-22)
- **What:** the owner's answers to Q-052 to Q-054 (D-295, D-296). In the same PR as 0.3.113, whose merge was waiting.
- **Observed:** 390×844, Year 3: fish read clearly on lakes, streams and snow, at one a 16 px square.
- **Tests:** new `stock.test`; `salmon`, `salmon2`, `key` and `views` follow the fish and the new notes. `SAVE_FORMAT` 15.
- **Not measured:** the stocks' numbers over many seeds with bots. `perf` was not run again.
- **Picks (Claude-led):** D-295 and D-296 list them. `inviteNone` stays in `NOTES`, no longer told.
