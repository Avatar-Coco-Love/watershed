# Log, PR 114 (moved word for word from `LOG.md` in Build 117)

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
