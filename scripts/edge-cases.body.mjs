import * as F from './fitness.js';
import * as S from './stages.js';
import { todayKey, dayKey, buildMonthGrid } from './date.js';
import * as R from './reminders.js';
import * as W from './weekPlan.js';
import * as J from './journal.js';

export default function run() {
let pass = 0, fail = 0;
const t = (name, fn) => {
  try { fn(); console.log('  PASS ', name); pass++; }
  catch (e) { console.log('  FAIL ', name, '->', e.message); fail++; }
};
const ok = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };

const goal = (o = {}) => ({
  id: 'g', name: 'מתח', category: 'strength', tracking: 'measured', unit: 'חזרות',
  enabled: true, emphasis: false, start: 2, current: 2, final: 30, step: 1,
  lowerIsBetter: false, maintenance: false, trainingDays: [0,1,2,3,4], history: [], ...o,
});

console.log('--- אפס יעדים ---');
t('רצף עם אפס יעדים = 0', () => ok(F.computeStreak([], {}) === 0));
t('אין יעד שמתאמן היום', () => ok(F.anyGoalTrainsOn([], 3) === false));
t('סיווג יום בלי יעדים = מנוחה', () => ok(F.classifyDay([], undefined, 3, true, false) === 'rest'));

console.log('--- יעד יחיד ---');
t('התקדמות בנקודת הפתיחה = 0', () => ok(F.goalProgress(goal()) === 0));
t('התקדמות ביעד הסופי = 1', () => ok(F.goalProgress(goal({ current: 30 })) === 1));
t('span אפס לא מחלק באפס', () => ok(F.goalProgress(goal({ start: 5, final: 5, current: 5 })) === 1));
t('שיא אישי בלי היסטוריה = null', () => ok(F.personalBest(goal()) === null));
t('כל ערך ראשון הוא שיא', () => ok(F.isNewPersonalBest(goal(), 1) === true));

console.log('--- גבולות קל לי / קשה לי ---');
t('קל לי לא עובר את היעד הסופי', () => ok(F.bumpedCurrent(goal({ current: 30 })) === 30));
t('קשה לי לא יורד מתחת לפתיחה', () => ok(F.loweredCurrent(goal({ current: 2 })) === 2));
t('atStart בפתיחה', () => ok(F.atStart(goal()) === true));
const run = goal({ unit: 'זמן', lowerIsBetter: true, start: 580, current: 580, final: 480, step: 10 });
t('ריצה: קל לי מוריד זמן', () => ok(F.bumpedCurrent(run) === 570));
t('ריצה: קשה לי לא עולה מעל הפתיחה', () => ok(F.loweredCurrent(run) === 580));
t('ריצה: לא יורד מתחת ליעד', () => ok(F.bumpedCurrent({ ...run, current: 480 }) === 480));

console.log('--- עיצוב ערכים ---');
t('זמן 0 => 0:00', () => ok(F.formatValue(run, 0) === '0:00'));
t('זמן 480 => 8:00', () => ok(F.formatValue(run, 480) === '8:00'));
t('זמן 605 => 10:05', () => ok(F.formatValue(run, 605) === '10:05'));
t('חזרות מעוגלות', () => ok(F.formatValue(goal(), 12.6) === '13'));

console.log('--- עשרים יעדים ---');
const many = Array.from({ length: 20 }, (_, i) => goal({ id: 'g' + i, trainingDays: [i % 7] }));
t('20 יעדים לא שוברים רצף', () => ok(typeof F.computeStreak(many, {}) === 'number'));
t('כל קטגוריה מחזירה אייקון', () =>
  ok(['strength','run','calisthenics','aerobic','xxx'].every(c => typeof F.categoryIcon(c) === 'string')));

console.log('--- שם ארוך במיוחד ---');
const longName = 'עליות מתח רחבות באחיזה עליונה עם עצירה בנקודה העליונה';
t('שם ארוך לא שובר לוגיקה', () => ok(F.goalProgress(goal({ name: longName })) === 0));
t('אורך השם נשמר', () => ok(goal({ name: longName }).name.length > 40));

