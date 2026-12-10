# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

## v0.2.33 (2026-12-10)
- Spring now shows on the map too: where the water has left the ground damp, it greens, ringing the lakes and lining
  the streams, more where it is wetter. A wet spring greens far more of the valley, a dry one less. It fades by early
  summer. Nothing about the valley itself changed, and older saves load as before.

## v0.2.32 (2026-12-10)
- Each year now shows on the map: in autumn the woods turn amber and rust; in winter frost whitens the land (most on
  the hills, least under the trees) and still lakes ice over, while rivers keep running dark. Spring and summer look
  as before. Nothing about the valley itself changed, and older saves load as before.

## v0.2.31 (2026-12-10)
- What a fire leaves: on the **Forest** sheet (tap Forest, or F) burned woods now show dark charcoal hatching across
  the greens for ten years, then a fainter hatch until fifty, so a wood's history reads at a glance. Burned ground
  also grows back faster: for twenty years after a fire, the woods around a scar seed it twice as readily as bare
  ground. Older saves load as before.

## v0.2.30 (2026-12-10)
- Smoother at speed: the game used to stop for a moment every few seconds to keep your valley; now it keeps it a
  little each frame, so 10× runs without the hitch. The woods' yearly redraw at 10× is quicker too. Nothing else
  changes in play.

## v0.2.29 (2026-12-10)
- Nothing changes in play yet. On the roadmap: each year will show on the map (spring high water, autumn colour on
  the woods, winter frost), so a year reads as a year. The clock stays as it is: a year is 40 seconds at 1×.

## v0.2.28 (2026-12-10)
- Fire: in a dry summer lightning can strike a wood. A front of small red flames creeps across the map under a thin
  smoke (watch it at 1×), fastest through old, dry woods heavy with fallen trees, slowly through young or damp ones,
  and it stops at rivers, lakes, bare rock and wet ground. The plate reads **Dry year · Fire** while it burns; the
  winter rain puts every fire out. Burned woods leave black stumps for ten years, a little ash in the soil, and bare
  ground the next rains can wash away. Older saves load with no fires.

## v0.2.27 (2026-12-10)
- Dry years: about one year in eleven, often two or three in a row, the clock plate says **Dry year** in ochre. Spring
  rain halves and summer rain nearly stops, so streams thin, lakes shrink from their shores and open slopes dry out
  (pale on the **Soil** sheet), while the ground under woods stays damp. Valley No. 1's first comes in Year 73;
  try `?seed=3` for one in Year 12.

## v0.2.26 (2026-12-10)
- On a tall phone the map now fills the screen between the name plate and the buttons when the game opens (about 1.6×
  closer in). Pinch out, or press 0, to see the whole valley. Turned sideways, and on a computer, it opens as before.

## v0.2.25 (2026-12-10)
- Nothing new to play yet: this one plans what comes next. Next up, the map fills more of a phone screen when the
  game opens. After that, dry years (lakes shrink, open slopes dry out, woods keep their ground damp), then wildfire:
  lightning in a dry summer, a fire front you can watch cross the woods and stop at the river.

## v0.2.24 (2026-12-10)
- Nothing new to see: each year's forest step (spreading, old trees falling, deadwood rotting) now takes about half the
  time on a big wooded valley, so fast-forward has more room. The valley grows exactly as before: a test checks every
  tree, year by year.

## v0.2.23 (2026-12-10)
- Nothing new to see: the code that draws the map moved into its own file, to make room for what comes next. The game
  should look and play exactly as in 0.2.22; if anything looks different, that is a bug.

## v0.2.22 (2026-12-07)
- Shaping land is smoother on slow phones. While you hold a finger down, the contour lines under it are drawn as thin
  quick sketches; the moment you lift, they are inked in at full weight. The brush's own frame time is now a third of what it was.
- Fix: after a long hold, a few lines just outside the latest dab could stay where the land used to be until the
  brush passed again.

## v0.2.21 (2026-12-07)
- Floods now leave silt. In a wet year, where the flood water spreads and stands still beside a river, it drops a skin
  of new soil: the plain beside the river slowly builds up, and lakes fed by a river slowly fill. Watch the **Soil**
  sheet after a wet year. The river itself runs too fast to drop any.

## v0.2.20 (2026-12-07)
- Fix: pressing Enter on a button (or on Continue in the menu) no longer skips the first hint, "hold a finger on the
  map", before you have shaped any land.
- Fix: woods no longer grow up to a year younger each time the game is reloaded; tree ages now keep to the nearest year.

## v0.2.19 (2026-12-07)
- Rock is harder than soil. Rivers still cut quickly through soil, but once they reach the rock beneath they wear it
  only a quarter as fast, so river beds settle and the valley keeps its shape for centuries instead of sinking.

## v0.2.18 (2026-12-07)
- Woods now live on their own. A grown wood seeds the bare soil around it, its edge creeping about a cell every ten
  years; after 120 years old trees fall in patches and young ones fill the gaps, so an old wood renews itself.
- Fallen trees lie as deadwood and slowly rot into new soil: an old forest thickens the ground it stands on.
- A new **Forest** sheet (button beside Soil, or F): young, grown and old woods in three greens, deadwood hatched brown,
  bare rock grey. Plant on it and the saplings show at once.

## v0.2.17 (2026-12-07)
- Forests. A new **Plant** tool (button beside Lower, or P): hold it on the map to plant saplings. They take on soil
  only; the brush ring turns dashed over bare rock and water, where nothing will grow.
- Small tree marks show the woods on the map, thickening over the decades as the saplings close their canopy (about 30
  years on deep soil, slower on thin or dry ground). Roots hold the soil, so a wooded slope keeps it while the bare
  slope beside it washes to rock (watch on the **Soil** sheet), and shade keeps the forest floor damp.
- A lake that rises over a wood drowns it within a few years. Your saved valley carries over, with no trees yet.

## v0.2.16 (2026-12-07)
- A **Menu** (button, or M or Esc). It pauses the valley while open and shows **Continue** and **New valley**.
- **New valley** starts over: it asks once ("will be gone"), then draws a fresh valley with a new survey number. Your
  hints and controls stay as they were. On a phone the Menu button sits beside 10×; on a wide screen, by the title.
- A shared link to another valley now asks before it replaces yours, instead of quietly taking its place.

## v0.2.15 (2026-12-07)
- Nothing new to play yet: this release plans what comes next. A small **Menu** with **New valley**, so you can start
  over on a fresh valley (it asks once first), and forests: plant them on bare slopes, watch their roots hold the soil,
  and see them spread, grow old and feed the ground as they fall.

## v0.2.14 (2026-12-07)
- Soil. The land now has a living skin: deep on gentle ground, thin on steep slopes. Rain washes it down any bare
  slope, so over the decades ridges thin to rock and slope feet fill; rivers cut it first and lay it down where they slow.
- A new **Soil** sheet (button, or S): bare rock grey, thin soil pale, deep soil brown, darker where the ground is
  moist. Watch the grey creep along the ridges at 10×: nothing holds the soil yet. Forests are next.
- Your saved valley carries over: its soil is laid on its land the first time it loads.

Older: v0.0.1 to v0.1.13 in `archive/changelog-0.0-0.1.md`.
