import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Flow from '../../components/Flow';
import Press from '../../components/Press';
import Reveal from '../../components/Reveal';
import { FocusBar } from '../components/Page';
import Moment from '../components/Moment';
import Finale from '../components/Finale';
import { ANIM } from '../anim';
import { useX, Btn, Bar, SectionTitle, HeroRing, ON_FLOW, font } from '../ui';
import { useExam } from '../ExamContext';
import { ALL_TOPICS, TOPIC } from '../topics';
import { enTestLevel, enTestClock, EN_TEST_MAX, enSubName, enBudget, enStartLevel, enDiagResult, EN_LEVEL_NAMES } from '../engine/english';
import { fmtClock } from './Quiz';
import { makeQuestion } from '../gen';
import { dir } from '../../design/rtl';
import { levelFor, LEVEL_NAMES } from '../engine/brain';

// ============================================================================
//  תוצאות: הציון, הזמן, פירוק לפי נושא, ורשימת הטעויות — כל אחת נפתחת
//  להסבר ולבחירת "למה טעיתי". סקירת טעויות היא החלק שבו הכי לומדים.
// ============================================================================

const TITLES = { daily: 'תרגול מעורב', topic: 'תרגול נושא', errors: 'חזרה על טעויות', diagnostic: 'אבחון פתיחה', weekly: 'בדיקה שבועית', sim: 'סימולציה מלאה', extra: 'נושאים נוספים', entest: 'מבחן קצר באנגלית', endiag: 'אבחון אנגלית', english: 'אנגלית', boost: 'חיזוק' };

