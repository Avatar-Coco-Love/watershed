# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

## v0.3.107 (2026-12-21)
- **Nothing you see changes.** Behind the scenes, the code that places the map among the plates moved into its own
  file, making room for the salmon notes next.

## v0.3.106 (2026-12-21)
- **The Water view shows the way to the sea.** Arrows are dark where the river's water reaches the sea (the bottom
  edge), the way salmon come in, and pale where it ends in a lake. The note under the map says so: "dark arrows: to
  the sea". Lower a lake's rim and its arrows go dark once the water runs out.

## v0.3.105 (2026-12-21)
- **Plans only; nothing you see changes.** Measured why salmon are hard: on most new valleys no river reaches the
  sea. Planned next: the Water view's arrows go dark where the water reaches the sea and pale where it ends in a lake;
  a short note that says what the salmon still need; and new valleys that always start with a river to the sea.

## v0.3.104 (2026-12-21)
- **The views explain themselves.** The first time you open Water, Soil, Forest or Change, the note under the map
  says what you're looking at ("Water view: arrows show which way the rivers run.") and how to get back to the map.
  Each shows once; How to play → Show the first hints again brings them back.

## v0.3.103 (2026-12-17)
- **Behind the scenes.** The layout check now opens How to play and every "are you sure?" plate (New valley, Today's
  valley, a shared link) on 7 screen sizes. All were fine; nothing you see changes.

## v0.3.102 (2026-12-17)
- **Today's valley.** Menu → Today's valley starts the day's survey sheet: the same valley for everyone who plays
  today, a new one each day at midnight UTC (morning in Asia, evening the day before in the Americas). It asks first,
  as New valley does, since it replaces the valley you have. On today's valley the menu says so.

## v0.3.101 (2026-12-17)
- **Very old woods keep their age.** A stand older than 255 years used to come back from a save as 255 years old;
  now it keeps its true age. Older saves load as before, every tree as it was.

## v0.3.100 (2026-12-17)
- **Nothing you see changes.** A check-up of the last nine updates: no bugs found, the game runs as fast as it did
  ten updates ago, and the layout check now covers the "Snowy winter" line on the clock plate.

## v0.3.99 (2026-12-17)
- **Fewer pauses to save.** At 10× the valley is saved every 15 seconds instead of every 5, and a key or button that
  changes nothing no longer saves it again. Hiding or closing the page still keeps everything.

## v0.3.98 (2026-12-17)
- **Nothing you see changes.** The Plant tool's code moved to its own file, making room for what comes next. Planting,
  the Plant ring (dashed where saplings won't take) and the Forest sheet's saplings work as before.

## v0.3.97 (2026-12-16)
- **Nothing you see changes.** The code that switches the sheets (Map, Water, Soil, Forest, Change) moved to its own
  file, making room for Scenarios.

## v0.3.96 (2026-12-16)
- **Autumn's salmon work is lighter.** Each autumn the game works out where red rings could go; that now takes a third
  to half the time it did (the rings are exactly the same). On a slow phone at 10× the water should no longer pause a
  beat as autumn starts.

## v0.3.95 (2026-12-16)
- **Nothing you see changes.** A planning step: the next two versions make each autumn's salmon work lighter (so the
  water should not pause a beat on a slow phone at 10×) and tidy the code to make room for Scenarios.

## v0.3.94 (2026-12-16)
- **On a PC, the wheel and a mouse pan glide.** Zooming with the mouse wheel (or a trackpad) and dragging the map with
  the middle button (or Alt + drag) now slide the map as smoothly as a pinch on a phone: the picture moves at once and
  the contour lines sharpen a moment after you stop. Before, the map was redrawn on every notch and could stutter.

## v0.3.93 (2026-12-16)
- **Nothing you see changes.** We looked into why river bends seemed to stop moving after Year 100. They don't:
  measured 25 years at a time they keep swinging about as fast as early on (the old count stopped growing once a
  river had moved a full width). Bends play as before.

## v0.3.92 (2026-12-16)
- **How to play follows a turned phone.** With How to play open, turn the phone: the lines about the bar's buttons
  now change at once to match the bar you see (one sheet button and one speed button upright; every sheet and speed
  sideways). Before, they changed only when the page was opened again.

## v0.3.91 (2026-12-16)
- **Snowy and thin winters.** Some winters are snowy: the white reaches far down the slopes, and the streams below
  run fuller into summer. Some are thin: only the peaks go white and the rain runs off at once. The clock plate says
  **Snowy winter** or **Thin winter** while it lasts. About one winter in eight each way, from Year 4.

## v0.3.90 (2026-12-16)
- **A check-up, nothing new to see.** The time-lapse, the snow and the frame rate were looked over on phone and PC
  sizes: no bugs found in the game, speed the same as ten versions ago. Behind the scenes, two new checks keep the notes honest.

## v0.3.89 (2026-12-16)
- **Sheets in the time-lapse.** Under the year line, three buttons: **Map**, **Forest** and **Water**. Forest shows
  your woods strong over pale land; Water shows the lakes and rivers. Play or scrub on any of them to watch the
  woods spread or the rivers wander over the centuries (keys F, W and M). The share picture stays the Map.

## v0.3.88 (2026-12-15)
- **The years that mattered.** The time-lapse's bar now has marks: blue for each wet year, ochre where a dry spell
  began, and taller ones for a big fire (red), your valley's first beaver dam (brown) and its first salmon run
  (grey). Tap a mark to jump there: the line under the picture says what happened ("Year 212 · a wet year"). On a
  keyboard, Shift+← → go mark to mark. The share picture's strip now prefers years with a fire, a dam or a run.

## v0.3.87 (2026-12-15)
- **Time-lapse.** Every 10 years your valley is quietly noted. Menu → **Time-lapse** plays it from Year 1 to now in a
  few seconds: lakes fill, woods creep and burn back, rivers wander. Drag the bar to any year. At Year 500 it opens by
  itself, once, and plays; the valley carries on after.
- **Share** makes one picture: your valley now, large, with five of its years underneath, to post or save.

## v0.3.86 (2026-12-15)
- **Rain on snow.** In a wet year, spring rain falls on the snow on the heights and takes it in the first days of
  spring instead of letting it climb slowly up the slopes. Snow under woods still lingers a little longer.

## v0.3.85 (2026-12-15)
- **Nothing changes on the map yet: this one plans the next three.** 0.3.86: in a wet year, spring rain falls on the
  snow and takes it all at once, so the streams below the peaks flood hard and early (woods on the heights still hold
  some back). 0.3.87: a time-lapse of your valley, Year 1 to now in a few seconds, from the Menu and by itself at
  Year 500, with a picture to share. 0.3.88: the time-lapse marks the years that mattered (wet years, droughts, big
  fires, the first beavers and salmon), and a tap jumps there.

## v0.3.84 (2026-12-15)
- **Woods shade the snow.** Snow under a wood now melts later in spring than snow on open ground at the same height:
  a closed wood keeps its white well into late spring (still gone by summer). So planting the high slopes holds the
  melt back and the streams below run a little longer into summer. Look for white patches lingering in the woods
  on the Map sheet while the open slopes around them are already bare.
