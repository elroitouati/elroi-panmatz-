// ============================================================================
//  הערכת ציון 0–100: איזה אחוז מהשאלות היה יוצא נכון אם המבחן היה היום, ומה צפוי ביום המבחן.
//  שונה מ"מוכנות": המוכנות מתחילה מניחוש (25%) ודורשת הוכחה בכל סוג שאלה. כאן מעריכים תוצאה.
//
//  לכל נושא דירוג יכולת (כמו בשחמט): לכל רמת שאלה יש קושי, והסיכוי לענות נכון הוא
//  ניחוש + (1 − ניחוש) · σ(יכולת − קושי). לכן נכון בשאלה קשה מעלה הרבה, טעות בה כמעט לא מורידה,
//  ועליית רמה לבדה לא יכולה להוריד את הציון. הציון = הסיכוי בשאלה ברמת המבחן, משוקלל לפי הסימולציה.
//  • תשובות במבחנים שוקלות פי 1.5, ותרגול נחשב קל יותר ממבחן (PRACTICE), כי אין בו לחץ זמן.
//  • נושא עם מעט תשובות נשען על הרמה הכללית; נושא חדש בלי תשובות — מתחתיה, אבל תמיד בחישוב.
//  • שאלות שנשארו ריקות במבחנים האחרונים מורידות מהציון, כי ריקה = טעות.
//  הפרמטרים נבחרו לפי חיזוי יום־קדימה על תשובות אמיתיות ונבדקו מול הבדיקות והסימולציה הקודמות.
//  הטווח (80%): אי־הוודאות בכל נושא + המקריות של מבחן אחד + 4 נקודות שהמודל עצמו עלול לטעות בהן.
//  הרצפה (strict): הקצה התחתון; קרוב ל־100 היא מתקרבת לציון עצמו (לכל היותר פי 1.5 מהטעויות הצפויות).
//  תיל נותנים ציון 200–800 ולא מפרסמים איך מגיעים אליו, ולכן זה אחוז נכונות ולא ציון תיל.
// ============================================================================
import { TOPIC, X_TOPICS, simSections, X_FROM } from '../topics';
import { addDays, dayDiff } from './time';

const GUESS = 0.25, DECAY = 0.94, TEST_W = 1.5, PRACTICE = 0.3, PRIOR_MEAN = 0.9, PRIOR_N = 2, PRIOR_SD = 0.8, NEW_GAP = 0.6, MODEL_SD = 0.04, Z80 = 1.28;
const HARD = [0, 0, 0.4, 0.7, 1, 1.3]; // קושי לפי רמה; 1 = רמת המבחן (ותשובות ישנות בלי רמה)
const HARD_EN = [0, -0.4, 0, 0.4, 0.7]; // באנגלית רמת המבחן היא 2
const TEST_MODES = new Set(['sim', 'weekly', 'diagnostic', 'endiag', 'entest']);
const NEW = new Set(X_TOPICS.map((t) => t.id));
export const strictOf = (score, half) => Math.max(0, score - half, 1 - 1.5 * (1 - score));
export const FORECAST_MIN = 40; // פחות מזה — אין הערכה

// רשת של יכולות אפשריות, וטבלת לוג־סיכויים לכל קושי (מחושבת פעם אחת)
const GRID = Array.from({ length: 73 }, (_, k) => -3 + k * 0.125);
const chance = (x) => GUESS + (1 - GUESS) / (1 + Math.exp(-x));
const AT_EXAM = GRID.map(chance), LOGS = {};
const logs = (b) => (LOGS[b] = LOGS[b] || [GRID.map((x) => Math.log(1 - chance(x - b))), GRID.map((x) => Math.log(chance(x - b)))]);

