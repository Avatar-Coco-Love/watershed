# Changelog, v0.2.42 to v0.2.44 (moved word for word from CHANGELOG.md in Build 63, near the cap)

## v0.2.44 (2026-12-12)
- Behind the scenes: the code that decides when lake shores and rivers are redrawn moved into its own file, so the
  game has room to grow. Nothing changes in play; saves from older versions load as before.

## v0.2.43 (2026-12-12)
- Fix: if a fire burned a wood while your finger was on the map, the burned trees could linger in the saved valley
  until the next season. They now go at once, and a pinch that undoes your stroke no longer brings them back.
- **Claude-led picks (change any with one line):** the fix clears the stroke's own copy of the trees too.

## v0.2.42 (2026-12-11)
- Behind the scenes: the code that decides when your valley is saved, and the menu's link handling, moved into their
  own files so the game has room to grow. Nothing changes in play; saves from older versions load as before.
- **Claude-led picks (change any with one line):** `ui/saver.js` for save timing; the address helpers into `ui/menu.js`; D-228.