console.log('--- שלבים ---');
const stages = [
  { id:'a', name:'הרשמה', date:null, defaultLabel:'נובמבר 2026' },
  { id:'b', name:'פסיכוטכני', date:null, defaultLabel:'דצמבר 2026' },
];
t('בלי תאריך — אין ספירת ימים', () => {
  const c = S.stageCountdown(stages[0]);
  ok(c.hasDate === false, 'hasDate צריך להיות false');
  ok(c.big === 'נובמבר 2026', 'צריך להציג את החודש המשוער');
});
t('השלב הנוכחי הוא הראשון שלא עבר', () => ok(S.currentStageIndex(stages) === 0));
t('תאריך עבר מקדם את השלב', () => {
  const past = [{ ...stages[0], date: '2020-01-01' }, stages[1]];
  ok(S.currentStageIndex(past) === 1);
});
t('הכל עבר — נשארים על האחרון', () => {
  const all = stages.map(s => ({ ...s, date: '2020-01-01' }));
  ok(S.currentStageIndex(all) === all.length - 1);
});

t('שלב שהושלם נחשב שעבר גם בלי תאריך', () => {
  ok(S.currentStageIndex([{ ...stages[0], completed: true }, stages[1]]) === 1);
});
t('בלי תאריך — הפירוט מגיע מה-note', () => {
  ok(S.stageCountdown({ ...stages[1], note: 'פסיכוטכני · מתמטיקה' }).small === 'פסיכוטכני · מתמטיקה');
});
t('מיזוג שלבים שומר תאריך שהמשתמש הזין', () => {
  const m = S.mergeStages([{ id: 'b', date: '2026-12-20' }], [{ id: 'a', date: '2026-11-22' }, { id: 'b', date: null }]);
  ok(m.length === 2 && m[0].date === '2026-11-22' && m[1].date === '2026-12-20');
});
t('מיזוג שלבים — תאריך ידוע גובר', () => {
  const m = S.mergeStages([{ id: 'a', date: '2026-01-01' }], [{ id: 'a', date: '2026-11-22' }]);
  ok(m[0].date === '2026-11-22');
});

t('תזכורת שלב: ערב לפני ב-20:00', () => {
  const r = S.stageReminderTime({ date: '2026-11-22' }, new Date(2026, 10, 3));
  ok(r && r.getDate() === 21 && r.getMonth() === 10 && r.getHours() === 20, String(r));
});
t('תזכורת שלב: אין אם הזמן עבר', () => ok(S.stageReminderTime({ date: '2026-11-22' }, new Date(2026, 10, 21, 21)) === null));
t('תזכורת שלב: אין לשלב שהושלם / בלי תאריך', () => ok(
  S.stageReminderTime({ date: '2026-12-01', completed: true }, new Date(2026, 10, 3)) === null &&
  S.stageReminderTime({ date: null }, new Date(2026, 10, 3)) === null));

console.log('--- לוח שנה ---');
t('כל חודש מתחלק לשבועות שלמים', () => {
  for (let m = 0; m < 12; m++) {
    const w = buildMonthGrid(2026, m);
    ok(w.every(x => x.length === 7), 'שבוע חייב 7 תאים בחודש ' + m);
  }
});
t('פברואר מעוברת', () => {
  const days = buildMonthGrid(2028, 1).flat().filter(Boolean).length;
  ok(days === 29, 'קיבלנו ' + days);
});