// תשובות שאפשר ללמוד מהן: פעם ראשונה של כל שאלה (בחזרה על אותה שאלה זוכרים את התשובה, והשלמות כפולות
// חזרו על אותן שאלות), ובלי חיבור/ביטול מהמחולל הישן, שבחלק מהן היו שתי תשובות נכונות
export function cleanAttempts(attempts) {
  const seen = new Set();
  return attempts.filter((a) => {
    if (a.mode === 'lesson' || !TOPIC[a.topic]) return false;
    const ref = String(a.ref || '').replace(/~$/, ''), made = !ref || /^g\d$/.test(ref);
    const key = made ? `${a.topic}:${a.sub}:${a.seed ?? a.t}:${ref}:${a.lv || 0}` : `${a.topic}:${ref}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return !(a.topic === 'figures' && (a.sub === 'union' || a.sub === 'xor') && !ref && a.seed != null);
  });
}
// כמה התשובות תומכות בכל יכולת אפשרית
function evidence(list) {
  const L = new Array(GRID.length).fill(0);
  for (let i = list.length - 1, g = 1; i >= 0 && g > 0.005; i--, g *= DECAY) {
    const a = list[i], test = TEST_MODES.has(a.mode), hard = a.topic === 'english' ? HARD_EN[a.lv || 2] ?? 0.7 : HARD[a.lv || 1] ?? 1.3;
    const row = logs(Math.round((hard - (test ? 0 : PRACTICE)) * 100) / 100)[a.ok ? 1 : 0], w = g * (test ? TEST_W : 1);
    for (let k = 0; k < L.length; k++) L[k] += w * row[k];
  }
  return L;
}
// יכולת ממוצעת, הסיכוי בשאלת מבחן והשונות שלו
function estimate(L, mean) {
  let top = -Infinity, s = 0, p = 0, pp = 0, skill = 0;
  const full = L.map((x, k) => { const y = x - (GRID[k] - mean) ** 2 / (2 * PRIOR_SD ** 2); if (y > top) top = y; return y; });
  full.forEach((x, k) => { const q = Math.exp(x - top); s += q; p += q * AT_EXAM[k]; pp += q * AT_EXAM[k] ** 2; skill += q * GRID[k]; });
  return { p: p / s, v: pp / s - (p / s) ** 2, skill: skill / s };
}
// כמה מהשאלות נענו במבחנים האחרונים (ריקה נחשבת טעות)
function answeredShare(sessions) {
  const t = sessions.filter((s) => (s.mode === 'sim' || s.mode === 'weekly') && s.complete && s.n && s.answered != null).slice(-3);
  const n = t.reduce((a, s) => a + s.n, 0);
  return n ? t.reduce((a, s) => a + s.answered, 0) / n : 1;
}
export const canForecast = (attempts) => attempts.filter((a) => a.mode !== 'lesson').length >= FORECAST_MIN;
export function forecast(attempts, sessions = [], sections = simSections(X_FROM)) {
  if (!canForecast(attempts)) return null;
  const real = cleanAttempts(attempts), total = sections.reduce((a, s) => a + s.count, 0), done = answeredShare(sessions);
  const by = Object.fromEntries(sections.map((s) => [s.topic, []]));
  for (const a of real) by[a.topic]?.push(a);
  const L = Object.fromEntries(sections.map((s) => [s.topic, evidence(by[s.topic])]));
  // הרמה הכללית: ממוצע הנושאים שתורגלו. ממנה מתחיל כל נושא
  const known = sections.filter((s) => by[s.topic].length >= 3);
  let mean = PRIOR_MEAN;
  for (let r = 0; r < 3; r++) mean = (PRIOR_MEAN * PRIOR_N + known.reduce((a, s) => a + estimate(L[s.topic], mean).skill, 0)) / (PRIOR_N + known.length);
  let score = 0, v = MODEL_SD ** 2;
  const topics = sections.map(({ topic, count }) => {
    const n = by[topic].length, share = count / total, e = estimate(L[topic], mean - (NEW.has(topic) || !n ? NEW_GAP : 0));
    score += share * e.p; v += share ** 2 * e.v + (share * e.p * (1 - e.p)) / total;
    return { id: topic, name: TOPIC[topic].name, p: e.p, n, share, gain: share * (1 - e.p) };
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
