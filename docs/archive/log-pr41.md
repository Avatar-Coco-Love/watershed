# Log, PR 41 (moved word for word from `LOG.md` in PR 45)

## PR 41 · v0.2.41 · Build: the compact tool bar in one row at 320 px (2026-12-11)
- **What:** `ui/hud.js` `fitBar()`: if the compact bar still wraps, `#bar.joined` (`style.css`) drops the gaps between
  the groups and Menu so they touch as one plate (shared edges stay full ink, the rules inside a group faint), side
  padding 2 px, labels 13 px with 3 px padding, the sheet and speed buttons 44 px min. Only 320-ish phones get it.
- **Measured (320×568, before):** Land 138 + Sheets 58 + Time 94 + Menu 45 + 3 gaps of 5 + padding 8 = 358 px, two
  rows. Seven 44 px targets need 308 px, so gaps had to go. After: 134 + 45 + 89 + 44 = 316 px, one row, every target
  44 px, also with Forest, Play and 10× showing; the map's start view grows from 296 to 357 px side. 360 px and wider,
  landscape and PC unchanged (`bar.test` sizes all pass).
- **Tests:** `bar.test` gains 320×568 (failed on 0.2.40: `rows: 2`) and a widest-labels check there (5 more checks). 532 in all.
- **Bugs:** none found.
- **Claude-led picks (change any with one line):** joining the groups over hiding Menu at 320 px (Menu by the title
  has no room: 164 + 97 px plates) or folding Pause into the speed button (pausing would take up to 3 taps); 13 px
  labels, 3 px padding, 2 px side padding; D-114; next up Build 42, `main.js` split (Debt).
