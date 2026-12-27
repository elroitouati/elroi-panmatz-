// ============================================================================
//  אנגלית — נושא תשיעי, עם מסלול משלו (לא נוגע בתרגול הפסיכוטכני):
//  • שישי 25.12: אבחון פתיחה — 24 שאלות, בלי שעון גלוי, רמת פתיחה לכל תת־נושא.
//  • מ־26.12 (חוץ משבת): "אנגלית 10 דק׳" — טעויות מאתמול, 4 השלמות משפט,
//    2 קטעים קצרצרים, קטע עם 3 שאלות, ואחר כך כרטיסיות. נוסף על התרגול המלא.
//  • בבדיקה השבועית ובסימולציות: בלוק של 8 שאלות.
//  הדגש על קריאה: בדף הדוגמאות הרשמי של תיל לידע באנגלית 4 מתוך 5 השאלות הן הבנת הנקרא,
//  מקטעים של 2–3 משפטים ועד כ־100 מילים, ואחת השלמת משפט. מספר השאלות והזמן לא פורסמו.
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
export const EN_LEVEL_NAMES = [null, 'בסיס', 'רמת המבחן', 'מעל המבחן', 'מאתגר'];
const EXAM_LV = 2; // הרמה של הדוגמאות הרשמיות
// משקל בציון המוכנות וברמה הכללית: קריאה חצי, השלמת משפט, מילים
const PART = (sub) => (EN_READ.includes(sub) ? 'read' : sub === 'ctx' ? 'words' : 'fill');
const PART_W = { read: 0.5, fill: 0.35, words: 0.15 };
const weighted = (f) => Object.entries(PART_W).reduce((a, [k, w]) => {
  const subs = EN_SUBS.filter((s) => PART(s) === k);
  return a + (w * subs.reduce((x, s) => x + f(s), 0)) / subs.length;
}, 0);
// בשבוע האחרון עובדים ברמת המבחן בלבד
const finalWeek = (state, day) => { const left = dayDiff(day, state.settings?.examDate || '2027-01-19'); return left >= 0 && left <= 7; };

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

// הרמה הכללית באנגלית: ממוצע הרמות של הסוגים, וחצי מהמשקל הוא קריאה
export function enOverall(state) {
  const res = enDiagResult(state);
  return Math.round(weighted((s) => enLevel(state, s, res)));
}

