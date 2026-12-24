import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, useReducedMotion } from 'react-native-reanimated';
import Screen from '../components/Screen';
import IconButton from '../components/IconButton';
import DayCell, { ExamBar, EXAM_BLUE, TILE_H } from '../components/DayCell';
import Press from '../components/Press';
import StreakPill from '../components/StreakPill';
import { useExam } from '../exam/ExamContext';
import { examDay, examMonthStats } from '../exam/engine/brain';
import Reveal from '../components/Reveal';
import { Section, Row } from '../components/Group';
import DaySheet from '../sheets/DaySheet';
import CalendarKeySheet from '../sheets/CalendarKeySheet';
import { colors, radius, space, ease, keep } from '../design/tokens';
import { text } from '../design/typography';
import { ltr } from '../design/rtl';
import { haptic } from '../design/haptics';
import { useApp } from '../context/AppContext';
import { buildMonthGrid, keyToDate, todayKey, monthLabel, HEB_WEEKDAYS_SHORT } from '../utils/date';
import { WORKOUTS, workoutFor } from '../utils/weekPlan';
import { dayStatus, currentStreak, bestStreak, rangeStats, STREAK_SAVES, ACTIVITIES, activityRuns } from '../utils/journal';

// ============================================================================
//  הלוח שלי — התוכנית מול הביצוע.
//  העיצוב: "לוח · כיוון א · משבצות שקטות" בקובץ ה-Figma.
//  כל יום מראה מה היה מתוכנן ומה קרה (DayCell); המקרא המלא נפתח ב"עוד".
//  לחיצה על יום פותחת את הפירוט שלו; משם מסמנים, מבטלים או מצדיקים.
//  מעבר חודש: החלפה עדינה בכיוון הקריאה (200ms, ease-out) — כדי שהרשת
//  לא "תקפוץ" (preventing a jarring change). הפחתת תנועה: שקיפות בלבד.
// ============================================================================

const plural = (n, one, many) => `${ltr(n)} ${n === 1 ? one : many}`;

