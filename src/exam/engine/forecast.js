// ============================================================================
//  הערכת ציון 0–100: איזה אחוז מהשאלות היה יוצא נכון אם המבחן היה היום, ומה צפוי ביום המבחן.
//  שונה מ"מוכנות": המוכנות מתחילה מניחוש (25%) ודורשת הוכחה בכל סוג שאלה. כאן מעריכים תוצאה.
//
//  לכל נושא: ממוצע התשובות, כשהחדשות שוקלות יותר (0.96 לכל שאלה אחורה), מבחנים שוקלים פי 1.5, וטעות
//  ברמה גבוהה מהמבחן שוקלת פחות. כשיש מעט שאלות, ההערכה נמשכת לממוצע הכללי (K). הנושאים משוקללים לפי
//  הסימולציה. שאלות שנשארו ריקות במבחנים האחרונים מורידות מהציון, כי ריקה = טעות.
//  הטווח: אי־הוודאות בכל נושא + המקריות של מבחן אחד + 4 נקודות שהמודל עצמו עלול לטעות בהן (80%).
//  הציון הקשוח (strict): מה שמוצג בגדול. הקצה התחתון של הטווח — רק מה שכבר הוכח. קרוב ל־100 הוא מתקרב
//  להערכה עצמה (לכל היותר פי 1.5 מהטעויות הצפויות), כדי שמי שעונה הכול נכון באמת יוכל להגיע לשם.
//  תיל נותנים ציון 200–800 ולא מפרסמים איך מגיעים אליו, ולכן זה אחוז נכונות ולא ציון תיל.
// ============================================================================
import { TOPIC, X_TOPICS, simSections, X_FROM } from '../topics';
import { addDays, dayDiff } from './time';

const DECAY = 0.96, TEST_W = 1.5, K = 6, MODEL_SD = 0.04, Z80 = 1.28;
const TEST_MODES = new Set(['sim', 'weekly', 'diagnostic', 'endiag', 'entest']);
const WRONG_W = [1, 1, 0.75, 0.5, 0.35, 0.25];
const NEW = new Set(X_TOPICS.map((t) => t.id));
export const strictOf = (score, half) => Math.max(0, score - half, 1 - 1.5 * (1 - score));
export const FORECAST_MIN = 40; // פחות מזה — אין הערכה

function mean(list, prior, k) {
  let w = 0, c = 0, g = 1;
  for (let i = list.length - 1; i >= 0 && g > 1e-4; i--, g *= DECAY) {
    const a = list[i], x = g * (TEST_MODES.has(a.mode) ? TEST_W : 1) * (a.ok ? 1 : WRONG_W[a.lv || 1]);
    w += x; if (a.ok) c += x;
  }
  return { p: (c + prior * k) / (w + k), w };
}
// כמה מהשאלות נענו במבחנים האחרונים (ריקה נחשבת טעות)
function answeredShare(sessions) {
  const t = sessions.filter((s) => (s.mode === 'sim' || s.mode === 'weekly') && s.complete && s.n && s.answered != null).slice(-3);
  const n = t.reduce((a, s) => a + s.n, 0);
  return n ? t.reduce((a, s) => a + s.answered, 0) / n : 1;
}
export function forecast(attempts, sessions = []) {
  const real = attempts.filter((a) => a.mode !== 'lesson' && TOPIC[a.topic]);
  if (real.length < FORECAST_MIN) return null;
  const sec = simSections(X_FROM), total = sec.reduce((a, s) => a + s.count, 0), done = answeredShare(sessions);
  const by = Object.fromEntries(sec.map((s) => [s.topic, real.filter((a) => a.topic === s.topic)]));
  // הממוצע הכללי: ממוצע הנושאים שתורגלו, לפי משקלם. לא לפי סדר התשובות — אחרת התרגול האחרון קובע הכול
  const known = sec.filter((s) => by[s.topic].length >= 3), kw = known.reduce((a, s) => a + s.count, 0);
  const all = kw ? known.reduce((a, s) => a + s.count * mean(by[s.topic], 0.65, K).p, 0) / kw : 0.65;
  let score = 0, v = MODEL_SD ** 2;
  const topics = sec.map(({ topic, count }) => {
    const list = by[topic], share = count / total;
    // נושא חדש שעוד לא תורגל: מעט מתחת לממוצע
    const { p, w } = mean(list, NEW.has(topic) ? Math.max(0.25, all - 0.08) : all, K);
    score += share * p; v += share ** 2 * ((p * (1 - p)) / (w + K)) + (share * p * (1 - p)) / total;
    return { id: topic, name: TOPIC[topic].name, p, n: list.length, share, gain: share * (1 - p) };
  });
  const half = Z80 * Math.sqrt(v);
  return { score: score * done, strict: strictOf(score * done, half), lo: Math.max(0, score * done - half), hi: Math.min(1, score * done + half), topics, answered: done };
}

// ההיסטוריה: אותה נוסחה בדיוק, רק עם מה שהיה ידוע בכל יום
export function forecastHistory(state, from, today, max = 24) {
  const passed = Math.max(0, dayDiff(from, today)), step = Math.max(1, Math.ceil(passed / max)), out = [];
  const at = (i) => { const d = addDays(from, i), f = forecast(state.attempts.filter((a) => a.d && a.d <= d), (state.sessions || []).filter((s) => s.d <= d)); if (f) out.push({ i, ...f }); };
  for (let i = 0; i < passed; i += step) at(i);
  at(passed);
  return out;
}
// יום המבחן: ממשיכים את קצב סגירת הפער ל־100 מ־3 השבועות האחרונים, אבל רק 60% ממנו (השיפור מאט), ועד 95.
// הקצב נמדד רק בנושאים שהיו בהם מספיק שאלות גם אז: נושא חדש שנוסף מזיז את הציון, אבל הוא לא ירידה שלך
export function projectScore(history, daysLeft) {
  const now = history[history.length - 1];
  if (!now) return null;
  const before = history.find((h) => now.i - h.i <= 21) || history[0], days = now.i - before.i;
  const both = now.topics.map((t) => [t, before.topics.find((x) => x.id === t.id)]).filter(([, b]) => b && b.n >= 10), w = both.reduce((a, [t]) => a + t.share, 0);
  const then = w ? both.reduce((a, [t, b]) => a + t.share * b.p, 0) / w : 0, cur = w ? both.reduce((a, [t]) => a + t.share * t.p, 0) / w : 0;
  const k = days >= 7 && w ? Math.min(0.03, Math.max(0, Math.log((1 - then) / Math.max(0.02, 1 - cur)) / days)) : 0;
  const score = Math.min(Math.max(0.95, now.score), 1 - (1 - now.score) * Math.exp(-k * 0.6 * Math.max(0, daysLeft)));
  const half = (now.hi - now.lo) / 2 + 0.0015 * Math.max(0, daysLeft); // רחוק יותר = פחות ודאי
  // הציון הקשוח שיוצג ביום המבחן: אותה החמרה כמו היום, בלי אי־הוודאות של המרחק
  return { score, strict: Math.max(now.strict, strictOf(score, (now.hi - now.lo) / 2)), lo: Math.max(0, score - half), hi: Math.min(1, score + half) };
}
