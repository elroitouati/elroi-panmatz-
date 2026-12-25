// ============================================================================
//  שאלות אנגלית מתוך הבנק (data/english.js) — לא מחולל אקראי.
//  ref = מזהה פריט קבוע: g### (דקדוק), c## (מילה בהקשר), p##.i (שאלה i על קטע), t###.0 (קטע קצרצר עם שאלה אחת).
//  בלי ref: בוחרים פריט לפי זרע, תת־נושא ורמה (סימולציה, תרגול נושא).
//  סדר התשובות נקבע לפי הזרע בלבד — כך שחזור ממחברת הטעויות זהה למקור.
// ============================================================================
import { makeRng, seedFrom } from './rng';
import { EN_GRAMMAR, EN_PASSAGES, EN_CONTEXT, EN_MINI, EN_RETIRED } from '../data/english';

export const EN_READ = ['rMain', 'rDetail', 'rInfer', 'rPurpose'];
export const EN_GRAMMAR_SUBS = ['gPres', 'gPast', 'gPastCont', 'gPerf', 'gFut', 'gComp', 'gPrep', 'gArt', 'gConn', 'gRel', 'gModal', 'gPass', 'gWord'];

const G = Object.fromEntries(EN_GRAMMAR.map((g) => [g.id, g]));
const P = Object.fromEntries([...EN_PASSAGES, ...EN_MINI].map((p) => [p.id, p]));
const C = Object.fromEntries(EN_CONTEXT.map((c) => [c.id, c]));

// כל הפריטים לפי תת־נושא: [{ ref, lv, pid? (קטע עם 3 שאלות), til? (בסגנון המבחן), mini? }]. בלי הכפולים שיצאו מהסבב
export const EN_POOL = (() => {
  const pool = {};
  const add = (sub, x) => { if (EN_RETIRED.has(x.ref) || EN_RETIRED.has(x.pid)) return; (pool[sub] = pool[sub] || []).push(x); };
  EN_GRAMMAR.forEach((g) => add(g.sub, { ref: g.id, lv: g.lv }));
  EN_PASSAGES.forEach((p) => p.q.forEach((q, i) => add(q.type, { ref: `${p.id}.${i}`, lv: p.lv, pid: p.id, til: !!p.til })));
  EN_MINI.forEach((p) => add(p.q[0].type, { ref: `${p.id}.0`, lv: p.lv, mini: true }));
  EN_CONTEXT.forEach((c) => add('ctx', { ref: c.id, lv: c.lv }));
  return pool;
})();

export function enItem(ref) {
  if (!ref) return null;
  if (G[ref]) return { kind: 'g', sub: G[ref].sub, lv: G[ref].lv, g: G[ref] };
  if (C[ref]) return { kind: 'c', sub: 'ctx', lv: C[ref].lv, c: C[ref] };
  const m = /^([pt]\d+)\.(\d)$/.exec(ref);
  if (m && P[m[1]] && P[m[1]].q[Number(m[2])]) {
    const p = P[m[1]], q = p.q[Number(m[2])];
    return { kind: 'r', sub: q.type, lv: p.lv, p, q };
  }
  return null;
}
export const enPassage = (pid) => P[pid] || null;
// המשפט בקטע שמוכיח את התשובה: מחפשים בהסבר ציטוט באנגלית (שתי מילים לפחות) שנמצא בקטע. אין — null
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
export function proofOf(p, e) {
  const quotes = String(e || '').split(/[\u05d0-\u05ea\u05be]+|\.\.\.|=|:/).map(plain).filter((x) => x.split(' ').length >= 2);
  const sents = String(p || '').match(/[^.!?]+[.!?]+["']?\s*/g) || [];
  const hit = sents.filter((x) => quotes.some((q) => plain(x).includes(q)));
  return hit.length ? hit.slice(0, 2).map((x) => x.trim()) : null;
}

// בחירת פריט לפי זרע: הרמה המבוקשת, ואם אין — הקרובה אליה
function pickRef(seed, sub, lv) {
  const r = makeRng(seedFrom('en-pick', seed));
  const s = sub && EN_POOL[sub] ? sub : r.pick([...EN_GRAMMAR_SUBS, ...EN_GRAMMAR_SUBS, 'rMain', 'rDetail', 'rInfer', 'ctx']);
  const pool = EN_POOL[s];
  const want = lv || 2;
  const best = Math.min(...pool.map((x) => Math.abs(x.lv - want)));
  return r.pick(pool.filter((x) => Math.abs(x.lv - want) === best)).ref;
}

export function englishQuestion(seed, sub, ref, lv) {
  const it = enItem(ref) || enItem(pickRef(seed, sub, lv));
  const r = makeRng(seedFrom('en-order', seed));
  const order = r.shuffle([0, 1, 2, 3]);
  const opts = (list) => order.map((k) => list[k]);
  const answer = order.indexOf(0);
  const base = { topic: 'english', sub: it.sub, seed, itemLv: it.lv, answer };
  if (it.kind === 'g') {
    return { ...base, ref: it.g.id, kind: 'en', prompt: 'השלם את המשפט', sentence: it.g.s, options: opts(it.g.o), explain: it.g.e };
  }
  if (it.kind === 'c') {
    return { ...base, ref: it.c.id, kind: 'enctx', prompt: 'מה פירוש המילה המודגשת במשפט?', sentence: it.c.s, word: it.c.w, options: opts(it.c.o),
      explain: `${it.c.w} = ${it.c.o[0]}. ${it.c.s}` };
  }
  const i = it.p.q.indexOf(it.q);
  return { ...base, ref: `${it.p.id}.${i}`, kind: 'enread', prompt: 'הבנת הנקרא', question: it.q.s, passage: { id: it.p.id, t: it.p.t, p: it.p.p }, proof: proofOf(it.p.p, it.q.e),
    options: opts(it.q.o), explain: it.q.e };
}
