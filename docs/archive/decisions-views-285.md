# Decision D-285 (moved word for word from `decisions/views.md` in Build 123)

### D-285 Build 104: a sheet's first-time plate (Claude: UI and wording, Build 104; D-284)
The plate is the sheet key's own (`ui/key.js`, D-117), so it takes no taps (a stroke under it reaches the map) and
waits while a first-minute hint shows; it wins over a beavers or salmon note, which shows after it. Words in
`ui/views.js` § wording, two lines at most at 320 px. It shows for `VIEW_INTRO_SECONDS` = 12 s or until the sheet
changes, then the key. Seen sheets are kept under their own storage key `watershed.views` (not the save;
`SAVE_FORMAT` unchanged), marked when the plate shows; "Show the first hints again" forgets them too.
The way back is worded for the bar shown: the compact bar's one button ("Tap Water until it says Map."; on Change,
"Tap Change for the map."), the full bar by touch ("Tap Water again for the map.") or mouse ("… again (or W) …").
Not chosen: a new widget or a dismiss button (one more thing to tap, and a tap target over the map); showing it on
every visit (the key already names the steps); a game-clock timer (paused at first, it would never end); counting it
seen only after 12 s (a quick tap through the compact bar would show it again and again).
