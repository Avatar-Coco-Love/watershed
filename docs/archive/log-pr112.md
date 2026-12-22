# Log, PR 112 (moved word for word in PR 115)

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
