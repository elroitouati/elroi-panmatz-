import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FocusBar } from '../components/Page';
import QuestionView, { Explain } from '../components/QuestionView';
import ExamSheet from '../components/ExamSheet';
import { useX, Btn, Pill, Bar, font, useContentWidth, useKeys, WEB } from '../ui';
import { useExam } from '../ExamContext';
import { lessonFor } from '../data/lessons';
import { makeQuestion, freshItem, historyOf } from '../gen';
import { buildDaily, buildTopic, buildDiagnostic, buildWeekly, buildErrors, buildBoost, buildExtra, buildDrill } from '../engine/brain';
import { finishClaudeTask } from '../../sync/panmatzSync';
import { buildEnDiagnostic, buildEnDaily, buildEnTest, enTestMinutes } from '../engine/english';
import { TOPIC } from '../topics';
import { haptic } from '../../design/haptics';
import { ltr } from '../../design/rtl';

// ============================================================================
//  מריץ שאלות. שני מצבים:
//  • תרגול (יומי / נושא / טעויות): בוחרים → "בדיקה" → הסבר → "הבא".
//    משוב מיידי עם הסבר = הדרך שבה לומדים מטעות (retrieval + feedback).
//  • מבחן (אבחון / בדיקה שבועית): בלי משוב עד הסוף, שעון יורד בבדיקה.
//  מעבר בין שאלות — מיידי, בלי אנימציה (פעולה של מאות פעמים ביום).
// ============================================================================

const FEEDBACK = { boost: true, daily: true, topic: true, errors: true, english: true, extra: true };
const TITLES = { daily: 'תרגול מעורב', topic: 'תרגול', errors: 'חזרה על טעויות', diagnostic: 'אבחון פתיחה', weekly: 'בדיקה שבועית', endiag: 'אבחון אנגלית', english: 'אנגלית', boost: 'חיזוק', extra: 'נושאים נוספים', entest: 'מבחן קצר באנגלית' };
const LIMIT_MIN = { weekly: 30 };

