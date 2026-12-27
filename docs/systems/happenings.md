# Happenings: the first time something happens, a line says what it is (spec, Design 126, D-314)

Status: Build 129 **built** (0.3.130); § Build 134 **built** (0.3.135; specced as Build 131). Claude-led (wording, UI). No story, no names, no rule changes, no save change.

## Why
Played as a new player (0.3.126, 390×844, No. 7, 52 years): notes cover salmon and beavers only. "Wet year", "Dry year" and "Fire"
stand on the clock plate unexplained, half the hills turn white with blue dots, and blue tufts spread over the meadows. Nothing says what
they are (pillar 2, read the land). Beavers, salmon and the sheets already have their first-time line.

## § Build 129: first-time lines (built in 0.3.130, `src/ui/firsts.js`, `tests/firsts.test.cjs`)
**Measured** (16 valleys, seeds 1 to 16, 80 years; first year each is there): snow Year 1, marsh Year 4, a wet year 5 to 37 (median 9),
a dry year 4 to 73 (median 12 to 13), a fire mostly in Years 12 to 56 with only 10 dabs planted,
and in 6 of 32 runs none by Year 80.

Words (change any with one line; two lines at most at 320 px, under 80 letters):
- snow: "White with blue dots is snow. It melts into the rivers in spring"
- marsh: "Blue tufts are marsh: soaked ground that holds water and never burns"
- wet: "A wet year: heavy rain. Rivers spread over flat ground and leave new soil"
- dry: "A dry year: little rain. Streams shrink, and lightning can start fires"
- circle (Build 141, `beaver-rings.md`): "Beavers could live by your woods: tap Animals, then Beavers"
- fire: "Fire! Water, marsh and bare rock stop it. The ash feeds the soil"

**Rules**
1. Each once ever, in the key's plate, as other news (`ui/key.js`), under its own storage key like the sheets' plates
   (`watershed.views`, try/catch; not in the save). "Show the first hints again" brings them back. No storage: once a visit.
2. It counts as told only once it has shown `NOTE_SECONDS`. Cut short or never shown, it may come again (as built: 2 years on; also when the menu or the time-lapse opens over it).
3. Told only while the thing is there to be seen, and on the Map sheet for snow and marsh.
4. They give way to every other note, reply, hint and plate (as `news()` does), and stand at least 2 years apart (but fire's: Build 136, `news.md`). If several are due:
   fire, wet, dry, marsh, snow. None before the first-minute hints are done.
5. Marsh and snow wait for enough to see: 50 marsh cells; snow on 1% of the map (Claude-led, tune by eye).
**Where:** a pure `src/ui/firsts.js` (`pick(...)`, shaped as `ui/needs.js`), asked by `key.sync()`; what is there comes from
what the page already has (as built: the water as last drawn, so no line comes before its snow; the clock plate's wet, dry and fire flags, `water.snow`, `forest.wet`). `main.js` is at its cap: wiring only.
**Testing it needs:** `npm test`; **no sweep**. A new `firsts.test`: `pick` by hand for each rule; live at 10×, one shows for 5 s, is not
repeated after a reload, waits under a hint and a reply, comes back by "hints again"; every line two rows at 320 px. One screenshot at 390×844.

## § Build 134: the map's signs, in How to play (built in 0.3.135, `src/render/signs.js`, `ui/help.js`, `tests/signs.test.cjs`)
**As built:** 13 signs, all drawn by the map's code on made-up land; none left out. Added: fire, and the beaver apart from its dam. 44 × 30 px, not 28: a
red ring is 29.5 px high. On a PC the part comes after Mouse and Keys. A new mark on the map gets its sign here, in `SIGNS`.
**Why.** A first-time line is gone in 5 seconds. Every survey map has a key to its signs; this one has none for the Map sheet itself.
**What.** In Menu → How to play, after the device's own rows, a part "Signs on the map": a small drawing and a few words each:
contour line (every fifth darker) · river · lake · marsh · snow · young and old trees · burnt stumps · beaver dam · salmon ·
brown ring and red ring (Animals there, D-318). The dam and beaver as Build 132 draws them.
**Rules.** Each drawing is made by the map's own drawing code and colours, never a copy, on canvases of 44 × 28 CSS px drawn when the
page opens (nothing at start-up). A sign the code cannot draw alone is left out and listed in the PR, not faked. Row text under 40 letters.
**Testing it needs:** `npm test`, `npm run touch` (all 7 sizes), one screenshot at 390×844; **no sweep**. Tests: every sign has ink; the plate
scrolls to its Back button at 320×568; opening the page twice draws once; the clock stays paused.

## Not chosen
A log of all news (a second list to keep, and old news); a tap on the map that names what lies there (a new tool, D-298); a line
every wet or dry year (it nags; the clock plate says it).
