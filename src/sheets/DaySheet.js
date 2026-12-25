import React, { useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Sheet from '../components/Sheet';
import Button from '../components/Button';
import { Section, Row } from '../components/Group';
import { colors, radius, space } from '../design/tokens';
import { text } from '../design/typography';
import { ltr } from '../design/rtl';
import { haptic } from '../design/haptics';
import { keyToDate, HEB_WEEKDAYS_FULL, HEB_MONTHS } from '../utils/date';
import { WORKOUTS, workoutFor } from '../utils/weekPlan';
import { formatValue, unitLabel } from '../utils/fitness';
import { canMakeUp, MAKEUP_WINDOW, canSave, savesLeft, STREAK_SAVES, ACTIVITIES } from '../utils/journal';

// ============================================================================
//  פירוט יום: מה היה מתוכנן, מה בוצע בפועל, ופעולה אחת ראשית.
//  target = { key, status }
// ============================================================================

const STATUS = {
  done: { label: 'בוצע', color: colors.gold, bg: colors.goldSoft, icon: 'checkmark-circle' },
  madeup: { label: 'הושלם — הרצף נשמר', color: colors.gold, bg: colors.goldSoft, icon: 'refresh-circle' },
  missed: { label: 'פספוס', color: colors.red, bg: colors.redSoft, icon: 'close-circle' },
  excused: { label: 'יום מוצדק', color: colors.ink2, bg: colors.bgDeep, icon: 'bandage' },
  saved: { label: 'הצלת רצף — הרצף נשמר', color: colors.gold, bg: colors.goldSoft, icon: 'shield-checkmark' },
  today: { label: 'היום', color: colors.ink, bg: colors.bgDeep, icon: 'time' },
  future: { label: 'עוד לא הגיע', color: colors.ink2, bg: colors.bgDeep, icon: 'calendar' },
  rest: { label: 'מנוחה', color: colors.ink2, bg: colors.bgDeep, icon: 'moon' },
};

const EXAM_STATUS = {
  done: 'כל המשימות הושלמו', partial: 'חלק מהמשימות', missed: 'לא נעשה — המערכת משלימה בימים הבאים',
  excused: 'יום מוצדק — החומר מתפזר על הימים הבאים',
  today: 'היום', future: 'מתוכנן', off: 'יום חופש מפסיכוטכני',
};
const EXAM_BLUE = '#9DBCE6';
const MODE = { weekly: 'בדיקה שבועית', sim: 'סימולציה מלאה', diagnostic: 'אבחון פתיחה', daily: 'תרגול מעורב', errors: 'חזרה על טעויות', topic: 'תרגול נושא', boost: 'חיזוק', english: 'אנגלית', endiag: 'אבחון אנגלית' };

export default function DaySheet({ target, state, exam, onClose, onSetTrained, onSetExcused, onSetMadeUp, onSetSaved, onSetActivity, onSetRecovery, onExamExcused }) {
  const last = useRef(target);
  if (target) last.current = target;
  const t = last.current;
  if (!t || !state) return null;

  const date = keyToDate(t.key);
  const title = `יום ${HEB_WEEKDAYS_FULL[date.getDay()]}, ${date.getDate()} ב${HEB_MONTHS[date.getMonth()]}`;
  const log = state.logs[t.key];
  const plan = WORKOUTS[workoutFor(state.weekPlan, date.getDay())];
  const act = log?.activity && ACTIVITIES[log.activity] ? ACTIVITIES[log.activity] : null;
  const recovery = !!log?.recovery && !log?.trained;
  const st = act
    ? { label: `${act.label} — נספר כאימון, הרצף ממשיך`, color: colors.gold, bg: colors.goldSoft, icon: act.icon }
    : recovery
      ? { label: 'יום התאוששות — לא שובר רצף', color: colors.ink2, bg: colors.bgDeep, icon: 'leaf' }
      : STATUS[t.status] || STATUS.rest;
  const future = t.status === 'future';
  const trained = !!log?.trained;
  const excused = !!log?.excused && !trained;
  const madeUp = !!log?.madeUp && !trained;
  const missed = t.status === 'missed';
  const makeUpOpen = missed && canMakeUp(t.key);
  const madeUpOn = madeUp && log.madeUp ? keyToDate(log.madeUp) : null;
  const saved = t.status === 'saved';
  const saveOpen = missed && canSave(t.key);
  const left = savesLeft(state.logs, t.key);

  const goalsDone = Object.entries(log?.goals || {})
    .filter(([, v]) => v?.done)
    .map(([id, v]) => ({ goal: state.goals.find((g) => g.id === id), value: v.value }))
    .filter((x) => x.goal);
  const psych = state.psych.practiceDays.includes(t.key);

  return (
    <Sheet visible={!!target} onClose={onClose} scroll>
      <Text style={[text.title, styles.center]}>{title}</Text>
      <View style={[styles.pill, { backgroundColor: st.bg }]}>
        <Ionicons name={st.icon} size={14} color={st.color} />
        <Text style={[text.captionStrong, { color: st.color }]}>{st.label}</Text>
      </View>

      <Section title="מתוכנן">
        <Row
          title={plan.label}
          leading={<Ionicons name={plan.icon} size={22} color={plan === WORKOUTS.rest ? colors.ink2 : colors.gold} />}
        />
      </Section>

      {goalsDone.length || psych || trained ? (
        <Section title="מה בוצע">
          {goalsDone.map(({ goal, value }) => (
            <Row
              key={goal.id}
              title={goal.name}
              value={value != null && goal.tracking === 'measured' ? `${ltr(formatValue(goal, value))} ${unitLabel(goal)}` : 'בוצע'}
              leading={<Ionicons name="checkmark-circle" size={22} color={colors.gold} />}
            />
          ))}
          {trained && !goalsDone.length ? (
            <Row title="אימון סומן בלוח" leading={<Ionicons name="checkmark-circle" size={22} color={colors.gold} />} />
          ) : null}
          {psych ? (
            <Row title="תרגול פסיכוטכני" leading={<Ionicons name="bulb" size={22} color={colors.gold} />} />
          ) : null}
        </Section>
      ) : null}

      {exam && exam.status !== 'none' ? (
        <Section title={`פסיכוטכני · ${EXAM_STATUS[exam.status] || ''}`}>
          {exam.status === 'off' ? (
            <Row title="יום חופש" leading={<Ionicons name="moon-outline" size={22} color={EXAM_BLUE} />} />
          ) : null}
          {(exam.tasks || []).map((tk) => (
            <Row
              key={tk.id}
              title={tk.title}
              value={`${ltr(tk.minutes)} דק׳`}
              leading={<Ionicons name={exam.done?.[tk.id] ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={EXAM_BLUE} />}
            />
          ))}
          {['missed', 'partial', 'today', 'excused'].includes(exam.status) && onExamExcused ? (
            <Row
              title={exam.excused ? 'ביטול ההצדקה בפסיכוטכני' : 'הצדקה בפסיכוטכני (מחלה / אירוע)'}
              subtitle={exam.excused ? null : 'לא ייחשב פספוס — החומר יתפזר על הימים הבאים'}
              leading={<Ionicons name={exam.excused ? 'close-circle-outline' : 'bandage-outline'} size={22} color={EXAM_BLUE} />}
              onPress={() => { haptic.selection(); onExamExcused(t.key, !exam.excused); onClose(); }}
            />
          ) : null}
          {(exam.sessions || []).filter((s) => s.mode === 'weekly' || s.mode === 'sim' || s.mode === 'diagnostic').map((s) => (
            <Row
              key={s.id}
              title={`תוצאה: ${MODE[s.mode]}`}
              value={ltr(`${Math.round((s.correct / Math.max(1, s.n)) * 100)}%`)}
              leading={<Ionicons name="stats-chart" size={20} color={EXAM_BLUE} />}
            />
          ))}
        </Section>
      ) : null}

      {future ? (
        <Text style={[text.sub, styles.note]}>אפשר לסמן רק יום שכבר הגיע.</Text>
      ) : (
        <View style={styles.actions}>
          <Button
            label={trained ? 'בוצע — ביטול הסימון' : 'התאמנתי ביום הזה'}
            icon={trained ? 'checkmark' : undefined}
            variant={trained ? 'done' : 'primary'}
            onPress={() => {
              if (!trained) haptic.success();
              onSetTrained(t.key, !trained);
              onClose();
            }}
          />
          {makeUpOpen ? (
            <Button
              label="השלמתי את האימון — הצל את הרצף"
              icon="refresh"
              variant="secondary"
              onPress={() => { haptic.success(); onSetMadeUp(t.key, true); onClose(); }}
              accessibilityHint="עשית את האימון הזה ביום אחר. נספר כאימון ושומר את הרצף"
            />
          ) : null}
          {madeUp ? (
            <>
              <Text style={[text.sub, styles.center]}>
                {madeUpOn ? `השלמת ביום ${HEB_WEEKDAYS_FULL[madeUpOn.getDay()]}.` : 'השלמת את האימון הזה.'}
              </Text>
              <Button label="ביטול ההשלמה" variant="plain" onPress={() => { onSetMadeUp(t.key, false); onClose(); }} />
            </>
          ) : null}
          {saveOpen && onSetSaved ? (
            <Button
              label={left > 0 ? `הצלת רצף · נשארו ${ltr(left)}/${ltr(STREAK_SAVES)} החודש` : `ניצלת את ${ltr(STREAK_SAVES)} הצלות הרצף של החודש`}
              icon="shield-checkmark-outline"
              variant="secondary"
              disabled={left <= 0}
              onPress={() => { if (left <= 0) return; haptic.success(); onSetSaved(t.key, true); onClose(); }}
              accessibilityHint="הפספוס לא נספר כאימון, אבל הרצף לא נשבר"
            />
          ) : null}
          {saved && onSetSaved ? (
            <>
              <Text style={[text.sub, styles.center]}>השתמשת כאן בהצלת רצף — הרצף נשמר.</Text>
              <Button label="ביטול הצלת הרצף" variant="plain" onPress={() => { onSetSaved(t.key, false); onClose(); }} />
            </>
          ) : null}
          {missed && !makeUpOpen ? (
            <Text style={[text.caption, styles.center]}>
              אפשר להשלים פספוס עד {ltr(MAKEUP_WINDOW)} ימים אחריו.
            </Text>
          ) : null}
          {onSetActivity && (act || !trained) ? (
            <Button
              label={act ? `ביטול יום ${act.label}` : 'יום סקי (אימון חלופי)'}
              icon={act ? undefined : ACTIVITIES.ski.icon}
              variant={act ? 'plain' : 'secondary'}
              onPress={() => { haptic.selection(); onSetActivity(t.key, act ? null : 'ski'); onClose(); }}
              accessibilityHint="סקי, שחייה וכדומה — נספר כאימון ושומר את הרצף"
            />
          ) : null}
          {onSetRecovery && !trained && !madeUp && !saved ? (
            <Button
              label={recovery ? 'ביטול יום התאוששות' : 'יום התאוששות'}
              icon={recovery ? undefined : 'leaf-outline'}
              variant={recovery ? 'plain' : 'secondary'}
              onPress={() => { haptic.selection(); onSetRecovery(t.key, !recovery); onClose(); }}
              accessibilityHint="מנוחה מכוונת אחרי מאמץ — לא נחשב פספוס"
            />
          ) : null}
          {!trained && !madeUp && !saved && !recovery ? (
            <Button
              label={excused ? 'ביטול יום מוצדק' : 'יום מוצדק (מחלה / חופש)'}
              icon={excused ? undefined : 'bandage-outline'}
              variant="secondary"
              onPress={() => { haptic.selection(); onSetExcused(t.key, !excused); onClose(); }}
              accessibilityHint="יום מוצדק לא נחשב פספוס ולא שובר את הרצף"
            />
          ) : null}
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'center',
    borderRadius: radius.pill, paddingHorizontal: space[3], paddingVertical: 5, marginTop: space[2],
  },
  note: { textAlign: 'center', marginTop: space[5] },
  actions: { gap: space[3], marginTop: space[6] },
});
