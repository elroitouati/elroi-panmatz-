// אנלוגיות — מהדורה 6: מאגר זוגות גדול יותר (לפחות 40 זוגות לכל סוג), ושלוש רמות אמיתיות.
//  רמה 1: מסיחים מעורבים (המחולל של מהדורה 5).
//  רמה 2: מלכודת אחת (סדר הפוך או מילה משותפת), מסיח אחד מקשר דומה ואחד רחוק.
//  רמה 3: כל המסיחים מלכודות — גם סדר הפוך, גם זוג שחולק מילה עם השאלה, וגם קשר דומה.
import { build } from '../g5/analogies';
import { makeRng, withDistractors } from '../rng';
import { PAIR_GROUPS_6, clash } from '../../data/analogyPairs';

const GROUPS = Object.values(PAIR_GROUPS_6);
const fmt = (p) => p.join(' : ');

export function analogies6(seed, sub, lv) {
  if (lv < 2) return build(seed, sub, lv, GROUPS);
  const r = makeRng(seed), mine = GROUPS.filter((g) => g.sub === sub), pool = mine.length ? mine : GROUPS;
  let k = r.int(0, pool.reduce((s, g) => s + g.pairs.length, 0) - 1), g = pool[0];
  for (const x of pool) { if (k < x.pairs.length) { g = x; break; } k -= x.pairs.length; }
  const others = GROUPS.filter((x) => !clash(g.id, x.id)), inGroup = new Set(g.pairs.map(fmt));
  const flat = (list) => r.shuffle(list.flatMap((x) => x.pairs)).filter((p) => !inGroup.has(fmt(p)));
  const linkedTo = (a, b) => { const w = new Set([...a, ...b]); return flat(others).filter((p) => p.some((x) => w.has(x))); };
  let [stem, right] = r.sample(g.pairs, 2);
  // ברמה 3 מעדיפים שאלה שיש לה זוג שחולק מילה
  for (let t = 0; lv === 3 && t < 12 && !linkedTo(stem, right).length; t++) [stem, right] = r.sample(g.pairs, 2);
  const linked = linkedTo(stem, right), rev = g.sym ? [] : r.shuffle(g.pairs.filter((x) => x !== stem && x !== right)).map((p) => [p[1], p[0]]);
  const near = flat(others.filter((x) => g.near.includes(x.id))), far = flat(others.filter((x) => !g.near.includes(x.id)));
  const plan = lv === 3 ? [linked[0], rev[0], linked[1], near[0], near[1], near[2], ...far]
    : [r.chance(0.5) ? rev[0] || linked[0] : linked[0] || rev[0], near[0], ...far];
  const wrong = [];
  for (const p of plan) { if (wrong.length >= 3) break; if (p && !wrong.some((w) => fmt(w) === fmt(p) || w[0] === p[0] && w[1] === p[1])) wrong.push(p); }
  const { options, answer } = withDistractors(r, right, wrong, fmt);
  return { topic: 'analogies', sub: g.sub, seed, kind: 'analogy', prompt: 'איזה זוג מילים מקביל לזוג הנתון?', pair: fmt(stem), options: options.map(fmt), answer, group: g.id,
    explain: `הקשר: ${g.rel}. ${fmt(stem)} — כמו ${fmt(right)}.` };
}
