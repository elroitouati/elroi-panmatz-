// ============================================================================
//  המוח — מנתח את כל הניסיונות ומחליט מה לתרגל.
//  עקרונות (מחקר על למידה):
//   • תרגול שליפה (Dunlosky 2013): לומדים דרך שאלות, לא דרך קריאה.
//   • ריווח: נושא שלא תורגל כמה ימים מקבל עדיפות.
//   • שזירה (interleaving): התרגול היומי מערבב נושאים, לא בלוק של אחד.
//   • קודם דיוק, אחר כך מהירות: לחץ זמן נכנס רק אחרי 80% דיוק.
//   • קריטריון שליטה: נושא "נשלט" רק אחרי 85% על לפחות 20 שאלות אחרונות.
//   • היכרות עם הפורמט: בדיקה שבועית וסימולציות מלאות בתנאי אמת.
//  ניתוח הזמן: תשובה מהירה מאוד ושגויה = פזיזות; שינוי מנכונה לשגויה = היסוס.
// ============================================================================
import { TOPICS, TOPIC, X_TOPICS, X_FROM, X_ON, SIDE, EXTRA_SUBS, TIME_BUDGET, TOTAL_WEIGHT, subName, simSize } from '../topics';
import { buildExtraDaily, buildExtraBlock, extraTask, dropExtra } from './extra';
import { seedFrom, makeRng } from '../gen/rng';
import { dayDiff, weekdayOf, addDays, keyOf } from './time';
import { WORDS } from '../data/words';
import { todaysDeck, wordStats } from './srs';
import { okDaysOf, errorVariant, errorAfter } from './errors';
import { HARD_ORDER, SORT_FROM, planDeck, deckMinutes, sortInfo } from './words';
import { englishTasks, enNextLesson, enPush, enTests, buildEnBlock, buildEnTopic, buildEnFocus, EN_DIAG_DAY, enReadiness, enDiagResult, enLevel, enSubStats, enSubName, EN_SUBS, enDiagDone, EN_LEVEL_NAMES } from './english';

export const TARGET = 0.9;           // היעד ביום המבחן ("100, לא 95")
export const START_BASE = 0.25;      // הערכת פתיחה לפני שיש נתונים (= ניחוש)
const PRIOR_K = 12;                  // "שאלות דמיוניות" של 25% בהתחלה — דועכות ככל שיש יותר נתונים
const EXAM_MODES = new Set(['sim', 'weekly', 'diagnostic']); // בתנאי מבחן — שוקלים יותר
const DECAY = 0.94;                  // משקל ניסיון ישן לעומת חדש
const MAX_ATTEMPTS = 6000;

export const REASONS = [
  { id: 'rule', label: 'לא ידעתי את החוק', icon: 'book-outline' },
  { id: 'calc', label: 'טעות בחישוב', icon: 'calculator-outline' },
  { id: 'read', label: 'קראתי לא נכון', icon: 'eye-outline' },
  { id: 'time', label: 'לחץ זמן', icon: 'timer-outline' },
  { id: 'guess', label: 'ניחשתי', icon: 'help-circle-outline' },
];

export function trimAttempts(list) {
  return list.length > MAX_ATTEMPTS ? list.slice(list.length - MAX_ATTEMPTS) : list;
}

// ---------------------------------------------------------------------------
//  מדדים לנושא / תת־נושא
// ---------------------------------------------------------------------------
// ברמות 4–5 השאלות ארוכות יותר ממה שיש במבחן, ולכן מותר בהן יותר זמן לפני שמזהירים על איטיות
const lvTime = (lv) => (lv === 5 ? 2 : lv === 4 ? 1.5 : 1);
export function statsFor(attempts, topic, sub) {
  const list = attempts.filter((a) => a.topic === topic && (!sub || a.sub === sub) && a.mode !== 'lesson');
  const n = list.length;
  let w = 0, wc = 0;
  for (let i = n - 1, k = 0; i >= 0; i--, k++) {
    const weight = DECAY ** k * (EXAM_MODES.has(list[i].mode) ? 1.5 : 1);
    // טעות ברמה גבוהה מהמבחן שוקלת פחות (2 = ¾, 3 = ½, 4 = ⅓, 5 = ¼) — היא לא טעות "ברמת המבחן"
    const lvW = list[i].ok ? 1 : [1, 1, 0.75, 0.5, 0.35, 0.25][list[i].lv || 1];
    w += weight * lvW;
    if (list[i].ok) wc += weight;
  }
  // ההנחה ההתחלתית (25% = ניחוש) חזקה כשיש מעט שאלות, ונחלשת כשמצטברים נתונים:
  // 3 תשובות נכונות ≈ 42%, ולא 57% כמו קודם. כך המדד לא קופץ מכמה שאלות בודדות.
  const K = (PRIOR_K * PRIOR_K) / (PRIOR_K + n);
  const mastery = (wc + 0.25 * K) / (w + K);
  const recent = list.slice(-20);
  const recentAcc = recent.length ? recent.filter((a) => a.ok).length / recent.length : 0;
  const okTimes = recent.filter((a) => a.ok).map((a) => a.ms / lvTime(a.lv));
  const avgMs = okTimes.length ? okTimes.reduce((s, x) => s + x, 0) / okTimes.length : 0;
  const budget = TIME_BUDGET[topic] * 1000;
  const fastWrong = recent.filter((a) => !a.ok && a.ms < budget * 0.35).length;
  const flipWrong = recent.filter((a) => !a.ok && a.firstOk === true).length;
  const last = n ? list[n - 1].d : null;
  return {
    n, mastery, recentAcc, avgMs, budget, fastWrong, flipWrong, last,
    mastered: recent.length >= 20 && recentAcc >= 0.85,
    speedPhase: recent.length >= 12 && recentAcc >= 0.8,
    slow: avgMs > budget * 1.25 && recent.length >= 8,
  };
}

// חוזק בנושא = ממוצע השליטה בכל סוגי השאלות שלו. סוג שעוד לא תורגל נחשב כניחוש (25%),
// ולכן נושא שתרגלת בו רק סוג אחד קל לא ייראה חזק. coverage = כמה סוגים תורגלו (5+ שאלות).
export function strengthOf(attempts, topicId) {
  const t = TOPIC[topicId];
  const subs = t.subs.filter(([id]) => !EXTRA_SUBS.has(id)).map(([id]) => statsFor(attempts, topicId, id));
  const strength = subs.reduce((a, x) => a + x.mastery, 0) / subs.length;
  const covered = subs.filter((x) => x.n >= 5).length;
  return { strength, covered, subsTotal: subs.length };
}

export function topicTable(attempts) {
  return TOPICS.map((t) => {
    const stats = statsFor(attempts, t.id);
    const st = strengthOf(attempts, t.id);
    return { ...t, stats: { ...stats, ...st, level: levelFor(attempts, t.id) }, subs: t.subs.map(([id, name]) => ({ id, name, stats: statsFor(attempts, t.id, id) })) };
  });
}

// מוכנות = ממוצע משוקלל של החוזק בכל נושא לפי משקלו במבחן, עם קנס על איטיות.
export function readiness(attempts) {
  let sum = 0;
  for (const t of TOPICS) {
    const s = statsFor(attempts, t.id);
    const speed = s.slow ? 0.9 : 1;
    sum += t.weight * strengthOf(attempts, t.id).strength * speed;
  }
  return sum / TOTAL_WEIGHT;
}

// כמה אפשר לסמוך על המדד: צריך לפחות 15 שאלות בכל נושא ו־200 בסך הכול
export function readinessConfidence(attempts) {
  const real = attempts.filter((a) => a.mode !== 'lesson' && !SIDE.has(a.topic));
  const perTopic = TOPICS.map((t) => real.filter((a) => a.topic === t.id).length);
  const minTopic = Math.min(...perTopic);
  const conf = Math.min(1, real.length / 200, minTopic / 15);
  return { conf, n: real.length, solid: conf >= 1 };
}