export default function Results({ navigation, route }) {
  const { c, t } = useX();
  const insets = useSafeAreaInsets();
  const { state, today } = useExam();
  // fresh = הגענו ישר מהתרגול. בפתיחה חוזרת מההיסטוריה האנימציות עומדות על הפריים האחרון
  const { sessionId, timeUp, fresh } = route.params || {};
  const s = state?.sessions.find((x) => x.id === sessionId);
  const [finale, setFinale] = useState(!!fresh && s?.mode === 'sim' && !!s?.complete);
  if (!s) return <View style={{ flex: 1, backgroundColor: c.paper }} />;

  const answered = s.items.filter((x) => x.chosen != null);
  const pct = Math.round((s.correct / Math.max(1, s.n)) * 100);
  const wrong = s.items.map((x, i) => ({ ...x, i })).filter((x) => !x.ok);
  const per = ALL_TOPICS.map((tp) => {
    const list = s.items.filter((x) => x.topic === tp.id);
    return { ...tp, n: list.length, ok: list.filter((x) => x.ok).length };
  }).filter((x) => x.n);
  const unanswered = s.n - answered.length;
  // שינויי רמה שקרו בגלל התרגול הזה: הרמה לפני (בלי הניסיונות של התרגול) מול אחרי
  const before = state.attempts.filter((a) => a.sid !== s.id);
  const moves = per.filter((tp) => tp.id !== 'english').map((tp) => {
    const a = levelFor(before, tp.id).level, b = levelFor(state.attempts, tp.id);
    return a !== b.level ? { name: tp.name, from: a, to: b.level, why: b.last?.why } : null;
  }).filter(Boolean);

  const ups = moves.filter((m) => m.to > m.from), downs = moves.filter((m) => m.to < m.from);
  // טעויות שענה עליהן נכון בשני ימים שונים, ולכן התרגול הזה הוציא אותן מהמחברת
  const gone = s.items.filter((x) => x.ok && (state.errorsGone?.[x.errOf || x.qid] || 0) >= s.t).length;
  const play = !!fresh && !finale;
  const chapters = s.sections?.length || 8;
  const mins = Math.round(s.durationMs / 60000);

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <Finale visible={finale} onClose={() => setFinale(false)} {...ANIM.sim(c, chapters)} title="הסימולציה הושלמה"
        body={`עברת את כל ${chapters >= 13 ? 'שלושה־עשר' : chapters >= 9 ? 'תשעת' : 'שמונת'} הפרקים, כמו ביום המבחן`} button="לתוצאות"
        stats={[{ value: String(answered.length), label: 'תשובות' }, { value: `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`, label: 'שעות' }, { value: `${chapters}/${chapters}`, label: 'פרקים' }]} />
      <FocusBar onClose={() => navigation.goBack()} title={TITLES[s.mode]} closeIcon="close" />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
        <Reveal index={0}>
          <Flow variant="exam" style={{ padding: 22 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
              <HeroRing value={pct / 100} label={`${pct}%`} size={116} stroke={10} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontFamily: font.m, fontSize: 15, color: ON_FLOW.dim, textAlign: dir.start }}>
                  {timeUp ? 'הזמן נגמר' : 'הסתיים'} · {fmtClock(s.durationMs)} דקות
                </Text>
                <Text style={{ fontFamily: font.h, fontSize: 28, lineHeight: 34, color: ON_FLOW.ink, marginTop: 4, textAlign: dir.start }}>{s.correct} מתוך {s.n}</Text>
                <Text style={{ fontFamily: font.m, fontSize: 16, color: ON_FLOW.dim, textAlign: dir.start }}>תשובות נכונות</Text>
              </View>
            </View>
            <Text style={{ fontFamily: font.r, fontSize: 17, lineHeight: 25, color: ON_FLOW.dim, marginTop: 16, textAlign: dir.start }}>
              {unanswered ? `${unanswered} שאלות לא נענו. ` : ''}
              {s.mode === 'errors'
                ? `${s.correct} תשובות נכונות — אלה שאלות חדשות מאותו סוג. טעות יוצאת מהמחברת אחרי תשובה נכונה בשני ימים שונים.`
                : wrong.length ? `${wrong.length - unanswered > 0 ? wrong.length - unanswered : 0} טעויות נכנסו למחברת — על כל אחת תקבל שאלות חדשות מאותו סוג, עד שתענה נכון בשני ימים שונים.` : 'בלי טעויות. כל הכבוד.'}
            </Text>
          </Flow>
        </Reveal>

        {gone ? (
          <Reveal index={1}>
            <Highlight source={ANIM.errorOut(c)} play={play} title={gone === 1 ? 'שאלה אחת יצאה מהמחברת' : `${gone} שאלות יצאו מהמחברת`}
              sub={gone === 1 ? 'ענית נכון בשני ימים שונים' : 'ענית נכון בשני ימים שונים על כל אחת'} />
          </Reveal>
        ) : null}
        {ups.map((m) => (
          <Reveal key={m.name} index={1}>
            <Highlight source={ANIM.level(c, m.to)} play={play} title={`עלית רמה ב${m.name}!`}
              sub={`מעכשיו "${LEVEL_NAMES[m.to]}"${m.why ? ` · ${m.why}` : ''}`} />
          </Reveal>
        ))}

        {downs.length ? (
          <Reveal index={1}>
            <View style={{ ...c.card, padding: 16, marginTop: 12, gap: 10 }}>
              {downs.map((m) => (
                <View key={m.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Ionicons name="arrow-down-circle" size={28} color={c.deep} />
                  <View style={{ flex: 1 }}>
                    <Text style={t.strong}>{`ב${m.name} — רמה אחת למטה, זמנית`}</Text>
                    <Text style={t.sub}>{`"${LEVEL_NAMES[m.to]}" כדי לחזק את הבסיס · 4 נכונות ברצף מחזירות למעלה`}</Text>
                  </View>
                </View>
              ))}
            </View>
          </Reveal>
        ) : null}

        {s.mode === 'entest' ? (
          <Reveal index={1}>
            <View style={{ ...c.card, padding: 18, marginTop: 14, gap: 4 }}>
              <Text style={t.strong}>{`בפעם הבאה: רמה ${enTestLevel(state, today)} מתוך ${EN_TEST_MAX} · ${enTestClock(state, today)}`}</Text>
              <Text style={t.sub}>{pct >= 75 ? 'הדיוק החזיק. מ־75% נכונות עולים רמה.' : pct < 50 ? 'קודם דיוק, אחר כך מהירות. מתחת ל־50% יורדים רמה ומקבלים יותר זמן.' : 'נשארים באותה רמה. עולים מ־75% נכונות.'}</Text>
            </View>
          </Reveal>
        ) : null}
        {s.mode === 'endiag' || s.mode === 'english' || s.mode === 'entest' ? (
          <Reveal index={1}>
            <SectionTitle>{s.mode === 'endiag' ? 'לפי נושא · רמת פתיחה' : 'לפי נושא'}</SectionTitle>
            <View style={{ ...c.card, paddingVertical: 6 }}>
              {enRows(s).map((r, i) => (
                <View key={r.sub} style={{ paddingVertical: 12, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                  <View style={{ flexDirection: 'row', marginBottom: 6, gap: 8 }}>
                    <Text style={[t.strong, { flex: 1, fontSize: 16 }]}>{enSubName(r.sub)}</Text>
                    <Text style={[t.sub, { fontFamily: font.b }]}>{`${r.ok}/${r.n} · ${Math.round(r.ms / r.n / 1000)}ש׳`}</Text>
                  </View>
                  <Text style={t.sub}>{s.mode === 'endiag'
                    ? `רמת פתיחה: ${EN_LEVEL_NAMES[enStartLevel(enDiagResult(state), r.sub)]}${r.ok / r.n < 0.8 || r.ms / r.n > enBudget(r.sub) ? ' · בראש התור' : ''}`
                    : r.ms / r.n > enBudget(r.sub) ? 'איטי מהיעד' : 'בזמן'}</Text>
                </View>
              ))}
            </View>
          </Reveal>
        ) : s.sections ? (
          <Reveal index={1}>
            <SectionTitle>לפי פרק</SectionTitle>
            <View style={{ ...c.card, paddingVertical: 6 }}>
              {s.sections.map((sec, i) => (
                <View key={i} style={{ paddingVertical: 12, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                  <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                    <Text style={[t.strong, { flex: 1, fontSize: 17 }]}>{TOPIC[sec.topic].name}</Text>
                    <Text style={[t.sub, { fontFamily: font.b }]}>{sec.ok}/{sec.n} · {fmtClock(sec.ms)}</Text>
                  </View>
                  <Bar value={sec.ok / Math.max(1, sec.n)} />
                </View>
              ))}
            </View>
          </Reveal>
        ) : per.length > 1 ? (
          <Reveal index={1}>
            <SectionTitle>לפי נושא</SectionTitle>
            <View style={{ ...c.card, paddingVertical: 6 }}>
              {per.map((p, i) => (
                <View key={p.id} style={{ paddingVertical: 12, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                  <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                    <Text style={[t.strong, { flex: 1, fontSize: 17 }]}>{p.name}</Text>
                    <Text style={[t.sub, { fontFamily: font.b }]}>{p.ok}/{p.n}</Text>
                  </View>
                  <Bar value={p.ok / p.n} color={p.ok / p.n >= 0.85 ? c.ok : c.deep} />
                </View>
              ))}
            </View>
          </Reveal>
        ) : null}

        {wrong.length ? (
          <Reveal index={2}>
            <SectionTitle>הטעויות ({wrong.length})</SectionTitle>
            <View style={{ ...c.card, paddingVertical: 6 }}>
              {wrong.slice(0, 40).map((w, k) => {
                const q = makeQuestion(w);
                return (
                  <Press key={w.i} scaleTo={1} pressedStyle={{ backgroundColor: c.pressed }} accessibilityLabel={`טעות ${k + 1}`}
                    onPress={() => navigation.navigate('Review', { sessionId, indices: wrong.map((x) => x.i), at: k })}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 18, borderTopWidth: k ? 1 : 0, borderColor: c.mist }}>
                    <Ionicons name={w.chosen == null ? 'remove-circle-outline' : 'close-circle'} size={22} color={c.bad} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={t.strong} numberOfLines={1}>{TOPIC[w.topic].name}</Text>
                      <Text style={t.sub} numberOfLines={1}>{q.word || q.pair || q.prompt.split('\n')[0]}</Text>
                    </View>
                    <Ionicons name="chevron-back" size={20} color={c.steel} />
                  </Press>
                );
              })}
            </View>
          </Reveal>
        ) : null}
      </ScrollView>
      <View style={{ position: 'absolute', start: 0, end: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 10, paddingBottom: insets.bottom + 14, backgroundColor: c.paper, borderTopWidth: 1, borderColor: c.mist, gap: 10 }}>
        {wrong.length ? <Btn label="סקירת הטעויות" icon="search" onPress={() => navigation.navigate('Review', { sessionId, indices: wrong.map((x) => x.i), at: 0 })} /> : null}
        <Btn label="סיום" variant={wrong.length ? 'line' : 'primary'} onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

// רגע טוב מהתרגול הזה: האנימציה ומתחתיה הטקסט. במצב כהה על הרקע הזורם, בבהיר על כרטיס לבן.
function Highlight({ source, play, title, sub }) {
  const { c, t } = useX();
  const body = (
    <>
      <Moment source={source} size={190} play={play} style={{ marginTop: -14, marginBottom: -12 }} />
      <Text style={[t.h3, { fontSize: 22, lineHeight: 28, textAlign: 'center' }, c.dark && { color: ON_FLOW.ink }]}>{title}</Text>
      <Text style={[t.sub, { fontSize: 16, lineHeight: 22, textAlign: 'center', marginTop: 2 }, c.dark && { color: ON_FLOW.dim }]}>{sub}</Text>
    </>
  );
  const box = { marginTop: 12, paddingVertical: 20, paddingHorizontal: 18, alignItems: 'center' };
  return c.dark ? <Flow variant="exam" style={box}>{body}</Flow> : <View style={{ ...c.card, ...box, overflow: 'hidden' }}>{body}</View>;
}

// אנגלית: שורה לכל תת־נושא (נכונות וזמן ממוצע)
function enRows(s) {
  const m = {};
  for (const it of s.items || []) {
    if (it.topic !== 'english' || !it.sub) continue;
    const r = (m[it.sub] = m[it.sub] || { sub: it.sub, n: 0, ok: 0, ms: 0 });
    r.n++; if (it.ok) r.ok++; r.ms += it.ms || 0;
  }
  return Object.values(m);
}