console.log('--- שעות תזכורת ---');
const base = { reminderHour: 18, reminderMinute: 0, reminderByDay: { 5: { hour: 14, minute: 0 }, 4: { hour: 18, minute: 30 } } };
t('יום בלי שעה מיוחדת = השעה הרגילה', () => ok(R.formatTime(R.reminderFor(base, 0)) === '18:00'));
t('שישי בשעה מיוחדת', () => ok(R.formatTime(R.reminderFor(base, 5)) === '14:00'));
t('חמישי עם דקות', () => ok(R.formatTime(R.reminderFor(base, 4)) === '18:30'));
t('הגדרות ישנות בלי reminderByDay', () => ok(R.formatTime(R.reminderFor({ reminderHour: 7 }, 3)) === '07:00'));
t('גלישה קדימה אחרי חצות', () => ok(R.formatTime(R.shiftTime({ hour: 23, minute: 45 }, 30)) === '00:15'));
t('גלישה אחורה לפני חצות', () => ok(R.formatTime(R.shiftTime({ hour: 0, minute: 0 }, -15)) === '23:45'));
t('שעה מיוחדת מזוהה', () => ok(R.hasCustomTime(base, 5) && !R.hasCustomTime(base, 1)));

console.log('--- תוכנית שבועית ---');
const plan = ['strength', 'run', 'rest', 'strength', 'run', 'strength', 'run'];
t('ראשון = אימון כוח', () => ok(W.workoutFor(plan, 0) === 'strength'));
t('שלישי = מנוחה', () => ok(W.workoutFor(plan, 2) === 'rest'));
t('תוכנית חסרה = מנוחה', () => ok(W.workoutFor(undefined, 3) === 'rest'));
t('סוג לא מוכר = מנוחה', () => ok(W.workoutFor(['yoga'], 0) === 'rest'));
t('ספירה 3/3/1', () => { const c = W.planCounts(plan); ok(c.strength === 3 && c.run === 3 && c.rest === 1); });
t('ימי תזכורת = איחוד יעדים ותוכנית', () => {
  const days = W.reminderDays([{ enabled: true, trainingDays: [2] }, { enabled: false, trainingDays: [6] }], ['rest','run','rest','rest','rest','rest','rest']);
  ok(days.join() === '1,2', 'קיבלנו ' + days.join());
});

console.log('--- יומן ---');
{
  // שבוע: א=כוח ב=ריצה ג=מנוחה ...; 2026-10-04 הוא יום ראשון
  const P = ['strength', 'run', 'rest', 'strength', 'run', 'strength', 'run'];
  const G = [];
  const T = '2026-10-08'; // חמישי
  const logs = {
    '2026-10-04': { trained: true }, '2026-10-05': { trained: true },
    '2026-10-07': { trained: true },
  };
  const st = (k, start) => J.dayStatus({ goals: G, plan: P, log: logs[k], key: k, today: T, startedAt: start });
  t('יום מנוחה בתוכנית = מנוחה', () => ok(st('2026-10-06') === 'rest'));
  t('היום בלי סימון = today', () => ok(st('2026-10-08') === 'today'));
  t('יום עתידי = future', () => ok(st('2026-10-09') === 'future'));
  t('יום שעבר בלי אימון = פספוס', () => ok(st('2026-10-03') === 'missed'));
  t('לפני תחילת המעקב אין פספוס', () => ok(st('2026-10-03', '2026-10-04') === 'rest'));
  t('רצף מדלג על יום מנוחה', () => ok(J.currentStreak(G, P, logs, '2026-10-04', T) === 3, 'קיבלנו ' + J.currentStreak(G, P, logs, '2026-10-04', T)));
  const ex = { ...logs, '2026-10-05': { excused: true } };
  t('יום מוצדק לא שובר רצף', () => ok(J.currentStreak(G, P, ex, '2026-10-04', T) === 2));
  t('יום מוצדק = excused', () => ok(J.dayStatus({ goals: G, plan: P, log: ex['2026-10-05'], key: '2026-10-05', today: T }) === 'excused'));
  const br = { '2026-10-04': { trained: true }, '2026-10-05': { trained: true }, '2026-10-07': { trained: true } };
  t('שיא רצף אחרי פספוס', () => {
    const b = J.bestStreak(G, P, { ...br, '2026-10-01': { trained: true } }, '2026-10-01', T);
    ok(b === 3, 'קיבלנו ' + b);
  });
  t('סיכום טווח: היום הפתוח לא נספר', () => {
    const s = J.rangeStats(J.weekKeys(T), G, P, logs, '2026-10-04', T);
    ok(s.done === 3 && s.due === 3 && s.adherence === 100 && s.strength === 2 && s.run === 1, JSON.stringify(s));
  });
  t('שבוע מתחיל בראשון', () => ok(J.weekKeys(T)[0] === '2026-10-04' && J.weekKeys(T)[6] === '2026-10-10'));
}

