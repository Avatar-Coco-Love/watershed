# Menu: a small main menu; New valley starts over

Status: **Proposed** (Design 15); built in Build 16 (`src/ui/menu.js`, `tests/menu.test.cjs`). Decision: D-106 (the owner's answer to Q-006: a "New valley" button with
a confirm step that replaces the one save, reached from a small main menu). Layout and wording are Claude-led (change
any with one line). Code to come: `src/ui/menu.js`, markup in `index.html`, styles in `style.css`.

## What the player sees (the goal)
A **Menu** button sits by the title plate (on a phone, at the end of the tool bar). It opens a plate over the map with **Continue** and **New valley**.
New valley asks once ("This valley will be gone") and then draws a fresh valley, with a new survey number, in its
place. Nothing else changes: the hints and the controls.

## § opening and closing
- **Opens:** the **Menu** button (a word label like every other button, at least 48 × 48 px), or the **Esc** or **M**
  key. On the map, M and Esc do nothing else today, so neither steals a key.
- **Where the button sits (as built, Build 16):** just right of the title plate, level with it, or at the end of the
  tool bar, whichever leaves the bigger map (a tie: the top). The top needs 56 px between the title plate and the clock
  plate after keeping 28 px for the clock's widest label ("Autumn · Year 500" is 24 px wider than "Spring · Year 1"),
  so on portrait phones (320 to 430 px: only 44 px left at 390) the button sits at the end of the bar's second row,
  beside 10×, which adds no row; on a short landscape phone (568×320) it goes in the bar too, since beside the title it
  shrank the map to 166 px. Landscape phones from 844 px and PCs: beside the title. Superseded wording: "right of the
  title plate; into the bar's first row only at 320 px" (Design 15 measured 65 px at 390, before the clock grows).
- **Closes:** Continue, Esc, M, or a tap on the dimmed map around the plate. The menu is modal: while it is open the
  map takes no strokes, pinches or brush keys, and Tab moves only between the menu's buttons.
- Focus goes to Continue on opening and back to the Menu button when opened and closed by keyboard, so the
  keyboard alone reaches all of it; a click or tap leaves no button focused, so Space pauses (B-025, `help.md`).

## § what it holds now (Build 16)
A plate in the style of the title and clock plates (paper, ink border, serif), centred, at most 320 px wide; the map
behind it dimmed by a 25% paper wash. Top to bottom:
1. A line naming this valley: "Survey sheet No. 1 · Year 31" (from the seed and the clock).
2. **Continue**: closes the menu.
3. **New valley**: swaps the plate to the confirm step (below).
4. The version, small, at the foot.
(Since built: how the valley fares, under line 1 (Build 138, `valley-now.md`); **How to play** after Continue (`help.md`), then **Sound: on / off** (Build 72, `sound.md`, D-127).)
Every button full plate width, at least 48 px tall, 8 px apart.

## § the confirm step
- The same plate shows: "Start a new valley? Survey sheet No. 1 (Year 31) will be gone." Two buttons:
  **Keep this one** (first, focused, the safe default) and **New valley** (ink-filled). Esc or Keep goes back to the menu.
- No second confirm and no undo: one clear question is the safety (D-106).

## § how a new valley gets its seed
- A random whole number from 1 to 99 999, from `crypto.getRandomValues` (or `Math.random` where that is missing),
  never the current seed. It is not part of the simulation, so it needs no seeded salt; the valley it makes is
  deterministic as always. The new number shows on the title plate as "Survey sheet No. N".
- Not chosen (Claude-led, change with one line): the next number up (No. 2, No. 3: tidy, but every player walks the
  same valleys in the same order); letting the player type a seed (a later Settings row; `?seed=` already does it).

## § what happens on New valley
- The game loads the page again with `?seed=N&new=1` (`location.replace`, so Back does not return to the old one). The fresh valley is saved **at once** on start, which replaces
  the old save; until then the old save stays, so a failed reload never leaves nothing kept.
- After any start, the address is tidied back to the plain page (`history.replaceState`), so a later reload resumes
  the save, not the link.
- **A shared link** (`?seed=N` without `new`) for a different valley than the save now opens the confirm step first:
  "Start survey sheet No. N? Survey sheet No. M (Year Y) will be gone." Keep this one resumes the save. This closes
  the save.md Debt line (a link silently replacing the save). With no save, the link starts its valley as today.
- A new valley starts at Spring of Year 1, at 1×, not paused, on the map (no sheet), the camera at zoom 1. The hints'
  done flag is its own key and is kept: a returning player is not taught again.

## § pause, speed, saves, the hidden page
- **Pause:** opening the menu pauses the clock; closing it restores the pause state from before (paused stays paused).
  The clock plate shows paused while the menu is open. Speed is untouched.
- **Saves:** opening the menu saves (as a button press does today). A held Enter/E brush ends when the menu opens.
- **Hidden page:** hiding the page while the menu is open saves as usual; on return the menu is still open and the
  clock still paused. Hiding during the confirm step changes nothing: only the New valley button starts over.
- **No storage** (private mode): New valley still works for this visit (the reload carries `?seed=N`, which is then
  kept in the address so a reload finds the same valley).

## § later (not in Build 16)
Rows appear only when there is something behind them: **Scenarios** (Q-004, D-104), **Settings** (sound, show the
hints again, type a seed), **How to play** (the controls for touch, mouse and keys), **Share** (the year-500 map).
A title screen on first launch is Q-020. How to play and "show the hints again": specced in `help.md` (Design 55).

## § tests (`tests/menu.test.cjs`, Build 16)
Menu button ≥ 44 px at 390×844, 320×568, 844×390 and 1280×800, not overlapping the title or clock plates; M and Esc
open and close; opening pauses and closing restores (also when already paused); strokes do nothing while open; Keep
this one keeps the save byte for byte; New valley gives a different seed, Year 1, a fresh save that replaces the old
one, and a plain address; a `?seed=` link for another valley asks first and Keep resumes the save; the hint flag survives.
