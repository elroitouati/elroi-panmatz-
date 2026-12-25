// ============================================================================
//  אנגלית — נושא תשיעי, עם מסלול משלו (לא נוגע בתרגול הפסיכוטכני):
//  • שישי 25.12: אבחון פתיחה — 24 שאלות, בלי שעון גלוי, רמת פתיחה לכל תת־נושא.
//  • מ־26.12 (חוץ משבת): "אנגלית 10 דק׳" — טעויות מאתמול, 6 דקדוק מסתגל,
//    קטע עם 3 שאלות, ואחר כך 5 כרטיסיות. נוסף על התרגול המלא.
//  • בבדיקה השבועית ובסימולציות: בלוק של 8 שאלות.
//  • מוכנות נפרדת לאנגלית. לא מדללת את מוכנות הפסיכוטכני.
// ============================================================================
import { EN_POOL, EN_READ, EN_GRAMMAR_SUBS, enItem } from '../gen/english';
import { EN_TOPIC } from '../topics';
import { makeRng, seedFrom } from '../gen/rng';
import { addDays, dayDiff } from './time';
import { WORDS } from '../data/words';
import { todaysDeck } from './srs';
import { okDaysOf } from './errors';

export const EN_DIAG_DAY = '2026-12-25';
export const EN_DAILY_FROM = '2026-12-26';
export const EN_SUBS = EN_TOPIC.subs.map(([id]) => id);
const EN_SUB_NAME = Object.fromEntries(EN_TOPIC.subs);
export const enSubName = (sub) => EN_SUB_NAME[sub] || '';
export const EN_MAX_LEVEL = 4;
export const EN_LEVEL_NAMES = [null, 'בסיס (A2)', 'A2+', 'B1', 'B1+'];

// זמן יעד לשאלה (שניות): דקדוק ומילים עד 20, קריאה ~50 (כולל קריאת הקטע)
export const enBudget = (sub) => (EN_READ.includes(sub) ? 50000 : 20000);

const enAttempts = (state) => (state.attempts || []).filter((a) => a.topic === 'english' && a.mode !== 'lesson');

export function enDiagSession(state) {
  return (state.sessions || []).filter((s) => s.mode === 'endiag' && s.complete).slice(-1)[0] || null;
}
export const enDiagDone = (state) => !!enDiagSession(state);

// תוצאות האבחון לכל תת־נושא: { n, ok, acc, avgMs, slow }
export function enDiagResult(state) {
  const s = enDiagSession(state);
  if (!s) return null;
  const out = {};
  for (const it of s.items || []) {
    if (!it.sub) continue;
    const x = (out[it.sub] = out[it.sub] || { n: 0, ok: 0, ms: 0 });
    x.n++; if (it.ok) x.ok++; x.ms += it.ms || 0;
  }
  for (const [sub, x] of Object.entries(out)) {
    x.acc = x.n ? x.ok / x.n : 0;
    x.avgMs = x.n ? x.ms / x.n : 0;
    x.slow = x.avgMs > enBudget(sub);
  }
  return out;
}

// רמת פתיחה מהאבחון: מדויק ובזמן → 3, מדויק (80%+) → 2, אחרת → 1. מה שלא נבדק → 2.
export function enStartLevel(res, sub) {
  const x = res?.[sub];
  if (!x) return 2;
  if (x.acc >= 0.8 && !x.slow) return 3;
  if (x.acc >= 0.8) return 2;
  return 1;
}

// רמה נוכחית בתת־נושא: מתחילים מרמת הפתיחה, ואז כמו בשאר הנושאים —
// 4 נכונות ברצף, או 80%+ ב־6 שאלות → עולים; 3 טעויות ברצף או 40%- → יורדים.
export function enLevel(state, sub, res = enDiagResult(state)) {
  let level = enStartLevel(res, sub), win = [];
  for (const a of enAttempts(state)) {
    if (a.sub !== sub || a.mode === 'endiag' || a.lv !== level) continue;
    win.push(a);
    if (win.length > 6) win.shift();
    const last3 = win.slice(-3);
    if (level > 1 && last3.length === 3 && last3.every((x) => !x.ok)) { level--; win = []; continue; }
    const run = win.slice(-4); // 4 נכונות ברצף — עולים. המהירות היא רק אזהרה
    if (level < EN_MAX_LEVEL && run.length === 4 && run.every((x) => x.ok)) { level++; win = []; continue; }
    if (win.length >= 6) {
      const acc = win.filter((x) => x.ok).length / win.length;
      if (level < EN_MAX_LEVEL && acc >= 0.8) { level++; win = []; } else if (level > 1 && acc <= 0.4) { level--; win = []; }
    }
  }
  return level;
}