export function fmtClock(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export default function Quiz({ navigation, route }) {
  const { c, t } = useX();
  const width = useContentWidth();
  const wide = width >= 720;
  const insets = useSafeAreaInsets();
  const ex = useExam();
  const { mode = 'daily', taskId, count, topic, sub, forDay, drill, row } = route.params || {}; // drill + row = שורה מהמעקב

  const items = useMemo(() => {
    const s = ex.state;
    let list;
    if (drill) list = buildDrill(s, drill, ex.today, `${row?.goal_id}:${Date.now()}`);
    else if (mode === 'daily') list = buildDaily(s, forDay || ex.today, count || 18);
    else if (mode === 'topic') list = buildTopic(s, topic, sub, count || 10, String(Date.now()));
    else if (mode === 'diagnostic') list = buildDiagnostic();
    else if (mode === 'weekly') list = buildWeekly(ex.today, s);
    else if (mode === 'errors') list = buildErrors(s, count || 10, ex.today);
    else if (mode === 'boost') list = buildBoost(s, forDay || ex.today);
    else if (mode === 'endiag') list = buildEnDiagnostic();
    else if (mode === 'extra') list = buildExtra(s, forDay || ex.today);
    else if (mode === 'entest') list = buildEnTest(s, forDay || ex.today);
    else if (mode === 'english') list = buildEnDaily(s, forDay || ex.today);
    else list = [];
    // שאלות שכבר הופיעו לא חוזרות (חוץ מהאבחון, שהוא תמיד אותו אבחון)
    const hist = mode === 'diagnostic' ? null : historyOf(s.attempts);
    return list.map((raw) => {
      const it = freshItem(raw, hist);
      const q = makeQuestion(it);
      return { ...it, q, qid: q.id, sub: q.sub, ref: q.ref };
    });
  }, []);

  const feedback = !!FEEDBACK[mode];
  // בבדיקה השבועית: עוד 6 דקות לאנגלית, ועוד 6 לנושאים הנוספים
  const testMin = useMemo(() => (mode === 'entest' ? enTestMinutes(ex.state, forDay || ex.today) : 0), []);
  const limit = testMin ? testMin * 60000 : LIMIT_MIN[mode] ? (LIMIT_MIN[mode] + (items.some((x) => x.topic === 'english') ? 6 : 0) + (items.some((x) => x.topic === 'hebrew') ? 6 : 0)) * 60000 : null;
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState(() => items.map(() => ({ chosen: null, first: null, changes: 0, ms: 0 })));
  const [checked, setChecked] = useState(false);
  // במבחן: אפשר לדלג ולסמן. אחרי השאלה האחרונה חוזרים רק לריקות ולמסומנות (queue = מה שנשאר בסיבוב הזה)
  const [flags, setFlags] = useState({});
  const [queue, setQueue] = useState(null);
  const [endOpen, setEndOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const startedAt = useRef(Date.now());
  const qStart = useRef(Date.now());
  const finished = useRef(false);
  const scroll = useRef(null);

  useEffect(() => { const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, []);
  const elapsed = now - startedAt.current;
  const left = limit ? limit - elapsed : null;
  useEffect(() => { if (limit && left <= 0 && !finished.current) finish(true); }, [left]);

  // חזרה אחורה במכשיר = אותו אישור יציאה
  useEffect(() => navigation.addListener('beforeRemove', (e) => {
    if (finished.current) return;
    e.preventDefault();
    setExitOpen(true);
  }), [navigation]);

  if (!items.length) {
    return (
      <View style={{ flex: 1, backgroundColor: c.paper }}>
        <FocusBar onClose={() => { finished.current = true; navigation.goBack(); }} title={TITLES[mode]} />
        <View style={{ padding: 24 }}><Text style={t.lead}>אין כרגע שאלות כאן.</Text></View>
      </View>
    );
  }

  const cur = items[idx];
  const a = answers[idx];

  const choose = (i) => {
    setAnswers((arr) => arr.map((x, k) => (k === idx ? { ...x, chosen: i, first: x.first ?? i, changes: x.chosen != null && x.chosen !== i ? x.changes + 1 : x.changes } : x)));
  };

  const stamp = () => {
    const ms = Date.now() - qStart.current;
    qStart.current = Date.now();
    return ms;
  };

  const build = (ansArr) => items.map((it, k) => {
    const x = ansArr[k];
    return {
      topic: it.topic, sub: it.sub, seed: it.seed, ref: it.ref, qid: it.qid, chosen: x.chosen,
      ok: x.chosen === it.q.answer, ms: x.ms, changes: x.changes, firstOk: x.first == null ? null : x.first === it.q.answer, errOf: it.errOf,
    };
  });

  // addCurrent: מוסיף את זמן השאלה הנוכחית (כשעוד לא נרשם — במצב מבחן / סוף זמן)
  function finish(timeUp, addCurrent = true) {
    if (finished.current) return;
    finished.current = true;
    const extra = stamp();
    const ansArr = answers.map((x, k) => (k === idx && addCurrent ? { ...x, ms: x.ms + extra } : x));
    const id = ex.recordSession({ mode, items: build(ansArr), durationMs: Date.now() - startedAt.current, taskId, topic, complete: true, forDay });
    if (row) finishClaudeTask(row); // התרגול נגמר — השורה מסומנת גם במעקב
    haptic.success();
    navigation.replace('Results', { sessionId: id, timeUp: !!timeUp, fresh: true });
  }

  // אחרי לחיצה בעכבר הכפתור נשאר בפוקוס, ואז Enter היה לוחץ עליו שוב במקום לעבור שאלה
  const blur = () => { if (WEB && typeof document !== 'undefined') document.activeElement?.blur?.(); };
  const goTo = (i) => {
    setAnswers((arr) => arr.map((x, k) => (k === idx ? { ...x, ms: x.ms + stamp() } : x)));
    setIdx(i);
    qStart.current = Date.now();
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const blanks = answers.map((x, i) => (x.chosen == null ? i : -1)).filter((i) => i >= 0);
  const nextExam = () => {
    if (queue == null && idx < items.length - 1) { goTo(idx + 1); return; }
    const todo = queue == null ? items.map((_, i) => i).filter((i) => answers[i].chosen == null || flags[i]) : queue;
    if (todo.length) { setQueue(todo.slice(1)); if (todo[0] !== idx) goTo(todo[0]); else setFlags((f) => ({ ...f, [idx]: false })); return; }
    if (blanks.length) { setEndOpen(true); return; }
    finish(false);
  };
  const next = () => {
    if (!feedback) { nextExam(); return; }
    if (a.chosen == null) return;
    if (feedback && !checked) {
      const ok = a.chosen === cur.q.answer;
      ok ? haptic.success() : haptic.error();
      setAnswers((arr) => arr.map((x, k) => (k === idx ? { ...x, ms: x.ms + stamp() } : x)));
      setChecked(true);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
      return;
    }
    if (idx === items.length - 1) { finish(false, false); return; }
    setChecked(false);
    setIdx(idx + 1);
    qStart.current = Date.now();
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const exit = () => {
    setExitOpen(false);
    finished.current = true;
    const built = build(answers);
    if (built.some((x) => x.chosen != null)) ex.recordSession({ mode, items: built, durationMs: Date.now() - startedAt.current, taskId: null, topic, complete: false });
    navigation.goBack();
  };

  // מקלדת (מחשב): 1–4 בוחרים, Enter = בדיקה / הבא
  useKeys((k) => {
    if (exitOpen || endOpen || !items.length) return false;
    if (['1', '2', '3', '4'].includes(k) && !(feedback && checked)) { choose(Number(k) - 1); return true; }
    if (k === 'Enter') { next(); return true; }
    return false;
  });

  const warn = left != null && left < (testMin ? 60000 : 5 * 60000);
  // במבחן: מה יקרה בלחיצה — דילוג, השאלה הבאה, חזרה למסומנות או סיום
  const back = queue == null && idx === items.length - 1 ? answers.filter((x, i) => i !== idx && (x.chosen == null || flags[i])).length + (flags[idx] || a.chosen == null ? 1 : 0) : 0;
  const nextLabel = feedback ? (!checked ? 'בדיקה' : idx === items.length - 1 ? 'סיום' : 'הבא')
    : back ? `חזרה ל־${back} שנשארו` : queue != null ? (queue.length ? 'הבאה' : blanks.length ? (blanks.length === 1 ? 'נשארה אחת ריקה' : `נשארו ${blanks.length} ריקות`) : 'סיום')
      : idx === items.length - 1 ? 'סיום' : a.chosen == null ? 'דילוג' : 'הבאה';

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <FocusBar
        onClose={() => setExitOpen(true)}
        title={queue != null ? `חזרה · ${ltr(`${idx + 1} / ${items.length}`)}` : ltr(`${idx + 1} / ${items.length}`)}
        right={(
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            {feedback ? <Pill label="לימוד" icon="book-outline" onPress={() => navigation.navigate('Lesson', { topic: lessonFor(cur), peek: true })} /> : null}
            {/* באנגלית אין שעון על המסך בלימוד, באבחון ובבלוק של הבדיקה השבועית. במבחן הקצר — לפי הרמה */}
            {cur.topic === 'english' && !testMin ? null : (
              <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: warn ? c.deep : c.deepSoft }}>
                <Text style={{ fontFamily: font.b, fontSize: 17, color: warn ? c.onDeep : c.ink, fontVariant: ['tabular-nums'] }}>{fmtClock(left != null ? left : elapsed)}</Text>
              </View>
            )}
          </View>
        )}
      />
      <View style={{ paddingHorizontal: 18, marginBottom: 6 }}><Bar value={(idx + (checked || !feedback ? 1 : 0)) / items.length} height={5} /></View>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 18, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <QuestionView q={cur.q} chosen={a.chosen} onChoose={choose} reveal={feedback && checked} width={width - 36} wide={wide} train={feedback} />
        {feedback && checked ? <Explain q={cur.q} ok={a.chosen === cur.q.answer} /> : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: insets.bottom + 14, borderTopWidth: 1, borderColor: c.mist, backgroundColor: c.paper }}>
        {feedback ? <Btn label={WEB ? `${nextLabel}  ·  Enter` : nextLabel} onPress={next} disabled={a.chosen == null} /> : (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn wrapStyle={{ flex: 2 }} variant={flags[idx] ? 'accent' : 'line'} icon={flags[idx] ? 'flag' : 'flag-outline'} label={flags[idx] ? 'מסומן' : 'סימון'} onPress={() => { blur(); setFlags((f) => ({ ...f, [idx]: !f[idx] })); }} />
            <Btn wrapStyle={{ flex: 3 }} variant={a.chosen == null && !back ? 'line' : 'primary'} label={nextLabel} onPress={next} />
          </View>
        )}
      </View>
      <ExamSheet
        visible={endOpen}
        onClose={() => setEndOpen(false)}
        title={blanks.length === 1 ? 'נשארה שאלה ריקה' : `נשארו ${blanks.length} שאלות ריקות`}
        body="שאלה ריקה נחשבת לא נכונה, ולכן עדיף לסמן את התשובה הכי סבירה."
        primary="לשאלה הריקה הראשונה"
        onPrimary={() => { setEndOpen(false); setQueue(blanks.slice(1)); if (blanks[0] !== idx) goTo(blanks[0]); }}
        secondary="לסיים בכל זאת"
        onSecondary={() => { setEndOpen(false); finish(false); }}
      />
      <ExamSheet
        visible={exitOpen}
        onClose={() => setExitOpen(false)}
        title={feedback ? 'לצאת מהתרגול?' : `לצאת מה${TITLES[mode]}?`}
        body={feedback ? 'התשובות שכבר ענית יישמרו ויעזרו למערכת. המשימה תישאר פתוחה.' : 'התוצאה לא תיחשב כבדיקה מלאה. אפשר להתחיל שוב מאוחר יותר.'}
        primary="יציאה"
        onPrimary={exit}
        secondary="להמשיך"
      />
    </View>
  );
}
