// הבנת הנקרא בעברית — פריטים מהבנק (data/hebrew.js). ref: hl1.0 (קטע עם 3 שאלות), hs1.0 (קטע קצר), hn1 (ניסוח מחדש), hf1 (השלמה).
import { makeRng, seedFrom } from '../rng';
import { HE_LONG, HE_SHORT, HE_SAME, HE_FILL } from '../../data/hebrew';

const PASS = Object.fromEntries([...HE_LONG, ...HE_SHORT].map((p) => [p.id, p]));
const LINE = Object.fromEntries([...HE_SAME, ...HE_FILL].map((x) => [x.id, x]));
// כל הפריטים לפי תת־נושא: [{ ref, lv, pid? }] — pid רק לקטע עם 3 שאלות
export const HE_POOL = (() => {
  const pool = {}, add = (sub, x) => { (pool[sub] = pool[sub] || []).push(x); };
  HE_LONG.forEach((p) => p.q.forEach((q, i) => add(q.type, { ref: `${p.id}.${i}`, lv: p.lv, pid: p.id })));
  HE_SHORT.forEach((p) => add(p.q[0].type, { ref: `${p.id}.0`, lv: p.lv }));
  [...HE_SAME, ...HE_FILL].forEach((x) => add(x.sub, { ref: x.id, lv: x.lv }));
  return pool;
})();
export function heItem(ref) {
  if (!ref) return null;
  if (LINE[ref]) return { sub: LINE[ref].sub, lv: LINE[ref].lv, x: LINE[ref] };
  const m = /^(h[ls]\d+)\.(\d)$/.exec(ref), p = m && PASS[m[1]], q = p && p.q[Number(m[2])];
  return q ? { sub: q.type, lv: p.lv, p, x: q } : null;
}
export function hebrewQuestion(seed, sub, ref, lv = 1) {
  const r0 = makeRng(seedFrom('he-pick', seed)), s = HE_POOL[sub] ? sub : r0.pick(Object.keys(HE_POOL));
  const best = Math.min(...HE_POOL[s].map((x) => Math.abs(x.lv - lv)));
  const at = heItem(ref) ? ref : r0.pick(HE_POOL[s].filter((x) => Math.abs(x.lv - lv) === best)).ref;
  const it = heItem(at), order = makeRng(seedFrom('he-order', seed)).shuffle([0, 1, 2, 3]);
  const base = { topic: 'hebrew', sub: it.sub, seed, ref: at, itemLv: it.lv, options: order.map((k) => it.x.o[k]), answer: order.indexOf(0), explain: it.x.e };
  if (it.p) return { ...base, kind: 'heread', prompt: 'קרא את הקטע וענה', passage: { id: it.p.id, t: it.p.t, p: it.p.p }, question: it.x.s };
  return it.sub === 'hSame'
    ? { ...base, kind: 'heline', prompt: 'איזה משפט הכי קרוב במשמעות?', sentence: it.x.s }
    : { ...base, kind: 'heline', prompt: 'איזה צמד מילים משלים את המשפט?', sentence: it.x.s };
}
