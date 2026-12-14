# Log, PR 52 (moved word for word from LOG.md in Design 55)

## PR 52 · v0.2.52 · Build: the map repainted when the page is shown again (2026-12-14)
- **What:** ROADMAP Debt (Audit 50, D-233). `visibilitychange` to shown now calls `restored()` (the same repaint as
  `contextrestored`): every sheet repainted from memory, the screen resized, the lines restroked whole. At 1× pixels a
  canvas wiped without the event kept scale 1, so `render/frame.js`'s scale check could not see it. `main.js` 405 → 407.
- **Tests:** `lostcanvas.test` gains a third case, "shown again at 1×" (sheets and screen wiped at scale 1, no event,
  page hidden then shown, 4 checks): 2 fail on 0.2.51 (sheet and screen max cell diff ~920), pass now. 617 in all.
- **Observed:** the return repaint costs ~22 ms at 4× CPU, once per return (5 tries, 2× pixels). Pause, speed and the
  hidden-page check in `menu.test` pass unchanged.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** repaint on every return rather than test pixels for a blank canvas;
  D-233 put in `drawing.md` (`tech.md` is near its cap); LOG PR 49 archived word for word; next up Build 53, § worn land
  out of `main.js` into `src/ui/`.
