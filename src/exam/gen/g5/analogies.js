// אנלוגיות — מחולל. זוג נתון וזוג תשובה נבחרים מאותה קבוצת קשר (data/analogyPairs.js), והמסיחים:
//  • זוג מאותו קשר בסדר הפוך — המלכודת הקלאסית.
//  • זוג שחולק מילה עם השאלה, אבל בקשר אחר.
//  • זוגות מקבוצות קשר אחרות (ברמות הגבוהות — קבוצות דומות יותר), אף פעם לא מקבוצה "מתנגשת".
import { makeRng, withDistractors } from '../rng';
import { PAIR_GROUPS, clash } from '../../data/analogyPairs';

const GROUPS = Object.values(PAIR_GROUPS);
const fmt = (p) => p.join(' : ');

export function analogies5(seed, sub, lv) {
  return build(seed, sub, lv, GROUPS);
}

// GROUPS = מאגר הזוגות (מהדורה 6 מעבירה מאגר גדול יותר)
export function build(seed, sub, lv, GROUPS) {
  const r = makeRng(seed);
  const mine = GROUPS.filter((g) => g.sub === sub);
  const pool = mine.length ? mine : GROUPS;
  // קבוצה גדולה נבחרת יותר — כך שכל זוג מופיע בערך באותה תדירות
  let k = r.int(0, pool.reduce((s, g) => s + g.pairs.length, 0) - 1), g = pool[0];
  for (const x of pool) { if (k < x.pairs.length) { g = x; break; } k -= x.pairs.length; }
  const [stem, right] = r.sample(g.pairs, 2);
  const words = new Set([...stem, ...right]);
  const inGroup = new Set(g.pairs.map(fmt));
  const others = GROUPS.filter((x) => !clash(g.id, x.id));
  const near = others.filter((x) => g.near.includes(x.id)), far = others.filter((x) => !g.near.includes(x.id));
  const all = (list) => r.shuffle(list.flatMap((x) => x.pairs)).filter((p) => !inGroup.has(fmt(p)));
  const wrong = [];
  const add = (p) => { if (p && !wrong.some((w) => fmt(w) === fmt(p)) && !wrong.some((w) => w[0] === p[0] && w[1] === p[1])) wrong.push(p); };
  if (!g.sym && r.chance(lv === 1 ? 0.45 : 0.75)) { const p = r.pick(g.pairs.filter((x) => x !== stem && x !== right)); add([p[1], p[0]]); }
  const linked = all(others).filter((p) => p.some((w) => words.has(w)));
  if (linked.length && r.chance(lv === 1 ? 0.5 : 0.9)) add(linked[0]);
  const rest = lv === 1 ? [all(near)[0], ...all([...near, ...far])].filter(Boolean) : lv === 2 ? [...all(near).slice(0, 2), ...all(far)] : [...all(near), ...all(far)];
  for (const p of rest) { if (wrong.length >= 3) break; add(p); }
  const { options, answer } = withDistractors(r, right, wrong, fmt);
  return {
    topic: 'analogies', sub: g.sub, seed, kind: 'analogy', prompt: 'איזה זוג מילים מקביל לזוג הנתון?', pair: fmt(stem),
    options: options.map(fmt), answer, group: g.id,
    explain: `הקשר: ${g.rel}. ${fmt(stem)} — כמו ${fmt(right)}.`,
  };
}