// ---------------------------------------------------------------------------
//  קצב: קו ישר מהפתיחה עד היעד ביום המבחן
// ---------------------------------------------------------------------------
export function pace(state, today) {
  const exam = state.settings.examDate;
  // נקודת הפתיחה מחושבת מחדש מהנתונים של יום האבחון (ולא מערך שנשמר בנוסחה ישנה)
  const diag = (state.sessions || []).find((x) => x.mode === 'diagnostic' && x.complete);
  const start = diag ? Math.max(START_BASE, readiness(state.attempts.filter((a) => a.d <= diag.d))) : START_BASE;
  // הקצב נמדד מיום האבחון — לא מ-startDate, שאפשר לשנות בהגדרות
  const from = diag?.d || startOf(state);
  const total = Math.max(1, dayDiff(from, exam));
  const elapsed = Math.min(total, Math.max(0, dayDiff(from, today)));
  const expected = start + (TARGET - start) * (elapsed / total);
  const now = readiness(state.attempts);
  const gap = now - expected;
  const status = gap >= 0.03 ? 'ahead' : gap >= -0.04 ? 'on' : 'behind';
  return { now, expected, target: TARGET, gap, status, daysLeft: Math.max(0, dayDiff(today, exam)), progress: elapsed / total };
}

export const PACE_LABEL = { ahead: 'לפני הקצב', on: 'בקצב', behind: 'מאחורי הקצב' };

// זמן יומי: 30 דקות בסיס; אם מאחרים — עולה עד 45.
export function dailyMinutes(state, today) {
  const base = state.settings.dailyMinutes || 30;
  if (!state.attempts.length) return base;
  // שבוע ראשון: עוד אין מספיק נתונים כדי לקבוע "מאחור" — לא מעלים זמן
  if (dayDiff(startOf(state), today) < 7) return base;
  const p = pace(state, today);
  if (p.status === 'behind') return Math.min(45, base + (p.gap < -0.1 ? 15 : 10));
  return base;
}

// ---------------------------------------------------------------------------
//  בחירת שאלות לתרגול יומי — שזירה, ריווח, חולשה
// ---------------------------------------------------------------------------
function topicPriority(attempts, t, today) {
  const s = statsFor(attempts, t.id);
  const weak = (1 - s.mastery) ** 1.5;
  // נושא שעוד לא תורגל: ריווח בינוני (לא מקסימלי) — כדי שחולשה מוכחת תקבל עדיפות
  const since = s.last ? dayDiff(s.last, today) : 2;
  const spacing = Math.min(since, 7) / 7;
  const provenWeak = s.n >= 5 && s.recentAcc < 0.6 ? 1.4 : 1;
  return t.weight * (0.15 + weak) * (0.6 + 0.6 * spacing) * provenWeak;
}

