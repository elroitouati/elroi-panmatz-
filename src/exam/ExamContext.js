import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { notifyWidget } from '../widget';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { keyOf, addDays } from './engine/time';
import { review as srsReview, isDue } from './engine/srs';
import { planForDay, readiness, trimAttempts, wordDeck, startOf, isOffDay, isExcusedDay, applyPostpone, postponeTaskKey, postponeFrom, errorAfter, withSort, closeOldPacks } from './engine/brain';
import { dropExtra } from './engine/extra';
import { sortedCard } from './engine/words';
import { scheduleStudyReminders, scheduleEvening } from './notify';
import { mergeExam } from './engine/merge';
import { attachExamSync, notifyExamChanged } from './examSync';
import { setExamApi } from './bridge';
import { notifyStateChanged as notifyMyDay } from '../sync/panmatzSync';

const NATIVE = Platform.OS !== 'web'; // בדפדפן אין התראות מקומיות

// ============================================================================
//  מצב עולם המבחן — נשמר בנפרד מפנמ"צ (מפתח משלו), כדי שאפשר יהיה לסנכרן
//  אותו לענן בעתיד בלי לגעת בשאר האפליקציה.
// ============================================================================

const KEY = 'elroi-panmatz-exam-v1';

const STUDY_DEFAULT = { hour: 17, minute: 0 };
export function defaultExamState(today = keyOf(), resetAt = 0) {
  return {
    v: 1,
    resetAt,
    settingsAt: 0,
    simAt: 0,
    errorsGone: {},
    createdAt: today,
    startReadiness: null,
    settings: {
      theme: 'light',
      examDate: '2027-01-19',     // תאריך המבחן (נקבע: 19.1.2027). examDateLast > examDate = חלון אפשרי
      examDateLast: '2027-01-19',
      dailyMinutes: 30,
      notify: true,
      studyByDay: { 0: STUDY_DEFAULT, 1: STUDY_DEFAULT, 2: STUDY_DEFAULT, 3: STUDY_DEFAULT, 4: STUDY_DEFAULT, 5: { hour: 14, minute: 0 }, 6: null },
      evening: { hour: 20, minute: 30 },
      simDates: ['2026-12-18', '2027-01-01', '2027-01-15'],
      offDays: [],
      weeklyOff: [6],   // שבת — יום חופש קבוע מפסיכוטכני
      onDays: [],       // ימי חופש שבחרת בכל זאת להתאמן בהם
      excusedDays: [],  // ימים מוצדקים (מחלה / אירוע) — החומר מתפזר הלאה
    },
    attempts: [],
    sessions: [],
    cards: {},
    newToday: { d: today, n: 0 },
    lessons: {},
    errors: {},
    daily: {},
    diagnosticDone: false,
    activeSim: null,
  };
}

const Ctx = createContext(null);

