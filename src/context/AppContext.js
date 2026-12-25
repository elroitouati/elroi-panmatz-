import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { loadState, saveState } from '../storage';
import {
  DEFAULT_STAGES,
  DEFAULT_GOALS,
  DEFAULT_PSYCH_LINKS,
  DEFAULT_PSYCH_WEEKLY_TARGET,
  DEFAULT_WEEK_PLAN,
  STAGES_VERSION,
} from '../data/defaults';
import { todayKey } from '../utils/date';
import { mergeStages } from '../utils/stages';
import { reminderDays } from '../utils/weekPlan';
import { currentStreak, milestoneCheck, seedSkiWeek } from '../utils/journal';
import { bumpedCurrent, loweredCurrent, atStart, reachedFinal, isNewPersonalBest } from '../utils/fitness';
import {
  ensurePermissions,
  scheduleDailyTrainingReminders,
  cancelTrainingReminders,
  scheduleStageReminders,
  cancelStageReminders,
  sendReinforcement,
} from '../notifications';
import { attachSync, notifyStateChanged } from '../sync/panmatzSync';
import { examApi } from '../exam/bridge';
import { attachWidget, notifyWidget } from '../widget';

const AppContext = createContext(null);

function freshState() {
  return {
    stagesVersion: STAGES_VERSION,
    startedAt: todayKey(), // היום הראשון באפליקציה — לפניו אין "פספוס"
    stages: DEFAULT_STAGES.map((s) => ({ ...s })),
    goals: DEFAULT_GOALS.map((g) => ({ ...g, trainingDays: [...g.trainingDays], history: [] })),
    weekPlan: [...DEFAULT_WEEK_PLAN], // סוג אימון לכל יום בשבוע
    logs: {}, // { 'YYYY-MM-DD': { trained, goals: { id: {done, value} } } }
    psych: {
      links: DEFAULT_PSYCH_LINKS.map((l) => ({ ...l })),
      weeklyTarget: DEFAULT_PSYCH_WEEKLY_TARGET,
      practiceDays: [],
    },
    seeds: { ski2026: true }, // מילויים חד-פעמיים שכבר נעשו (משתמש חדש — אין מה למלא)
    settings: {
      notificationsEnabled: true,
      reminderHour: 18,
      reminderMinute: 0,
      reminderByDay: {}, // { 5: { hour: 14, minute: 0 } } — שעה מיוחדת ליום מסוים
    },
  };
}

// מיזוג בטוח — מבטיח שכל המפתחות קיימים גם אחרי עדכוני גרסה
function normalize(loaded) {
  const base = freshState();
  if (!loaded) return base;
  // משתמש קיים בלי startedAt: היום המוקדם ביותר שיש עליו נתונים
  const known = [...Object.keys(loaded.logs || {}), ...(loaded.psych?.practiceDays || [])].sort();
  return {
    startedAt: loaded.startedAt || known[0] || base.startedAt,
    // גרסת שלבים חדשה (פרטים אמיתיים מההרשמה) — ממזגים, ושומרים תאריכים שהוזנו
    stages: Array.isArray(loaded.stages) && loaded.stages.length
      ? ((loaded.stagesVersion || 1) < STAGES_VERSION ? mergeStages(loaded.stages, base.stages) : loaded.stages)
      : base.stages,
    stagesVersion: STAGES_VERSION,
    goals: Array.isArray(loaded.goals) && loaded.goals.length ? loaded.goals : base.goals,
    weekPlan: Array.isArray(loaded.weekPlan) && loaded.weekPlan.length === 7 ? loaded.weekPlan : base.weekPlan,
    logs: loaded.logs || {},
    psych: {
      links: loaded.psych?.links?.length ? loaded.psych.links : base.psych.links,
      weeklyTarget: loaded.psych?.weeklyTarget ?? base.psych.weeklyTarget,
      practiceDays: loaded.psych?.practiceDays || [],
    },
    settings: { ...base.settings, ...(loaded.settings || {}) },
    lastMilestone: loaded.lastMilestone ?? null, // אבן הדרך האחרונה שנחגגה ברצף
    ...seedSkiWeek(loaded),
  };
}


