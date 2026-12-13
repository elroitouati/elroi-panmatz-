import { dayKey, keyToDate, todayKey } from './date';
import { workoutFor } from './weekPlan';

// ============================================================================
//  יומן האימונים — הלוח מחובר לתוכנית השבועית.
//  יום "מחויב" = יום שהתוכנית קובעת בו אימון, או שיעד פעיל מתאמן בו.
//  יום מוצדק (מחלה/חופש) לא נחשב פספוס ולא שובר רצף.
//  יום שהושלם (השלמה): פספסת, ועשית את האימון ביום אחר תוך 3 ימים —
//  נספר כאימון ושומר את הרצף. log.madeUp = היום שבו השלמת.
//  לפני startedAt (תחילת המעקב) אין פספוסים — רק מה שסומן.
// ============================================================================

export function isDue(goals, plan, weekday) {
  if (workoutFor(plan, weekday) !== 'rest') return true;
  return (goals || []).some((g) => g.enabled && g.trainingDays.includes(weekday));
}

export const MAKEUP_WINDOW = 3; // כמה ימים אחרי הפספוס עוד אפשר להשלים

// הצלת רצף: פספוס שלא הושלם ולא מוצדק — אבל הרצף נשמר. 3 בכל חודש (לפי חודש הפספוס),
// עד שבוע אחרי הפספוס. היום לא נספר כאימון (גם לא באחוז העמידה) — רק לא שובר את הרצף.
export const STREAK_SAVES = 3;
export const SAVE_WINDOW = 7;

// אימון חלופי: יום שבו התאמנת בדרך אחרת (סקי, שחייה...). נספר כאימון ושומר על הרצף.
// ימים רצופים עם אותה פעילות מוצגים בלוח כפס אחד ("שבוע סקי").
export const ACTIVITIES = {
  ski: { label: 'סקי', period: 'שבוע סקי', icon: 'snow' },
};
// יום התאוששות (log.recovery): יום מנוחה מכוון — לא מחויב ולא שובר רצף.

// פסים בשורת שבוע: רצפים של ימים עם אותה פעילות. week = 7 מפתחות (או null)
export function activityRuns(week, logs) {
  const runs = [];
  week.forEach((k, i) => {
    const a = k && logs[k]?.activity && ACTIVITIES[logs[k].activity] ? logs[k].activity : null;
    const prev = runs[runs.length - 1];
    if (a && prev && prev.activity === a && prev.end === i - 1) prev.end = i;
    else if (a) runs.push({ activity: a, start: i, end: i });
  });
  return runs;
}

// 'done' | 'madeup' | 'excused' | 'saved' | 'missed' | 'today' | 'rest' | 'future'
export function dayStatus({ goals, plan, log, key, today = todayKey(), startedAt }) {
  if (log?.trained) return 'done';
  if (log?.recovery) return 'rest';
  if (log?.madeUp) return 'madeup';
  if (log?.excused) return 'excused';
  if (log?.saved) return 'saved';
  const due = isDue(goals, plan, keyToDate(key).getDay());
  if (!due) return 'rest';
  if (key === today) return 'today';
  if (key > today) return 'future';
  if (startedAt && key < startedAt) return 'rest';
  return 'missed';
}