// שליטה בתת־נושא (כמו בפסיכוטכני: הנחה של 25% שדועכת עם הנתונים)
export function enSubStats(state, sub) {
  const list = enAttempts(state).filter((a) => a.sub === sub);
  const n = list.length;
  let w = 0, wc = 0;
  for (let i = n - 1, k = 0; i >= 0; i--, k++) {
    const weight = 0.94 ** k * (list[i].mode === 'endiag' || list[i].mode === 'weekly' || list[i].mode === 'sim' || list[i].mode === 'entest' ? 1.5 : 1);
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

// מוכנות באנגלית: קריאה 50%, השלמת משפט 35%, מילים 15% (מה שלא תורגל = ניחוש)
export function enReadiness(state) {
  const by = Object.fromEntries(EN_SUBS.map((s) => [s, enSubStats(state, s)])), subs = Object.values(by);
  const value = weighted((s) => by[s].mastery * (by[s].slow ? 0.9 : 1));
  const n = subs.reduce((a, x) => a + x.n, 0);
  return { value, n, covered: subs.filter((x) => x.n >= 3).length, total: subs.length, solid: n >= 80 };
}

// רמה נמוכה באבחון (פחות מ־60%) ← 15 דקות ביום במקום 10, עד שהמוכנות באנגלית עוברת 60%
export function enLow(state) {
  const s = enDiagSession(state);
  if (!s || !s.items?.length) return false;
  return s.items.filter((x) => x.ok).length / s.items.length < 0.6 && enReadiness(state).value < 0.6;
}

// ---- תוכנית מלאה (כ־20 דק׳ ביום): כשהאבחון מתחת ל־80%, ועד המבחן ----
// הדגש על קטעים ארוכים ועל צורות פועל (שם היו הטעויות באבחון), ועל קצב: כל יום "מבחן קצר באנגלית" — בלי משוב עד הסוף, עם דילוג, סימון וחזרה.
export function enPush(state) {
  const s = enDiagSession(state);
  return !!s?.items?.length && s.items.filter((x) => x.ok).length / s.items.length < 0.8;
}
// שלב: base = שיטה, בלי לחץ · pace = קצב · exam = השבוע האחרון, כמו במבחן
export function enPhase(state, day) {
  const left = dayDiff(day, state.settings?.examDate || '2027-01-19');
  return left > 16 ? 'base' : left > 7 ? 'pace' : 'exam';
}
// השעון יושב על הרמות של המבחן הקצר: רמה 1 = שאלות בסיס בלי שעון, 2 = רמת המבחן ושעון רחב, 3–4 = השעון מתקצר.
// 75%+ → עולים רמה, מתחת ל־50% → יורדים. (זמני תיל לא פורסמו — זה יעד שלנו)
const TEST_LEVELS = [null, { lv: 1, min: 0 }, { lv: EXAM_LV, min: 8 }, { lv: EXAM_LV, min: 6.5 }, { lv: EXAM_LV, min: 5 }];
export const EN_TEST_MAX = TEST_LEVELS.length - 1;
export const enTests = (state) => (state.sessions || []).filter((s) => s.mode === 'entest' && s.complete && s.n);
export function enTestLevel(state, day) {
  let k = 1;
  for (const s of enTests(state)) { const acc = s.correct / s.n; if (acc >= 0.75) k = Math.min(EN_TEST_MAX, k + 1); else if (acc < 0.5) k = Math.max(1, k - 1); }
  // בשבוע האחרון תמיד יש שעון, לפחות הרחב: במבחן האמיתי יש זמן קצוב
  return enPhase(state, day) === 'exam' ? Math.max(2, k) : k;
}
// 0 = בלי שעון. בשבוע האחרון יש שני קטעים, ולכן עוד 3 דקות
export const enTestMinutes = (state, day) => { const m = TEST_LEVELS[enTestLevel(state, day)].min; return m ? m + (enPhase(state, day) === 'exam' ? 3 : 0) : 0; };
const minText = (m) => (m % 1 ? `${Math.floor(m)} וחצי דק׳` : `${m} דק׳`);
export const enTestClock = (state, day) => { const m = enTestMinutes(state, day); return m ? minText(m) : 'בלי שעון'; };
export const enTestCount = (state, day) => (enPhase(state, day) === 'exam' ? 10 : 8);
export const EN_LESSONS = ['enread', 'enverbs'];
export const enNextLesson = (state, day) => (day >= EN_DAILY_FROM && enPush(state) ? EN_LESSONS.find((l) => !state.lessons?.[l]?.done) || null : null);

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
  for (const sub of EN_READ) for (const x of EN_POOL[sub]) if (x.pid) (byPid[x.pid] = byPid[x.pid] || []).push(x);
  const all = Object.entries(byPid).map(([pid, qs]) => ({ pid, qs: qs.sort((a, b) => (a.ref < b.ref ? -1 : 1)), lv: qs[0].lv, til: qs[0].til }));
  const unseen = all.filter((p) => !p.qs.some((q) => seen.has(q.ref)));
  let pool = unseen.length ? unseen : all;
  // קטעים בסגנון המבחן קודם, כל עוד הם לא רחוקים מהרמה
  const til = pool.filter((p) => p.til && Math.abs(p.lv - lv) <= 1);
  if (til.length) pool = til;
  if (type) { const withType = pool.filter((p) => p.qs.some((q) => enItem(q.ref).sub === type)); if (withType.length) pool = withType; }
  return r.pick(near(pool, lv));
}

// קטעים קצרצרים (1–3 משפטים ושאלה אחת), אחד מכל סוג שאלה ברשימה
const miniPool = (type) => EN_POOL[type].filter((x) => x.mini);

// ---- אבחון פתיחה: 12 דקדוק, 2 קטעים קצרצרים, 2 קטעים × 3, 4 מילים בהקשר ----
export function buildEnDiagnostic() {
  const r = makeRng(seedFrom('endiag'));
  const items = [];
  EN_GRAMMAR_SUBS.filter((s) => s !== 'gWord').forEach((sub, i) => {
    const pool = EN_POOL[sub].filter((x) => x.lv === 2);
    items.push(asItem(r.pick(pool.length ? pool : EN_POOL[sub]), seedFrom('endiag', sub, i)));
  });
  ['rMain', 'rPurpose'].forEach((type) => items.push(asItem(r.pick(miniPool(type).filter((x) => x.lv === EXAM_LV)), seedFrom('endiag', 'mini', type))));
  // קטע ברמת המבחן וקטע מעליה
  const order = { rDetail: 0, rMain: 1, rInfer: 2, rPurpose: 3 };
  for (const pid of ['p604', 'p610']) {
    const qs = EN_READ.flatMap((s) => EN_POOL[s].filter((x) => x.pid === pid)).sort((a, b) => order[enItem(a.ref).sub] - order[enItem(b.ref).sub]);
    qs.forEach((x, k) => items.push(asItem(x, seedFrom('endiag', pid, k))));
  }
  [2, 2, 3, 3].forEach((lv, k) => {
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
    .filter(([, e]) => e.topic === 'english' && e.at < day && !okDaysOf(e).includes(day) && EN_POOL[e.sub])
    .sort((a, b) => okDaysOf(b[1]).length - okDaysOf(a[1]).length || (a[1].at < b[1].at ? -1 : 1))
    .slice(0, 3)
    .forEach(([qid, e], k) => {
      // טעות בקריאה: קטע קצרצר חדש עם אותו סוג שאלה
      const x = e.sub === 'ctx' ? { ref: e.ref, lv: enItem(e.ref)?.lv || 2 } : chooseNear(r, EN_POOL[e.sub].filter((y) => y.ref !== e.ref && !y.pid), enItem(e.ref)?.lv || 2, seen, 1)[0];
      if (!x || !enItem(x.ref)) return;
      seen.set(x.ref, 1e15);
      items.push({ ...asItem(x, seedFrom('en-err', day, qid, k)), errOf: qid, retry: true });
    });
  const last = finalWeek(state, day), push = enPush(state), low = push || enLow(state), base = push && enPhase(state, day) === 'base';
  const cap = (lv) => (last ? Math.min(lv, EXAM_LV) : lv);
  // 2. השלמת משפט: תתי־הנושאים החלשים, שתיים מכל אחד (4 שאלות, ו־6 כשהרמה נמוכה): אחת ברמה הנוכחית,
  // ואחת ברמת המבחן, כדי לא לשכוח אותה.
  // תת־נושא שכל השאלות שלו כבר נענו יורד לסוף התור
  const weak = EN_GRAMMAR_SUBS.map((s) => ({ s, p: enPriority(state, s, res) - (EN_POOL[s].filter((x) => !seen.has(x.ref)).length < 2 ? 3 : 0) })).sort((a, b) => b.p - a.p).slice(0, low ? 3 : 2);
  weak.forEach(({ s }, i) => {
    const lv = enLevel(state, s, res);
    [cap(lv), Math.min(lv, EXAM_LV)].forEach((want, k) => {
      const x = chooseNear(r, EN_POOL[s], want, seen, 1)[0];
      seen.set(x.ref, 1e15);
      items.push(asItem(x, seedFrom('en-daily', day, s, i, k)));
    });
  });
  // 3. קטעים קצרצרים (2, ו־4 כשהרמה נמוכה), כל אחד סוג שאלה אחר, בסבב. הראשון ברמת המבחן
  const turn = Math.abs(dayDiff(EN_DAILY_FROM, day));
  const typeAt = (k) => EN_READ[(turn + k) % EN_READ.length];
  const lvR = Math.round(EN_READ.reduce((a, s) => a + enLevel(state, s, res), 0) / EN_READ.length);
  Array.from({ length: low && !push ? 4 : 2 }, (_, k) => {
    const want = k % 2 ? cap(lvR) : Math.min(lvR, EXAM_LV);
    const open = (t) => miniPool(t).some((x) => !seen.has(x.ref) && Math.abs(x.lv - want) <= 1);
    const type = [0, 1, 2, 3].map((j) => typeAt(k + j)).find(open) || typeAt(k); // סוג שנגמרו בו הקטעים החדשים — הבא בתור
    const x = chooseNear(r, miniPool(type), want, seen, 1)[0];
    seen.set(x.ref, 1e15);
    items.push(asItem(x, seedFrom('en-daily', day, 'mini', k)));
  });
  // 4. קטע עם 3 שאלות. בשלב הראשון של התוכנית המלאה שני קטעים: קל ואז רגיל
  (base ? [1, Math.min(lvR, EXAM_LV)] : [cap(lvR)]).forEach((lv, j) => {
    const p = pickPassage(r, lv, seen, j || !base ? typeAt(2) : null);
    p.qs.forEach((x, k) => { seen.set(x.ref, 1e15); items.push(asItem(x, seedFrom('en-daily', day, p.pid, k))); });
  });
  return items;
}

// ---- מבחן קצר באנגלית: 2 השלמות משפט מהסוגים החלשים, 3 קטעים קצרצרים וקטע (בשבוע האחרון: 2 ו־2 קטעים) ----
export function buildEnTest(state, day) {
  const r = makeRng(seedFrom('en-test', day)), res = enDiagResult(state), seen = seenRefs(state), exam = enPhase(state, day) === 'exam', { lv } = TEST_LEVELS[enTestLevel(state, day)], items = [];
  const add = (x, k) => { seen.set(x.ref, 1e15); items.push(asItem(x, seedFrom('en-test', day, k))); };
  const fill = EN_GRAMMAR_SUBS.map((s) => ({ s, p: enPriority(state, s, res) + r.next() * 0.4 })).sort((a, b) => b.p - a.p);
  fill.slice(0, 2).forEach(({ s }, k) => add(chooseNear(r, EN_POOL[s], lv, seen, 1)[0], `g${k}`));
  r.shuffle(EN_READ).slice(0, exam ? 2 : 3).forEach((s, k) => add(chooseNear(r, miniPool(s), lv, seen, 1)[0], `m${k}`));
  for (let j = 0; j < (exam ? 2 : 1); j++) pickPassage(r, lv, seen, null).qs.forEach((x, k) => add(x, `p${j}${k}`));
  return items;
}

// ---- תרגול חופשי של כל האנגלית: קטע עם 3 שאלות, ואחריו קטעים קצרצרים והשלמות משפט לסירוגין ----
export function buildEnTopic(state, count, salt, day) {
  const r = makeRng(seedFrom('en-topic', salt));
  const res = enDiagResult(state), seen = seenRefs(state), items = [];
  const cap = (lv, i) => (finalWeek(state, day) || i % 2 ? Math.min(lv, EXAM_LV) : lv);
  const add = (x, k) => { seen.set(x.ref, 1e15); items.push(asItem(x, seedFrom('en-topic', salt, k))); };
  if (count >= 6) pickPassage(r, cap(enOverall(state), 0), seen, null).qs.forEach((x, k) => add(x, `p${k}`));
  const types = r.shuffle(EN_READ);
  const fill = [...EN_GRAMMAR_SUBS, 'ctx'].map((s) => ({ s, p: enPriority(state, s, res) + r.next() * 0.3 })).sort((a, b) => b.p - a.p);
  for (let i = 0; items.length < count; i++) {
    const s = i % 2 ? fill[(i >> 1) % fill.length].s : types[(i >> 1) % types.length];
    add(chooseNear(r, i % 2 ? EN_POOL[s] : miniPool(s), cap(enLevel(state, s, res), i >> 1), seen, 1)[0], i);
  }
  return items;
}

// ---- תרגול ממוקד לשורה מהמעקב: רק הסוגים שבשורה, לסירוגין ברמה הנוכחית וברמת המבחן. בקריאה מתחילים בקטע ----
export function buildEnFocus(state, subs, count, salt, day) {
  const r = makeRng(seedFrom('en-focus', salt)), res = enDiagResult(state), seen = seenRefs(state), items = [], used = new Set();
  const list = (subs.length ? subs : [...EN_GRAMMAR_SUBS, ...EN_READ]).map((s) => ({ s, p: enPriority(state, s, res) + r.next() * 0.2 })).sort((a, b) => b.p - a.p).map((x) => x.s);
  const cap = (lv, i) => (finalWeek(state, day) || i % 2 ? Math.min(lv, EXAM_LV) : lv);
  const add = (x) => { used.add(x.ref); seen.set(x.ref, 1e15); items.push(asItem(x, seedFrom('en-focus', salt, items.length))); };
  const read = list.filter((s) => EN_READ.includes(s));
  if (read.length && count >= 5) pickPassage(r, cap(enLevel(state, read[0], res), 0), seen, read[0]).qs.forEach(add);
  for (let i = 0; items.length < count && i < count * 6; i++) {
    const s = list[i % list.length], pool = (EN_READ.includes(s) ? miniPool(s) : EN_POOL[s]).filter((x) => !used.has(x.ref));
    if (pool.length) add(chooseNear(r, pool, cap(enLevel(state, s, res), Math.floor(i / list.length)), seen, 1)[0]);
  }
  return items;
}

// ---- בלוק של 8 שאלות לבדיקה השבועית ולסימולציה, ברמת המבחן: 3 השלמות משפט, 2 קטעים קצרצרים וקטע ----
export function buildEnBlock(key, state) {
  const r = makeRng(seedFrom('en-block', key));
  const seen = state ? seenRefs(state) : new Map();
  const items = r.sample(EN_GRAMMAR_SUBS, 3).map((s, i) => asItem(chooseNear(r, EN_POOL[s], EXAM_LV, seen, 1)[0], seedFrom('en-block', key, s, i)));
  r.sample(EN_READ, 2).forEach((s, i) => items.push(asItem(chooseNear(r, miniPool(s), EXAM_LV, seen, 1)[0], seedFrom('en-block', key, 'mini', s, i))));
  const p = pickPassage(r, EXAM_LV, seen, null);
  p.qs.forEach((x, k) => items.push(asItem(x, seedFrom('en-block', key, p.pid, k))));
  return items;
}

// ---- כרטיסיות אנגלית: עד 10 ביום — קודם מה שהגיע זמנו, ולפחות 4 חדשות ----
export const EN_WORDS = WORDS.filter((w) => w.tier === 'E');
export function enCardDeck(state, day, n = 10) {
  const cards = state.cards || {}, keep = Math.ceil(n * 0.4);
  // מקום שמור למילים חדשות, כדי שהחזרות לא יתפסו את כל החבילה
  const due = todaysDeck(EN_WORDS, cards, day, { newLimit: 0, max: n - keep });
  const fresh = EN_WORDS.filter((w) => !cards[w.id]).slice(0, Math.min(n - due.length, Math.ceil(n * 0.6)));
  return due.length + fresh.length < n ? [...todaysDeck(EN_WORDS, cards, day, { newLimit: 0, max: n - fresh.length }), ...fresh] : [...due, ...fresh];
}

// משימות האנגלית ליום (נוספות על התוכנית — לא מחליפות כלום)
export function englishTasks(state, day) {
  if (day < EN_DIAG_DAY || !state.diagnosticDone) return [];
  if (!enDiagDone(state)) {
    return [{ id: 'endiag', kind: 'quiz', mode: 'endiag', title: 'אבחון פתיחה באנגלית', sub: '24 שאלות · כ־15 דק׳ · בלי שעון גלוי', minutes: 15, count: 24 }];
  }
  if (day < EN_DAILY_FROM) return [];
  const low = enLow(state) || enPush(state);
  if (enPush(state)) {
    const base = enPhase(state, day) === 'base', m = Math.ceil(enTestMinutes(state, day)) || 9;
    const deck = enCardDeck(state, day, 14);
    return [
      { id: 'english', kind: 'quiz', mode: 'english', title: 'אנגלית: לימוד', sub: `6 השלמות משפט · ${base ? 4 : 3} קטעי קריאה · עם הסבר`, minutes: base ? 12 : 9, count: base ? 14 : 11 },
      { id: 'entest', kind: 'quiz', mode: 'entest', title: 'מבחן קצר באנגלית', sub: `${enTestCount(state, day)} שאלות · רמה ${enTestLevel(state, day)} מתוך ${EN_TEST_MAX} · ${enTestClock(state, day)}`, minutes: m, count: enTestCount(state, day) },
      ...(deck.length ? [{ id: 'encards', kind: 'cards', title: 'כרטיסיות אנגלית', sub: `${deck.length} כרטיסיות`, minutes: 3, count: deck.length, words: deck.map((w) => w.id) }] : []),
    ];
  }
  const tasks = [{ id: 'english', kind: 'quiz', mode: 'english', title: `אנגלית ${low ? 15 : 10} דק׳`, sub: `${low ? 6 : 4} השלמות משפט · ${low ? 5 : 3} קטעי קריאה`, minutes: low ? 12 : 8, count: low ? 13 : 9 }];
  const deck = enCardDeck(state, day, low ? 14 : 10);
  if (deck.length) tasks.push({ id: 'encards', kind: 'cards', title: 'כרטיסיות אנגלית', sub: `${deck.length} כרטיסיות`, minutes: low ? 3 : 2, count: deck.length, words: deck.map((w) => w.id) });
  return tasks;
}
