# Log: PR 92 (moved word for word from LOG.md)

## PR 92 · v0.3.92 · Build: How to play follows a turned phone (2026-12-16)
- **What:** `followHelp` in `ui/help.js`: while How to play shows, a change to the bar's class (fitBar on resize) or
  to `(pointer: coarse)` refills the list if the bar or pointer differs from what it was filled for; the plate keeps
  its scroll and focus. `ui/menu.js` wires it. Closes the Debt line from Audit 60 (moved word for word to
  `archive/roadmap-done.md`). CHANGELOG 0.3.75 to 0.3.77 and LOG PR 89 archived word for word.
- **Observed** (Playwright, 390×844 touch, turned to 844×390 and back with the page open): the sheet and speed
  button rows give way to the full bar's rows and come back; Back keeps focus.
- **Tests:** `help.test` +2 (the turn check fails on 0.3.91: the rows stay compact on the full bar). 1375 in all.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-272):** a MutationObserver on the bar's class, not a resize
  listener (layout() sets the class after its own resize work); refill only when the fit changed; a mouse plugged in
  is followed too; the scroll is kept. No Shared or owner question. Next up Build 93, bends' cause.
