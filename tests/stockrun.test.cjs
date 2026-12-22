// The stocked salmon's bots (tools/stock-run.cjs, Build 116) keep working: small valleys, every bot; each tap comes to
// one end, seeds split over processes give the same numbers as one, and the table answers all eight questions.
const { runValley, table, BOTS } = require('../tools/stock-run.cjs');
async function run() {
  const out = [], check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const C = await import('../src/config.js'), go = (seed, bot) => runValley({ seed, bot, size: 64, years: 14 }), all = [];
  for (const seed of [1, 2]) for (const bot of BOTS) all.push(await go(seed, bot));
  const by = b => all.filter(r => r.bot === b), taps = b => by(b).flatMap(r => r.taps);
  check('the bots tap as the spec says', taps('none').length === 0 && taps('novice').length === 20 && taps('keeper').length === 6 && taps('bare').length === 6 && taps('flood').length === 48, BOTS.map(b => `${b} ${taps(b).length}`).join());
  const t = all.flatMap(r => r.taps);
  check('each tap ends at most one way, with its reason', t.every(o => !(o.joined && o.gone) && !!o.gone === !!o.why), JSON.stringify(t.find(o => o.joined && o.gone)));
  const alone = taps('bare').filter(o => o.why === 'bare');
  check('a tap alone in a bare lake is gone in its fifth autumn', C.STOCK_FISH === 20 && alone.length > 0 && Math.min(...alone.map(o => o.gone)) === 5, alone.map(o => o.gone).join());
  check('the lakes of Year 3 are counted once, by `none`', by('none').every(r => r.lakes.length > 0) && by('keeper').every(r => !r.lakes));
  const again = await go(2, 'novice'); check('a valley run alone is the same as among others (seeds can be split)', JSON.stringify(again) === JSON.stringify(all.find(r => r.seed === 2 && r.bot === 'novice')));
  const lines = table(all), mixed = table([...all].reverse()); // merged in any order
  check('the table answers questions 1 to 8, whatever order the parts come in', [1, 2, 3, 4, 5, 6, 7, 8].every(q => lines.some(l => l.startsWith(q + ' '))) && lines.join() === mixed.join(), lines.join(' | '));
  return out;
}
module.exports = { run };
