// Goals (Build 111, docs/systems/scenarios.md § checking, D-292): the machinery a scenario's goals run on. Pure: no DOM,
// no randomness, and no goal of its own (the owner writes those, Q-004). Look at the valley once a season:
//   state = makeGoals(goals); state = stepGoals(goals, state, readings, goalYear(clock.seasons)); goalsDone(goals, state)
// A goal is data: { kind: 'reach' | 'hold' | 'keep', reading, op: '>=' | '<=', value, span (hold: years), by (reach, hold: optional year) }.
// `readings` is a plain { name: number }; one that is missing or not a finite number makes its goal wait.

// § year: the year with its season as quarters (Year 3's autumn is 3.5), so a Hold is timed to the season.
export const goalYear = seasons => 1 + Math.floor(seasons + 1e-9) / 4;

// § state: one plain object a goal, safe in JSON. ticked, broken: the whole year it happened, or null. held: years a Hold
// has held. seen: the year of the last look that found a Hold met, or null. begun: a Keep has been met once. late: `by`
// passed before the goal ticked.
const fresh = () => ({ ticked: null, broken: null, held: 0, seen: null, begun: false, late: false });
export function makeGoals(goals) {
  goals.forEach((g, i) => { const bad = goalFault(g); if (bad) throw new Error(`goal ${i + 1}: ${bad}`); });
  return goals.map(fresh);
}
// What is wrong with a goal's data, or '' (a slip in a scenario must fail its test, not wait for ever in play).
export function goalFault(g) {
  if (!['reach', 'hold', 'keep'].includes(g.kind)) return `unknown kind ${g.kind}`;
  if (typeof g.reading !== 'string' || !g.reading) return 'no reading';
  if (g.op !== '>=' && g.op !== '<=') return `unknown op ${g.op}`;
  if (!Number.isFinite(g.value)) return 'value is not a number';
  if (g.kind === 'hold' ? !(Number.isFinite(g.span) && g.span > 0) : g.span !== undefined) return 'a hold, and only a hold, has a span above 0';
  if (g.by !== undefined && (g.kind === 'keep' || !Number.isInteger(g.by))) return 'by is a whole year, on a reach or a hold';
  return '';
}

// § step: the state after one look; the one passed in is left as it was. A year that is not a number changes nothing.
export function stepGoals(goals, state, readings, year) {
  return goals.map((g, i) => {
    const s = { ...fresh(), ...state[i] };
    if (!Number.isFinite(year) || s.ticked !== null || s.broken !== null) return s;
    if (g.by !== undefined && Math.floor(year) > g.by) s.late = true; // all of year `by` still counts; a late goal can still tick
    const v = readings[g.reading], now = Math.floor(year);
    if (!Number.isFinite(v)) { s.seen = null; return s; } // waits: a Hold's bar stays, and this time does not count
    const met = g.op === '>=' ? v >= g.value : v <= g.value;
    if (g.kind === 'reach') { if (met) s.ticked = now; }
    else if (g.kind === 'keep') { if (met) s.begun = true; else if (s.begun) s.broken = now; }
    else if (!met) { s.held = 0; s.seen = null; }
    else {
      // Time between two looks that both found it met, so a repeated look adds nothing and a skipped one loses nothing.
      if (s.seen !== null) s.held += Math.max(0, year - s.seen);
      s.seen = s.seen === null ? year : Math.max(s.seen, year);
      if (s.held >= g.span - 1e-9) { s.held = g.span; s.ticked = now; }
    }
    return s;
  });
}

// § done: { done, broken }: done once every Reach and Hold has ticked and every Keep has begun; broken: the places in the
// list of the Keeps that broke (they mark the end, they do not stop it, D-252). No goals (a free valley) is never done.
export function goalsDone(goals, state) {
  const at = i => state[i] || fresh();
  return { done: goals.length > 0 && goals.every((g, i) => g.kind === 'keep' ? at(i).begun : at(i).ticked !== null),
    broken: goals.map((g, i) => i).filter(i => at(i).broken !== null) };
}