export function ExamProvider({ children }) {
  const [state, setState] = useState(null);
  const [today, setToday] = useState(keyOf());
  const saveTimer = useRef(null);
  const stateRef = useRef(null);
  stateRef.current = state;

  useEffect(() => {
    (async () => {
      let s = null;
      try { const raw = await AsyncStorage.getItem(KEY); if (raw) s = JSON.parse(raw); } catch (e) { /* מתחילים מחדש */ }
      const base = defaultExamState();
      const next = s ? { ...base, ...s, settings: { ...base.settings, ...(s.settings || {}) } } : base;
      // מכשיר בלי התקדמות (חדש, או שעוד לא סונכרן): ההגדרות שלו הן ברירות מחדל ולא
      // בחירה. settingsAt נשאר 0 — כדי שבסנכרון הראשון ההגדרות מהענן ינצחו ולא יידרסו.
      const blank = !next.diagnosticDone && !(next.attempts || []).length && !(next.settingsAt > 0);
      // תאריך התחלה: מי שעוד לא התחיל לענות — התוכנית היומית מתחילה מחר
      if (!next.settings.startDate) {
        const today = keyOf();
        next.settings = { ...next.settings, startDate: next.attempts.length ? next.createdAt : addDays(today, 1) };
        next.settingsAt = Date.now();
        if (!next.attempts.length && next.daily?.[today]) { const d = { ...next.daily }; delete d[today]; next.daily = d; }
      }
      // יום חופש קבוע בשבת (בקשה מפורשת) — למי שעוד אין לו הגדרה
      if (!next.weeklyOffSet) {
        next.weeklyOffSet = true;
        next.settings = { ...next.settings, weeklyOff: next.settings.weeklyOff || [6], onDays: next.settings.onDays || [] };
        next.settingsAt = Date.now();
      }
      // תיקון חד-פעמי: הגרסה נפתחה לראשונה אחרי חצות, ולכן "מחר" נקבע ל-25.11.
      // הבקשה הייתה להתחיל ב-24.11 — אם עוד לא התחלת, מחזירים את ההתחלה ל-24.11.
      if (!next.startFix1) {
        next.startFix1 = true;
        if (next.settings.startDate === '2026-11-25' && !next.attempts.length) {
          next.settings = { ...next.settings, startDate: '2026-11-24' };
          next.settingsAt = Date.now();
        }
      }
      // המבחן לא בתאריך קבוע — הוא יכול ליפול בכל יום בשבועיים האחרונים של ינואר.
      // מעבירים את ברירת המחדל הישנה (28.1) לחלון 18–31.1, והסימולציות זזות לפני החלון.
      if (!next.examWindow1) {
        next.examWindow1 = true;
        if (next.settings.examDate === '2027-01-28') {
          const sims = JSON.stringify(next.settings.simDates) === JSON.stringify(['2026-12-18', '2027-01-08', '2027-01-22'])
            ? ['2026-12-18', '2027-01-01', '2027-01-15'] : next.settings.simDates;
          next.settings = { ...next.settings, examDate: '2027-01-18', examDateLast: '2027-01-31', simDates: sims };
          next.settingsAt = Date.now();
        }
      }
      // תאריך המבחן נקבע: 19.1.2027 — מחליפים את החלון 18–31.1 (אם לא שונה ידנית)
      if (!next.examDay1) {
        next.examDay1 = true;
        if (next.settings.examDate === '2027-01-18' && next.settings.examDateLast === '2027-01-31') {
          next.settings = { ...next.settings, examDate: '2027-01-19', examDateLast: '2027-01-19' };
          next.settingsAt = Date.now();
        }
      }
      // שבוע סקי (6–11.12) ויום התאוששות (12.12): ימי חופש מפסיכוטכני — לא פספוס ולא חוב
      if (!next.skiWeek1) {
        next.skiWeek1 = true;
        const start = next.settings.startDate;
        if (start && start <= '2026-12-06') {
          const ski = ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'];
          const off = Array.from(new Set([...(next.settings.offDays || []), ...ski])).sort();
          const excusedDays = (next.settings.excusedDays || []).filter((d) => !ski.includes(d));
          next.settings = { ...next.settings, offDays: off, excusedDays };
          next.settingsAt = Date.now();
        }
      }
      if (blank) next.settingsAt = 0;
      // הבדיקה השבועית של 11.12 (השלמה) נדחתה ליום שלישי 15.12 — בקשה מפורשת
      if (!next.postWeekly1) {
        next.postWeekly1 = true;
        const key = 'weekly|2026-12-11';
        const doneAfter = (next.sessions || []).some((x) => x.mode === 'weekly' && x.complete && x.d >= '2026-12-11');
        if (next.diagnosticDone && !doneAfter && !next.postpone?.[key] && keyOf() <= '2026-12-15') {
          next.postpone = { ...(next.postpone || {}), [key]: { task: 'weekly', from: '2026-12-11', to: '2026-12-15', at: Date.now() } };
        }
      }
      setState(next);
    })();
  }, []);

  // שמירה מושהית — אחרי כל שינוי, בלי לחסום את הממשק
  useEffect(() => {
    if (!state) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    }, 400);
    notifyExamChanged();
    notifyMyDay(); // משימות הלימוד נשלחות גם ל-My Day (panmatz_daily)
    notifyWidget();
  }, [state]);

  // סנכרון עם הענף (טלפון ↔ מחשב) — רק אם יש התחברות
  useEffect(() => attachExamSync({
    getState: () => stateRef.current,
    merge: (remote) => setState((s) => (s ? mergeExam(s, remote) : s)),
  }), []);

  // יום חדש כשחוזרים לאפליקציה
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') setToday(keyOf()); });
    const t = setInterval(() => setToday(keyOf()), 60000);
    return () => { sub.remove(); clearInterval(t); };
  }, []);

  // תוכנית היום נקבעת פעם אחת ביום ונשמרת — כך שהרשימה לא "קופצת" תוך כדי היום
  useEffect(() => {
    if (!state || state.daily?.[today]?.plan || today < startOf(state)) return;
    const p = planForDay(state, today);
    const deck = wordDeck(state, today).map((w) => w.id);
    const tasks = p.tasks.map((t) => (t.id === 'words' ? { ...t, words: deck } : t));
    setState((s) => ({ ...s, daily: { ...pruneDaily(s.daily, today), [today]: { ...(s.daily?.[today] || {}), plan: { ...p, tasks }, done: s.daily?.[today]?.done || {} } } }));
  }, [state, today]);

  // תזכורות לימוד — כשההגדרות משתנות
  const settingsKey = state ? JSON.stringify([state.settings.notify, state.settings.studyByDay, state.settings.dailyMinutes, state.settings.weeklyOff]) : '';
  useEffect(() => { if (state && NATIVE) scheduleStudyReminders(state.settings); }, [settingsKey]);

  // תזכורת ערב — כשההתקדמות היומית משתנה
  const dayData = state?.daily?.[today];
  const remaining = dayData?.plan ? dropExtra(dayData.plan, dayData.done).tasks.filter((t) => !dayData.done?.[t.id]) : [];
  const offToday = state ? isOffDay(state, today) || isExcusedDay(state, today) : false;
  const eveningKey = state ? JSON.stringify([today, remaining.map((t) => t.id), state.settings.evening, state.settings.notify, offToday]) : '';
  useEffect(() => {
    if (!state || !dayData?.plan || !NATIVE) return;
    scheduleEvening(state.settings, offToday ? [] : remaining, today);
  }, [eveningKey]);

  // ---------------------------------------------------------------------------
  //  פעולות
  // ---------------------------------------------------------------------------
  const markTask = useCallback((taskId, day = keyOf()) => {
    if (!taskId) return;
    setState((s) => {
      const next = { ...s, daily: { ...s.daily, [day]: { ...(s.daily[day] || {}), done: { ...(s.daily[day]?.done || {}), [taskId]: true } } } };
      // סיום חבילת הכרטיסיות של היום סוגר גם את הכרטיסיות של הימים הקודמים (אותן מילים בדיוק)
      return refreshToday(day === keyOf() ? closeOldPacks(next, taskId, day) : next, day);
    });
  }, []);

  // השלמת יום קודם: שומרים את התוכנית של אותו יום (אם עוד לא נשמרה), כדי שהסימון ייספר עליו
  const ensureDayPlan = useCallback((day, plan) => {
    if (!day || !plan) return;
    setState((s) => (s.daily?.[day]?.plan ? s : { ...s, daily: { ...s.daily, [day]: { ...(s.daily?.[day] || {}), plan, done: s.daily?.[day]?.done || {} } } }));
  }, []);

  // סימון / ביטול שהגיע מ-My Day
  const setTaskDone = useCallback((taskId, day, done) => {
    if (!taskId || !day) return;
    setState((s) => {
      if (!s) return s;
      const cur = s.daily?.[day]?.done || {};
      if (!!cur[taskId] === !!done) return s;
      const next = { ...cur };
      if (done) next[taskId] = true; else delete next[taskId];
      return { ...s, daily: { ...s.daily, [day]: { ...(s.daily?.[day] || {}), done: next } } };
    });
  }, []);

  // רישום בגשר — כדי שהסנכרון עם My Day יראה את עולם המבחן
  useEffect(() => {
    setExamApi({
      getState: () => stateRef.current,
      planFor: (day) => (stateRef.current ? planForDay(stateRef.current, day, { noCatch: day !== keyOf() }) : null),
      adjust: (day, plan) => (stateRef.current ? withSort(stateRef.current, day, applyPostpone(stateRef.current, day, plan), keyOf()) : plan),
      setTaskDone,
    });
    return () => setExamApi(null);
  }, []);

  // סיום סשן שאלות: ניסיונות, מחברת טעויות, היסטוריה, משימה
  const recordSession = useCallback(({ mode, items, durationMs, taskId, topic, complete = true, sections, forDay }) => {
    const day = keyOf();
    const now = Date.now();
    const id = `s${now}`;
    setState((s) => {
      const attempts = trimAttempts([
        ...s.attempts,
        ...items.filter((it) => it.chosen != null).map((it) => ({
          t: now, d: day, mode, topic: it.topic, sub: it.sub, seed: it.seed, ref: it.ref || null,
          lv: it.lv || (it.qid && /:L(\d)$/.test(it.qid) ? Number(/:L(\d)$/.exec(it.qid)[1]) : null),
          ok: !!it.ok, ms: Math.round(it.ms || 0), changes: it.changes || 0, firstOk: it.firstOk ?? null, sid: id,
        })),
      ]);
      const errors = { ...s.errors };
      const errorsGone = { ...(s.errorsGone || {}) };
      for (const it of items) {
        if (it.chosen == null) continue;
        // שאלה חדשה שבאה במקום טעות (errOf) מעדכנת את הטעות המקורית, ולא פותחת טעות נוספת
        const paid = it.errOf && errors[it.errOf];
        const qid = paid ? it.errOf : it.qid;
        if (!it.ok && !paid) {
          errors[qid] = { topic: it.topic, sub: it.sub, seed: it.seed, ref: it.ref || null, chosen: it.chosen, at: day, reason: errors[qid]?.reason || null, okDays: [], streak: 0, ts: now };
        } else if (errors[qid]) {
          const e = errorAfter(errors[qid], !!it.ok, day, now);
          if (e) errors[qid] = e; else { delete errors[qid]; errorsGone[qid] = now; }
        }
      }
      const answered = items.filter((it) => it.chosen != null);
      const session = {
        id, mode, d: day, t: now, topic: topic || null, durationMs: Math.round(durationMs || 0), complete,
        n: items.length, answered: answered.length, correct: answered.filter((x) => x.ok).length,
        items: items.map((it) => ({ topic: it.topic, sub: it.sub, seed: it.seed, ref: it.ref || null, qid: it.qid, chosen: it.chosen ?? null, ok: !!it.ok, ms: Math.round(it.ms || 0), ...(it.errOf ? { errOf: it.errOf } : {}) })),
        sections: sections || null,
        readiness: readiness(attempts),
      };
      const next = { ...s, attempts, errors, errorsGone, sessions: [...s.sessions, session].slice(-80) };
      if (mode === 'diagnostic' && complete) {
        next.diagnosticDone = true;
        next.startReadiness = readiness(attempts);
      }
      if (complete && taskId) {
        // השלמת יום קודם (forDay) — המשימה נרשמת על היום המקורי
        const md = forDay || day;
        next.daily = { ...s.daily, [md]: { ...(s.daily[md] || {}), done: { ...(s.daily[md]?.done || {}), [taskId]: true } } };
        if (forDay) return refreshToday(next, md);
      }
      if (mode === 'sim') { next.activeSim = null; next.simAt = now; }
      return next;
    });
    return id;
  }, []);

  const reviewWord = useCallback((wordId, knew) => {
    const day = keyOf();
    setState((s) => {
      const card = s.cards[wordId];
      const fresh = !card;
      // חזרה מוקדמת (לפני שהגיע הזמן) לא מקדמת קופסה — רק רושמת שנראתה
      const next = card && !isDue(card, day) && knew ? { ...card, seen: card.seen + 1 } : srsReview(card, knew, day);
      const nt = s.newToday?.d === day ? s.newToday.n : 0;
      // כרטיסיות אנגלית (e:) לא נספרות במכסת המילים החדשות בעברית
      return { ...s, cards: { ...s.cards, [wordId]: next }, newToday: { d: day, n: nt + (fresh && !String(wordId).startsWith('e:') ? 1 : 0) } };
    });
  }, []);

  // סבב המיון: ידע ← קופסה 3 וחזרת אישור אחת; לא ידע ← קופסה 1, ונכנס ללימוד. רק מילה בלי כרטיס —
  // המיון לא נוגע בהתקדמות קיימת.
  const sortWord = useCallback((wordId, knew) => {
    const day = keyOf();
    setState((s) => (s.cards[wordId] ? s : { ...s, cards: { ...s.cards, [wordId]: sortedCard(s, wordId, knew, day) } }));
  }, []);

  const undoWord = useCallback((wordId, prevCard, wasNew) => {
    const day = keyOf();
    setState((s) => {
      const cards = { ...s.cards };
      if (prevCard) cards[wordId] = prevCard; else delete cards[wordId];
      const nt = s.newToday?.d === day ? s.newToday.n : 0;
      return { ...s, cards, newToday: { d: day, n: Math.max(0, nt - (wasNew && !String(wordId).startsWith('e:') ? 1 : 0)) } };
    });
  }, []);

  const setLesson = useCallback((topic, patch) => {
    setState((s) => ({ ...s, lessons: { ...s.lessons, [topic]: { ...(s.lessons[topic] || {}), ...patch } } }));
  }, []);

  const setErrorReason = useCallback((qid, reason) => {
    setState((s) => (s.errors[qid] ? { ...s, errors: { ...s.errors, [qid]: { ...s.errors[qid], reason, ts: Date.now() } } } : s));
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch }, settingsAt: Date.now() }));
  }, []);

  const setOffToday = useCallback((off) => {
    const day = keyOf();
    setState((s) => {
      const offs = new Set(s.settings.offDays || []);
      const ons = new Set(s.settings.onDays || []);
      if (off) { offs.add(day); ons.delete(day); } else { offs.delete(day); ons.add(day); }
      return { ...s, settings: { ...s.settings, offDays: [...offs].sort(), onDays: [...ons].sort().slice(-30) }, settingsAt: Date.now() };
    });
  }, []);

  // הצדקה ליום (כמו באימונים): לא נחשב פספוס; החומר עדיין מתפזר על הימים הבאים
  const setExcused = useCallback((day, on) => {
    setState((s) => {
      const set = new Set(s.settings.excusedDays || []);
      if (on) set.add(day); else set.delete(day);
      return { ...s, settings: { ...s.settings, excusedDays: [...set].sort() }, settingsAt: Date.now() };
    });
  }, []);

  // דחה לתאריך: המשימה יוצאת מהיום שלה ונכנסת ביום to. to = null מבטל
  const postponeTask = useCallback((task, day, to) => {
    if (!task) return;
    const key = `${postponeTaskKey(task)}|${postponeFrom(task, day)}`;
    setState((s) => ({ ...s, postpone: { ...(s.postpone || {}), [key]: { task: postponeTaskKey(task), from: postponeFrom(task, day), to: to || null, at: Date.now() } } }));
  }, []);
  const cancelPostpone = useCallback((key) => {
    setState((s) => (s.postpone?.[key] ? { ...s, postpone: { ...s.postpone, [key]: { ...s.postpone[key], to: null, at: Date.now() } } } : s));
  }, []);

  const saveSim = useCallback((sim) => setState((s) => ({ ...s, activeSim: sim, simAt: Date.now() })), []);

  const resetExam = useCallback(() => setState(defaultExamState(keyOf(), Date.now())), []);

  const value = useMemo(() => ({
    state, today, markTask, ensureDayPlan, recordSession, reviewWord, sortWord, undoWord, setLesson, setErrorReason, updateSettings, setOffToday, setExcused, saveSim, resetExam, postponeTask, cancelPostpone,
  }), [state, today]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// אחרי שהשלמת יום קודם — אם היום עוד לא התחלת כלום, התוכנית של היום נבנית מחדש
// (כדי שדקות ההשלמה שנוספו בגלל אותו יום ייעלמו)
function refreshToday(s, markedDay) {
  const today = keyOf();
  if (!markedDay || markedDay >= today) return s;
  const cur = s.daily?.[today];
  if (!cur?.plan || Object.keys(cur.done || {}).length) return s;
  const daily = { ...s.daily, [today]: { ...cur } };
  delete daily[today].plan;
  return { ...s, daily };
}

function pruneDaily(daily, today) {
  // שומרים 60 יום אחורה
  const min = addDays(today, -60);
  const out = {};
  for (const k of Object.keys(daily || {})) if (k >= min) out[k] = daily[k];
  return out;
}

export function useExam() {
  return useContext(Ctx);
}

// תוכנית היום כפי שנשמרה (או מחושבת אם עוד לא)
export function useToday() {
  const ex = useExam();
  if (!ex?.state) return null;
  const { state, today } = ex;
  const saved = today >= startOf(state) ? state.daily?.[today] : null;
  const plan = withSort(state, today, applyPostpone(state, today, saved?.plan || planForDay(state, today)), today);
  const sorted = plan.tasks.find((t) => t.id === 'wsort')?.finished;
  const done = sorted ? { ...(saved?.done || {}), wsort: true } : saved?.done || {};
  const off = !!plan.off;
  const excused = isExcusedDay(state, today);
  return { plan, done, off, excused, finished: plan.tasks.filter((t) => done[t.id]).length, total: plan.tasks.length };
}
