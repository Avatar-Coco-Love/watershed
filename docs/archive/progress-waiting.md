# Archive: Waiting on the owner (moved word for word from PROGRESS.md)

## Design 35 (2026-12-10): the whole list before the trim
## Waiting on the owner
- **Share it.** Send the message in `playtests/m1.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/` (what to watch for is in the same file). Closes M1's Learn step.
- Play 0.2.33 at 1× through a year with a wood: does the damp ground green in spring, the woods turn in autumn,
  and frost read in winter?
- Play 0.2.31: after a fire, tap **Forest** (or F). Do the dark hatches read as burned woods? Fires measured rarer but
  bigger than planned: pick in Q-025 (`QUESTIONS-FIRE.md`).
- Play 0.2.34 at 10× for a minute: smoother than before? The map should look exactly as in 0.2.33.
- Play 0.2.28: `?seed=14`, plant a big wood across the middle in Year 1, then 10× to Year 30 (dry): lightning
  lights it just right of centre. At 1×, can you follow the red front? Too big, too small (Q-025)?
- Play 0.2.27: `?seed=3` at 10× to Year 12, a **Dry year**. Do lakes shrink, woods stay damp? Hard enough (Q-023)?
- Play 0.2.26 on your phone, upright: the map should fill the screen between the name plate and the buttons when it
  opens. Pinch out (or 0) for the whole valley. Too close, or just right?
- Play 0.2.24: it should look and play just like 0.2.22. Anything different is a bug.
- Play 0.2.22: hold a finger on the map for a few seconds, then lift. Is it smooth? Do the thin lines under the finger
  turn into full lines at once when you lift?
- Play 0.2.21: valley No. 2 (`?seed=2`) at 10× to Year 8, then tap **Soil**. Does the silt beside the rivers show (Q-022)?
- Play 0.2.19: 10× for a century on the **Soil** sheet. Rivers cut the brown soil fast, then slow at the grey rock.
  Do the river beds hold their shape at a pace you like (Q-021)?
- Play 0.2.18: plant a wood, then 10× for a century or two and tap **Forest** (or F). Does it spread and renew at a
  pace you like (Q-019)? Do the three greens read as young, grown, old?
- Play 0.2.17: tap **Plant** (or P) and hold it on a slope, then 10× for a few decades. Do the tree marks read as
  woods? On the **Soil** sheet, does the grey stop at the wood's edge (Q-018, Q-019)?
- Play 0.2.16: tap **Menu** (or M), then **New valley**. Is it easy to find on your phone (it sits after 10×)?
- Older asks, any you have time for: 0.2.14 grey rock creeps along ridges on **Soil** (Q-015); 0.1.12 the **Wet year**
  plate at Year 9 (Q-014); 0.1.11 rivers cut in, lakes fill (Q-012); 0.1.9 the **Water** sheet; 0.1.8 brush speed and
  size; the controls (pinch, two fingers to move, one to shape).
- Open questions in `QUESTIONS.md` (game, UI), `QUESTIONS-SIM.md` and `QUESTIONS-FIRE.md` (systems): Q-018 to Q-025
  among them. Systems are built on the recommended options, one line each in `config.js`. None blocks the next PRs.

Moved word for word from `PROGRESS.md` in PR 48 (near the 4 KB cap):
- Play 0.2.33 at 1× through a year with a wood: does the damp ground green in spring, the woods turn in autumn,
  and frost read in winter?
- Play 0.2.34 at 10× for a minute: smoother than before? The map should look exactly as in 0.2.33.