console.log('--- אבני דרך ברצף ---');
t('7 ראשון נחגג', () => ok(J.milestoneCheck(7, null).celebrate === 7));
t('7 לא נחגג פעמיים', () => ok(J.milestoneCheck(7, 7).celebrate === null));
t('8 אחרי 7 לא נחגג ושומר 7', () => { const r = J.milestoneCheck(8, 7); ok(r.celebrate === null && r.last === 7); });
t('14 נחגג', () => ok(J.milestoneCheck(14, 7).celebrate === 14));
t('שבירת רצף מאפסת', () => { const r = J.milestoneCheck(2, 14); ok(r.celebrate === null && r.last === null); });
t('אחרי שבירה 7 נחגג שוב', () => ok(J.milestoneCheck(7, J.milestoneCheck(2, 14).last).celebrate === 7));
t('60 ו-90 הם אבני דרך, 45 לא', () => ok(J.isMilestone(60) && J.isMilestone(90) && !J.isMilestone(45)));

console.log('--- השלמה ---');
{
  const P = ['strength', 'run', 'rest', 'strength', 'run', 'strength', 'run'];
  const T = '2026-10-08'; // חמישי
  const logs = { '2026-10-04': { trained: true }, '2026-10-07': { trained: true } }; // ב' פוספס
  t('בלי השלמה הרצף נשבר', () => ok(J.currentStreak([], P, logs, '2026-10-04', T) === 1));
  const fixed = { ...logs, '2026-10-05': { madeUp: '2026-10-06' } };
  t('השלמה שומרת את הרצף ונספרת', () => ok(J.currentStreak([], P, fixed, '2026-10-04', T) === 3));
  t('השלמה = madeup', () => ok(J.dayStatus({ goals: [], plan: P, log: fixed['2026-10-05'], key: '2026-10-05', today: T }) === 'madeup'));
  t('השלמה נספרת באימונים ובעמידה', () => {
    const s = J.rangeStats(J.weekKeys(T), [], P, fixed, '2026-10-04', T);
    ok(s.met === 3 && s.due === 3 && s.madeUp === 1, JSON.stringify(s));
  });
  t('אפשר להשלים אתמול', () => ok(J.canMakeUp('2026-10-07', T)));
  t('אי אפשר להשלים את היום', () => ok(!J.canMakeUp(T, T)));
  t('אי אפשר להשלים אחרי 3 ימים', () => ok(!J.canMakeUp('2026-10-04', T)));
  t('הפספוס להצלה = שני', () => ok(J.rescuableMiss([], P, logs, '2026-10-04', T) === '2026-10-05'));
  t('אחרי השלמה אין מה להציל', () => ok(J.rescuableMiss([], P, fixed, '2026-10-04', T) === null));
}

