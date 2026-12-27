// ============================================================================
//  ארבעת הנושאים שנוספו אחרי מבחן הדוגמה של 25.12: הבנת הנקרא בעברית, זריזות ודיוק,
//  תפיסה מרחבית והבנת הוראות.
//  • כל יום לימוד רגיל: משימה אחת של 13 שאלות (~10 דק׳). עברית מקבלת הכי הרבה, כי היא הייתה החלשה.
//  • הבדיקה השבועית: 8 שאלות. הסימולציה: פרק לכל נושא (topics.js).
//  • רמות 1–3 לפי levelFor, עם שאלות ברמה 1 מעורבבות כשהרמה גבוהה, ובשבוע האחרון בעיקר רמת המבחן.
// ============================================================================
import { X_TOPICS, X_FROM, X_DAILY } from '../topics';
import { HE_POOL } from '../gen/extra/hebrew';
import { makeRng, seedFrom } from '../gen/rng';
import { dayDiff } from './time';

export { X_FROM };
const EXAM = '2027-01-19';
const last = (state, day) => { const n = dayDiff(day, state?.settings?.examDate || EXAM); return n >= 0 && n <= 7; };
// הרמה של שאלה: ברמה גבוהה חלק מהשאלות יורדות לרמה 1. בשבוע האחרון רובן
const mix = (r, level, final) => (level > 1 && r.chance(final ? 0.8 : 0.4) ? 1 : level);

const seenHe = (state) => { const m = new Map(); (state?.attempts || []).forEach((a, i) => { if (a.topic === 'hebrew' && a.ref) m.set(a.ref, i + 1); }); return m; };
const heAsItem = (x, sub, seed) => ({ topic: 'hebrew', sub, seed, ref: x.ref, lv: x.lv });
// פריט שעוד לא הופיע, הכי קרוב לרמה. אם הכול הופיע — הישן ביותר
function pickLine(r, list, lv, seen) {
  const fresh = list.filter((x) => !seen.has(x.ref));
  if (!fresh.length) return [...list].sort((a, b) => seen.get(a.ref) - seen.get(b.ref))[0];
  const best = Math.min(...fresh.map((x) => Math.abs(x.lv - lv)));
  return r.pick(fresh.filter((x) => Math.abs(x.lv - lv) === best));
}
const RD = ['hDetail', 'hInfer', 'hMain'];
const longs = () => { const by = {}; for (const s of RD) for (const x of HE_POOL[s]) if (x.pid) (by[x.pid] = by[x.pid] || []).push({ ...x, sub: s }); return Object.values(by).map((q) => q.sort((a, b) => (a.ref < b.ref ? -1 : 1))); };
const shorts = () => RD.flatMap((s) => HE_POOL[s].filter((x) => !x.pid).map((x) => ({ ...x, sub: s })));
const lineOf = (s) => HE_POOL[s].map((x) => ({ ...x, sub: s }));

// n שאלות עברית: long = קטע עם 3 שאלות, והשאר קטעים קצרים, ניסוח מחדש והשלמה לסירוגין
export function hebrewItems(state, r, key, n, lv, long, seen = seenHe(state)) {
  const out = [], add = (x) => { seen.set(x.ref, 1e15); out.push(heAsItem(x, x.sub, seedFrom('he', key, out.length))); };
  if (long && n >= 3) {
    const all = longs(), open = all.filter((q) => !q.some((x) => seen.has(x.ref)));
    const list = open.length ? open : all, best = Math.min(...list.map((q) => Math.abs(q[0].lv - lv)));
    r.pick(list.filter((q) => Math.abs(q[0].lv - lv) === best)).forEach(add);
  }
  const kinds = long ? [lineOf('hSame'), lineOf('hFill'), shorts()] : [shorts(), lineOf('hSame'), shorts(), lineOf('hFill')], at = r.int(0, long ? 1 : 0);
  for (let i = 0; out.length < n; i++) add(pickLine(r, kinds[(at + i) % kinds.length], lv, seen));
  return out;
}

