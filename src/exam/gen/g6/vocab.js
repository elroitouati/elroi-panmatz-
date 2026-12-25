// אוצר מילים — רמות 2 ו־3 אמיתיות (קודם ההבדל היחיד היה מאיזו שכבה המילה).
//  רמה 1: מסיחים אקראיים מאותה שכבה.
//  רמה 2: כל התשובות באותה צורה (כולן פעלים, כולן ביטויים…) ובאורך דומה — אי אפשר לפסול לפי הצורה.
//  רמה 3: המסיחים הם הפירושים של מילים שנשמעות דומה (נחוש / נואש / חשוש), ולעיתים קרובות השאלה הפוכה.
// ref = מזהה המילה + '~'. כך שאלה ישנה (בלי ~) נבנית בדיוק כמו שהייתה.
import { makeRng, withDistractors } from '../rng';
import { WORDS } from '../../data/words';
import { closeMeaning } from '../meaning';

const TIER_SUB = { A: 'tierA', B: 'tierB', P: 'phrases', C: 'tierC' };
const HE = WORDS.filter((w) => w.tier !== 'E');
const BY = Object.fromEntries(HE.map((w) => [w.id, w]));
// צורה: ביטוי / שם פועל / פועל או תואר — לפי המילה והפירוש יחד ("נצחי" = "לתמיד" אינו פועל)
const NOT_VERB = ['לפיכך', 'לגלגני']; // מתחילות ב־ל׳ (וגם הפירוש), אבל אינן שם פועל
export const form = (w) => (w.w.includes(' ') ? 'phrase' : /^ל[א-ת]{2,}/.test(w.w) && /^(לא )?ל[א-ת]{2,}/.test(w.m) && !NOT_VERB.includes(w.w) ? 'inf' : 'word');
const fin = (s) => s.replace(/[ךםןףץ]/g, (c) => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }[c]));
const core = (s) => fin(s).replace(/^ל(?=.{3})/, '').replace(/^הת(?=.{3})/, '').replace(/[^א-ת]/g, '');
// דמיון בצליל: כמה צמדי אותיות משותפים, ועוד בונוס על אותיות משותפות לפי הסדר
export function near(a, b) {
  const x = core(a), y = core(b), pairs = (s) => new Set(Array.from({ length: s.length - 1 }, (_, i) => s.slice(i, i + 2)));
  const p = pairs(x), q = pairs(y); let c = 0; p.forEach((k) => { if (q.has(k)) c++; });
  let i = 0, l = 0; for (const ch of y) { const j = x.indexOf(ch, i); if (j >= 0) { l++; i = j + 1; } }
  return (2 * c) / Math.max(1, p.size + q.size) + l / Math.max(x.length, y.length);
}
export const vocabId = (ref) => String(ref || '').replace(/~$/, '');

export function vocab6(seed, ref, lv) {
  const r = makeRng(seed), w = BY[vocabId(ref)] || HE[0], f = form(w);
  const pool = HE.filter((x) => x.id !== w.id && x.w !== w.w && !closeMeaning(w, x));
  let same = pool.filter((x) => form(x) === f);
  if (same.length < 12) same = pool;
  let ds;
  if (lv >= 3) {
    const top = same.map((x) => ({ x, s: near(w.w, x.w) + r.next() * 0.12 })).sort((a, b) => b.s - a.s).slice(0, 7).map((y) => y.x);
    ds = r.shuffle(top.slice(0, 5)).concat(top.slice(5));
  } else {
    const len = same.filter((x) => Math.abs(x.m.length - w.m.length) <= 8);
    ds = r.shuffle(len.length >= 10 ? len : same).slice(0, 12);
  }
  const base = { topic: 'vocab', sub: TIER_SUB[w.tier], seed, wordId: w.id, explain: `${w.w} — ${w.m}. ${w.s}${lv >= 3 ? ` (מסיחים: ${ds.slice(0, 3).map((x) => `${x.w} — ${x.m}`).join('; ')})` : ''}` };
  if (r.chance(lv >= 3 ? 0.5 : 0.35)) {
    const { options, answer } = withDistractors(r, w.w, ds.map((x) => x.w), String);
    return { ...base, kind: 'text', prompt: `איזו מילה פירושה "${w.m}"?`, options, answer };
  }
  const { options, answer } = withDistractors(r, w.m, ds.map((x) => x.m), String);
  return { ...base, kind: 'word', prompt: 'מה פירוש המילה?', word: w.w, options, answer };
}
