// What the salmon put in by hand say (Build 118, systems/stocked.md § Build 118). Pure, no DOM. Wording Claude-led; change
// any with one line. Two lines at most at 320 px (tests/stock2.test.cjs, tests/key.test.cjs).
import * as C from '../config.js';

// § news, one an autumn at most (sim/stock.js yearStocks picks it); it waits while anything else holds the plate.
export const STOCK_NEWS = {
  stockBare: 'The salmon you added are dwindling: plant trees along their shore',
  stockSmall: 'The salmon you added are dwindling: their water is too small',
  stockSoon: 'The salmon you added are dwindling: their river needs clean, shaded gravel',
  stockJoined: 'The salmon you added have joined the autumn run',
  stockFull: 'The salmon you added now fill their lake',
  stockFeeds: 'The salmon you added now fill their lake and feed its woods' }; // Build 119: in stockFull's place, where woods are near
// § the reply to a tap: `state` as sim/stock.js stockState says it, `fish` all of them in that water now, `cap` the most it holds.
const FARE = { grows: () => 'This water suits them, they will grow',
  full: cap => `This water is full: it can hold ${cap}`,
  bare: () => 'Plant trees on a quarter of this shore, or half go each year', // STOCK_SHADE
  small: () => 'Too small for them: half go each year. Try a bigger lake',
  run: () => 'Next autumn they run upstream, given clean, shaded gravel' };
FARE.soon = FARE.run;
export const stockedText = (state, fish, cap) => `Salmon added: ${fish > C.STOCK_FISH ? `now ${fish} here` : C.STOCK_FISH}. ${FARE[state](cap)}`;
