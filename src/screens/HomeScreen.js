import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import Ring from '../components/Ring';
import StagePath from '../components/StagePath';
import CheckCircle from '../components/CheckCircle';
import IconButton from '../components/IconButton';
import EmptyState from '../components/EmptyState';
import { Section, Row } from '../components/Group';
import { colors, radius, space, type } from '../design/tokens';
import { text } from '../design/typography';
import { ltr, dir } from '../design/rtl';
import Fraction from '../components/Fraction';
import TodayPlan from '../components/TodayPlan';
import WorkoutSheet from '../sheets/WorkoutSheet';
import { workoutFor } from '../utils/weekPlan';
import { haptic } from '../design/haptics';
import { useApp } from '../context/AppContext';
import { currentStageIndex, stageCountdown } from '../utils/stages';
import { todayKey, HEB_WEEKDAYS_FULL, HEB_MONTHS } from '../utils/date';
import { formatValue, unitLabel } from '../utils/fitness';
import { currentStreak, recentMiss, canMakeUp, savesLeft } from '../utils/journal';
import RescueCard from '../components/RescueCard';
import StreakPill from '../components/StreakPill';
import Reveal from '../components/Reveal';
import ExamTasksCard from '../components/ExamTasksCard';

// ============================================================================
//  היום. שאלה אחת: מה עושים היום, וכמה נשאר עד השלב הבא.
//  הטבעת היא הגיבור; הרשימה מתחת היא הפעולה.
// ============================================================================

function todayOverline() {
  const d = new Date();
  return `יום ${HEB_WEEKDAYS_FULL[d.getDay()]}, ${d.getDate()} ב${HEB_MONTHS[d.getMonth()]}`;
}

export default function HomeScreen({ navigation }) {
  const { state, markGoalToday, unmarkGoalToday, setDayWorkout, setDayMadeUp, setDaySaved } = useApp();
  const [editDay, setEditDay] = useState(null);
  if (!state) return null;

  const stage = state.stages[currentStageIndex(state.stages)];
  const countdown = stageCountdown(stage);
  const todayLog = state.logs[todayKey()];
  const weekday = new Date().getDay();

  const enabledGoals = state.goals.filter((g) => g.enabled);
  const todays = enabledGoals.filter((g) => g.trainingDays.includes(weekday));
  const doneCount = todays.filter((g) => todayLog?.goals?.[g.id]?.done).length;
  const streak = currentStreak(state.goals, state.weekPlan, state.logs, state.startedAt);
  // פספוס מהימים האחרונים שעוד אפשר להציל
  // (עד 3 ימים — השלמה או הצלת רצף; עד שבוע — הצלת רצף בלבד)
  const missKey = recentMiss(state.goals, state.weekPlan, state.logs, state.startedAt);

  const countdownBig = countdown.hasDate && /^\d+$/.test(countdown.big)
    ? `${ltr(countdown.big)} ימים`
    : countdown.big;

  const toggle = (goal, done) => {
    if (done) { unmarkGoalToday(goal.id); return; }
    haptic.light();
    markGoalToday(goal.id, goal.tracking === 'measured' ? goal.current : null);
  };

  return (
    <Screen
      title="היום"
      overline={todayOverline()}
      action={<IconButton icon="settings-outline" label="הגדרות" onPress={() => navigation.navigate('Settings')} />}
    >
      {/* ---- מה יש היום, לפי התוכנית השבועית ---- */}
      {missKey ? (
        <RescueCard missKey={missKey} plan={state.weekPlan} onRescue={(k) => setDayMadeUp(k, true)}
          canMakeUp={canMakeUp(missKey)} savesLeft={savesLeft(state.logs, missKey)} onSave={(k) => setDaySaved(k, true)} />
      ) : null}

      <Reveal index={0} follow>
        <TodayPlan
          plan={state.weekPlan}
          onEditDay={(day) => setEditDay({ day, type: workoutFor(state.weekPlan, day) })}
        />
      </Reveal>

      {/* ---- משימות המבחן — בצבעי עולם המבחן ---- */}
      <Reveal index={1} follow>
        <ExamTasksCard style={{ marginBottom: space[4] }} />
      </Reveal>

      {/* ---- גיבור: טבעת יעדי היום + השלב הבא ---- */}
      <Reveal index={2} follow>
        <View style={styles.hero}>
          <Ring progress={todays.length ? doneCount / todays.length : 0} size={112} stroke={10}>
            {todays.length ? (
              <Fraction value={doneCount} total={todays.length} />
            ) : (
              <Ionicons name="moon" size={30} color={colors.ink2} />
            )}
            <Text style={[text.caption, styles.ringLabel]}>{todays.length ? 'יעדי היום' : 'מנוחה'}</Text>
          </Ring>

          <View style={styles.side}>
            <Text style={text.caption} numberOfLines={1}>השלב הבא · {stage.name}</Text>
            <Text style={styles.countdown} numberOfLines={2}>
              {countdownBig}
            </Text>
            <Text style={text.sub} numberOfLines={2}>{countdown.small}</Text>
            <StreakPill streak={streak} />
          </View>
        </View>
      </Reveal>

      {/* ---- מסלול הקבלה ---- */}
      <Reveal index={3} follow>
        <Text style={[text.caption, styles.header]}>מסלול הקבלה</Text>
        <View style={styles.pathCard}>
          <StagePath stages={state.stages} />
        </View>
      </Reveal>

      <Reveal index={4} follow>
        {/* ---- האימון של היום ---- */}
        {todays.length === 0 ? (
          <>
            <Text style={[text.caption, styles.header]}>האימון של היום</Text>
            <View style={styles.pathCard}>
              <EmptyState
                icon="moon-outline"
                title="היום יום מנוחה"
                body="התאוששות היא חלק מהתוכנית. נחזור מחר."
                actionLabel="שינוי ימי האימון"
                onAction={() => navigation.navigate('כושר')}
              />
            </View>
          </>
        ) : (
          <Section
            title="האימון של היום"
            footer="לחיצה על שורה מסמנת ביצוע. ביעד עם מספרים נרשם היעד היומי — את התוצאה המדויקת רושמים במסך כושר."
          >
            {todays.map((goal) => {
              const done = !!todayLog?.goals?.[goal.id]?.done;
              const measured = goal.tracking === 'measured';
              return (
                <Row
                  key={goal.id}
                  title={goal.name}
                  subtitle={measured ? null : 'סימון בלבד'}
                  value={measured ? `${ltr(formatValue(goal, goal.current))} ${unitLabel(goal)}` : null}
                  leading={(pressed) => <CheckCircle done={done} pressed={pressed} />}
                  muted={done}
                onPress={() => toggle(goal, done)}
                  accessibilityLabel={`${goal.name}, ${done ? 'בוצע' : 'לא בוצע'}`}
                />
              );
            })}
          </Section>
        )}
      </Reveal>
      <WorkoutSheet target={editDay} onClose={() => setEditDay(null)} onSelect={setDayWorkout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row', alignItems: 'center', gap: space[4],
    backgroundColor: colors.group, borderRadius: radius.card, padding: space[4],
  },
  ringLabel: { textAlign: 'center' },
  side: { flex: 1, minWidth: 0, gap: 3 },
  countdown: { fontFamily: type.family.heavy, fontSize: 22, lineHeight: 28, color: colors.gold, textAlign: dir.start, includeFontPadding: false },
  header: { paddingHorizontal: space[4], paddingTop: space[6], paddingBottom: 7 },
  pathCard: { backgroundColor: colors.group, borderRadius: radius.card, paddingVertical: space[4], paddingHorizontal: space[2] },
});
