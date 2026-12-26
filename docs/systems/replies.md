# Replies: every tap gets an answer (spec, Design 115; built in 0.3.118, Build 117, D-300)

Status: **Proposed**, Claude-led (wording, UI, a bug). Nothing here changes what a tool does to the valley. No save change.

## Seen, before (0.3.115, a new player at 390×844 and 1280×800, Design 115)
- **Invite is silent for a new player (B-027).** The key's plate holds the replies ("Salmon added: ...", "Tap a lake or
  river ..."), and `ui/key.js` shows it only when no first-minute hint does. With the hints up (until saplings take, or
  65 s of real time: Year 16 at 10×), a tap on a lake put 20 salmon in and a tap on dry land did nothing, both without
  a word. The salmon were gone by Year 9, unexplained.
- **News is lost the same way.** "Salmon are running up the river" told under a hint ended with its season and never
  showed (`views.md` rule 5 said so on purpose; the hints were shorter news then).
- **Plant can do nothing without a word.** On water, marsh or bare rock a tap plants no tree. A mouse sees the ring go
  dashed; a finger hides it. Of 5 single-tree taps in a row, 1 (phone) and 2 (PC) took.
- **Clearing waits as a trap.** Clear, go to Raise, come back to Plant: it still clears.
- **The second hint lags.** "Tap 1× for faster years, then Map ..." stays word for word after the speed says 10×.

## Rules (Build 117)
1. **A reply always shows, at once:** over a first-minute hint as over a first-time plate, for `NOTE_SECONDS`. The hint
   then comes back for the time it had left (its `shownFor` stands still while covered).
2. **News told under a hint waits** as it does for a plate (D-293): once the hint has been up `NOTE_SECONDS`, the note
   shows its full time, then the hint comes back. Not before the first stroke ("shape"): the note waits for that. A
   newer note takes a waiting one's place, as now. This replaces `views.md` § a note waits, rule 5's first half.
3. **A Plant stroke that took nowhere answers** on release, by what lies under its last point: water or marsh, bare
   rock, or a stand already full. A Clear stroke that took no tree answers too. A stroke that took anywhere says nothing.
4. **Choosing Plant starts on Planting.** Choosing any other tool turns Clearing off; the size stays.
5. **The time hint follows:** once the speed is over 1× it says only its second half.

Words (change any with one line; two lines at most at 320 px, under 80 letters):
- water: "No tree takes root in water or marsh. Try drier ground beside it"
- rock: "No tree takes root on bare rock. The Soil view shows where soil is"
- full: "This ground is full of trees already"
- clear: "No trees here to clear"
- the time hint, compact bar: "Now tap Map to see where the water runs"; full bar: "Now tap Water to see where it runs"

Build 133 (`animals.md`): Invite is now Animals, and its replies (`ui/key.js` `NOTES`) are for the animal chosen; a tap meant for the other says which to choose.

## As built, where the spec was silent
- A reply lasts `NOTE_SECONDS` of real time everywhere, paused or not, hint or not. A new first-time plate still goes over it.
- News told while a reply is up, or cut short by one, is told again when the reply ends (its full time).
- A note that shows still lasts a season and `NOTE_SECONDS`, so while paused it stays, over a hint too.
- Time with the page hidden counts for none of them. By keyboard, a press that did nothing no longer ends a hint.
- "Under its last point": water or marsh before rock; off the map, the nearest edge. A pinch, or a stroke a plate cut off, does not answer.
- With a mouse the full bar's time hint keeps its key: "Now tap Water (or W) to see where it runs".

## Where
`ui/key.js` (`room` no longer means "no hint" for a reply or a due note), `ui/hint.js` (covered: hidden, its clock
still), `ui/plant.js` (why nothing took: `canTake`'s own tests, so the words can't disagree with the rule), `ui/brush.js`
(rule 4). `main.js` is near its 360-line cap: only the wiring goes there.

## Tests (`tests/replies.test.cjs`; each new rule fails on 0.3.117)
By touch, hints up: Invite on a lake and on dry land each show their reply, then the hint comes back; a note told under
the time hint shows for 5 s at 10×, also over a pause and a hidden page; one told before the first stroke waits; each
Plant reply on its own ground, none when a tree took; Raise and back gives Planting; the time hint at 10×; every line
two rows at 320 px; keyboard (Enter) gets the same replies.

## Not chosen
A second plate for replies (the phone has no room: D-117); ending the hints on the first Invite (Plant would never be
taught, D-113); a shake or a sound alone (says no, not why); planting on marsh (changes a Confirmed rule, D-125).
