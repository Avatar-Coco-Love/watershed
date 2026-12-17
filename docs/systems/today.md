# Today's valley: one survey sheet a day that everyone shares

Status: **Proposed** (Build 102, D-278, D-282). Code: `src/ui/today.js` (pure), `src/ui/menu.js`; tests:
`tests/today.test.cjs`. No goals, no story, no new names: it is an ordinary valley everyone starts from the same sheet.

## What the player sees
- Menu → **Today's valley** (under New valley; full plate width, 48 px tall, like every menu button).
- It asks first, as New valley does: "Start today's valley (17 December), survey sheet No. 32225? Survey sheet No. 5
  (Year 31) will be gone." **Keep this one** (focused) goes back to the menu; **Today's valley** starts it.
- It starts like New valley (`?seed=N&new=1`): Spring of Year 1, 1×, saved at once, the address tidied.
- On today's sheet the menu line reads "Survey sheet No. N · Year Y · Today's valley" and the button steps aside.
- Touch, mouse, and keys (Tab to it, Enter or Space; Esc or M from its confirm goes back to it).

## § the date → seed mapping (pure, tested)
- The day is the **UTC** date: whole days since 1970-01-01 00:00 UTC, `Math.floor(ms / 86400000)`. A time in
  milliseconds carries no time zone, so every player on Earth has the same sheet at the same moment; it changes at
  00:00 UTC (09:00 in Tokyo, 16:00 the day before in Los Angeles). Shared question Q-046 (local midnight instead).
- The sheet: `hash32(1201, day) % NEW_SEED_MAX + 1` (1201: its own salt, no sim draw uses it), so 1 to 99 999, like
  New valley's. 17 December 2026 is sheet No. 32225 (pinned by a test).
- The date on the confirm is the UTC date, English month names ("17 December").
- The day is read each time the menu shows a step, so a menu left open past midnight UTC asks for the new day's sheet.

## § saves
One save, as now (D-205): Today's valley replaces it after the confirm. Shared question Q-047 (its own save beside
the valley you have). A shared `?seed=N` link still works for any sheet, today's included.

## § later (not built)
A daily goal, a story line or a name for the day's valley are the owner's (Q-004); none is invented here.