function pickSub(attempts, topicId, r) {
  const t = TOPIC[topicId];
  const scored = t.subs.map(([id]) => {
    const s = statsFor(attempts, topicId, id);
    return { id, score: (1 - s.mastery) + (s.n < 3 ? 0.4 : 0) + r.next() * 0.25 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].id;
}

function interleave(groups) {
  const out = [];
  const qs = groups.map((g) => g.slice());
  let last = null;
  while (qs.some((q) => q.length)) {
    qs.sort((a, b) => b.length - a.length);
    const pick = qs.find((q) => q.length && q[0].topic !== last) || qs.find((q) => q.length);
    const item = pick.shift();
    out.push(item);
    last = item.topic;
  }
  return out;
}

// ---------------------------------------------------------------------------
//  רמה מסתגלת לכל נושא (כמו מדרגות), רק לפי שאלות שנשאלו ברמה הנוכחית (lv):
//  ⬆ 4 תשובות נכונות ברצף — עולים מיד.
//  ⬆ 75%+ ב־8 השאלות האחרונות — עולים.
//  ⬇ 3 טעויות ברצף, או 40% ומטה ב־8 שאלות — יורדים רמה אחת, מתרגלים בה, ורצף טוב מחזיר למעלה.
//  המהירות לא מעכבת עלייה: היא רק אזהרה (slow). אף פעם לא מתחת לרמת המבחן, והתקרה היא 5 ("אלוף").
// ---------------------------------------------------------------------------
export const LEVEL_UP = 0.75, LEVEL_DOWN = 0.4, LEVEL_WIN = 8, LEVEL_RUN = 4, LEVEL_SLOW = 1.5, LEVEL_MAX = 5;
export const LEVEL_NAMES = [null, 'רמת המבחן', 'מעל המבחן', 'מאתגר', 'קשה מאוד', 'אלוף'];
export const maxLevelOf = (topicId) => TOPIC[topicId]?.maxLv || LEVEL_MAX; // בנושאים הנוספים יש 3 רמות
export function levelFor(attempts, topicId) {
  const budget = (TIME_BUDGET[topicId] || 60) * 1000, top = maxLevelOf(topicId);
  let level = 1, win = [];
  const events = [], okMs = [];
  for (const a of attempts) {
    if (a.topic !== topicId || !a.lv || a.mode === 'lesson') continue;
    if (a.ok && a.ms) okMs.push(a.ms / lvTime(a.lv));
    if (a.lv !== level) continue;
    win.push(!!a.ok);
    if (win.length > LEVEL_WIN) win.shift();
    const move = (to, why) => { events.push({ from: level, to, at: a.t || 0, d: a.d || null, why }); level = to; win = []; };
    const run = win.slice(-LEVEL_RUN), last3 = win.slice(-3);
    if (level > 1 && last3.length === 3 && !last3.some(Boolean)) { move(level - 1, '3 טעויות ברצף'); continue; }
    if (level < top && run.length === LEVEL_RUN && run.every(Boolean)) { move(level + 1, `${LEVEL_RUN} נכונות ברצף`); continue; }
    if (win.length >= LEVEL_WIN) {
      const acc = win.filter(Boolean).length / win.length, why = `${Math.round(acc * 100)}% ב־${LEVEL_WIN} שאלות`;
      if (level < top && acc >= LEVEL_UP) move(level + 1, why);
      else if (level > 1 && acc <= LEVEL_DOWN) move(level - 1, why);
    }
  }
  const n = win.length;
  const acc = n ? win.filter(Boolean).length / n : null;
  const last = okMs.slice(-LEVEL_WIN);
  const avgMs = last.length ? last.reduce((x, y) => x + y, 0) / last.length : 0;
  const slow = last.length >= LEVEL_RUN && avgMs > budget * LEVEL_SLOW; // אזהרה בלבד
  const near = level < top && n >= 4 && acc >= 0.7;
  return { level, n, acc, avgMs, budget, slow, near, events, last: events[events.length - 1] || null };
}

// ---------------------------------------------------------------------------
//  שמירה על הבסיס: מי שברמה גבוהה מקבל באמצע התרגול גם שאלות ברמות 1–2 — אלה הרמות שדומות למבחן
//  של תיל. הן מפוזרות בין הקשות, בלי סדר קבוע. טעות בהן נכנסת למחברת הטעויות כרגיל, אבל לא מורידה רמה
//  (levelFor סופרת רק שאלות ברמה הנוכחית).
//  low = חלק השאלות ברמות 1–2:   תרגול מעורב 60%, תרגול נושא 30%.   בשבוע שלפני המבחן: 90% ו־60%.
//  ברמה 2 — שממילא דומה למבחן — משלבים רק מעט רמה 1.
// ---------------------------------------------------------------------------
export const LAST_WEEK = 7;
export function lowShare(level, mode, day, examDate) {
  const left = examDate ? dayDiff(day, examDate) : 99, last = left >= 0 && left <= LAST_WEEK;
  if (level <= 1) return 0;
  if (level === 2) return last ? 0.5 : 0.3;
  return mode === 'daily' ? (last ? 0.9 : 0.6) : last ? 0.6 : 0.3;
}
export function mixLevels(level, k, share, r) {
  const x = k * share, n = Math.min(k, Math.floor(x) + (r.next() < x - Math.floor(x) ? 1 : 0)), first = r.chance(0.5) ? 1 : 2;
  return r.shuffle(Array.from({ length: k }, (_, i) => (i >= n ? level : level === 2 ? 1 : i % 2 ? 3 - first : first)));
}

export function buildDaily(state, day, count) {
  const r = makeRng(seedFrom('daily', day));
  const pr = TOPICS.map((t) => ({ t, p: topicPriority(state.attempts, t, day) })).sort((a, b) => b.p - a.p);
  const chosen = pr.slice(0, 5);
  const total = chosen.reduce((s, x) => s + x.p, 0);
  const groups = chosen.map(({ t, p }, gi) => {
    const k = Math.max(2, Math.round((p / total) * count));
    const level = levelFor(state.attempts, t.id).level, lvs = mixLevels(level, k, lowShare(level, 'daily', day, state.settings?.examDate), makeRng(seedFrom('mix', day, t.id)));
    return Array.from({ length: k }, (_, i) => ({ topic: t.id, sub: pickSub(state.attempts, t.id, r), seed: seedFrom('d', day, t.id, i, gi), lv: lvs[i] }));
  });
  let items = interleave(groups);
  if (items.length > count) items = items.slice(0, count);
  return items;
}

export function buildTopic(state, topic, sub, count = 10, salt = '', day = keyOf()) {
  if (topic === 'english' && !sub) return buildEnTopic(state, count, salt, day);
  const r = makeRng(seedFrom('topic', topic, sub || '', salt));
  const lv = topic === 'english' ? enLevel(state, sub) : levelFor(state.attempts, topic).level;
  const lvs = mixLevels(lv, count, lowShare(lv, 'topic', day, state.settings?.examDate), makeRng(seedFrom('mix', topic, salt)));
  // בנושאים הנוספים כל הסוגים מופיעים בכל תרגול, החלש קודם
  const cyc = !sub && TOPIC[topic].maxLv ? TOPIC[topic].subs.map(([id]) => ({ id, p: statsFor(state.attempts, topic, id).mastery + r.next() * 0.2 })).sort((a, b) => a.p - b.p).map((x) => x.id) : null;
  return Array.from({ length: count }, (_, i) => ({
    topic, sub: sub || (cyc ? cyc[i % cyc.length] : pickSub(state.attempts, topic, r)), seed: seedFrom('t', topic, sub || '', salt, i), lv: lvs[i],
  }));
}

// תרגול של שורה מהמעקב (drill.js): רק הסוגים שבשורה. זו חולשה, ולכן 60% מהשאלות ברמות 1–2, כמו בתרגול המעורב
export function buildDrill(state, drill, day, salt = '') {
  const { topic, subs, count } = drill;
  if (topic === 'english') return buildEnFocus(state, subs, count, salt, day);
  const r = makeRng(seedFrom('drill', topic, salt)), level = levelFor(state.attempts, topic).level;
  const lvs = mixLevels(level, count, lowShare(level, 'daily', day, state.settings?.examDate), r);
  return Array.from({ length: count }, (_, i) => ({ topic, sub: subs.length ? subs[i % subs.length] : pickSub(state.attempts, topic, r), seed: seedFrom('dr', topic, salt, i), lv: lvs[i] }));
}

// מה שהתרגול של הנושאים הנוספים צריך לדעת על המצב
const xTools = (state = { attempts: [] }) => ({
  level: (id) => levelFor(state.attempts, id).level,
  acc: (id, s) => { const x = statsFor(state.attempts, id, s); return x.n ? x.recentAcc : null; },
  topicAcc: (id) => { const x = statsFor(state.attempts, id); return { n: x.n, acc: x.recentAcc }; },
});
export const buildExtra = (state, day) => buildExtraDaily(state, day, xTools(state));
// מוכנות בארבעת הנושאים הנוספים, לכל נושא וממוצע. נפרדת ממוכנות שמונת הנושאים
export function extraReadiness(state) {
  const topics = X_TOPICS.map((t) => ({ ...t, n: statsFor(state.attempts, t.id).n, acc: statsFor(state.attempts, t.id).recentAcc, strength: strengthOf(state.attempts, t.id).strength, level: levelFor(state.attempts, t.id) }));
  return { topics, n: topics.reduce((a, t) => a + t.n, 0), value: topics.reduce((a, t) => a + t.strength, 0) / topics.length };
}
export const weeklySize = (day) => 32 + (day >= EN_DIAG_DAY ? 8 : 0) + (X_ON && day >= X_FROM ? 8 : 0);
export const weeklyMinutes = (day) => 30 + (day >= EN_DIAG_DAY ? 6 : 0) + (X_ON && day >= X_FROM ? 6 : 0);

export function buildDiagnostic() {
  const groups = TOPICS.map((t) => t.subs.slice(0, 3).map(([sub], i) => ({ topic: t.id, sub, seed: seedFrom('diag', t.id, sub, i) })));
  return interleave(groups);
}

export function buildWeekly(day, state) {
  const groups = TOPICS.map((t) => Array.from({ length: 4 }, (_, i) => ({ topic: t.id, sub: null, seed: seedFrom('weekly', day, t.id, i) })));
  // מ־25.12: בלוק של 8 שאלות אנגלית בסוף (בלי שעון גלוי)
  const extra = X_ON && day >= X_FROM ? buildExtraBlock(state, day, xTools(state)) : [];
  return day >= EN_DIAG_DAY ? [...interleave(groups), ...extra, ...buildEnBlock(`weekly-${day}`, state)] : interleave(groups);
}

// מה מחכה היום: לא מה שכבר ענית עליו נכון היום. קודם מה שחסר לו יום אחד, ואז הישנות ביותר
export function dueErrors(state, day) {
  return openErrors(state).filter((e) => !okDaysOf(e).includes(day))
    .sort((a, b) => okDaysOf(b).length - okDaysOf(a).length || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}
export function buildErrors(state, max = 10, day = null) {
  const list = day ? dueErrors(state, day) : openErrors(state);
  return list.slice(0, max).map((e) => errorVariant(e, day || e.at));
}
// טעויות האנגלית נפרדות: הן חוזרות ב"אנגלית 10 דק׳", לא ב"חזרה על טעויות" של הפסיכוטכני.
// all = גם אנגלית (למחברת הטעויות)
export function openErrors(state, { all = false } = {}) {
  return Object.entries(state.errors || {})
    .map(([qid, e]) => ({ qid, ...e }))
    .filter((e) => all || e.topic !== 'english')
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

// ---------------------------------------------------------------------------
//  תוכנית היום
// ---------------------------------------------------------------------------
export function isSimDay(state, day) {
  return (state.settings.simDates || []).includes(day);
}

// מ־25.12: תוכנית המילים עד המבחן (engine/words.js). לפני כן — כמו שהיה: 10 חדשות ביום, עד 30 בחבילה.
export function wordDeck(state, day) {
  if (day >= SORT_FROM) return planDeck(state, day);
  const newToday = state.newToday?.d === day ? state.newToday.n : 0;
  const easyKnown = (w, c) => w.tier === 'A' && !!c && !(c.lapses > 0) && (c.box || 0) >= 2;
  return todaysDeck(HARD_ORDER.filter((w) => !easyKnown(w, state.cards?.[w.id])), state.cards, day, { newIntroducedToday: newToday });
}

// תאריך תחילת התוכנית היומית (לפני — אין משימות; אפשר לתרגל חופשי)
// יום האבחון (ההתחלה האמיתית של התרגול)
export function diagnosticDay(state) {
  return (state.sessions || []).filter((x) => x.mode === 'diagnostic' && x.complete).map((x) => x.d).filter(Boolean).sort()[0] || null;
}
// תחילת התוכנית. לעולם לא אחרי יום האבחון: אם startDate זז קדימה (למשל מכשיר חדש
// שדרס את ההגדרות) — לא מסתירים את התוכנית ולא מאבדים את ההיסטוריה.
export function startOf(state) {
  const set = state.settings?.startDate || state.createdAt;
  const diag = diagnosticDay(state);
  return diag && set && diag < set ? diag : set;
}

// יום חופש: חופש חד-פעמי (offDays), או יום קבוע בשבוע (weeklyOff, ברירת מחדל שבת),
// אלא אם בחרת להתאמן בו בכל זאת (onDays)
export function isOffDay(state, day) {
  const st = state.settings || {};
  if ((st.onDays || []).includes(day)) return false;
  return (st.offDays || []).includes(day) || (st.weeklyOff || []).includes(weekdayOf(day));
}

// יום מוצדק (מחלה / אירוע): לא נחשב פספוס בלוח — אבל החומר שלו עדיין
// נכנס לחוב ההשלמה ומתפזר על הימים הבאים (בניגוד ליום חופש, שאין בו חומר).
export function isExcusedDay(state, day) {
  return (state.settings?.excusedDays || []).includes(day);
}

const MAX_DAY = 45;     // תקרת יום רגיל (עד 24.12)
// מ־25.12 ועד המבחן: מחזירים עד 25 דקות חוב ביום, בלי תקרת יום, והחוב לא נמחק אחרי שבועיים.
export const PUSH_FROM = '2026-12-25';
const maxExtra = (day) => (day >= PUSH_FROM ? 25 : 15);
const catchWindow = (day) => (day >= PUSH_FROM ? 60 : 14);
const MIN_PRACTICE = 15; // התרגול המעורב הוא הלב: גם ביום עם הרבה מילים הוא לא יורד מזה

// ---------------------------------------------------------------------------
//  השלמות: מה פוספס בימים האחרונים, ומה כבר הושלם.
//  • תרגול שלא נעשה → "חוב" דקות, שמתפזר על הימים הבאים (עד 25 ביום, מ־25.12).
//  • בדיקה שבועית שפוספסה → עוברת ליום הבא (במקום התרגול).
//  • סימולציה שפוספסה → עוברת לשישי/שבת הקרובים (או אחרי 3 ימים).
//  • מילים, טעויות ושיעורים משלימים את עצמם: מילים שהגיע זמנן נשארות בחבילה,
//    טעויות נשארות במחברת, ושיעור שלא נלמד נשאר הבא בתור.
//  יום שלא נפתח בכלל נחשב כיום שבו כל התרגול פוספס. ימי חופש — לא נחשבים.
// ---------------------------------------------------------------------------
export function catchUp(state, day) {
  const start = startOf(state);
  const out = { debt: 0, missedDays: 0, weeklyDue: null, simDue: null };
  if (!state.diagnosticDone || day <= start) return out;
  // סופרים רק מהיום שאחרי האבחון — לפני כן לא היה תרגול רגיל
  const diag = (state.sessions || []).filter((s) => s.mode === 'diagnostic' && s.complete).map((s) => s.d).sort()[0]
    || (state.attempts || []).map((a) => a.d).filter(Boolean).sort()[0];
  if (!diag) return out;
  const offAt = (d) => isOffDay(state, d);
  let missed = 0, paid = 0;
  for (let i = catchWindow(day); i >= 1; i--) {
    const d = addDays(day, -i);
    if (d < start || d <= diag || offAt(d)) continue;
    const saved = state.daily?.[d];
    const plan = applyPostpone(state, d, saved?.plan);
    const done = saved?.done || {};
    if (plan) {
      if (plan.off || plan.notStarted) continue;
      const pr = plan.tasks.find((t) => t.id === 'practice');
      if (pr && !done.practice) { missed += pr.minutes - (pr.extra || 0); out.missedDays++; }
      if (pr && done.practice) paid += pr.extra || 0;
      // השלמה (בדיקה/סימולציה) שתפסה את מקום התרגול — דקות התרגול עוברות לחוב
      for (const t of plan.tasks) if (t.displaced) missed += t.displaced;
    } else {
      // יום שהאפליקציה לא נפתחה בו
      const est = applyPostpone(state, d, planForDay(state, d, { noCatch: true }));
      const pr = est.tasks.find((t) => t.id === 'practice');
      if (pr) { missed += pr.minutes; out.missedDays++; }
    }
  }
  out.debt = Math.max(0, missed - paid);

  const doneSince = (mode, from) => (state.sessions || []).some((s) => s.mode === mode && s.complete && s.d >= from);
  // בדיקה שבועית: שישי האחרון (לא היום), אם לא נעשתה מאז
  const P = postpones(state);
  const pushedOff = (task, from) => P.some((p) => p.task === task && p.from === from && p.to > day);
  for (let i = 1; i <= 6; i++) {
    const d = addDays(day, -i);
    if (weekdayOf(d) !== 5) continue;
    if (d >= start && !offAt(d) && !isSimDay(state, d) && !doneSince('weekly', d) && !pushedOff('weekly', d)) out.weeklyDue = d;
    break;
  }
  // בדיקה שבועית שנדחתה לתאריך: מגיעה ביום שנקבע (ואם לא נעשתה — ממשיכה עד שבוע אחריו)
  for (const p of P) {
    if (p.task !== 'weekly' || p.to > day || dayDiff(p.to, day) > 7 || doneSince('weekly', p.from)) continue;
    if (weekdayOf(day) === 5 && p.to < day) continue; // ביום שישי יש ממילא בדיקה שבועית
    out.weeklyDue = p.from;
  }
  // סימולציה שפוספסה (עד 10 ימים אחורה)
  for (const s of (state.settings.simDates || []).slice().sort()) {
    if (s >= day || s < start || dayDiff(s, day) > 10 || offAt(s)) continue;
    if (doneSince('sim', s) || pushedOff('sim', s)) continue;
    if (P.some((p) => p.task === 'sim' && p.from === s)) continue; // נדחתה — מטופלת למטה
    const wd = weekdayOf(day);
    if (wd === 5 || wd === 6 || dayDiff(s, day) >= 2) out.simDue = s;
  }
  for (const p of P) {
    if (p.task !== 'sim' || p.to > day || dayDiff(p.to, day) > 7 || doneSince('sim', p.from)) continue;
    out.simDue = p.from;
  }
  return out;
}

// חוב התרגול לתצוגה: כמה דקות, כמה חוזר היום, ובעוד כמה ימי לימוד ייסגר
export function debtInfo(state, today) {
  const debt = catchUp(state, today).debt;
  const d = state.daily?.[today], pr = d?.plan?.tasks?.find((t) => t.id === 'practice');
  const extra = pr?.extra || 0, paid = !!d?.done?.practice;
  const left = Math.max(0, debt - (paid ? extra : 0));
  return { debt: left, today: paid ? 0 : extra, paidToday: paid ? extra : 0, perDay: maxExtra(today), days: Math.ceil(left / maxExtra(today)) };
}

// ---------------------------------------------------------------------------
//  חיזוק יומי: יחס ופרופורציה (6) וביטול בצורות (4), כל יום לימוד עד 70%.
//  70% נמדד ב־20 השאלות האחרונות מסוג זה, בלי "חזרה על טעויות" (שם הייתה אותה שאלה בדיוק),
//  ורק אחרי 12 שאלות לפחות מאז שהחיזוק התחיל.
// ---------------------------------------------------------------------------
export const BOOST = [{ topic: 'arithmetic', sub: 'ratio', n: 6 }, { topic: 'figures', sub: 'xor', n: 4 }];
export const BOOST_GOAL = 0.7;
export function boostStatus(state, b) {
  const list = (state.attempts || []).filter((a) => a.topic === b.topic && a.sub === b.sub && a.mode !== 'errors' && a.mode !== 'lesson');
  const last = list.slice(-20), since = list.filter((a) => a.d >= PUSH_FROM).length;
  const acc = last.length ? last.filter((a) => a.ok).length / last.length : 0;
  return { acc, n: list.length, since, reached: since >= 12 && acc >= BOOST_GOAL };
}
export const boostOpen = (state) => BOOST.filter((b) => !boostStatus(state, b).reached);
export function boostTask(state, day) {
  if (day < PUSH_FROM) return null;
  const open = boostOpen(state);
  if (!open.length) return null;
  const n = open.reduce((a, b) => a + b.n, 0);
  return { id: 'boost', kind: 'quiz', mode: 'boost', title: 'חיזוק: ' + open.map((b) => (b.sub === 'ratio' ? 'יחס ופרופורציה' : 'ביטול בצורות')).join(' ו'),
    sub: open.map((b) => `${b.n} שאלות ${b.sub === 'ratio' ? 'יחס' : 'ביטול'}`).join(' · ') + ' · עד 70%', minutes: Math.round((n * 66) / 60), count: n };
}
export function buildBoost(state, day) {
  const groups = boostOpen(state).map((b) => {
    // רמה לפי הסוג עצמו (לא לפי הנושא): מתחילים ברמת המבחן, ועולים אחרי 75% ב־8 האחרונות
    const own = (state.attempts || []).filter((a) => a.topic === b.topic && a.sub === b.sub && a.mode !== 'errors' && a.lv).slice(-8);
    const lv = own.length === 8 && own.filter((a) => a.ok).length >= 6 ? 2 : 1;
    return Array.from({ length: b.n }, (_, i) => ({ topic: b.topic, sub: b.sub, seed: seedFrom('boost', day, b.sub, i), lv }));
  });
  return interleave(groups);
}

// ---------------------------------------------------------------------------
//  סבב מיון המילים כמשימה של היום. הוא לא נשמר בתוכנית אלא מתווסף בתצוגה, כי המכסה שלו נקבעת
//  לפי מה שנשאר — מה שלא מוין היום פשוט עובר למחר.
// ---------------------------------------------------------------------------
export function withSort(state, day, plan, today) {
  if (!plan || !plan.tasks || plan.off || plan.notStarted || plan.sim) return plan;
  const doneFlag = !!state.daily?.[day]?.done?.wsort;
  const base = { id: 'wsort', kind: 'sort', title: 'סבב מיון מילים' };
  let task = null;
  if (day === today) {
    const s = state.diagnosticDone ? sortInfo(state, day) : null;
    if (s && (s.remaining || s.done || doneFlag)) {
      task = s.remaining && !doneFlag ? { ...base, sub: `${s.remaining} מילים · יודע או לא, עם בדיקת פירוש`, minutes: s.minutes, count: s.remaining, words: s.words }
        : { ...base, sub: `${s.done} מילים מוינו היום`, minutes: 1, count: s.done, words: [], finished: true };
    }
  } else if (doneFlag) task = { ...base, sub: 'הושלם', minutes: 1, words: [], finished: true };
  if (!task) return plan;
  const tasks = plan.tasks.filter((t) => t.id !== 'wsort');
  const at = tasks.findIndex((t) => t.id === 'words');
  tasks.splice(at < 0 ? tasks.length : at, 0, task);
  return { ...plan, tasks, minutes: tasks.reduce((a, t) => a + (t.minutes || 0), 0) };
}

// ---------------------------------------------------------------------------
//  דחייה לתאריך ("דחה לתאריך"): משימה מתוכננת עוברת ליום אחר.
//  נשמר ב-state.postpone (גם בענן, exam_state.data.postpone):
//    { "<task>|<from>": { task, from, to, at } }
//  task = 'weekly' | 'sim' | מזהה משימה ('practice', 'words', 'errors', 'lesson-…')
//  from = היום המקורי (לבדיקה שבועית/סימולציה שבהשלמה: יום שישי / תאריך הסימולציה
//         המקורי; מתקבל גם היום שבו היא מופיעה כרגע). to = התאריך החדש (YYYY-MM-DD).
//  to: null = ביטול הדחייה. at = מילישניות (החדש מנצח במיזוג בין מכשירים).
//  לפני to — המשימה לא מתוכננת; ביום to היא נכנסת לתוכנית.
// ---------------------------------------------------------------------------
export function postpones(state) {
  return Object.values(state?.postpone || {}).filter((p) => p && p.task && p.from && p.to);
}
export function postponeTaskKey(task) {
  return task.mode === 'weekly' ? 'weekly' : task.kind === 'sim' ? 'sim' : String(task.id).split('~')[0];
}
// מאיזה יום המשימה "באה" (לבדיקה/סימולציה בהשלמה — היום המקורי)
export function postponeFrom(task, day) {
  return (task.mode === 'weekly' || task.kind === 'sim') && task.makeup ? task.makeup : task.postponedFrom || day;
}
function awayFrom(P, day, task) {
  const k = postponeTaskKey(task);
  return P.find((p) => p.task === k && p.to > day && (p.from === day || p.from === task.makeup || p.from === task.postponedFrom));
}
// מחיל דחיות על תוכנית של יום (שמורה או מחושבת). בלי דחיות — מחזיר אותה כמו שהיא.
export function applyPostpone(state, day, saved) {
  const plan = dropExtra(saved, state.daily?.[day]?.done);
  const P = postpones(state);
  if (!plan || !P.length || !plan.tasks || plan.off || plan.notStarted) return plan;
  let changed = false, freed = 0;
  const tasks = [];
  for (const t of plan.tasks) {
    if (awayFrom(P, day, t)) {
      changed = true;
      if (t.mode === 'weekly' || t.kind === 'sim') freed = Math.max(freed, t.displaced || Math.max(10, dailyMinutes(state, day) - 12));
      continue;
    }
    tasks.push(t);
  }
  // בדיקה/סימולציה שנדחתה — במקומה תרגול רגיל
  if (freed && !tasks.some((t) => t.id === 'practice') && !awayFrom(P, day, { id: 'practice' })) {
    const count = Math.max(8, Math.round((freed * 60) / 55));
    tasks.push({ id: 'practice', kind: 'quiz', mode: 'daily', title: 'תרגול מעורב', sub: `${count} שאלות משולבות`, minutes: freed, count });
  }
  // משימות רגילות שנדחו ליום הזה
  for (const p of P) {
    if (p.to !== day || p.task === 'weekly' || p.task === 'sim') continue;
    const id = `${p.task}~${p.from}`;
    if (tasks.some((t) => t.id === id)) continue;
    const src = state.daily?.[p.from]?.plan || planForDay(state, p.from, { noCatch: true });
    const orig = src?.tasks?.find((t) => t.id === p.task);
    if (!orig) continue;
    tasks.push({ ...orig, id, postponedFrom: p.from, sub: `נדחה מ${fmtDay(p.from)} · ${orig.sub || ''}` });
    changed = true;
  }
  if (!changed) return plan;
  const out = { ...plan, tasks, minutes: tasks.reduce((a, t) => a + (t.minutes || 0), 0) };
  if (!tasks.some((t) => t.mode === 'weekly')) delete out.weekly;
  if (!tasks.some((t) => t.kind === 'sim')) delete out.sim;
  return out;
}
// התוכנית האפקטיבית של יום: השמורה (או מחושבת) + דחיות
export function planOf(state, day, today) {
  const saved = state.daily?.[day]?.plan;
  const plan = saved || (day >= today ? planForDay(state, day, { noCatch: day !== today }) : null);
  return withSort(state, day, applyPostpone(state, day, plan), today);
}
// משימות שנדחו מהיום הזה (לתצוגה)
export function postponedFromDay(state, day) {
  return postpones(state).filter((p) => p.from === day && p.to > day);
}

// ---------------------------------------------------------------------------
//  השלמת ימים קודמים: משימות רגילות (תרגול, כרטיסיות, שיעור, טעויות) שלא נעשו
//  בשבוע האחרון. מה שמשלימים נרשם על היום המקורי — והחוב שעבר להיום יורד.
//  בדיקה שבועית וסימולציה לא כאן: יש להן השלמה משלהן בתוכנית היומית.
// ---------------------------------------------------------------------------
//  כרטיסיות: מה שלא נעשה ביום קודם כבר נמצא בחבילה של היום (מילה שהגיע זמנה נשארת עד שעושים אותה),
//  ולכן אין השלמה נפרדת — כשמסיימים את החבילה של היום, הכרטיסיות של הימים הקודמים נסגרות איתה.
export const MAKEUP_DAYS = 7;
const PACKS = ['words', 'encards'];
export const isPack = (id) => PACKS.includes(String(id).split('~')[0]);
export function closeOldPacks(state, taskId, today) {
  const id = String(taskId).split('~')[0];
  if (!PACKS.includes(id)) return state;
  let daily = state.daily, n = 0;
  for (let i = 1; i <= MAKEUP_DAYS; i++) {
    const d = addDays(today, -i), x = daily?.[d];
    if (!x?.plan?.tasks?.some((t) => t.id === id) || x.done?.[id]) continue;
    daily = { ...daily, [d]: { ...x, done: { ...(x.done || {}), [id]: true } } }; n++;
  }
  return n ? { ...state, daily } : state;
}
// כמה ימים קודמים מחכים לחבילה של היום
export function openOldPacks(state, today) {
  let n = 0;
  for (let i = 1; i <= MAKEUP_DAYS; i++) { const x = state.daily?.[addDays(today, -i)]; if (x?.plan?.tasks?.some((t) => t.id === 'words') && !x.done?.words) n++; }
  return n;
}
export function makeupDays(state, today) {
  const out = [];
  if (!state.diagnosticDone) return out;
  const start = startOf(state);
  // יום האבחון (והימים שלפניו) — לא נחשבים: אז עוד לא הייתה תוכנית רגילה
  const diag = (state.sessions || []).filter((x) => x.mode === 'diagnostic' && x.complete).map((x) => x.d).sort()[0] || start;
  for (let i = 1; i <= MAKEUP_DAYS; i++) {
    const d = addDays(today, -i);
    if (d < start || d <= diag) break;
    if (isOffDay(state, d)) continue;
    const saved = state.daily?.[d];
    const plan = applyPostpone(state, d, saved?.plan || planForDay(state, d, { noCatch: true }));
    if (!plan || plan.off || plan.notStarted) continue;
    const done = saved?.done || {};
    const tasks = plan.tasks.filter((t) => t.kind !== 'sim' && t.mode !== 'weekly' && t.mode !== 'diagnostic' && t.mode !== 'endiag');
    const left = tasks.filter((t) => !done[t.id] && !(isPack(t.id) && today >= PUSH_FROM));
    if (left.length) out.push({ day: d, plan, left, minutes: left.reduce((a, t) => a + (t.minutes || 0), 0) });
  }
  return out;
}

export function planForDay(state, day, opts = {}) {
  const start = startOf(state);
  if (day < start) return { minutes: 0, tasks: [], notStarted: true, startDate: start };
  const minutes = dailyMinutes(state, day);
  const wd = weekdayOf(day);
  const tasks = [];
  if (isOffDay(state, day)) return { minutes: 0, tasks, off: true };

  if (!state.diagnosticDone) {
    tasks.push({ id: 'diagnostic', kind: 'quiz', mode: 'diagnostic', title: 'אבחון פתיחה', sub: '24 שאלות מכל הנושאים', minutes: 25, count: 24 });
    tasks.push({ id: 'words', kind: 'cards', title: 'כרטיסיות מילים', sub: '10 מילים ראשונות', minutes: 5, count: 10 });
    return { minutes: 30, tasks };
  }
  if (isSimDay(state, day)) {
    tasks.push({ id: 'sim', kind: 'sim', title: 'סימולציה מלאה', sub: `${simSize(day)} שאלות · 3 שעות`, minutes: 180, count: simSize(day) });
    return { minutes: 180, tasks, sim: true };
  }
  const cu = opts.noCatch ? { debt: 0 } : catchUp(state, day);
  // דקות התרגול שהיו ביום הזה — אם השלמה תופסת את מקומן, הן נכנסות לחוב
  const displacedPractice = Math.max(10, minutes - 12);
  if (cu.simDue) {
    tasks.push({ id: 'sim', kind: 'sim', title: 'סימולציה מלאה (השלמה)', sub: `במקום ${fmtDay(cu.simDue)} · ${simSize(day)} שאלות`, minutes: 180, count: simSize(day), makeup: cu.simDue, displaced: displacedPractice });
    return { minutes: 180, tasks, sim: true, makeup: true };
  }
  const deck = wordDeck(state, day);
  const wordsMin = deckMinutes(state, day, deck);
  const push = day >= PUSH_FROM;
  const boost = boostTask(state, day);
  const ratioLesson = push && !state.lessons?.ratio?.done
    ? { id: 'lesson-ratio', kind: 'lesson', topic: 'ratio', title: 'לימוד: יחס ופרופורציה', sub: 'שיעור קצר עם דוגמאות', minutes: 6 } : null;
  // אנגלית: אבחון / 10 דקות ביום — נוסף על התוכנית, לא במקום התרגול
  // ביום של בדיקה שבועית אין "מבחן קצר באנגלית" — הבדיקה כבר כוללת אנגלית
  const en = englishTasks(state, day).filter((x) => x.id !== 'entest' || !(wd === 5 || cu.weeklyDue));
  const enMin = en.reduce((a, t) => a + t.minutes, 0);
  if (wd === 5 || cu.weeklyDue) {
    const makeup = wd !== 5;
    // מ־25.12 יש בבדיקה גם בלוק של 8 שאלות אנגלית
    const withEn = day >= EN_DIAG_DAY, wq = weeklySize(day), wm = weeklyMinutes(day);
    tasks.push({ id: 'weekly', kind: 'quiz', mode: 'weekly', title: makeup ? 'בדיקה שבועית (השלמה)' : 'בדיקה שבועית', sub: makeup ? `מ${fmtDay(cu.weeklyDue)} · ${wq} שאלות · ${wm} דק׳` : `${wq} שאלות · ${wm} דק׳ בזמן אמת${withEn ? ' · כולל אנגלית' : ''}`, minutes: wm, count: wq, ...(makeup ? { makeup: cu.weeklyDue, displaced: displacedPractice } : {}) });
    if (ratioLesson) tasks.push(ratioLesson);
    if (boost) tasks.push(boost);
    if (deck.length) tasks.push({ id: 'words', kind: 'cards', title: 'כרטיסיות מילים', sub: `${deck.length} מילים`, minutes: wordsMin, count: deck.length });
    tasks.push(...en);
    return { minutes: wm + wordsMin + enMin + (ratioLesson?.minutes || 0) + (boost?.minutes || 0), tasks, weekly: true };
  }
  if (deck.length) tasks.push({ id: 'words', kind: 'cards', title: 'כרטיסיות מילים', sub: `${deck.length} מילים`, minutes: wordsMin, count: deck.length });
  const errs = dueErrors(state, day).length;
  let errMin = 0;
  if (errs >= 3) {
    const n = Math.min(push && errs > 40 ? 12 : 8, errs); // מחברת מלאה — קצת יותר ביום, כדי שהיא תתרוקן
    errMin = Math.max(4, Math.round(n * 0.8));
    tasks.push({ id: 'errors', kind: 'quiz', mode: 'errors', title: 'חזרה על טעויות', sub: push ? `${n} שאלות חדשות במקום אלה שטעית בהן` : `${n} שאלות שטעית בהן`, minutes: errMin, count: n });
  }
  // שיעור: הנושא החלש ביותר שעוד לא נלמד
  // ביום עם שיעור היחס לא מוסיפים שיעור של נושא חדש, כדי לא להעמיס
  const nextL = nextLessonTopic(state, day), enL = enNextLesson(state, day), lessonTopic = nextL && (ratioLesson || enL) && TOPIC[nextL].maxLv ? null : nextL;
  let lessonMin = 0;
  if (lessonTopic) {
    lessonMin = 6;
    tasks.push({ id: `lesson-${lessonTopic}`, kind: 'lesson', topic: lessonTopic, title: `לימוד: ${TOPIC[lessonTopic].name}`, sub: 'הסבר קצר עם דוגמאות', minutes: lessonMin });
  }
  if (ratioLesson) tasks.push(ratioLesson);
  if (enL) tasks.push({ id: `lesson-${enL}`, kind: 'lesson', topic: enL, title: `לימוד: ${enL === 'enread' ? 'קטע ארוך באנגלית' : 'צורות הפועל באנגלית'}`, sub: 'שיעור קצר עם דוגמאות', minutes: 7 });
  if (boost) tasks.push(boost);
  const basePractice = Math.max(push ? MIN_PRACTICE : 10, minutes - wordsMin - errMin - lessonMin);
  // השלמה: חלק מהחוב נכנס לתרגול של היום, בלי לעבור את תקרת היום
  const extra = Math.max(0, Math.min(cu.debt || 0, maxExtra(day), push ? 999 : MAX_DAY - (wordsMin + errMin + lessonMin + basePractice)));
  const practiceMin = basePractice + extra;
  const count = Math.max(8, Math.round((practiceMin * 60) / 55));
  // מ־25.12 התרגול המעורב ראשון: כשהוא היה אחרון ברשימה, הוא זה שנשאר בלי זמן
  tasks[push ? 'unshift' : 'push']({ id: 'practice', kind: 'quiz', mode: 'daily', title: 'תרגול מעורב', sub: extra ? push ? `${count} שאלות · כולל ${extra} דק׳ מהחוב` : `${count} שאלות · ‎+${extra} דק׳ השלמה` : `${count} שאלות משולבות`, minutes: practiceMin, count, ...(extra ? { extra } : {}) });
  const ex = extraTask(state, day);
  if (ex) tasks.push(ex);
  tasks.push(...en);
  const total = push ? tasks.reduce((a, t) => a + (t.minutes || 0), 0) : minutes + extra + enMin;
  return { minutes: total, tasks, ...(extra ? { extra } : {}) };
}

export function nextLessonTopic(state, day) {
  const pending = [...TOPICS, ...(X_ON && day >= X_FROM ? X_TOPICS : [])].filter((t) => !state.lessons?.[t.id]?.done);
  if (!pending.length) return null;
  // שיעור אחד ביום לכל היותר; אם כבר נלמד שיעור היום — לא מוסיפים
  if (Object.values(state.lessons || {}).some((l) => l.at === day && l.done)) return null;
  pending.sort((a, b) => statsFor(state.attempts, a.id).mastery - statsFor(state.attempts, b.id).mastery);
  return pending[0].id;
}

export function dayProgress(state, day) {
  const plan = planForDay(state, day);
  const done = state.daily?.[day]?.done || {};
  const finished = plan.tasks.filter((t) => done[t.id]).length;
  return { plan, done, finished, total: plan.tasks.length, remaining: plan.tasks.filter((t) => !done[t.id]) };
}

// ---------------------------------------------------------------------------
//  מה המערכת החליטה — הסבר אנושי לכל החלטה (רק במסך ההתקדמות)
// ---------------------------------------------------------------------------
export function decisions(state, today) {
  const out = [];
  if (!state.attempts.length) {
    out.push({ icon: 'compass-outline', text: 'מתחילים באבחון פתיחה — 3 שאלות מכל נושא, כדי לדעת מאיפה להתחיל.' });
    return out;
  }
  const p = pace(state, today);
  const mins = dailyMinutes(state, today);
  const cu = catchUp(state, today);
  if (cu.simDue) out.push({ icon: 'calendar-outline', text: `הסימולציה של ${fmtDay(cu.simDue)} פוספסה — היא נכנסה לתוכנית של היום.` });
  if (cu.weeklyDue) out.push({ icon: 'clipboard-outline', text: `הבדיקה השבועית של ${fmtDay(cu.weeklyDue)} פוספסה — היא עברה להיום. התרגול של היום לא הולך לאיבוד: הוא מתפזר על הימים הבאים.` });
  if (cu.debt > 0) out.push({ icon: 'refresh-circle-outline', text: `${cu.debt} דקות תרגול שפוספסו בימים האחרונים — מתפזרות על הימים הבאים, עד ${maxExtra(today)} דקות ביום.` });
  if (p.status === 'behind') out.push({ icon: 'trending-up', text: `הזמן היומי עלה ל־${mins} דקות — המוכנות ${Math.round(p.now * 100)}% והקצב דורש ${Math.round(p.expected * 100)}%.` });
  else if (p.status === 'ahead') out.push({ icon: 'checkmark-circle-outline', text: `אתה לפני הקצב (${Math.round(p.now * 100)}% מול ${Math.round(p.expected * 100)}%). שומרים על ${mins} דקות ביום.` });

  // רמות: מה השתנה בשבוע האחרון, ומי קרוב לעלות
  const weekAgo = addDays(today, -7);
  for (const t of TOPICS) {
    const L = levelFor(state.attempts, t.id);
    const ev = L.last && L.last.d && L.last.d >= weekAgo ? L.last : null;
    if (ev && ev.to > ev.from) out.push({ icon: 'arrow-up-circle-outline', text: `עלית רמה ב${t.name}: עכשיו "${LEVEL_NAMES[ev.to]}" (${ev.why}). פחות שאלות קלות — יותר אתגר.` });
    else if (ev && ev.to < ev.from) out.push({ icon: 'arrow-down-circle-outline', text: `ב${t.name} ירדת זמנית ל"${LEVEL_NAMES[ev.to]}" (${ev.why}) — לחזק את הבסיס. ${LEVEL_RUN} נכונות ברצף מחזירות למעלה.` });
    else if (L.near) out.push({ icon: 'trending-up', text: `ב${t.name} אתה קרוב לרמה הבאה ("${LEVEL_NAMES[L.level + 1]}") — ${Math.round(L.acc * 100)}% לאחרונה.` });
    if (L.slow) out.push({ icon: 'timer-outline', text: `${t.name}: מדויק זה טוב, אבל לאט — ${Math.round(L.avgMs / 1000)} שניות לתשובה נכונה, היעד ${Math.round(L.budget / 1000)}. הרמה לא נעצרת בגלל זה, אבל במבחן יש שעון.` });
  }
  const table = topicTable(state.attempts).filter((t) => t.stats.n >= 5);
  const weakest = [...table].sort((a, b) => a.stats.mastery - b.stats.mastery)[0];
  if (weakest) {
    const sub = [...weakest.subs].filter((s) => s.stats.n >= 2).sort((a, b) => a.stats.mastery - b.stats.mastery)[0];
    out.push({ icon: 'locate-outline', text: `יותר שאלות ב${weakest.name}${sub ? ` (בעיקר ${sub.name})` : ''} — דיוק ${Math.round(weakest.stats.recentAcc * 100)}% לאחרונה.` });
  }
  const rush = [...table].sort((a, b) => b.stats.fastWrong - a.stats.fastWrong)[0];
  if (rush && rush.stats.fastWrong >= 3) out.push({ icon: 'flash-outline', text: `${rush.stats.fastWrong} טעויות מהירות ב${rush.name}. עונים מהר מדי — קרא את כל ארבע התשובות לפני שבוחרים.` });
  const flip = [...table].sort((a, b) => b.stats.flipWrong - a.stats.flipWrong)[0];
  if (flip && flip.stats.flipWrong >= 2) out.push({ icon: 'swap-vertical', text: `ב${flip.name} שינית ${flip.stats.flipWrong} פעמים תשובה נכונה לשגויה. סמוך על הניתוח הראשון.` });
  const reasons = {};
  Object.values(state.errors || {}).forEach((e) => { if (e.reason) reasons[e.reason] = (reasons[e.reason] || 0) + 1; });
  if ((reasons.read || 0) >= 3) out.push({ icon: 'eye-outline', text: `${reasons.read} טעויות קריאה. לפני שבוחרים — לקרוא את השאלה עד הסוף, במיוחד מילים כמו "לא" ו"בהכרח".` });
  if ((reasons.rule || 0) >= 3) out.push({ icon: 'book-outline', text: 'כמה טעויות של "לא ידעתי את החוק" — כדאי לחזור על הלימוד בנושאים האלה.' });
  const errs = openErrors(state).length;
  if (errs) out.push({ icon: 'bookmark-outline', text: `${errs} שאלות במחברת הטעויות. במקום כל אחת מגיעה שאלה חדשה מאותו סוג, עד שתענה נכון בשני ימים שונים.` });
  const ws = wordStats(WORDS.filter((w) => w.tier !== 'E'), state.cards, today);
  if (ws.due) out.push({ icon: 'albums-outline', text: `${ws.due} מילים לחזרה היום (חזרה מרווחת). אתה יודע ${ws.known} מתוך ${ws.total}, ועוד ${ws.fresh} לא נראו.` });
  const next = nextSimDate(state, today);
  if (next) out.push({ icon: 'calendar-outline', text: `הסימולציה המלאה הבאה: ${fmtDay(next)} — 3 שעות בתנאי מבחן.` });
  return out.slice(0, 9);
}

export function nextSimDate(state, today) {
  return (state.settings.simDates || []).filter((d) => d >= today).sort()[0] || null;
}

const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
export function fmtDay(k) {
  const [y, m, d] = k.split('-').map(Number);
  return `${d} ב${MONTHS[m - 1]}`;
}

// חלון המבחן: התאריך המדויק לא ידוע — הוא יכול ליפול בכל יום בחלון.
// examDate = היום הראשון בחלון (התוכנית מכוונת להיות מוכנים עד אליו), examDateLast = האחרון.
export function examWindow(state) {
  const first = state.settings.examDate;
  const last = state.settings.examDateLast && state.settings.examDateLast > first ? state.settings.examDateLast : first;
  return { first, last, isWindow: last !== first };
}

export function fmtWindow(state) {
  const { first, last, isWindow } = examWindow(state);
  if (!isWindow) return fmtDay(first);
  const [, m1, d1] = first.split('-').map(Number);
  const [, m2, d2] = last.split('-').map(Number);
  // הטווח "18–31" מבודד כ־LTR — אחרת בטקסט עברי הוא מוצג הפוך (31–18)
  return m1 === m2 ? `\u2066${d1}–${d2}\u2069 ב${MONTHS[m1 - 1]}` : `${fmtDay(first)} – ${fmtDay(last)}`;
}

// שורת ספירה לאחור: לפני החלון / בתוך החלון / אחריו
export function examCountdown(state, today) {
  const { first, last, isWindow } = examWindow(state);
  const n = dayDiff(today, first);
  if (n > 0) return isWindow ? `עוד ${n} ימים לחלון המבחן (${fmtWindow(state)})` : `עוד ${n} ימים למבחן (${fmtDay(first)})`;
  if (today <= last) return isWindow ? `חלון המבחן פתוח · עד ${fmtDay(last)}` : 'המבחן היום';
  return isWindow ? 'חלון המבחן הסתיים' : 'המבחן עבר';
}

export { addDays, subName, okDaysOf, errorVariant, errorAfter };

// ---------------------------------------------------------------------------
//  סטטוס יום ללוח החודשי של פנמ"צ
//  done = כל המשימות · partial = חלק · missed = כלום · off = חופש · today/future
//  kind = 'sim' | 'weekly' | null (מה מיוחד ביום הזה)
// ---------------------------------------------------------------------------
export function examDay(state, day, today) {
  if (!state) return { status: 'none' };
  if (day < startOf(state)) return { status: 'none' };
  if (isOffDay(state, day)) return { status: 'off' };
  const excused = isExcusedDay(state, day);
  const saved = state.daily?.[day];
  const plan = planOf(state, day, today);
  const kind = plan?.sim ? 'sim' : plan?.weekly ? 'weekly' : isSimDay(state, day) ? 'sim' : weekdayOf(day) === 5 ? 'weekly' : null;
  const done = saved?.done || {};
  const tasks = plan?.tasks || [];
  const n = tasks.filter((t) => done[t.id]).length;
  const sessions = (state.sessions || []).filter((s) => s.d === day && s.complete);
  if (day > today) return { status: 'future', kind, tasks, done, sessions };
  if (tasks.length && n === tasks.length) return { status: 'done', kind, tasks, done, sessions };
  if (excused) return { status: 'excused', kind, tasks, done, sessions, excused: true };
  if (day === today) return { status: 'today', kind, tasks, done, sessions };
  if (n > 0) return { status: 'partial', kind, tasks, done, sessions };
  return { status: 'missed', kind, tasks, done, sessions };
}

export function examMonthStats(state, keys, today) {
  let done = 0, due = 0;
  for (const k of keys) {
    if (!k || k > today) continue;
    const s = examDay(state, k, today).status;
    if (s === 'none' || s === 'off' || s === 'excused') continue;
    if (k === today && s !== 'done') continue;
    due++;
    if (s === 'done') done++;
  }
  return { done, due };
}

// ---------------------------------------------------------------------------
//  דוח מצב — טקסט קצר להעתקה (למשל כדי לשלוח לניתוח). רק מספרים, בלי פרטים אישיים.
// ---------------------------------------------------------------------------
const MODE_HE = { weekly: 'בדיקה שבועית', sim: 'סימולציה', diagnostic: 'אבחון', daily: 'תרגול', topic: 'תרגול נושא', errors: 'טעויות', endiag: 'אבחון אנגלית', english: 'אנגלית', boost: 'חיזוק', extra: 'נושאים נוספים', entest: 'מבחן קצר באנגלית' };
const REASON_HE = { rule: 'לא ידעתי את החוק', calc: 'טעות בחישוב', read: 'קראתי לא נכון', time: 'לחץ זמן', guess: 'ניחשתי' };

export function statusReport(state, today) {
  const A = state.attempts.filter((a) => a.mode !== 'lesson' && !SIDE.has(a.topic));
  const p = pace(state, today);
  const conf = readinessConfidence(state.attempts);
  const pct = (x) => `${Math.round(x * 100)}%`;
  const L = [];
  L.push(`דוח מצב — ${today}`);
  L.push(`${examCountdown(state, today).replace(/[⁦-⁩]/g, '')}`);
  L.push(`מוכנות: ${pct(p.now)} (קצב מצפה ל־${pct(p.expected)}) · ${A.length} שאלות${conf.solid ? '' : ' · הערכה ראשונית'}`);
  L.push('');
  L.push('נושא | רמה | חוזק | שאלות | דיוק ב־20 אחרונות | זמן ממוצע לתשובה נכונה / יעד');
  for (const t of TOPICS) {
    const s = statsFor(A, t.id);
    const st = strengthOf(A, t.id);
    L.push(`${t.name} | ${LEVEL_NAMES[levelFor(A, t.id).level]} | ${pct(st.strength)} | ${s.n} | ${s.n ? pct(s.recentAcc) : '—'} | ${s.avgMs ? Math.round(s.avgMs / 1000) + 'ש׳' : '—'} / ${Math.round(s.budget / 1000)}ש׳`);
    const subs = t.subs.map(([id, name]) => ({ name, s: statsFor(A, t.id, id) })).filter((x) => x.s.n);
    if (subs.length) L.push('   ' + subs.map((x) => `${x.name} ${x.s.n}ש׳/${pct(x.s.recentAcc)}`).join(' · ').replace(/ש׳\//g, ' שאלות, '));
  }
  // ארבעת הנושאים הנוספים — מוכנות נפרדת
  const xr = extraReadiness(state);
  if (X_ON && xr.n) {
    L.push('');
    L.push(`נושאים נוספים: מוכנות ${pct(xr.value)} · ${xr.n} שאלות`);
    for (const t of xr.topics) {
      const s = statsFor(state.attempts, t.id);
      L.push(`${t.name} | ${LEVEL_NAMES[t.level.level]} | ${pct(t.strength)} | ${s.n} | ${s.n ? pct(s.recentAcc) : '—'} | ${s.avgMs ? Math.round(s.avgMs / 1000) + 'ש׳' : '—'} / ${Math.round(s.budget / 1000)}ש׳`);
      const subs = t.subs.map(([id, name]) => ({ name, s: statsFor(state.attempts, t.id, id) })).filter((x) => x.s.n);
      if (subs.length) L.push('   ' + subs.map((x) => `${x.name} ${x.s.n} שאלות, ${pct(x.s.recentAcc)}`).join(' · '));
    }
  }
  // אנגלית — מוכנות נפרדת
  if (enDiagDone(state) || state.attempts.some((a) => a.topic === 'english')) {
    const er = enReadiness(state);
    const res = enDiagResult(state);
    L.push('');
    L.push(`אנגלית: מוכנות ${pct(er.value)} · ${er.n} שאלות${res ? '' : ' · אבחון עוד לא נעשה'}`);
    L.push('תת־נושא | רמה | שאלות | דיוק ב־12 אחרונות | זמן לתשובה נכונה / יעד');
    for (const sub of EN_SUBS) {
      const s = enSubStats(state, sub);
      if (!s.n) continue;
      L.push(`${enSubName(sub)} | ${EN_LEVEL_NAMES[enLevel(state, sub, res)]} | ${s.n} | ${s.acc == null ? '—' : pct(s.acc)} | ${s.avgMs ? Math.round(s.avgMs / 1000) + 'ש׳' : '—'} / ${Math.round(s.budget / 1000)}ש׳`);
    }
  }
  const tests = (state.sessions || []).filter((s) => ['weekly', 'sim', 'diagnostic', 'endiag', 'entest'].includes(s.mode) && s.complete);
  if (tests.length) {
    L.push('');
    L.push('בדיקות:');
    for (const s of tests) {
      const byT = {};
      (s.items || []).forEach((it) => { const b = (byT[it.topic] = byT[it.topic] || [0, 0]); b[1]++; if (it.ok) b[0]++; });
      const per = Object.entries(byT).map(([k, [ok, n]]) => `${TOPIC[k]?.short || k} ${ok}/${n}`).join(', ');
      L.push(`${s.d} ${MODE_HE[s.mode]}: ${s.correct}/${s.n} (${pct(s.correct / Math.max(1, s.n))}), ${Math.round((s.durationMs || 0) / 60000)} דק׳ — ${per}`);
    }
  }
  const errs = Object.values(state.errors || {});
  if (errs.length) {
    const rs = {};
    errs.forEach((e) => { const k = e.reason || 'none'; rs[k] = (rs[k] || 0) + 1; });
    L.push('');
    L.push(`מחברת טעויות: ${errs.length} פתוחות · סיבות: ${Object.entries(rs).map(([k, v]) => `${REASON_HE[k] || 'לא סומנה'} ${v}`).join(', ')}`);
  }
  const days = Object.keys(state.daily || {}).sort();
  const doneDays = days.filter((d) => d < today && Object.keys(state.daily[d]?.done || {}).length);
  const wst = wordStats(WORDS.filter((w) => w.tier !== 'E'), state.cards || {}, today);
  L.push(`ימי תרגול עם משימה שהושלמה: ${doneDays.length} · מילים: יודע ${wst.known}, בלימוד ${wst.learning}, לא נראו ${wst.fresh} (מתוך ${wst.total}) · חוב תרגול: ${debtInfo(state, today).debt} דק׳`);
  return L.join('\n');
}
