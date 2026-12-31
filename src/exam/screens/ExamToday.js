import React, { useEffect, useRef, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { drillFor } from '../engine/drill';
import { claudeTasksFor, onClaudeTasks, fetchClaudeTasks, setClaudeTaskDone } from '../../sync/panmatzSync';
import { haptic } from '../../design/haptics';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Flow from '../../components/Flow';
import Press from '../../components/Press';
import Reveal from '../../components/Reveal';
import Page from '../components/Page';
import { useX, Btn, Tile, CheckDot, SectionTitle, HeroRing, IconCircle, ON_FLOW, font } from '../ui';
import { useExam, useToday } from '../ExamContext';
import { startTask, TASK_ICON } from '../actions';
import { dayDiff, weekdayOf, addDays } from '../engine/time';
import { wordStats } from '../engine/srs';
import { WORDS } from '../data/words';
import { simSections, simSize } from '../topics';
import { fmtDay, startOf, examCountdown, makeupDays, debtInfo, openOldPacks } from '../engine/brain';
import ExamSheet from '../components/ExamSheet';
import Finale from '../components/Finale';
import { ANIM } from '../anim';
import { HEB_WEEKDAYS_FULL } from '../../utils/date';
import { dir } from '../../design/rtl';

// ============================================================================
//  היום — שאלה אחת: מה עושים עכשיו. כרטיס זורם עם האימון, רשימת המשימות,
//  ואריחים קטנים. בלי ניתוחים ומספרי מוכנות (הם במסך ההתקדמות).
// ============================================================================

export default function ExamToday({ navigation }) {
  const { c, t } = useX();
  const { state, today, setOffToday, setExcused, ensureDayPlan, postponeTask, cancelPostpone } = useExam();
  const day = useToday();
  const [makeup, setMakeup] = useState(null); // יום קודם שנבחר להשלמה
  const [moving, setMoving] = useState(null); // משימה שנבחרה לדחייה
  const tracked = useClaudeTasks(today); // משימות מהמעקב (claude:)
  const [dayFinale, closeDayFinale] = useDayFinale(state, day, today);
  if (!state || !day) return null;
  const missed = makeupDays(state, today);
  const debt = debtInfo(state, today);
  const oldPacks = openOldPacks(state, today);
  const openMakeup = makeup ? missed.find((m) => m.day === makeup) : null;
  const dayName = (d) => `יום ${HEB_WEEKDAYS_FULL[weekdayOf(d)]}, ${fmtDay(d)}`;
  // דחיות פעילות לימים הבאים
  const moved = Object.entries(state.postpone || {}).filter(([, p]) => p && p.to && p.to > today).sort((a, b) => (a[1].to < b[1].to ? -1 : 1));
  const nextDays = [1, 2, 3, 4, 5, 6, 7].map((i) => addDays(today, i));
  const { plan, done, off, excused } = day;
  const next = plan.tasks.find((x) => !done[x.id]);
  const allDone = plan.tasks.length > 0 && !next;
  // המונים בכרטיס — רק מה שעוד נשאר היום
  const left = plan.tasks.filter((x) => !done[x.id]);
  const totalMin = left.reduce((s, x) => s + (x.minutes || 0), 0);
  const qCount = left.filter((x) => x.kind === 'quiz' || x.kind === 'sim').reduce((s, x) => s + (x.count || 0), 0);
  const wCount = left.filter((x) => x.kind === 'cards' || x.kind === 'sort').reduce((s, x) => s + (x.count || 0), 0);
  const dayMin = plan.tasks.reduce((s, x) => s + (x.minutes || 0), 0);
  const ws = wordStats(WORDS.filter((w) => w.tier !== 'E'), state.cards, today);
  const wd = weekdayOf(today);
  const toFriday = (5 - wd + 7) % 7;

  const notStarted = !!plan.notStarted;
  const startIn = notStarted ? dayDiff(today, startOf(state)) : 0;
  const heroTitle = notStarted ? (startIn === 1 ? 'מתחילים מחר' : `מתחילים ב־${fmtDay(startOf(state))}`) : off ? 'היום חופש' : allDone ? 'סיימת את היום' : plan.sim ? 'יום סימולציה' : plan.weekly ? 'בדיקה שבועית' : !state.diagnosticDone ? 'נתחיל באבחון' : 'האימון של היום';
  const heroNote = excused && !off && !notStarted && !allDone ? 'יום מוצדק — לא נחשב פספוס. מה שלא תספיק היום יתפזר על הימים הבאים.' : null;
  const heroText = notStarted ? 'התוכנית היומית מתחילה אז, באבחון פתיחה קצר. עד אז אפשר להציץ בשיעורים ולתרגל חופשי — זה לא חובה.' : off ? 'מנוחה היא חלק מהתוכנית. מחר ממשיכים.'
    : allDone ? 'כל המשימות הושלמו. המערכת כבר עדכנה את התוכנית למחר.'
    : plan.sim ? `${simSize(today)} שאלות ב־${simSections(today).length} פרקים מתוזמנים, כמו ביום המבחן.`
    : plan.weekly ? `${plan.tasks.find((x) => x.mode === 'weekly')?.minutes || 30} דקות בזמן אמת, מכל הנושאים. התוצאה קובעת את השבוע הבא.`
    : !state.diagnosticDone ? '3 שאלות מכל נושא, כדי שהמערכת תדע מאיפה להתחיל.'
    : next ? `עכשיו: ${next.title}` : '';

  return (
    <Page title="היום" over={`יום ${HEB_WEEKDAYS_FULL[wd]} · ${examCountdown(state, today).replace(/ \(.*\)$/, '')}`}
      action={<IconCircle icon="settings-outline" label="הגדרות" onPress={() => navigation.navigate('ExamSettings')} />}>
      <Finale visible={dayFinale} onClose={closeDayFinale} {...ANIM.day(c)} title="סיימת את היום" body="כל המשימות של היום הושלמו"
        stats={[{ value: String(plan.tasks.length), label: plan.tasks.length === 1 ? 'משימה' : 'משימות' }, { value: String(dayMin), label: 'דקות' }]} />
      {state.activeSim ? (
        <Reveal index={0}>
          <View style={{ marginBottom: 12 }}>
            <Tile icon="play-circle-outline" title="סימולציה באמצע" sub={`פרק ${state.activeSim.section + 1} מתוך ${state.activeSim.sections?.length || 8} · אפשר להמשיך מאיפה שעצרת`} onPress={() => navigation.navigate('Sim', { resume: true })} />
          </View>
        </Reveal>
      ) : null}

      <Reveal index={1}>
        <Flow variant="exam" style={{ padding: 22 }}>
          {/* כותרת + טבעת זהב: כמה מהיום כבר הושלם */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ fontFamily: font.m, fontSize: 15, color: ON_FLOW.dim, textAlign: dir.start }}>{notStarted ? `התוכנית · ${fmtDay(startOf(state))}` : off ? 'מנוחה' : allDone ? `${dayMin} דקות היום` : left.length < plan.tasks.length ? `נשארו ${totalMin} דקות` : `${totalMin} דקות`}</Text>
              <Text style={{ fontFamily: font.h, fontSize: 28, lineHeight: 34, color: ON_FLOW.ink, marginTop: 4, textAlign: dir.start }}>{heroTitle}</Text>
            </View>
            {!off && !notStarted && plan.tasks.length ? (
              <HeroRing value={(plan.tasks.length - left.length) / plan.tasks.length} label={`${plan.tasks.length - left.length}/${plan.tasks.length}`} sub="משימות" size={88} />
            ) : null}
          </View>
          <Text style={{ fontFamily: font.r, fontSize: 17, lineHeight: 25, color: ON_FLOW.dim, marginTop: 10, textAlign: dir.start }}>{heroText}</Text>
          {!off && !allDone && !notStarted ? (
            <View style={{ flexDirection: 'row', gap: 26, marginTop: 18, paddingTop: 16, borderTopWidth: 1, borderColor: ON_FLOW.faint }}>
              <Meta big={totalMin} label="דקות" />
              {qCount ? <Meta big={qCount} label="שאלות" /> : null}
              {wCount ? <Meta big={wCount} label="מילים" /> : null}
            </View>
          ) : null}
          {heroNote ? <Text style={{ fontFamily: font.m, fontSize: 16, lineHeight: 23, color: ON_FLOW.ink, marginTop: 10, textAlign: dir.start }}>{heroNote}</Text> : null}
          {heroNote ? <Btn variant="flowLine" label="ביטול ההצדקה" onPress={() => setExcused(today, false)} style={{ marginTop: 14 }} /> : null}
          {!off && next ? <Btn variant="flow" label={plan.sim && state.activeSim ? 'להמשיך את הסימולציה' : left.length < plan.tasks.length ? 'להמשיך' : 'התחל'} icon="play" onPress={() => startTask(navigation, next, state)} style={{ marginTop: 20 }} /> : null}
          {off ? <Btn variant="flowLine" label="בכל זאת להתאמן היום" onPress={() => setOffToday(false)} style={{ marginTop: 20 }} /> : null}
          {notStarted ? <Btn variant="flowLine" label="להציץ בתרגול" icon="grid-outline" onPress={() => navigation.navigate('תרגול')} style={{ marginTop: 20 }} /> : null}
        </Flow>
      </Reveal>

      {debt.debt > 0 && !notStarted ? (
        <Reveal index={2}>
          <View style={{ ...c.card, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 18, marginTop: 12 }} accessible accessibilityLabel={`חוב תרגול ${debt.debt} דקות`}>
            <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="hourglass-outline" size={23} color={c.accent} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={t.strong}>חוב תרגול: {debt.debt} דק׳</Text>
              <Text style={t.sub}>{`${debt.paidToday ? `היום החזרת ${debt.paidToday} דק׳` : debt.today ? `היום מחזירים ${debt.today} דק׳, בתוך התרגול המעורב` : 'חוזר בתרגול המעורב הבא'} · ${debt.days === 1 ? 'נסגר בעוד יום לימוד אחד' : `נסגר בעוד ${debt.days} ימי לימוד`}`}</Text>
            </View>
          </View>
        </Reveal>
      ) : null}

      {!off && !notStarted && plan.tasks.length ? (
        <Reveal index={2}>
          <SectionTitle>המשימות של היום</SectionTitle>
          <View style={{ ...c.card, overflow: 'hidden' }}>
            {plan.tasks.map((task, i) => {
              const isDone = !!done[task.id];
              return (
                <Press key={task.id} onPress={() => startTask(navigation, task, state)} scaleTo={1} pressedStyle={{ backgroundColor: c.pressed }}
                  accessibilityLabel={`${task.title}, ${isDone ? 'הושלם' : 'לא הושלם'}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                  <CheckDot done={isDone} />
                  <View style={{ flex: 1, minWidth: 0, opacity: isDone ? 0.55 : 1 }}>
                    <Text style={t.strong} numberOfLines={2}>{task.title}</Text>
                    <Text style={t.sub} numberOfLines={2}>{task.sub}</Text>
                  </View>
                  <Text style={[t.sub, { fontFamily: font.b }]}>{task.minutes} דק׳</Text>
                  {!isDone && task.kind !== 'sort' ? (
                    <Press onPress={() => setMoving(task)} accessibilityLabel={`לדחות לתאריך: ${task.title}`} scaleTo={0.9} hitSlop={8}
                      style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginEnd: -6 }}>
                      <Ionicons name="calendar-outline" size={19} color={c.steel} />
                    </Press>
                  ) : null}
                </Press>
              );
            })}
          </View>
          {oldPacks && plan.tasks.some((x) => x.id === 'words' && !done.words) ? (
            <Text style={[t.sub, { marginTop: 8, marginHorizontal: 4 }]}>{`הכרטיסיות של ${oldPacks === 1 ? 'יום קודם אחד' : `${oldPacks} ימים קודמים`} כבר בתוך החבילה של היום, וייסגרו יחד איתה.`}</Text>
          ) : null}
        </Reveal>
      ) : null}

      {tracked.length ? (
        <Reveal index={2}>
          <SectionTitle>תרגול ממוקד</SectionTitle>
          <View style={{ ...c.card, overflow: 'hidden' }}>
            {tracked.map((r, i) => {
              const drill = drillFor(r); // null = אי אפשר לתרגל כאן (למשל מבחן חיצוני), ואז רק מסמנים
              return (
                <Press key={r.goal_id} scaleTo={1} pressedStyle={{ backgroundColor: c.pressed }}
                  onPress={() => { haptic.selection(); if (drill) navigation.navigate('Quiz', { mode: 'topic', topic: drill.topic, drill, row: r }); else setClaudeTaskDone(r, !r.done); }}
                  accessibilityLabel={`${r.title}, ${r.done ? 'הושלם' : 'לא הושלם'}`} accessibilityRole={drill ? 'button' : 'checkbox'} accessibilityState={drill ? undefined : { checked: !!r.done }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                  <CheckDot done={!!r.done} />
                  <View style={{ flex: 1, minWidth: 0, opacity: r.done ? 0.55 : 1 }}>
                    <Text style={t.strong} numberOfLines={2}>{r.title}</Text>
                    {drill || r.target ? <Text style={t.sub} numberOfLines={2}>{drill ? drill.sub : r.target}</Text> : null}
                  </View>
                  {drill ? <Text style={[t.sub, { fontFamily: font.b }]}>{drill.minutes} דק׳</Text> : <Ionicons name="flag-outline" size={20} color={c.steel} />}
                </Press>
              );
            })}
          </View>
        </Reveal>
      ) : null}

      {moved.length ? (
        <Reveal index={2}>
          <SectionTitle>נדחו לימים הבאים</SectionTitle>
          <View style={{ ...c.card, overflow: 'hidden' }}>
            {moved.map(([key, p], i) => (
              <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                <Ionicons name="arrow-undo-outline" size={20} color={c.deep} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={t.strong} numberOfLines={1}>{TASK_NAME(p.task)}</Text>
                  <Text style={t.sub} numberOfLines={1}>{`ל${dayName(p.to)}`}</Text>
                </View>
                <Press onPress={() => cancelPostpone(key)} accessibilityLabel={`לבטל את הדחייה של ${TASK_NAME(p.task)}`} scaleTo={0.94}
                  style={{ paddingVertical: 6, paddingHorizontal: 10 }}>
                  <Text style={[t.sub, { fontFamily: font.b, color: c.deep }]}>ביטול</Text>
                </Press>
              </View>
            ))}
          </View>
        </Reveal>
      ) : null}

      <ExamSheet visible={!!moving} onClose={() => setMoving(null)} secondary="ביטול"
        title={moving ? `לדחות: ${moving.title}` : ''}
        body="המשימה תצא מהתוכנית של היום ותופיע ביום שתבחר. עד אז המערכת לא תתכנן אותה.">
        {moving ? (
          <View style={{ backgroundColor: c.paper, borderRadius: 18, overflow: 'hidden', marginBottom: 16 }}>
            {nextDays.map((d, i) => (
              <Press key={d} scaleTo={1} pressedStyle={{ backgroundColor: c.pressed }} accessibilityLabel={`לדחות ל${dayName(d)}`}
                onPress={() => { postponeTask(moving, today, d); setMoving(null); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                <Ionicons name="calendar-outline" size={20} color={c.deep} />
                <Text style={[t.strong, { flex: 1 }]} numberOfLines={1}>{i === 0 ? `מחר · ${dayName(d)}` : dayName(d)}</Text>
              </Press>
            ))}
          </View>
        ) : null}
      </ExamSheet>

      {missed.length ? (
        <Reveal index={3}>
          <SectionTitle>השלמת ימים קודמים</SectionTitle>
          <View style={{ ...c.card, overflow: 'hidden' }}>
            {missed.map((m, i) => (
              <Press key={m.day} onPress={() => setMakeup(m.day)} scaleTo={1} pressedStyle={{ backgroundColor: c.pressed }} accessibilityLabel={`להשלים את ${dayName(m.day)}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                <Ionicons name="calendar-outline" size={22} color={c.deep} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={t.strong} numberOfLines={1}>{dayName(m.day)}</Text>
                  <Text style={t.sub} numberOfLines={1}>{`${m.left.length === 1 ? 'משימה אחת' : `${m.left.length} משימות`} · ${m.minutes} דק׳ · נרשם על אותו יום`}</Text>
                </View>
                <Ionicons name="chevron-back" size={20} color={c.steel} />
              </Press>
            ))}
          </View>
        </Reveal>
      ) : null}

      <ExamSheet visible={!!openMakeup} onClose={() => setMakeup(null)} secondary="סגירה"
        title={openMakeup ? `השלמה: ${dayName(openMakeup.day)}` : ''}
        body="מה שתשלים עכשיו יירשם על אותו יום — כאילו עשית אותו בזמן. דקות ההשלמה שנוספו להיום בגללו יורדות.">
        {openMakeup ? (
          <View style={{ backgroundColor: c.paper, borderRadius: 18, overflow: 'hidden', marginBottom: 16 }}>
            {openMakeup.left.map((task, i) => (
              <Press key={task.id} scaleTo={1} pressedStyle={{ backgroundColor: c.pressed }} accessibilityLabel={`להתחיל: ${task.title}`}
                onPress={() => { ensureDayPlan(openMakeup.day, openMakeup.plan); setMakeup(null); startTask(navigation, task, state, openMakeup.day); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                <Ionicons name={TASK_ICON[task.kind]} size={20} color={c.deep} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={t.strong} numberOfLines={1}>{task.title}</Text>
                  <Text style={t.sub} numberOfLines={1}>{task.sub}</Text>
                </View>
                <Text style={[t.sub, { fontFamily: font.b }]}>{task.minutes} דק׳</Text>
                <Ionicons name="play" size={18} color={c.deep} />
              </Press>
            ))}
          </View>
        ) : null}
      </ExamSheet>

      <Reveal index={4}>
        <View style={{ gap: 10, marginTop: 12 }}>
          <Tile icon="albums-outline" title="מילים לחזרה" sub={`יודע ${ws.known} · בלימוד ${ws.learning} · לא נראו ${ws.fresh}`} big={ws.due} onPress={() => navigation.navigate('מילים')} />
          <Tile icon="clipboard-outline" title="בדיקה שבועית" sub={toFriday === 0 ? (plan.sim ? 'השבוע הסימולציה המלאה מחליפה אותה' : 'היום') : toFriday === 1 ? 'מחר, ביום שישי' : `ביום שישי, בעוד ${toFriday} ימים`} big={toFriday === 0 ? null : toFriday} />

        </View>
      </Reveal>
    </Page>
  );
}

const TASK_NAME = (k) => ({ weekly: 'בדיקה שבועית', sim: 'סימולציה מלאה', practice: 'תרגול מעורב', words: 'כרטיסיות מילים', errors: 'חזרה על טעויות', boost: 'חיזוק', english: 'אנגלית', extra: 'נושאים נוספים', entest: 'מבחן קצר באנגלית' }[k]
  || (String(k).startsWith('lesson-') ? 'לימוד' : 'משימה'));

function Meta({ big, label }) {
  return (
    <View>
      <Text style={{ fontFamily: font.h, fontSize: 26, lineHeight: 30, color: ON_FLOW.ink, fontVariant: ['tabular-nums'], textAlign: dir.start }}>{big}</Text>
      <Text style={{ fontFamily: font.r, fontSize: 15, color: ON_FLOW.dim, textAlign: dir.start }}>{label}</Text>
    </View>
  );
}

export { fmtDay };

// משימות שהמעקב (Claude) הוסיף להיום ב־My Day — מסמנים כאן, והסימון חוזר לשם
function useClaudeTasks(day) {
  const [list, setList] = useState(() => claudeTasksFor(day));
  useEffect(() => {
    const update = () => setList(claudeTasksFor(day));
    const off = onClaudeTasks(update);
    update();
    fetchClaudeTasks(day);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') fetchClaudeTasks(day); });
    return () => { off(); sub.remove(); };
  }, [day]);
  return list;
}

// חגיגת סיום היום: פעם אחת ביום, ורק כשראינו את המשימה האחרונה מסתיימת כאן — לא בפתיחת האפליקציה,
// ולא כשהסימון הגיע בסנכרון לפני שהמסך נפתח. ביום סימולציה יש כבר סיום משלו.
// הסימון "כבר הוצג" נשמר במכשיר בלבד; זה לא נתון התקדמות.
const FINALE_KEY = 'elroi-panmatz-day-finale';
function useDayFinale(state, day, today) {
  const focused = useIsFocused();
  const [show, setShow] = useState(false);
  const open = useRef(null); // היום שבו ראינו משימה פתוחה
  const tasks = day?.plan?.tasks || [];
  const ready = !!state && !!day && !day.off && !day.plan.notStarted && tasks.length > 0;
  const allDone = ready && tasks.every((x) => day.done[x.id]);
  useEffect(() => {
    if (!ready) return undefined;
    if (!allDone) { open.current = today; return undefined; }
    if (!focused || open.current !== today) return undefined;
    if (state.sessions.some((s) => s.mode === 'sim' && s.complete && s.d === today)) return undefined;
    let live = true;
    // קודם הסימון האחרון ברשימה, ואז החגיגה
    const h = setTimeout(async () => {
      const seen = await AsyncStorage.getItem(FINALE_KEY).catch(() => null);
      if (!live) return;
      open.current = null;
      if (seen === today) return;
      AsyncStorage.setItem(FINALE_KEY, today).catch(() => {});
      setShow(true);
    }, 750);
    return () => { live = false; clearTimeout(h); };
  }, [ready, allDone, focused, today]);
  return [show, () => setShow(false)];
}