export function AppProvider({ children }) {
  const [state, setState] = useState(null); // null עד שנטען
  const [celebration, setCelebration] = useState(null); // יעד שהגיע ליעד סופי
  const [toast, setToast] = useState(null); // הודעת חיזוק קצרה בתוך האפליקציה
  const [streakCelebration, setStreakCelebration] = useState(null); // 7 / 14 / 30...
  const loadedRef = useRef(false);
  const stateRef = useRef(null);
  stateRef.current = state;

  // טעינה ראשונית
  useEffect(() => {
    (async () => {
      const loaded = await loadState();
      setState(normalize(loaded));
      loadedRef.current = true;
    })();
  }, []);

  // אבני דרך ברצף — נבדק כשהיומן או התוכנית משתנים
  useEffect(() => {
    if (!state || !loadedRef.current) return;
    const streak = currentStreak(state.goals, state.weekPlan, state.logs, state.startedAt);
    const r = milestoneCheck(streak, state.lastMilestone ?? null);
    if (r.last !== (state.lastMilestone ?? null)) {
      setState((s) => ({ ...s, lastMilestone: r.last }));
    }
    if (r.celebrate) setStreakCelebration(r.celebrate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.logs, state?.weekPlan, state?.startedAt]);

  // שמירה בכל שינוי
  useEffect(() => {
    if (state && loadedRef.current) saveState(state);
  }, [state]);

  // תזכורות לשלבי הקבלה (ערב לפני) — מתעדכנות כשתאריך משתנה
  useEffect(() => {
    if (!state) return;
    (async () => {
      if (!state.settings.notificationsEnabled) {
        await cancelStageReminders(state.stages);
        return;
      }
      if (!(await ensurePermissions())) return;
      await scheduleStageReminders(state.stages);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state?.settings.notificationsEnabled,
    (state?.stages || []).map((s) => `${s.id}:${s.date}:${s.completed ? 1 : 0}`).join('|'),
  ]);

  // סנכרון עם My Day (תוספת בלבד): אם אין מפתחות או התחברות — לא קורה כלום
  useEffect(
    () => attachSync({
      getState: () => stateRef.current,
      update: (fn) => setState((s) => (s ? fn(s) : s)),
      // משימות הלימוד הפסיכוטכני — דרך הגשר של עולם המבחן
      getExamState: () => examApi()?.getState() || null,
      examPlanFor: (day) => examApi()?.planFor(day),
      examAdjust: (day, plan) => (examApi()?.adjust ? examApi().adjust(day, plan) : plan),
      onExamDone: (taskId, day, done) => examApi()?.setTaskDone(taskId, day, done),
    }),
    []
  );
  // הווידג'ט של מסך הבית (אנדרואיד)
  useEffect(() => attachWidget({ getState: () => (loadedRef.current ? stateRef.current : null), update: (fn) => setState((s) => (s ? fn(s) : s)) }), []);
  useEffect(() => {
    if (state && loadedRef.current) { notifyStateChanged(); notifyWidget(); }
  }, [state]);

  // סנכרון תזכורות אימון עם ימי האימון והעדפות
  useEffect(() => {
    if (!state) return;
    (async () => {
      if (!state.settings.notificationsEnabled) {
        await cancelTrainingReminders();
        return;
      }
      const granted = await ensurePermissions();
      if (!granted) return;
      // ימי אימון של היעדים הפעילים + ימי אימון בתוכנית השבועית
      await scheduleDailyTrainingReminders(
        reminderDays(state.goals, state.weekPlan),
        state.settings,
        state.weekPlan
      );
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state?.settings.notificationsEnabled,
    state?.settings.reminderHour,
    state?.settings.reminderMinute,
    JSON.stringify(state?.settings.reminderByDay || {}),
    (state?.weekPlan || []).join(','),
    // חתימה של ימי האימון של יעדים פעילים
    state?.goals.map((g) => (g.enabled ? g.trainingDays.join('') : '')).join('|'),
  ]);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  // ---- פעולות שלבים ----
  const setStageDate = (stageId, dateKey) => {
    setState((s) => ({
      ...s,
      stages: s.stages.map((st) => (st.id === stageId ? { ...st, date: dateKey } : st)),
    }));
  };

  // ---- פעולות יעדי כושר ----
  const updateGoal = (id, patch) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  };

  const toggleGoalEnabled = (id) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) => (g.id === id ? { ...g, enabled: !g.enabled } : g)),
    }));
  };

  const renameGoal = (id, name) => updateGoal(id, { name });

  const setGoalTrainingDays = (id, days) =>
    updateGoal(id, { trainingDays: [...days].sort((a, b) => a - b) });

  const addGoal = (partial) => {
    const id = `goal-${Date.now()}`;
    const goal = {
      id,
      name: partial.name || 'יעד חדש',
      category: partial.category || 'calisthenics',
      tracking: partial.tracking || 'check',
      unit: partial.unit || '',
      enabled: true,
      emphasis: false,
      start: partial.start ?? 0,
      current: partial.current ?? partial.start ?? 0,
      final: partial.final ?? 0,
      step: partial.step ?? 1,
      lowerIsBetter: partial.lowerIsBetter ?? false,
      maintenance: false,
      trainingDays: partial.trainingDays || [0, 1, 2, 3, 4],
      history: [],
    };
    setState((s) => ({ ...s, goals: [...s.goals, goal] }));
    return id;
  };

  const deleteGoal = (id) => {
    setState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
  };

  // "קל לי" — העלאת היעד הנוכחי בהדרגה; החזרת סוג האירוע להצגה
  const bumpGoal = (id) => {
    let event = 'up';
    setState((s) => {
      const goals = s.goals.map((g) => {
        if (g.id !== id) return g;
        if (g.maintenance || reachedFinal(g)) {
          event = 'maintenance';
          return { ...g, maintenance: true };
        }
        const next = bumpedCurrent(g);
        const nowFinal = g.lowerIsBetter ? next <= g.final : next >= g.final;
        if (nowFinal) {
          event = 'final';
          return { ...g, current: g.final, maintenance: true };
        }
        event = 'up';
        return { ...g, current: next };
      });
      return { ...s, goals };
    });
    // תופעות לוואי לפי סוג האירוע
    const goal = state.goals.find((g) => g.id === id);
    if (event === 'final') {
      setCelebration(goal ? { ...goal } : { name: 'יעד' });
      sendReinforcement('הגעת ליעד הסופי', `${goal?.name || 'יעד'} עבר למצב תחזוקה — כל הכבוד!`);
    } else if (event === 'up') {
      flash('היעד היומי עלה');
      sendReinforcement('שדרוג יעד', `העלית את היעד היומי ב${goal?.name || 'יעד'}.`);
    } else if (event === 'maintenance') {
      flash('היעד כבר ברמת היעד הסופי');
    }
    return event;
  };

  // "קשה לי" — הורדת היעד הנוכחי בהדרגה (יציאה ממצב תחזוקה אם צריך)
  const lowerGoal = (id) => {
    let event = 'down';
    setState((s) => {
      const goals = s.goals.map((g) => {
        if (g.id !== id) return g;
        if (atStart(g)) {
          event = 'min';
          return g;
        }
        event = 'down';
        return { ...g, current: loweredCurrent(g), maintenance: false };
      });
      return { ...s, goals };
    });
    if (event === 'down') flash('היעד היומי ירד');
    else flash('כבר ברמת הבסיס של היעד');
    return event;
  };

  // סימון ביצוע יעד היום — כולל שמירת ערך נמדד והיסטוריה לגרף
  const markGoalToday = (id, value) => {
    const key = todayKey();
    let pb = false;
    setState((s) => {
      const goal = s.goals.find((g) => g.id === id);
      const log = s.logs[key] || { trained: false, goals: {} };
      const goalsLog = { ...(log.goals || {}) };
      goalsLog[id] = { done: true, value: value ?? null };

      let goals = s.goals;
      if (goal && goal.tracking === 'measured' && value != null) {
        pb = isNewPersonalBest(goal, value);
        goals = s.goals.map((g) =>
          g.id === id
            ? { ...g, history: [...g.history, { date: key, value }].slice(-120) }
            : g
        );
      }
      return {
        ...s,
        goals,
        logs: { ...s.logs, [key]: { ...log, trained: true, goals: goalsLog } },
      };
    });
    if (pb) {
      flash('שיא אישי חדש');
      const goal = state.goals.find((g) => g.id === id);
      sendReinforcement('שיא אישי חדש', `רשמת שיא חדש ב${goal?.name || 'יעד'}. ממשיכים לטפס!`);
    }
  };

  const unmarkGoalToday = (id) => {
    const key = todayKey();
    setState((s) => {
      const log = s.logs[key];
      if (!log) return s;
      const goalsLog = { ...(log.goals || {}) };
      delete goalsLog[id];
      const stillTrained = Object.values(goalsLog).some((v) => v.done);
      return {
        ...s,
        logs: { ...s.logs, [key]: { ...log, trained: stillTrained, goals: goalsLog } },
      };
    });
  };

  // סימון/ביטול "התאמנתי" ליום ספציפי (משמש בלוח)
  const setDayTrained = (dateKey, trained) => {
    setState((s) => {
      const log = { ...(s.logs[dateKey] || { trained: false, goals: {} }) };
      if (!trained) delete log.activity; // ביטול "בוצע" מבטל גם יום סקי
      return { ...s, logs: { ...s.logs, [dateKey]: { ...log, trained } } };
    });
  };

  // אימון חלופי (סקי...) — נספר כאימון. null מבטל
  const setDayActivity = (dateKey, activity) => {
    setState((s) => {
      const log = { ...(s.logs[dateKey] || { trained: false, goals: {} }) };
      if (activity) { log.activity = activity; log.trained = true; delete log.recovery; }
      else { delete log.activity; log.trained = false; }
      return { ...s, logs: { ...s.logs, [dateKey]: log } };
    });
  };

  // יום התאוששות — מנוחה מכוונת, לא נחשב פספוס
  const setDayRecovery = (dateKey, on) => {
    setState((s) => {
      const log = { ...(s.logs[dateKey] || { trained: false, goals: {} }) };
      if (on) log.recovery = true; else delete log.recovery;
      return { ...s, logs: { ...s.logs, [dateKey]: log } };
    });
  };

  // יום מוצדק (מחלה/חופש) — לא פספוס ולא שובר רצף
  const setDayExcused = (dateKey, excused) => {
    setState((s) => {
      const log = s.logs[dateKey] || { trained: false, goals: {} };
      return { ...s, logs: { ...s.logs, [dateKey]: { ...log, excused } } };
    });
  };

  // השלמה: פספסת יום ועשית את האימון אחר כך — נספר ושומר את הרצף.
  // madeUp = היום שבו השלמת.
  const setDayMadeUp = (dateKey, on) => {
    setState((s) => {
      const log = { ...(s.logs[dateKey] || { trained: false, goals: {} }) };
      if (on) log.madeUp = todayKey();
      else delete log.madeUp;
      return { ...s, logs: { ...s.logs, [dateKey]: log } };
    });
    if (on) flash('הרצף ניצל');
  };

  // הצלת רצף: הפספוס לא נספר כאימון, אבל לא שובר את הרצף (3 בחודש — נבדק במסך)
  const setDaySaved = (dateKey, on) => {
    setState((s) => {
      const log = { ...(s.logs[dateKey] || { trained: false, goals: {} }) };
      if (on) log.saved = todayKey();
      else delete log.saved;
      return { ...s, logs: { ...s.logs, [dateKey]: log } };
    });
    if (on) flash('הרצף נשמר');
  };

  // היום שממנו סופרים פספוסים
  const setStartedAt = (dateKey) => {
    setState((s) => ({ ...s, startedAt: dateKey }));
  };

  // ---- פסיכוטכני ----
  const markPsychToday = () => {
    const key = todayKey();
    setState((s) => {
      if (s.psych.practiceDays.includes(key)) return s;
      return { ...s, psych: { ...s.psych, practiceDays: [...s.psych.practiceDays, key] } };
    });
  };

  const unmarkPsychToday = () => {
    const key = todayKey();
    setState((s) => ({
      ...s,
      psych: { ...s.psych, practiceDays: s.psych.practiceDays.filter((d) => d !== key) },
    }));
  };

  const setPsychWeeklyTarget = (n) => {
    setState((s) => ({ ...s, psych: { ...s.psych, weeklyTarget: Math.max(1, n) } }));
  };

  // ---- הגדרות ----
  const updateSettings = (patch) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  };

  // סוג האימון ביום מסוים בתוכנית השבועית
  const setDayWorkout = (weekday, type) => {
    setState((s) => {
      const plan = [...(s.weekPlan || DEFAULT_WEEK_PLAN)];
      plan[weekday] = type;
      return { ...s, weekPlan: plan };
    });
  };

  // שעת תזכורת ליום מסוים. time=null מחזיר את היום לשעה הרגילה.
  const setDayReminder = (weekday, time) => {
    setState((s) => {
      const byDay = { ...(s.settings.reminderByDay || {}) };
      if (time) byDay[weekday] = { hour: time.hour, minute: time.minute };
      else delete byDay[weekday];
      return { ...s, settings: { ...s.settings, reminderByDay: byDay } };
    });
  };

  // שחזור מגיבוי בענן — עובר דרך אותו מיזוג בטוח כמו טעינה רגילה
  const restoreState = (raw) => setState(normalize(raw));

  const value = {
    state,
    restoreState,
    celebration,
    dismissCelebration: () => setCelebration(null),
    streakCelebration,
    dismissStreakCelebration: () => setStreakCelebration(null),
    toast,
    // שלבים
    setStageDate,
    // יעדים
    updateGoal,
    toggleGoalEnabled,
    renameGoal,
    setGoalTrainingDays,
    addGoal,
    deleteGoal,
    bumpGoal,
    lowerGoal,
    markGoalToday,
    unmarkGoalToday,
    setDayTrained,
    setDayExcused,
    setDayMadeUp,
    setDaySaved,
    setDayActivity,
    setDayRecovery,
    setStartedAt,
    // פסיכוטכני
    markPsychToday,
    unmarkPsychToday,
    setPsychWeeklyTarget,
    // הגדרות
    updateSettings,
    setDayReminder,
    setDayWorkout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
