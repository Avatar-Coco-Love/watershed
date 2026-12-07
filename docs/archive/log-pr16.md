# Log, PR 16 (moved word for word from LOG.md in Build 19)

## PR 16 · v0.2.16 · Build: the main menu and New valley (2026-12-07)
- **What:** `src/ui/menu.js` (Menu button, Esc/M, Continue, New valley with a confirm step, random seed 1 to 99 999
  never the current one; modal: a capture key listener keeps keys from the bar and map, Tab stays in the plate, a tap
  outside closes; opening pauses and saves, ends a held brush, closing restores the pause). `main.js`: `?seed=N&new=1`
  starts N and saves at once; a link for another valley resumes the save and asks first; the address is tidied after
  a start (kept as `?seed=N` when storage is blocked); layout tries the button by the title and in the bar and keeps
  the bigger map. Tests: menu (39, all fail on the old code: no menu); save's "a different seed starts fresh" now
  checks that the link asks first. Docs: menu.md (as built), save.md start rules, ROADMAP Debt line closed.
- **Observed (Playwright 390×844 touch, 1280×800 keys):** open, New valley, confirm: a different valley at Year 1, the
  save replaced, plain address; reload keeps it; Keep this one leaves the save byte for byte; a format-2 save resumes
  and New valley replaces it; no storage works for the visit. The spec's spot beside the title does not fit portrait
  phones once the clock reads "Autumn · Year 500" (+24 px): 44 px left at 390, so the button sits after 10× (no new
  bar row at 320, 360, 390). At 568×320 the button by the title shrank the map to 166 px (controls test): bar there too.
- **Bugs:** none shipped (in progress: the menu object's `open` method hid its `open` getter; renamed `openMenu`).
- **Claude-led picks (change any with one line):** the button's place (above); a link's confirm button says
  "Start No. N"; outside tap and Esc on a link's question keep the save; M works like Esc everywhere; plate on paper
  with a soft shadow; `NEW_SEED_MAX` 99 999, `MENU_BUTTON_GAP_PX` 56, `CLOCK_GROWTH_PX` 28; `location.replace` for the
  reload (Back does not return to the old valley).