// הרמה הכללית באנגלית: ממוצע הרמות של כל הסוגים
export function enOverall(state) {
  const res = enDiagResult(state);
  return Math.round(EN_SUBS.reduce((a, s) => a + enLevel(state, s, res), 0) / EN_SUBS.length);
}

// שליטה בתת־נושא (כמו בפסיכוטכני: הנחה של 25% שדועכת עם הנתונים)
export function enSubStats(state, sub) {
  const list = enAttempts(state).filter((a) => a.sub === sub);
  const n = list.length;
  let w = 0, wc = 0;
  for (let i = n - 1, k = 0; i >= 0; i--, k++) {
    const weight = 0.94 ** k * (list[i].mode === 'endiag' || list[i].mode === 'weekly' || list[i].mode === 'sim' ? 1.5 : 1);
    w += weight; if (list[i].ok) wc += weight;
  }
  const K = 144 / (12 + n);
  const mastery = (wc + 0.25 * K) / (w + K);
  const recent = list.slice(-12);
  const acc = recent.length ? recent.filter((a) => a.ok).length / recent.length : null;
  const okMs = recent.filter((a) => a.ok && a.ms).map((a) => a.ms);
  const avgMs = okMs.length ? okMs.reduce((x, y) => x + y, 0) / okMs.length : 0;
  return { n, mastery, acc, avgMs, budget: enBudget(sub), slow: !!avgMs && avgMs > enBudget(sub) };
}

// מוכנות באנגלית = ממוצע השליטה בכל 17 תתי־הנושאים (שלא תורגל = ניחוש)
export function enReadiness(state) {
  const subs = EN_SUBS.map((s) => enSubStats(state, s));
  const value = subs.reduce((a, x) => a + x.mastery * (x.slow ? 0.9 : 1), 0) / subs.length;
  const n = subs.reduce((a, x) => a + x.n, 0);
  return { value, n, covered: subs.filter((x) => x.n >= 3).length, total: subs.length, solid: n >= 80 };
}

// רמה נמוכה באבחון (פחות מ־60%) ← 15 דקות ביום במקום 10, עד שהמוכנות באנגלית עוברת 60%
export function enLow(state) {
  const s = enDiagSession(state);
  if (!s || !s.items?.length) return false;
  return s.items.filter((x) => x.ok).length / s.items.length < 0.6 && enReadiness(state).value < 0.6;
}

// סדר עדיפות: מתחת ל־80% או איטי מהיעד — ראשונים בתור
export function enPriority(state, sub, res = enDiagResult(state)) {
  const st = enSubStats(state, sub);
  const d = res?.[sub];
  const acc = st.acc ?? d?.acc ?? 0.5;
  const weak = acc < 0.8 || st.slow || !!d?.slow;
  return (weak ? 2 : 0) + (1 - st.mastery);
}

