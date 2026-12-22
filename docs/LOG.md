# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`; PR 91: `archive/log-pr91.md`; PR 92: `archive/log-pr92.md`; PR 93: `archive/log-pr93.md`; PR 94: `archive/log-pr94.md`; PR 95: `archive/log-pr95.md`; PR 96: `archive/log-pr96.md`; PR 97: `archive/log-pr97.md`; PR 98: `archive/log-pr98.md`; PR 99: `archive/log-pr99.md`; PR 100: `archive/log-pr100.md`; PR 101: `archive/log-pr101.md`; PR 102: `archive/log-pr102.md`; PR 103: `archive/log-pr103.md`; PR 104: `archive/log-pr104.md`; PR 105: `archive/log-pr105.md`; PR 106: `archive/log-pr106.md`; PR 107: `archive/log-pr107.md`; PR 108: `archive/log-pr108.md`; PR 109: `archive/log-pr109.md`; PR 110: `archive/log-pr110.md`.

## PR 111 · v0.3.111 · Build: the goals' machinery (2026-12-22)
- **What:** `src/sim/goals.js` (`goalYear`, `makeGoals`, `goalFault`, `stepGoals`, `goalsDone`), pure, as
  `systems/scenarios.md` slice 0. Nothing in the game calls it yet; no goal, name or story in it.
- **Observed:** a made-up goal list run on a real 64² valley for 12 years, one look a season: the Reach and the Hold
  tick in the seasons worked out from the readings themselves; two runs give the same state.
- **Tests:** new `goals.test`, 37 checks; fails without `goals.js`. 1675 in all, green.
- **Picks (Claude-led, change any with one line; D-292):** the year carries its season (Year 3's autumn is 3.5), stamps
  are whole years; a Hold counts the time between two looks that both found it met, so a repeated look adds nothing and
  skipped seasons count, and its bar pauses while its reading is missing; a missing, non-finite or non-number reading
  waits; a year that is not a number changes nothing; all of year `by` is in time; a Keep takes no `by`; a slip in
  a goal's data throws when the scenario is made; no goals is never done; Next up Build 112, notes wait for the plate.
- **Questions (Shared, built as recommended):** Q-050, a Keep not met at the start waits; Q-051, a passed `by` marks
  the goal late.

## PR 112 · v0.3.112 · Build: a note waits for the first-time plate (2026-12-22)
- **What:** `ui/key.js` as `systems/views.md`'s last section: a note told under a sheet's first-time plate waits, the
  plate gives way at 5 s, and the note's season and its 5 s start when it shows. A reply to a tap goes over the plate,
  whose time stands still meanwhile. No save change, no new words.
- **Observed:** live at 10× (390×844), a dam note told on the Water plate: a pause, 3×, the page hidden and shown (by
  its event), the plate, then the note, still up 3.5 s later. Headless Chromium, not a phone.
- **Tests:** `views.test` +27, the page's clock and the seasons moved by hand, then once live. On 0.3.111's `key.js`
  they fail (the note never shows). 1702 in all, green.
- **Found, not fixed (B-025):** after a mouse click on a bar button, Space presses that button again instead of
  pausing: click Water, press Space, and the map comes back; after Menu → Continue, Space opens the menu. The bar's
  own label says "Pause or play (Space)". Debt; Build 113.
- **Picks (Claude-led, change any with one line; D-293):** a note cut short by a new plate before it had 5 s waits
  again and gets its full time; a reply never waits, so a new sheet's plate goes over it; Next up Build 113 (B-025);
  LOG PR 110 and ROADMAP's Builds 104 to 107 archived word for word.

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
