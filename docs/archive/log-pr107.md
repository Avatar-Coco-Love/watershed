# Log: PR 107 (moved word for word from `LOG.md`, PR 110)

## PR 107 · v0.3.107 · Build: the layout move (2026-12-21)
- **What:** § layout, § start view and `clearOfPlates` moved word for word (re-indented) from `src/main.js` into
  `src/ui/layout.js` as `makeLayout({ fr, cam, menu, hud, hint, key })` (`systems/upkeep.md` § Build 107). Its
  `layout(moved)` returns the view; main.js keeps `view` and `viewMoved` (`layout()` = `view = placeMap(viewMoved)`),
  made after the Menu. main.js 389 to 347 lines; `docs.test` cap lowered to 360. LOG PR 104 archived word for word.
- **Observed:** `startview`, `camera`, `bar`, `menu`, `hint`, `lostcanvas` untouched and green; `npm run touch`
  clean at all 7 sizes. The new cap fails on 0.3.106 (389 lines).
- **Tests:** none new (the cap lowered); 1574 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line):** the module's name and signature as specced; `layout(moved)`
  returns the view rather than setting it; the layout made just after the Menu (it reads the Menu and the bar).