// רצף נוכחי: סופרים אחורה מהיום. יום מוצדק / יום בלי אימון מדלגים;
// היום עצמו עוד לא נגמר ולכן לא שובר; פספוס שובר.
export function currentStreak(goals, plan, logs, startedAt, today = todayKey()) {
  let streak = 0;
  const cursor = keyToDate(today);
  for (let i = 0; i < 800; i++) {
    const k = dayKey(cursor);
    if (startedAt && k < startedAt) break;
    const st = dayStatus({ goals, plan, log: logs[k], key: k, today, startedAt });
    if (st === 'done' || st === 'madeup') streak += 1;
    else if (st === 'missed') break;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// הרצף הארוך ביותר מאז תחילת המעקב
export function bestStreak(goals, plan, logs, startedAt, today = todayKey()) {
  const first = startedAt || Object.keys(logs).sort()[0] || today;
  let best = 0, run = 0;
  const cursor = keyToDate(first);
  for (let i = 0; i < 2000; i++) {
    const k = dayKey(cursor);
    if (k > today) break;
    const st = dayStatus({ goals, plan, log: logs[k], key: k, today, startedAt });
    if (st === 'done' || st === 'madeup') { run += 1; best = Math.max(best, run); }
    else if (st === 'missed') run = 0;
    cursor.setDate(cursor.getDate() + 1);
  }
  return best;
}

// סיכום לטווח ימים (חודש / שבוע): כמה בוצעו מתוך המחויבים, ופילוח לפי סוג
export function rangeStats(keys, goals, plan, logs, startedAt, today = todayKey()) {
  const s = { done: 0, due: 0, met: 0, excused: 0, madeUp: 0, saved: 0, strength: 0, run: 0 };
  keys.forEach((k) => {
    if (!k || k > today) return;
    const st = dayStatus({ goals, plan, log: logs[k], key: k, today, startedAt });
    if (st === 'madeup') s.madeUp += 1;
    if (st === 'done' || st === 'madeup') {
      s.done += 1;
      const type = workoutFor(plan, keyToDate(k).getDay());
      if (type === 'strength' || type === 'run') s[type] += 1;
    }
    if (st === 'excused') s.excused += 1;
    if (st === 'saved') s.saved += 1;
    // היום נכנס לחישוב רק אם כבר בוצע — הוא עוד לא נגמר
    const kept = st === 'done' || st === 'madeup';
    // יום שהרצף שלו ניצל — עדיין לא בוצע, ולכן נספר באחוז העמידה כמו פספוס
    const counts = st === 'missed' || st === 'saved' || (kept && isDue(goals, plan, keyToDate(k).getDay()));
    if (counts) { s.due += 1; if (kept) s.met += 1; }
  });
  s.adherence = s.due === 0 ? 0 : Math.round((s.met / s.due) * 100);
  return s;
}

// מפתחות שבוע ראשון–שבת של תאריך נתון
export function weekKeys(today = todayKey()) {
  const d = keyToDate(today);
  d.setDate(d.getDate() - d.getDay());
  const keys = [];
  for (let i = 0; i < 7; i++) { keys.push(dayKey(d)); d.setDate(d.getDate() + 1); }
  return keys;
}

// ---------------------------------------------------------------------------
//  אבני דרך ברצף: 7, 14, 30, ואחר כך כל 30 ימים.
//  last = אבן הדרך האחרונה שנחגגה (או null). חוגגים כל אבן דרך פעם אחת;
//  כשהרצף נשבר (יורד מתחת ל-last) מתחילים מחדש.
// ---------------------------------------------------------------------------
export function isMilestone(n) {
  return n === 7 || n === 14 || (n >= 30 && n % 30 === 0);
}

export function milestoneCheck(streak, last) {
  const base = last != null && streak < last ? null : last;
  if (isMilestone(streak) && base !== streak) return { celebrate: streak, last: streak };
  return { celebrate: null, last: base };
}

// ---------------------------------------------------------------------------
//  השלמה
// ---------------------------------------------------------------------------
function daysBetween(a, b) {
  return Math.round((keyToDate(b) - keyToDate(a)) / 86400000);
}

// אפשר להשלים פספוס רק מהיום שאחריו ועד MAKEUP_WINDOW ימים
export function canMakeUp(key, today = todayKey()) {
  const d = daysBetween(key, today);
  return d >= 1 && d <= MAKEUP_WINDOW;
}

// הפספוס האחרון שעוד אפשר להציל (הכי קרוב להיום), או null
export function rescuableMiss(goals, plan, logs, startedAt, today = todayKey()) {
  const cursor = keyToDate(today);
  for (let i = 1; i <= MAKEUP_WINDOW; i++) {
    cursor.setDate(cursor.getDate() - 1);
    const k = dayKey(cursor);
    const st = dayStatus({ goals, plan, log: logs[k], key: k, today, startedAt });
    if (st === 'missed') return k;
  }
  return null;
}

// ---------------------------------------------------------------------------
//  הצלת רצף
// ---------------------------------------------------------------------------
export function savesUsed(logs, key) {
  const month = key.slice(0, 7);
  return Object.entries(logs || {}).filter(([k, l]) => k.startsWith(month) && l?.saved && !l.trained && !l.madeUp).length;
}

export function savesLeft(logs, key = todayKey()) {
  return Math.max(0, STREAK_SAVES - savesUsed(logs, key));
}

export function canSave(key, today = todayKey()) {
  const d = daysBetween(key, today);
  return d >= 1 && d <= SAVE_WINDOW;
}

// הפספוס הקרוב ביותר בשבוע האחרון (שעוד אפשר להשלים או להציל), או null
export function recentMiss(goals, plan, logs, startedAt, today = todayKey()) {
  const cursor = keyToDate(today);
  for (let i = 1; i <= SAVE_WINDOW; i++) {
    cursor.setDate(cursor.getDate() - 1);
    const k = dayKey(cursor);
    const st = dayStatus({ goals, plan, log: logs[k], key: k, today, startedAt });
    if (st === 'missed') return k;
  }
  return null;
}

// שבוע הסקי (6–11.12.2026): התאמנת בסקי ובשחייה — נספר כאימון והרצף ממשיך.
// שבת 12.12 — יום התאוששות. נעשה פעם אחת; אחר כך אפשר לשנות כל יום מהלוח.
const SKI_DAYS = ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
const SKI_RECOVERY = '2026-12-12';
export function seedSkiWeek(loaded) {
  const seeds = loaded.seeds || {};
  const logs = { ...(loaded.logs || {}) };
  if (seeds.ski2026) return { seeds, logs };
  const started = loaded.startedAt;
  if (!started || started > SKI_DAYS[0]) return { seeds: { ...seeds, ski2026: true }, logs };
  SKI_DAYS.forEach((k) => {
    const log = { trained: false, goals: {}, ...(logs[k] || {}) };
    delete log.excused; delete log.saved; delete log.madeUp;
    logs[k] = { ...log, trained: true, activity: 'ski' };
  });
  const r = { trained: false, goals: {}, ...(logs[SKI_RECOVERY] || {}) };
  delete r.excused; delete r.saved;
  logs[SKI_RECOVERY] = { ...r, recovery: true };
  return { seeds: { ...seeds, ski2026: true }, logs };
}