// פריטים שכבר נענו (כדי לא לחזור עליהם לפני שנגמר הבנק)
function seenRefs(state) {
  const seen = new Map();
  for (const a of enAttempts(state)) if (a.ref) seen.set(a.ref, a.t || 0);
  return seen;
}
function choose(r, list, seen, n) {
  const fresh = r.shuffle(list.filter((x) => !seen.has(x.ref)));
  const old = list.filter((x) => seen.has(x.ref)).sort((a, b) => seen.get(a.ref) - seen.get(b.ref));
  return [...fresh, ...old].slice(0, n);
}
const near = (pool, lv) => {
  const best = Math.min(...pool.map((x) => Math.abs(x.lv - lv)));
  return pool.filter((x) => Math.abs(x.lv - lv) <= best);
};
// n פריטים ברמה lv: קודם חדשים ברמה הזאת, אחר כך חדשים ברמה סמוכה, ורק אם אין — ישנים
function chooseNear(r, pool, lv, seen, n) {
  const out = [];
  for (const d of [0, 1, 2, 3]) out.push(...r.shuffle(pool.filter((x) => Math.abs(x.lv - lv) === d && !seen.has(x.ref) && d <= 1)));
  if (out.length < n) out.push(...choose(r, pool.filter((x) => !out.includes(x)), seen, n - out.length));
  return out.slice(0, n);
}
const asItem = (x, seed) => ({ topic: 'english', sub: enItem(x.ref).sub, seed, ref: x.ref, lv: x.lv });

// קטע שלם (3 שאלות) ברמה הקרובה, שעוד לא נקרא, ועדיף שיש בו סוג שאלה מסוים
function pickPassage(r, lv, seen, type) {
  const byPid = {};
  for (const sub of EN_READ) for (const x of EN_POOL[sub]) (byPid[x.pid] = byPid[x.pid] || []).push(x);
  const all = Object.entries(byPid).map(([pid, qs]) => ({ pid, qs: qs.sort((a, b) => (a.ref < b.ref ? -1 : 1)), lv: qs[0].lv }));
  const unseen = all.filter((p) => !p.qs.some((q) => seen.has(q.ref)));
  let pool = unseen.length ? unseen : all;
  if (type) { const withType = pool.filter((p) => p.qs.some((q) => enItem(q.ref).sub === type)); if (withType.length) pool = withType; }
  return r.pick(near(pool, lv));
}

// ---- אבחון פתיחה: 12 דקדוק, 2 קטעים × 3, 6 מילים בהקשר ----
export function buildEnDiagnostic() {
  const r = makeRng(seedFrom('endiag'));
  const items = [];
  EN_GRAMMAR_SUBS.forEach((sub, i) => {
    const pool = EN_POOL[sub].filter((x) => x.lv === 2);
    items.push(asItem(r.pick(pool.length ? pool : EN_POOL[sub]), seedFrom('endiag', sub, i)));
  });
  // קטע קצר (~60 מילים) וקטע ארוך (~130 מילים): פרט, רעיון מרכזי, הסקה
  const order = { rDetail: 0, rMain: 1, rInfer: 2, rPurpose: 3 };
  for (const pid of ['p15', 'p20']) {
    const qs = EN_READ.flatMap((s) => EN_POOL[s].filter((x) => x.pid === pid)).sort((a, b) => order[enItem(a.ref).sub] - order[enItem(b.ref).sub]);
    qs.forEach((x, k) => items.push(asItem(x, seedFrom('endiag', pid, k))));
  }
  [2, 2, 3, 3, 4, 4].forEach((lv, k) => {
    const pool = EN_POOL.ctx.filter((x) => x.lv === lv && !items.some((y) => y.ref === x.ref));
    items.push(asItem(r.pick(pool), seedFrom('endiag', 'ctx', k)));
  });
  return items;
}