Moved word for word from `PROGRESS.md` in Audit 50:
- Play 0.2.38 and pinch in on a river: is it a smooth inked line, a hairline brook up high and a firm stroke lower
  down? (0.2.37: is a lake's edge a smooth line as it swells and shrinks?)

## Design 55 (2026-12-14): moved from Waiting on the owner
- Play 0.2.39 on the phone as a new player (or after the water hint): does "Tap Plant…" get you to grow a wood?
  Is the one-row bar clear: one button steps Map, Water, Soil, Forest; one steps 1×, 3×, 10× (D-113)? On a 320 px
  phone (0.2.41) the groups join into one plate (D-114): still easy to tell apart?
- Play 0.2.36 at 10× with a wood through a dry spell: fires now come more often and run further (D-111). Too much?
- Play 0.2.31: after a fire, tap **Forest** (or F). Do the dark hatches read as burned woods?
- Play 0.2.27: `?seed=3` at 10× to Year 12, a **Dry year**. Do lakes shrink, woods stay damp? Hard enough (Q-023)?

## Audit 60 (2026-12-14): moved from Waiting on the owner
- Play 0.2.49 at Year 10: the short stray squiggles on the high flats are gone. Do the brooks left still read as water?
- Play 0.2.48: tap the sheet button to **Water** (or W) after a wet spring. Does the faint dashed line read as "how far
  the water reached this year"? Too faint, or too busy?
- Play 0.2.47: tap the sheet button to **Change** (or C) after 15 years at 10×. Do the red cuts and brown fans
  read as "where the land went"? Too much colour, or too little?
- Play 0.2.46 on the phone that showed the smeared map (B-013): does it stay whole after many tabs or a long pause?

## Build 61 (2026-12-14): moved from Waiting on the owner
- Play 0.2.57: Menu, then **How to play** (or H). Is it clear and short enough? Anything missing?
- Play 0.2.56: open Water, Soil, Forest or Change (or W, S, F, C). Does the small key under the map say what
  the colours mean? Is it easy to read on the phone?

## Moved from PROGRESS.md in PR 62 (M3 began; word for word)
Milestone: M2 Soil and forest (0.2.x): soil, forests, rock, silt, the start view, dry years, Fire 1 and 2, fire
balance (D-111), the four seasons on the map, lake shores and rivers as lines, a Plant hint and a one-row phone bar (320 px too), `main.js` split (Build 42), fire scars mid-stroke (Build 43), shore timing out of `main.js` (Build 44), a blank canvas repainted (Build 46, B-013), the Change sheet (Build 47) and the year's high water on the Water sheet (Build 48), lone brooks dropped (Build 49) built, Audit 50 (Firefox at odd screen scales drew nothing, B-014), § water sweep out of `main.js` (Build 51), the map repainted when the page is shown again (Build 52), § worn land (Build 53) and § fire's marks (Build 54) out of `main.js`, Design 55 (specs: a sheet key, How to play, the hints again), the sheet key (Build 56), How to play (Build 57), the hints again (Build 58), the tree queue out of `main.js` (Build 59), Audit 60 (How to play names the buttons shown), smoother pinch and pan (Build 61), Design 45 (specs: `sheets.md`, Shores 3, options for meanders and wetlands), Audit 40. M1 Water built (PRs 7 to
12). Both Learn steps wait on the owner sharing `playtests/m2.md` (D-015). M3: wetlands, beavers, salmon (D-112)
- **Three new choices (Design 45):** do rivers wander (Q-029, `QUESTIONS-SIM.md`)? What does a wetland do (Q-030)?
  May M3 start before the share results (Q-031)? Options with recommendations in `QUESTIONS.md`.

## Moved from PROGRESS.md in PR 66 (word for word)
- Play 0.2.61 on a phone: pinch and drag the map with two fingers. Does it follow your fingers smoothly now? (Lines
  look soft while you move and go sharp when you stop or lift.)
- Play 0.2.60 on a phone held sideways: Menu, How to play. Do the Touch lines name the buttons you see?
- Play 0.2.58: Menu, How to play, then **Show the first hints again** at its foot. Do the hints come back as you expect?
- Play 0.3.62 at 10× for 10 to 15 years: do blue marsh tufts gather by the lakes and wet flats? Too many, too few? (moved in Build 72)