export default function CalendarScreen() {
  const { state, setDayTrained, setDayExcused, setDayMadeUp, setDaySaved, setDayActivity, setDayRecovery } = useApp();
  const ex = useExam();
  const exam = ex?.state || null;
  const reduced = useReducedMotion();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [openDay, setOpenDay] = useState(null);
  const [keyOpen, setKeyOpen] = useState(false);

  const gx = useSharedValue(0);
  const go = useSharedValue(1);
  const gridStyle = useAnimatedStyle(() => ({ opacity: go.value, transform: [{ translateX: gx.value }] }));

  const today = todayKey();
  const weeks = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const stats = useMemo(() => {
    if (!state) return null;
    const args = [state.goals, state.weekPlan, state.logs, state.startedAt, today];
    return {
      month: rangeStats(weeks.flat(), ...args),
      streak: currentStreak(...args),
      best: bestStreak(...args),
      exam: exam ? examMonthStats(exam, weeks.flat(), today) : null,
    };
  }, [weeks, state, today, exam]);

  if (!state) return null;

  const changeMonth = (delta) => {
    let m = month + delta, y = year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setMonth(m); setYear(y);
    // בעברית "הבא" שמאלה: החודש הבא נכנס משמאל, הקודם מימין
    const cfg = { duration: 200, easing: ease.out };
    go.value = 0;
    go.value = withTiming(1, { ...cfg, ...keep }); // ההחלפה נשארת כהעמעמה גם בהפחתת תנועה
    if (!reduced) {
      gx.value = delta > 0 ? -16 : 16;
      gx.value = withTiming(0, cfg);
    }
  };

  const m = stats.month;

  return (
    <Screen title="הלוח שלי" action={<StreakPill streak={stats.streak} tone="chip" />}>
      <Reveal index={0}>
        <View style={styles.card}>
          <View style={styles.monthNav}>
            <IconButton icon="chevron-forward" label="לחודש הקודם" onPress={() => changeMonth(-1)} tone="plain" />
            <Text style={[text.headlineStrong, styles.month]}>{monthLabel(year, month)}</Text>
            <IconButton icon="chevron-back" label="לחודש הבא" onPress={() => changeMonth(1)} tone="plain" />
          </View>

          <View style={styles.week}>
            {HEB_WEEKDAYS_SHORT.map((d) => (
              <Text key={d} style={[text.caption, styles.weekHead]}>{d}</Text>
            ))}
          </View>

          <Animated.View style={gridStyle}>
            {weeks.map((week, wi) => (
              <View key={wi} style={styles.week}>
                {/* אימון חלופי ("שבוע סקי"): רקע אחד רגוע מאחורי כל הימים הרצופים */}
                {activityRuns(week, state.logs).map((r) => {
                  const a = ACTIVITIES[r.activity];
                  const n = r.end - r.start + 1;
                  return (
                    <View
                      key={`run-${r.start}`}
                      pointerEvents="none"
                      style={[styles.bandWrap, { start: `${(r.start / 7) * 100}%`, end: `${((6 - r.end) / 7) * 100}%` }]}
                    >
                      <View style={[styles.band, n === 1 && styles.bandOne]}>
                        <Ionicons name={a.icon} size={13} color={colors.ice} />
                        {n > 1 ? <Text style={styles.bandText} numberOfLines={1} allowFontScaling={false}>{n >= 3 ? a.period : a.label}</Text> : null}
                      </View>
                    </View>
                  );
                })}
                {week.map((key, di) => {
                  if (!key) return <View key={di} style={styles.empty} />;
                  const d = keyToDate(key);
                  const status = dayStatus({
                    goals: state.goals, plan: state.weekPlan, log: state.logs[key],
                    key, today, startedAt: state.startedAt,
                  });
                  const type = workoutFor(state.weekPlan, d.getDay());
                  const ed = exam ? examDay(exam, key, today) : null;
                  const log = state.logs[key];
                  const act = log?.activity && ACTIVITIES[log.activity];
                  const recovery = !!log?.recovery && !log?.trained;
                  return (
                    <DayCell
                      exam={ed}
                      key={di}
                      day={d.getDate()}
                      status={status}
                      isToday={key === today}
                      planIcon={type === 'rest' ? null : WORKOUTS[type].icon}
                      recovery={recovery}
                      inBand={!!act}
                      onPress={() => { haptic.selection(); setOpenDay({ key, status }); }}
                      label={`${d.getDate()} — ${act ? act.label : recovery ? 'יום התאוששות' : WORKOUTS[type].label}, ${
                        { done: 'בוצע', madeup: 'הושלם', saved: 'רצף נשמר', missed: 'פספוס', excused: 'מוצדק', today: 'היום', future: 'עתידי', rest: 'מנוחה' }[status]
                      }`}
                    />
                  );
                })}
              </View>
            ))}
          </Animated.View>

          <View style={styles.legend}>
            <Key label="בוצע"><Ionicons name={WORKOUTS.strength.icon} size={14} color={colors.gold} /></Key>
            <Key label="פספוס"><Ionicons name="close" size={14} color={colors.red} /></Key>
            <Key label="פסיכוטכני"><ExamBar value={1} /></Key>
            <Press onPress={() => { haptic.selection(); setKeyOpen(true); }} accessibilityLabel="עוד — מה כל סימן אומר" hitSlop={10} style={styles.legendItem}>
              <Ionicons name="information-circle-outline" size={17} color={colors.ink} />
              <Text style={styles.more}>עוד</Text>
            </Press>
          </View>
        </View>
      </Reveal>

      <Reveal index={1}>
        <View style={styles.stats}>
          {/* חודש שעוד לא התחיל: קו במקום 0% */}
          <Stat value={m.due ? `${m.met}/${m.due}` : '—'} label="אימונים" />
          <Stat value={m.due ? `${m.adherence}%` : '—'} label="לפי התוכנית" />
          {stats.exam && stats.exam.due ? <Stat value={`${stats.exam.done}/${stats.exam.due}`} label="פסיכוטכני" color={EXAM_BLUE} /> : null}
        </View>
        <Section style={styles.rows}>
          <Row
            title="שיא רצף"
            value={plural(stats.best, 'יום', 'ימים')}
            valueStyle={styles.strong}
            leading={<Ionicons name="trophy-outline" size={20} color={colors.ink2} />}
          />
          <Row
            title="הצלות רצף החודש"
            value={`${ltr(m.saved)}/${ltr(STREAK_SAVES)}`}
            valueStyle={styles.strong}
            leading={<Ionicons name="shield-checkmark-outline" size={20} color={colors.ink2} />}
          />
          <Row
            title="כוח וריצה"
            value={`כוח ${ltr(m.strength)} · ריצה ${ltr(m.run)}`}
            leading={<Ionicons name="barbell-outline" size={20} color={colors.ink2} />}
          />
          {m.madeUp ? (
            <Row
              title="השלמות"
              value={ltr(m.madeUp)}
              valueStyle={styles.strong}
              leading={<Ionicons name="refresh" size={20} color={colors.ink2} />}
            />
          ) : null}
          {m.excused ? (
            <Row
              title="ימים מוצדקים"
              value={ltr(m.excused)}
              valueStyle={styles.strong}
              leading={<Ionicons name="bandage-outline" size={20} color={colors.ink2} />}
            />
          ) : null}
        </Section>
      </Reveal>

      <CalendarKeySheet visible={keyOpen} onClose={() => setKeyOpen(false)} />
      <DaySheet
        target={openDay}
        state={state}
        exam={openDay && exam ? examDay(exam, openDay.key, today) : null}
        onExamExcused={(day, on) => ex?.setExcused(day, on)}
        onClose={() => setOpenDay(null)}
        onSetTrained={setDayTrained}
        onSetExcused={setDayExcused}
        onSetMadeUp={setDayMadeUp}
        onSetSaved={setDaySaved}
        onSetActivity={setDayActivity}
        onSetRecovery={setDayRecovery}
      />
    </Screen>
  );
}