// ---- 10 הדקות היומיות ----
export function buildEnDaily(state, day) {
  const r = makeRng(seedFrom('en-daily', day));
  const res = enDiagResult(state);
  const seen = seenRefs(state);
  const items = [];
  // 1. טעויות אנגלית פתוחות (עד 3)
  // במקום אותה שאלה — שאלה אחרת מאותו נושא (מילה בהקשר: אותה מילה, בסדר תשובות אחר)
  Object.entries(state.errors || {})
    .filter(([, e]) => e.topic === 'english' && e.at < day && !okDaysOf(e).includes(day) && !EN_READ.includes(e.sub))
    .sort((a, b) => okDaysOf(b[1]).length - okDaysOf(a[1]).length || (a[1].at < b[1].at ? -1 : 1))
    .slice(0, 3)
    .forEach(([qid, e], k) => {
      const x = e.sub === 'ctx' ? { ref: e.ref, lv: enItem(e.ref)?.lv || 2 } : chooseNear(r, EN_POOL[e.sub].filter((y) => y.ref !== e.ref), enItem(e.ref)?.lv || 2, seen, 1)[0];
      if (!x || !enItem(x.ref)) return;
      seen.set(x.ref, 1e15);
      items.push({ ...asItem(x, seedFrom('en-err', day, qid, k)), errOf: qid, retry: true });
    });
  // 2. דקדוק: תתי־הנושאים החלשים, שתיים מכל אחד, ברמה הנוכחית (6 שאלות, ו־10 כשהרמה נמוכה).
  // תת־נושא שכל השאלות שלו כבר נענו יורד לסוף התור
  const weak = EN_GRAMMAR_SUBS.map((s) => ({ s, p: enPriority(state, s, res) - (EN_POOL[s].filter((x) => !seen.has(x.ref)).length < 2 ? 3 : 0) })).sort((a, b) => b.p - a.p).slice(0, enLow(state) ? 5 : 3);
  weak.forEach(({ s }, i) => {
    const lv = enLevel(state, s, res);
    chooseNear(r, EN_POOL[s], lv, seen, 2).forEach((x, k) => items.push(asItem(x, seedFrom('en-daily', day, s, i, k))));
  });
  // 3. קטע עם 3 שאלות, בסבב של סוגי השאלות
  const type = EN_READ[Math.abs(dayDiff(EN_DAILY_FROM, day)) % EN_READ.length];
  const lvR = Math.round(EN_READ.reduce((a, s) => a + enLevel(state, s, res), 0) / EN_READ.length);
  const p = pickPassage(r, lvR, seen, type);
  p.qs.forEach((x, k) => items.push(asItem(x, seedFrom('en-daily', day, p.pid, k))));
  return items;
}

// ---- בלוק של 8 שאלות לבדיקה השבועית ולסימולציה: 5 דקדוק + קטע ----
export function buildEnBlock(key, state) {
  const r = makeRng(seedFrom('en-block', key));
  const seen = state ? seenRefs(state) : new Map();
  const subs = r.sample(EN_GRAMMAR_SUBS, 5);
  const items = subs.map((s, i) => asItem(chooseNear(r, EN_POOL[s], 2, seen, 1)[0], seedFrom('en-block', key, s, i)));
  const p = pickPassage(r, 2, seen, null);
  p.qs.forEach((x, k) => items.push(asItem(x, seedFrom('en-block', key, p.pid, k))));
  return items;
}

// ---- כרטיסיות אנגלית: 5 ביום (קודם מה שהגיע זמנו, אחר כך חדשות) ----
export const EN_WORDS = WORDS.filter((w) => w.tier === 'E');
export function enCardDeck(state, day, n = 5) {
  return todaysDeck(EN_WORDS, state.cards || {}, day, { newLimit: n, max: n });
}

// משימות האנגלית ליום (נוספות על התוכנית — לא מחליפות כלום)
export function englishTasks(state, day) {
  if (day < EN_DIAG_DAY || !state.diagnosticDone) return [];
  if (!enDiagDone(state)) {
    return [{ id: 'endiag', kind: 'quiz', mode: 'endiag', title: 'אבחון פתיחה באנגלית', sub: '24 שאלות · כ־15 דק׳ · בלי שעון גלוי', minutes: 15, count: 24 }];
  }
  if (day < EN_DAILY_FROM) return [];
  const low = enLow(state);
  const tasks = [{ id: 'english', kind: 'quiz', mode: 'english', title: `אנגלית ${low ? 15 : 10} דק׳`, sub: `טעויות קודמות · ${low ? 10 : 6} דקדוק · קטע ו־3 שאלות`, minutes: low ? 12 : 8, count: low ? 13 : 9 }];
  const deck = enCardDeck(state, day, low ? 8 : 5);
  if (deck.length) tasks.push({ id: 'encards', kind: 'cards', title: 'כרטיסיות אנגלית', sub: `${deck.length} כרטיסיות`, minutes: low ? 3 : 2, count: deck.length, words: deck.map((w) => w.id) });
  return tasks;
}
