// אוצר מילים ואנלוגיות — רמות 4 ו־5.
//  מילים 4: ארבעה צמדים של מילה ופירוש, ורק אחד נכון.   מילים 5: שלושה צמדים נכונים ואחד שגוי — צריך לדעת את כולן.
//  אנלוגיות 4: שלושה זוגות באותו קשר ואחד חורג.   אנלוגיות 5: שני זוגות נתונים, ומחפשים שני זוגות עם אותם קשרים ובאותו סדר.
import { makeRng } from '../rng';
import { WORDS } from '../../data/words';
import { closeMeaning } from '../meaning';
import { form, near } from '../g6/vocab';
import { PAIR_GROUPS_6, clash } from '../../data/analogyPairs';

const TIER = { A: 'tierA', B: 'tierB', P: 'phrases', C: 'tierC' };
const HE = WORDS.filter((w) => w.tier !== 'E'), BY = Object.fromEntries(HE.map((w) => [w.id, w]));

export function vocab7(seed, id, lv) {
  const r = makeRng(seed), w = BY[id] || HE[0], f = form(w);
  const same = HE.filter((x) => x.id !== w.id && form(x) === f);
  // לכל מילה: פירוש של מילה אחרת, שנשמעת דומה אבל המשמעות שלה רחוקה
  const lie = (x) => r.pick(same.concat(w).filter((y) => y.id !== x.id && y.m !== x.m && !closeMeaning(x, y)).map((y) => [y, near(x.w, y.w) + r.next() * 0.25]).sort((a, b) => b[1] - a[1]).slice(0, 6))[0];
  const three = [];
  for (const x of r.shuffle(same.filter((y) => y.tier === w.tier)).concat(r.shuffle(same))) { if (three.length === 3) break; if (!three.some((y) => y.id === x.id || y.w === x.w)) three.push(x); }
  const line = (x, y) => `${x.w} — ${y.m}`;
  const rows = [[w, lv === 4 ? w : lie(w)], ...three.map((x) => [x, lv === 4 ? lie(x) : x])], opts = r.shuffle(rows.map(([x, y], i) => ({ t: line(x, y), i })));
  const all = [w, ...three].map((x) => line(x, x)).join('; ');
  return { topic: 'vocab', sub: TIER[w.tier], seed, wordId: w.id, kind: 'text', whole: true, prompt: lv === 4 ? 'באיזו שורה הפירוש מתאים למילה?' : 'באיזו שורה הפירוש לא מתאים למילה?',
    options: opts.map((o) => o.t), answer: opts.findIndex((o) => o.i === 0), explain: `הפירושים הנכונים: ${all}.` };
}

const GROUPS = Object.values(PAIR_GROUPS_6), fmt = (p) => p.join(' : ');
const has = (g, p) => g.pairs.some((x) => x[0] === p[0] && x[1] === p[1]) || (g.sym && g.pairs.some((x) => x[0] === p[1] && x[1] === p[0]));
export function analogies7(seed, sub, lv) {
  const r = makeRng(seed), mine = GROUPS.filter((g) => g.sub === sub), pool = mine.length ? mine : GROUPS;
  let k = r.int(0, pool.reduce((s, g) => s + g.pairs.length, 0) - 1), g = pool[0];
  for (const x of pool) { if (k < x.pairs.length) { g = x; break; } k -= x.pairs.length; }
  const far = GROUPS.filter((x) => !clash(g.id, x.id)), nearG = far.filter((x) => g.near.includes(x.id)), pick = (list) => r.pick(list.length ? list : far);
  const base = { topic: 'analogies', sub: g.sub, seed, group: g.id, whole: true, kind: 'text' };
  if (lv === 4) {
    const three = r.sample(g.pairs, 3), words = new Set(three.flat());
    // החורג: אותו קשר בסדר הפוך, או זוג שחולק מילה, או קשר דומה
    const linked = r.shuffle(far.flatMap((x) => x.pairs)).filter((p) => p.some((x) => words.has(x))), rev = g.sym ? null : [...r.pick(g.pairs.filter((x) => !three.includes(x)))].reverse();
    const odd = [rev, linked[0], r.pick(pick(nearG).pairs)].filter((p) => p && !has(g, p)), o = r.pick(odd), kind = o === rev ? 'אותו קשר, אבל הסדר הפוך' : 'הקשר אחר';
    const opts = r.shuffle([o, ...three]);
    return { ...base, prompt: 'בשלושה מהזוגות יש אותו קשר, ובאותו סדר. איזה זוג חורג?', options: opts.map(fmt), answer: opts.indexOf(o), explain: `הקשר בשלושת הזוגות: ${g.rel}. החורג: "${fmt(o)}" — ${kind}.` };
  }
  const h = pick(nearG), [a1, a2, a3] = r.sample(g.pairs, 3), [b1, b2, b3] = r.sample(h.pairs, 3), third = pick(far.filter((x) => x.id !== h.id && !clash(x.id, h.id)));
  const flip = (p) => [...p].reverse(), two = (x, y) => `${fmt(x)}  |  ${fmt(y)}`, good = two(a2, b2);
  const bad = r.shuffle([two(b3, a3), g.sym ? two(a3, r.pick(third.pairs)) : two(flip(a3), b3), h.sym ? two(r.pick(third.pairs), b3) : two(a3, flip(b3)), two(a2, a3)]).slice(0, 3);
  const opts = r.shuffle([good, ...bad]);
  return { ...base, group2: h.id, prompt: `נתונים שני זוגות: ${two(a1, b1)}\nבאיזו שורה יש שני זוגות עם אותם קשרים, באותו סדר?`, options: opts, answer: opts.indexOf(good), explain: `הזוג הראשון: ${g.rel}. השני: ${h.rel}. רק ב"${good}" שני הקשרים מופיעים, ובאותו סדר.` };
}