function Key({ children, label }) {
  return (
    <View style={styles.legendItem}>
      {children}
      <Text style={styles.key}>{label}</Text>
    </View>
  );
}

function Stat({ value, label, color }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.statValue, color && { color }]} numberOfLines={1} adjustsFontSizeToFit>{ltr(value)}</Text>
      <Text style={styles.key} numberOfLines={1} adjustsFontSizeToFit>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: space[3], paddingTop: space[4], paddingBottom: space[4],
    backgroundColor: colors.group, borderRadius: radius.card, borderWidth: 1, borderColor: colors.line,
  },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space[2] },
  month: { textAlign: 'center' },
  week: { flexDirection: 'row', marginBottom: 6 },
  bandWrap: { position: 'absolute', top: 0, height: TILE_H, paddingHorizontal: 2 },
  // התווית יושבת בשורת האייקונים; המספרים והפס הכחול של כל יום מצוירים מעליה
  band: {
    flex: 1, borderRadius: 14, backgroundColor: colors.iceSoft, paddingTop: 26, paddingHorizontal: 12,
    flexDirection: 'row', alignItems: 'flex-start', gap: 5,
  },
  bandOne: { justifyContent: 'center', paddingHorizontal: 0 },
  bandText: { fontFamily: 'Heebo_700Bold', fontSize: 12, lineHeight: 15, color: colors.ice, includeFontPadding: false },
  weekHead: { flex: 1, textAlign: 'center' },
  empty: { flex: 1 },
  legend: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: space[2],
    marginTop: space[2], paddingTop: space[3], paddingHorizontal: space[1], borderTopWidth: 1, borderColor: colors.line,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  key: { ...text.caption, color: colors.ink2 },
  more: { ...text.caption, fontFamily: 'Heebo_700Bold', color: colors.ink },
  stats: { flexDirection: 'row', gap: 10, marginTop: space[3] },
  stat: {
    flex: 1, minWidth: 0, paddingVertical: space[3], paddingHorizontal: 12, gap: 2,
    backgroundColor: colors.group, borderRadius: 18, borderWidth: 1, borderColor: colors.line,
  },
  statValue: { ...text.title, fontFamily: 'Heebo_900Black' },
  rows: { marginTop: space[3] },
  strong: { color: colors.ink, fontFamily: 'Heebo_700Bold' },
});