// סוגי השאלות בנושא, החלש קודם (accOf: דיוק בתת־נושא, או null כשעוד לא תורגל)
const subsBy = (r, t, accOf) => t.subs.map(([id]) => ({ id, p: 1 - (accOf(t.id, id) ?? 0.4) + r.next() * 0.35 })).sort((a, b) => b.p - a.p).map((x) => x.id);
const T = Object.fromEntries(X_TOPICS.map((t) => [t.id, t]));
function genItems(r, key, id, n, level, final, accOf) {
  const subs = subsBy(r, T[id], accOf);
  return Array.from({ length: n }, (_, i) => ({ topic: id, sub: subs[i % subs.length], seed: seedFrom('x', key, id, i), lv: mix(r, level, final) }));
}

// כמה שאלות מכל נושא: 4 עברית, 4 זריזות, 3 מרחבית, 2 הוראות. הנושא הכי חלש (מ־8 שאלות) מקבל עוד אחת מהחזק ביותר
const BASE = { hebrew: 4, speed: 4, spatial: 3, instr: 2 };
export const X_COUNT = Object.values(BASE).reduce((a, x) => a + x, 0), X_MIN = 10;
export function extraSplit(accTopic) {
  const n = { ...BASE }, known = X_TOPICS.map((t) => ({ id: t.id, ...accTopic(t.id) })).filter((x) => x.n >= 8).sort((a, b) => a.acc - b.acc);
  if (known.length >= 2) { const lo = known[0], hi = known[known.length - 1]; if (hi.acc - lo.acc >= 0.1 && n[hi.id] > 1) { n[lo.id]++; n[hi.id]--; } }
  return n;
}
// tools = { level(topic), acc(topic, sub), topicAcc(topic) } — מגיעים מ-brain.js, כדי שהקובץ הזה לא ייבא אותו בחזרה
export function buildExtraDaily(state, day, tools) {
  const r = makeRng(seedFrom('x-daily', day)), final = last(state, day), n = extraSplit(tools.topicAcc), turn = Math.abs(dayDiff(X_FROM, day));
  const he = hebrewItems(state, r, `d${day}`, n.hebrew, mix(r, tools.level('hebrew'), final), turn % 3 !== 2);
  return [...he, ...['speed', 'spatial', 'instr'].flatMap((id) => genItems(r, `d${day}`, id, n[id], tools.level(id), final, tools.acc))];
}
// 8 שאלות לבדיקה השבועית, ברמת המבחן: קטע עם 3 שאלות, 2 זריזות, 2 מרחבית, הוראה אחת
export function buildExtraBlock(state, day, tools) {
  const r = makeRng(seedFrom('x-block', day));
  return [...hebrewItems(state, r, `w${day}`, 3, 1, true), ...genItems(r, `w${day}`, 'speed', 2, 1, false, tools.acc), ...genItems(r, `w${day}`, 'spatial', 2, 1, false, tools.acc), ...genItems(r, `w${day}`, 'instr', 1, 1, false, tools.acc)];
}
// פרק עברית בסימולציה
export const buildHebrewSection = (state, key, n) => hebrewItems(state, makeRng(seedFrom('x-sim', key)), `s${key}`, n, 1, true);
// תוכנית שכבר נשמרה לפני שהנושאים ירדו: מוציאים ממנה את המשימות שלהם, אלא אם כבר נעשו
const X_TASKS = new Set(['extra', ...X_TOPICS.map((t) => `lesson-${t.id}`)]);
export function dropExtra(plan, done = {}) {
  const gone = X_DAILY ? [] : (plan?.tasks || []).filter((t) => X_TASKS.has(String(t.id).split('~')[0]) && !done[t.id]);
  if (!gone.length) return plan;
  return { ...plan, tasks: plan.tasks.filter((t) => !gone.includes(t)), minutes: Math.max(0, (plan.minutes || 0) - gone.reduce((a, t) => a + (t.minutes || 0), 0)) };
}
export function extraTask(state, day) {
  if (!X_DAILY || day < X_FROM || !state.diagnosticDone) return null;
  return { id: 'extra', kind: 'quiz', mode: 'extra', title: 'נושאים נוספים', sub: `${X_COUNT} שאלות · הבנת הנקרא, זריזות, מרחבית, הוראות`, minutes: X_MIN, count: X_COUNT };
}
