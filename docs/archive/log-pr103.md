# Log: PR 103 (moved word for word from LOG.md)

## PR 103 · v0.3.103 · Build: `npm run touch` opens every step of the menu (2026-12-17)
- **What:** `tools/touch.cjs` opens each menu step (`STEPS`: main, help, confirm, today, link) at all 7 sizes and
  reports `stepsBad` per step: plate off screen, a line past its edge, a button under 44 px, one it can't scroll to.
  Last of the sixth run (D-278); the run is done.
- **Observed:** every size clean, `stepsBad` empty. Proved once with a broken style (`#menu-go` 30 px, `#menu-ask`
  600 px wide): the tool named "wide menu-ask", "small menu-go" for confirm, today and link. No console error.
- **Tests:** `docs.test` +1 (the tool opens every step `show()` in `ui/menu.js` can show; fails on 0.3.102's tool:
  main, confirm, link, today, help). 1423 in all, green.
- **Bugs:** none new. Note: `src/main.js` is 389 lines against the 390 soft cap; Debt line added.
- **Picks (Claude-led, change any with one line, D-283):** steps opened through `window.__ws.menu`, a link asked as
  No. 123456; the tool stays out of `npm test`; LOG PR 100 archived word for word; Next up Build 104, § layout out
  of main.js (spec: `systems/upkeep.md`).
