import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Press from '../../components/Press';
import Reveal from '../../components/Reveal';
import { FocusBar } from '../components/Page';
import { useX, Btn, Tile, Bar, SectionTitle, MiniRing, LevelSteps, font } from '../ui';
import { useExam } from '../ExamContext';
import { TOPIC } from '../topics';
import { LESSONS } from '../data/lessons';
import { statsFor, strengthOf, levelFor, maxLevelOf, LEVEL_NAMES, LEVEL_RUN } from '../engine/brain';
import { enTestCount, enTestLevel, enTestClock, EN_TEST_MAX, enReadiness, enOverall, EN_LEVEL_NAMES, EN_MAX_LEVEL } from '../engine/english';

// ============================================================================
//  מרכז נושא: לפני הלימוד — "לימוד" ראשי ו"ישר לתרגול" משני. אחרי — הפוך.
//  החוקים ברשימה: לחיצה קופצת ישר לשלב בלימוד (מקום קבוע לחזור אליו).
// ============================================================================

export default function TopicHub({ navigation, route }) {
  const { c, t } = useX();
  const insets = useSafeAreaInsets();
  const { state, today } = useExam();
  const topic = route.params?.topic;
  const tp = TOPIC[topic];
  const L = LESSONS[topic] || [];
  const lesson = state.lessons[topic] || {};
  const s = { ...statsFor(state.attempts, topic), ...strengthOf(state.attempts, topic) };
  const learned = !!lesson.done;
  const en = topic === 'english';
  const lv = en ? null : levelFor(state.attempts, topic);
  const level = en ? enOverall(state) : lv.level;
  const step = en ? `ממוצע של כל הסוגים, חצי ממנו קריאה. ${LEVEL_RUN} נכונות ברצף בסוג מעלות בו רמה.`
    : lv.level === maxLevelOf(topic) ? 'הרמה הכי גבוהה. 3 טעויות ברצף מורידות רמה אחת.' : `${LEVEL_RUN} נכונות ברצף ברמה הזו מעלות ל"${LEVEL_NAMES[lv.level + 1]}".`;
  const keep = !en && lv.level > 1 ? (lv.level === 2 ? 'בתרגול משולבות גם שאלות ברמה 1, כדי לשמור על הבסיס.' : 'בתרגול משולבות גם שאלות ברמות 1–2, כדי לשמור על רמת המבחן.') : null;

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <FocusBar onClose={() => navigation.goBack()} closeIcon="arrow-forward" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        <Reveal index={0}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4, marginBottom: 20 }}>
            <View style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ position: 'absolute' }}><MiniRing value={s.n ? s.strength : 0} size={64} stroke={5} /></View>
              <Ionicons name={tp.icon} size={26} color={c.deep} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={t.over}>{topic === 'english' ? `מוכנות באנגלית ${Math.round(enReadiness(state).value * 100)}% · ${enReadiness(state).n} שאלות` : s.n ? `חוזק ${Math.round(s.strength * 100)}% · ${s.n} שאלות` : `מתחילים ב${LEVEL_NAMES[1]}`}</Text>
              <Text style={t.title}>{tp.name}</Text>
            </View>
          </View>
          <View style={{ ...c.card, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, marginBottom: 14, gap: 6 }}>
            <LevelSteps size="lg" level={level} max={en ? EN_MAX_LEVEL : maxLevelOf(topic)} label={`הרמה שלך: ${en ? EN_LEVEL_NAMES[level] : LEVEL_NAMES[level]}`} />
            <Text style={t.sub}>{step}</Text>
            {keep ? <Text style={t.sub}>{keep}</Text> : null}
            {lv?.slow ? <Text style={[t.sub, { color: c.accentInk }]}>{`לאט מדי: ${Math.round(lv.avgMs / 1000)} שניות לתשובה נכונה, היעד ${Math.round(lv.budget / 1000)}.`}</Text> : null}
          </View>
          <View style={{ gap: 10 }}>
            {learned ? (
              <>
                <Btn label="תרגול" icon="play" sub="10 שאלות עם משוב" onPress={() => navigation.navigate('Quiz', { mode: 'topic', topic })} />
                <Btn label="חזרה על הלימוד" variant="line" icon="book-outline" onPress={() => navigation.navigate('Lesson', { topic })} />
              </>
            ) : (
              <>
                <Btn label={`לימוד · ${L.length} שלבים`} icon="book" sub="קודם מבינים את החוקים, אחר כך מתרגלים" onPress={() => navigation.navigate('Lesson', { topic, start: lesson.step || 0 })} />
                <Btn label="ישר לתרגול" variant="line" icon="play-outline" onPress={() => navigation.navigate('Quiz', { mode: 'topic', topic })} />
              </>
            )}
          </View>
        </Reveal>

        {en ? (
          <Reveal index={1}>
            <View style={{ marginTop: 14, gap: 10 }}>
              <Tile icon="reader-outline" title="שיעור: קטע ארוך" sub={state.lessons.enread?.done ? 'נלמד · אפשר לחזור עליו' : `איך קוראים, ${LESSONS.enread.length} שלבים`} onPress={() => navigation.navigate('Lesson', { topic: 'enread' })} />
              <Tile icon="time-outline" title="שיעור: צורות הפועל" sub={state.lessons.enverbs?.done ? 'נלמד · אפשר לחזור עליו' : `חמישה כללים, ${LESSONS.enverbs.length} שלבים`} onPress={() => navigation.navigate('Lesson', { topic: 'enverbs' })} />
              <Tile icon="stopwatch-outline" title="מבחן קצר באנגלית" sub={`${enTestCount(state, today)} שאלות · רמה ${enTestLevel(state, today)} מתוך ${EN_TEST_MAX} · ${enTestClock(state, today)}`} onPress={() => navigation.navigate('Quiz', { mode: 'entest' })} />
            </View>
          </Reveal>
        ) : null}

        {topic === 'arithmetic' ? (
          <Reveal index={1}>
            <View style={{ marginTop: 14 }}>
              <Tile icon="git-compare-outline" title="שיעור: יחס ופרופורציה" sub={state.lessons.ratio?.done ? 'נלמד · אפשר לחזור עליו' : `שיעור קצר, ${LESSONS.ratio.length} שלבים`} onPress={() => navigation.navigate('Lesson', { topic: 'ratio' })} />
            </View>
          </Reveal>
        ) : null}

        <Reveal index={1}>
          <SectionTitle>הלימוד</SectionTitle>
          <View style={{ gap: 8 }}>
            {L.map((slide, i) => {
              const seen = learned || (lesson.step || 0) > i;
              return (
                <Press key={i} onPress={() => navigation.navigate('Lesson', { topic, start: i })} accessibilityLabel={slide.title}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, ...c.card, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16 }}>
                  <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: seen ? c.okSoft : c.deepSoft }}>
                    {seen ? <Ionicons name="checkmark" size={17} color={c.ok} /> : <Text style={{ fontFamily: font.b, fontSize: 14, color: c.slate }}>{i + 1}</Text>}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[t.strong, { fontSize: 17 }]} numberOfLines={1}>{slide.title}</Text>
                    <Text style={t.sub} numberOfLines={1}>{slide.tag}</Text>
                  </View>
                  <Ionicons name="chevron-back" size={18} color={c.steel} />
                </Press>
              );
            })}
          </View>
        </Reveal>

        <Reveal index={2}>
          <SectionTitle>תרגול לפי סוג</SectionTitle>
          <View style={{ ...c.card, paddingVertical: 6 }}>
            {tp.subs.map(([id, name], i) => {
              const ss = statsFor(state.attempts, topic, id);
              return (
                <Press key={id} scaleTo={1} pressedStyle={{ backgroundColor: c.pressed }} accessibilityLabel={name}
                  onPress={() => navigation.navigate('Quiz', { mode: 'topic', topic, sub: id })}
                  style={{ paddingVertical: 13, paddingHorizontal: 18, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <Text style={[t.strong, { flex: 1, fontSize: 17 }]}>{name}</Text>
                    <Text style={[t.sub, { fontFamily: font.b }]}>{ss.n ? `${Math.round(ss.recentAcc * 100)}% · ${ss.n}` : '—'}</Text>
                  </View>
                  <Bar value={ss.n ? ss.mastery : 0} />
                </Press>
              );
            })}
          </View>
        </Reveal>
      </ScrollView>
    </View>
  );
}
