// Bend speed's count (tools/meander-run.cjs; Build 93, D-273): the cells a river moved onto since a mask of its old
// course, the fewer of the cells gained and the cells left (a river that only widens or shrinks has not moved), over
// the cells where `ok(i)` (gentle ground). Counted against a FIXED old course this stops growing once the river is a
// full width off it, so a long window reads a steady river as slowing (the cause D-273 found); count it per window.
function movedCells(n, isRiver, was, ok = () => true) {
  let g = 0, l = 0;
  for (let i = 0; i < n; i++) if (ok(i)) { if (isRiver(i) && !was[i]) g++; else if (!isRiver(i) && was[i]) l++; }
  return Math.min(g, l);
}
module.exports = { movedCells };
