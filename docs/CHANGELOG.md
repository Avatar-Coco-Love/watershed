# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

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

## v0.3.83 (2026-12-15)
- **Nothing changes on the map.** I tried again, on the flood-scoured river beds, the two fixes meant to keep river
  bends travelling after the first century. Neither helped, so both stay off; bends still wander, slower after
  Year 100. Your answers are in: woods will shade the snow next (0.3.84), then rain on snow (0.3.86).

## v0.3.82 (2026-12-15)
- **Snow on the high ground.** In winter the rain on the heights lies as snow, drawn as a survey sheet marks a
  snowfield: white with a fine blue stipple. Through spring it melts, low slopes first, and the white climbs back up
  to the peaks until it is gone by summer. The melt runs into the streams, so high streams run fuller into summer.
  Raise land and it holds more snow. Older saves load with no snow; it falls next winter.
- **Picks (your run of 6 takes my recommendation, D-251; change any with one line):** snow lies on the top 40% of
  the land's height range, deepest on the peaks; it is all gone by late spring.

## v0.3.81 (2026-12-15)
- **A long drought thins young woods.** When a second dry year comes in a row, young trees on dry ground die in
  patches as the summer starts: tree marks thin out, and the Forest sheet hatches the dead wood brown. Closed and old
  woods keep their ground damp and survive. The dead trees stand as dry fuel, then rot into soil, and the woods around
  reseed the gaps. In long runs a spell takes 0 to 2% of the woods, more when it hits a freshly planted valley.
  Older saves load as before.
- **Picks (your run of 6 takes my recommendation, D-251; change any with one line):** about a third of the driest
  young patches die; only stands under 30 years; dead stands are fuel as large as the living ones.