console.log('--- שבוע סקי ויום התאוששות ---');
{
  const P = ['strength', 'run', 'rest', 'strength', 'run', 'strength', 'run'];
  const T = '2026-12-13';
  const loaded = { startedAt: '2026-11-20', logs: { '2026-12-05': { trained: true }, '2026-12-08': { excused: true, goals: { g: { done: true } } } } };
  const r = J.seedSkiWeek(loaded);
  t('ימי הסקי נספרים כאימון', () => ok(['2026-12-06', '2026-12-08', '2026-12-11'].every((k) => J.dayStatus({ goals: [], plan: P, log: r.logs[k], key: k, today: T }) === 'done')));
  t('יום מוצדק בשבוע הסקי הפך ליום סקי, והיעדים נשמרו', () => ok(!r.logs['2026-12-08'].excused && r.logs['2026-12-08'].activity === 'ski' && r.logs['2026-12-08'].goals.g.done));
  t('שבת 12.12 = יום התאוששות (מנוחה)', () => ok(J.dayStatus({ goals: [], plan: P, log: r.logs['2026-12-12'], key: '2026-12-12', today: T }) === 'rest'));
  t('הרצף ממשיך דרך שבוע הסקי', () => ok(J.currentStreak([], P, r.logs, '2026-11-20', T) === 7, 'קיבלנו ' + J.currentStreak([], P, r.logs, '2026-11-20', T)));
  t('מילוי חד-פעמי', () => { const again = J.seedSkiWeek({ ...loaded, ...r, logs: { ...r.logs, '2026-12-07': { trained: false } } }); ok(again.logs['2026-12-07'].trained === false); });
  t('משתמש שהתחיל אחרי — בלי מילוי', () => ok(!J.seedSkiWeek({ startedAt: '2026-12-10', logs: {} }).logs['2026-12-10']));
  t('פס אחד על כל ימי הסקי בשבוע', () => {
    const week = ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'];
    const runs = J.activityRuns(week, r.logs);
    ok(runs.length === 1 && runs[0].start === 0 && runs[0].end === 5, JSON.stringify(runs));
  });
  t('רווח בין ימים = שני פסים', () => {
    const lg = { a: { activity: 'ski' }, c: { activity: 'ski' } };
    ok(J.activityRuns(['a', 'b', 'c', null, null, null, null], lg).length === 2);
  });
}

console.log('--- הצלת רצף ---');
{
  const P = ['strength', 'run', 'rest', 'strength', 'run', 'strength', 'run'];
  const T = '2026-10-08'; // חמישי
  const logs = { '2026-10-04': { trained: true }, '2026-10-07': { trained: true } }; // ב' פוספס
  const saved = { ...logs, '2026-10-05': { saved: '2026-10-08' } };
  t('הצלת רצף = saved', () => ok(J.dayStatus({ goals: [], plan: P, log: saved['2026-10-05'], key: '2026-10-05', today: T }) === 'saved'));
  t('הצלה לא שוברת את הרצף ולא מוסיפה לו', () => ok(J.currentStreak([], P, saved, '2026-10-04', T) === 2, 'קיבלנו ' + J.currentStreak([], P, saved, '2026-10-04', T)));
  t('הרצף הארוך ביותר לא נשבר בהצלה', () => ok(J.bestStreak([], P, saved, '2026-10-04', T) === 2));
  t('הצלה לא נספרת כאימון באחוז העמידה', () => {
    const s = J.rangeStats(J.weekKeys(T), [], P, saved, '2026-10-04', T);
    ok(s.met === 2 && s.due === 3 && s.saved === 1, JSON.stringify(s));
  });
  t('3 הצלות בחודש', () => ok(J.savesLeft(saved, '2026-10-20') === 2 && J.savesLeft({}, '2026-10-20') === 3));
  const three = { '2026-10-01': { saved: 'x' }, '2026-10-02': { saved: 'x' }, '2026-10-03': { saved: 'x' } };
  t('אחרי 3 — לא נשארו', () => ok(J.savesLeft(three, '2026-10-25') === 0));
  t('חודש חדש — 3 מחדש', () => ok(J.savesLeft(three, '2026-11-02') === 3));
  t('אפשר להציל עד שבוע אחורה', () => ok(J.canSave('2026-10-01', T) && !J.canSave('2026-09-30', T) && !J.canSave(T, T)));
  t('פספוס אחרון בשבוע = שני', () => ok(J.recentMiss([], P, logs, '2026-10-04', T) === '2026-10-05'));
  t('אחרי הצלה אין פספוס', () => ok(J.recentMiss([], P, saved, '2026-10-04', T) === null));
}

console.log('\n' + pass + ' עברו, ' + fail + ' נכשלו');
return fail === 0;
}
