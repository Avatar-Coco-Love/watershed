# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`; PR 91: `archive/log-pr91.md`; PR 92: `archive/log-pr92.md`; PR 93: `archive/log-pr93.md`; PR 94: `archive/log-pr94.md`; PR 95: `archive/log-pr95.md`; PR 96: `archive/log-pr96.md`; PR 97: `archive/log-pr97.md`; PR 98: `archive/log-pr98.md`; PR 99: `archive/log-pr99.md`; PR 100: `archive/log-pr100.md`; PR 101: `archive/log-pr101.md`; PR 102: `archive/log-pr102.md`; PR 103: `archive/log-pr103.md`; PR 104: `archive/log-pr104.md`; PR 105: `archive/log-pr105.md`; PR 106: `archive/log-pr106.md`; PR 107: `archive/log-pr107.md`; PR 108: `archive/log-pr108.md`; PR 109: `archive/log-pr109.md`; PR 110: `archive/log-pr110.md`; PR 111: `archive/log-pr111.md`; PR 112: `archive/log-pr112.md`.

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

## PR 114 · v0.3.115 · Build: Space always pauses (2026-12-22)
- **What:** B-025 fixed as `systems/help.md`'s last section: a bar button pressed by mouse or touch gives up the focus
  (`hud.js`); the menu gives it back to Menu only to the keyboard (`menu.js`); the time-lapse's Close keeps none (`lapse.js`,
  same fault). No save change, no new words. The version runs one ahead of the PR number since PR 113 shipped two.
- **Observed:** headless Chromium with a mouse (1280×800) and by touch (390×844), not a real PC or phone.
- **Tests:** new `space.test`, 23; 19 fail on 0.3.114's `src/`, as they should (the other 4 guard today's keyboard rule and errors).
- **Fixed on the way:** a held Space flipped the pause at every key repeat; a held Enter on Continue would now have gone on
  to raise land. Both keys act on the first press only.
- **Picks (Claude-led, change any with one line):** a menu opened with M or Esc but closed by a click leaves no button
  focused either (the spec gave it back to Menu), and so does a link's question; the next run's items (D-297); Next up Design 115.
- **Moved word for word:** LOG PR 111, changelog 0.3.92, D-259.

## PR 115 · v0.3.116 · Design: 116 to 119 picked and specced (2026-12-22)
- **What:** no game code but the version number. 0.3.115 played by script as a new player (390×844 by touch, 1280×800 by mouse; No. 1, 2, 3, 5, 7, 11).
- **Observed:** Invite gave no answer at all while the first-minute hints were up, and its salmon died out unseen; Plant
  on water says nothing; Clearing stays on behind another tool; start meadows carry straight 45° contour lines on 5 of
  6 valleys looked at. Good: a tap is a small nudge, one tap one tree, the first Invite reply reads well once the hints are done, fish read on lakes.
- **Found, not fixed (B-027):** replies and news told under a first-minute hint never show. Build 117.
- **Measured (a prototype outside the repo):** round, uneven meadows: 25 of 32 valleys reach the sea at Year 10 (24 now), idle bot.
- **Fixed (B-028, a test):** `lapse2.test` failed once in the full suite: a Worker reply landing between its hand-set dam
  and the next frame took the dam away (forced: the same failure). It now sets it until noted, that race forced.
- **Not checked:** a real phone or player; the prototype past Year 10 or with the novice bot.
- **Picks (Claude-led, change any with one line; D-298):** 117 replies, 118 how your salmon fare, 119 meadows; 116's bands.
- **Questions:** new Q-055 (what lake salmon give back). Archived as answered: Q-010 (by D-289) and Q-025 (by D-111).
- **Moved word for word:** LOG PR 112, D-278, ROADMAP 108 to 112, changelog 0.3.93 to 0.3.95, lines of PROGRESS.
