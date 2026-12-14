# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`.

## PR 55 · v0.2.55 · Design: Year 11 at 390×844; specs for a sheet key, How to play, the hints again (2026-12-14)
- **What:** no gameplay code. Played 0.2.54 with Playwright at 390×844 (touch, 2× pixels), No. 21: one Raise stroke,
  five Plant taps, 10× to Year 11 (a wet spring), then Water, Soil, Forest, Change and the menu; the start view at
  844×390, 1280×800 and 320×568. New specs: § the sheet key in `sheets.md` (Build 56), `systems/help.md` (How to
  play, Build 57; the hints again, Build 58). D-117. Inbox empty, no owner answers since PR 36: no new decisions.
- **Observed:** no console errors. The hints step on as planned (the time hint left after 25 s without a Water tap).
  Each sheet paints three or four washes with nothing saying what they mean; after the hints a ~100 px band sits
  empty between the map and the bar (390×844), and the hint's spot exists at all four sizes. Five Plant taps make five
  groves of ~10 trees by Year 11. The Change sheet at Year 11 reads as a pepper of small pink patches: on No. 3 at
  Year 15, 18.3% of dry cells changed, only 4.7% of those stand alone, a 3×3 mean would cut the sheet to 12.2%.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the next three Builds (sheet key, How to play, hints again) over
  smoothing Change or the tree-queue move; key wording and swatches; H and ? for How to play; the hints-again button
  on the How to play plate, not a Settings page; ROADMAP PRs 39 to 49, four old asks and LOG PR 52 archived word for
  word; next up Build 56.

## PR 56 · v0.2.56 · Build: the sheet key (2026-12-14)
- **What:** `sheets.md` § the sheet key (D-117, D-118). New `ui/key.js` `makeKey(game, hint)`: while Water, Soil,
  Forest or Change shows and no hint is up, one plate in the hint's spot (`hint.spot`) names the sheet and its steps,
  each a 14 px swatch read from the render palettes (now exported: water and soil `STEPS`, forest `GREENS`, change
  `LOST`/`GAINED`). `sync()` each frame and after layout; it touches the page only when the sheet or spot changes.
  The start view now always keeps the hint's band under the map (it gave it up once the hints ended).
- **Tests:** new `key.test.cjs` (139, browser: each sheet's key and step count at 390×844, 320×568, 568×320, 844×390
  and 1280×800; swatches equal the palettes; clear of bar and map, words inside the plate, two lines under the map;
  no taps; W, S, F, C and the sheet button; the hint wins, its end shows the key; the map opens the same with or
  without hints). It fails on 0.2.55 (no `#key`). 774 in all.
- **Observed:** at 390×844 the map opened 48 px from the bar once the hints were done: no room for a key, so the band
  is now kept. At 568×320 the key sits left under the title, in three lines (a nowrap first try ran under the map:
  caught by the new "inside" check). Screens at 390×844, 320×568, 568×320 and 844×390 read clearly.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** wording ("arrows: flow · dashes: this year's high water", shorter
  than the spec's, to fit two lines at 320 px); 13 px italic, 14 px swatches with a faint ink edge; the sheet name
  upright; the band always kept (D-118); CHANGELOG v0.2.35 to 0.2.36 archived word for word; next up Build 57.

## PR 57 · v0.2.57 · Build: How to play (2026-12-14)
- **What:** `systems/help.md` § How to play (D-117). The menu's main plate has a third button, **How to play**, between
  Continue and New valley; H or ? opens the menu straight onto it. New `ui/help.js` holds the wording (`HELP`: Touch,
  Mouse, Keys, the goal line) and fills the plate, touch first on a coarse pointer, mouse first otherwise. Back (focused)
  or Esc returns to the menu, a second Esc closes it; the clock stays paused and resumes as before. The plate scrolls
  inside itself when taller than the screen (a finger can scroll it; arrow and page keys too).
- **Tests:** new `help.test.cjs` (41, browser: the button ≥ 44 px, the plate on screen with every line inside and Back
  reachable at 390×844, 320×568, 844×390, 568×320, 1280×800; touch or mouse first; H, ?, Esc, Back and Tab; pause kept;
  all 24 keys it names change something). It fails on 0.2.56 (no `#menu-help-btn`).
- **Observed:** at 390×844 the whole page fits (675 px); at 320×568 and 844×390 it scrolls, opening at its top.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** every line of the wording; small-caps section rules; H on the menu's
  main step also opens the page; Back returns focus to How to play; the wording table in `ui/help.js`, not `hud.js`
  (the test presses each named key instead); 815 tests in all; LOG PR 53 and CHANGELOG 0.2.37–0.2.38 archived word for word; next up
  Build 58 (Show the first hints again).

## PR 58 · v0.2.58 · Build: Show the first hints again (2026-12-14)
- **What:** `systems/help.md` § the hints again (D-117). How to play ends with a button, **Show the first hints
  again**, above Back. It clears the hints' flag (`watershed.hints`, new `dropFlag` in `ui/store.js`), starts the steps
  over from "shape" (`hint.again()`), and closes the menu; the clock resumes as before. The valley and its save are
  untouched; with no storage it still works for this visit. No save change.
- **Tests:** `hint.test.cjs` +15 (phone and PC: the button closes the menu and shows the shape hint clear of the map
  and bar; the hint flag is the only storage key changed, the save byte for byte the same; a stroke steps on, then
  Plant, a reload keeps it; no storage). `help.test.cjs` +6 (the button ≥ 44 px with its words inside at five sizes;
  Shift+Tab from Back reaches it). The new hint checks fail on 0.2.57 (no `#help-hints`).
- **Observed:** at 390×844 the whole page still fits; at 320×568 the button sits just above Back after a scroll.
  Keyboard: H, Shift+Tab, Enter brings the shape hint back.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the button above Back (Back stays last and focused); the menu
  closes at once so the hint is seen; the button always shows (even while hints run); LOG PR 54 archived word for
  word; next up Build 59 (the tree queue out of `main.js`).
