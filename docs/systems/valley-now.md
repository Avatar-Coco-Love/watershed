# The valley now: the time-lapse reaches today, and the menu says how the valley fares (spec, Design 135, D-319)

Status: Build 137 **built** in 0.3.138; Build 138 **built** in 0.3.139. Claude-led (UI, wording). No rule changes, no save change, nothing new stored.

## § Build 137: the time-lapse ends today
**Why.** Frames are noted every 10 years. In Year 56 the time-lapse ends on "Year 50": six years of planting are missing, and the picture does not match the valley behind the plate
(seen on Nos. 5 and 14, Design 135). Before Year 10 the Menu has no Time-lapse row at all.
**What.** When the plate opens, the valley as it stands is its last frame: "Year 56, today".
**Rules**
1. `takeFrame` from the synced layers as the plate opens (`hooks.layers()`; under 1 ms, Build 87). It is held in memory only: never stored, never in `meta.years`, never thinned, gone when the plate closes.
2. If this year already has a noted frame, today's takes its place while the plate is open; the stored one is untouched.
3. It plays, scrubs and steps as any frame, on all three sheets. Its canvas is dropped on close (`canvases` is kept by year: a stale one would show next time).
4. Marks on the bar run to this year. Today's knob stands at the far right.
5. The Menu row shows from Year 2 (Year 1 and today are two frames), so a new player finds it in the first minute.
6. The share picture stays as it is: it shows the valley now in full, and its strip takes the noted frames only.
7. No layers yet (the water has not come): no frame for today, the plate as before.
**Watch for:** the opening at Year 500 by itself still plays from the start; a pause in winter gives a frame with that season's water (fine: the frame has no snow).
**Testing it needs:** `npm test`, one screenshot at 390×844, `npm run touch`; **no sweep**. In `lapse3.test` or a new file: Year 56 ends on "Year 56, today" and storage holds the same keys after as before;
closing, planting and opening again shows the new wood; Year 50 opened in winter shows one frame for it, not two; the row is there in Year 2 and not in Year 1. It must fail on the version before.

**As built (0.3.138):** as specced; a noted year after today (a store written later than the save) waits while the plate is open; the line keeps this year's event: "Year 56, today · the first beaver dam".

## § Build 138: how the valley fares, in the Menu
**Why.** The woods, wetlands and salmon run are counted only on the share picture. A player who asks "is my valley doing better?" has nowhere to look (pillar 2: no hidden numbers).
**What.** Under "Survey sheet No. 5 · Year 56" in the Menu, one quiet line: "Woods 14% · Wetlands 6% · Salmon run 12 · Beavers 3".
**Rules**
1. The same words and counts as the share picture, from one function both call (`main.js` has it inside `card`: move it out, e.g. `ui/facts.js`), plus the number of beaver colonies. The share
   picture gets the beavers too, if its footer still fits on one line at 1080 px; else it stays.
2. No run: "No salmon yet". No beavers: "No beavers yet". Percentages whole; above 0 but under 1: "under 1%".
3. Worked out once as the Menu's first step shows (`forestShares` takes 1.1 to 1.9 ms in Node at 256²), never each frame.
4. Two lines at most at 320 px. The line is text, no target. The plate still scrolls to its last button at 320×568 and 568×320.
**Testing it needs:** `npm test`, `npm run touch` (all 7 sizes), one screenshot at 390×844; **no sweep**. Tests: the line equals the counts from `__ws`; the empty words in Year 1; it follows a valley that changed between two openings.

**As built (0.3.139):** as specced but for rule 2: "No salmon run", "No beavers". "Yet" is untrue once a run has died out or beavers have left, and salmon put in a lake by hand make no run.
"Beavers 3" counts families. The share picture has them too. A line breaks between two facts, never inside one.

## Not chosen
A score or a grade (goals and what counts as good are the owner's, Q-004); numbers always on the map (calm to hold, pillar 5); an arrow up or down against ten years ago
(a dry year would read as failure; the time-lapse shows the change); frames every year (ten times the storage).

## Opened on an older save (B-037, Audit 140)
A frame is written at once, the save up to 15 s later. A page that dies in between opens on the older year: `dropAfter` (`ui/lapse.js`) drops the frames and marks after it.
