import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, interpolateColor, useReducedMotion } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Press from '../../components/Press';
import { useX, font, Kbd } from '../ui';
import { TOPIC } from '../topics';
import { Matrix, FigureCell, Sequence, ChartView, TechDiagram } from './Visuals';
import { SpatialFigure, SpeedTable, PairRow, Poly } from './Spatial';
import { haptic } from '../../design/haptics';
import { ltr, isoNums, rtl } from '../../design/rtl';
import { expandFor } from '../data/expand';
import { lessonFor } from '../data/lessons';
import { ease, keep } from '../../design/tokens';
import { Rise } from './Finale';

// ============================================================================
//  שאלה אחת: גוף לפי סוג (סדרה / מילה / זוג / מטריצה / תרשים / טקסט)
//  ו־4 תשובות א–ד. reveal = מצב משוב (נכון בירוק, הבחירה השגויה באדום).
//  שם תת־הנושא לא מוצג בזמן שאלה — הוא היה מסגיר את החוק.
// ============================================================================

export const LETTERS = ['א', 'ב', 'ג', 'ד'];
const EN_TEXT = { writingDirection: 'ltr', textAlign: 'left' };

export default function QuestionView({ q, chosen, onChoose, reveal, width = 340, wide, train }) {
  // במסך רחב: השאלה מימין, התשובות משמאל
  const duo = q.kind === 'figures' && q.options[0]?.t === 'duo'; // רמות 4–5: שני ציורים בכל תשובה, אז שתי תשובות בשורה
  const colW = wide ? (width - 28) / 2 : width;
  const { c, t } = useX();
  const choose = (i) => { if (reveal) return; haptic.selection(); onChoose(i); };

  const body = (() => {
    switch (q.kind) {
      case 'series':
        // גרסה 2: שני מקומות ריקים בסוף, כמו במבחן של תיל
        return <Sequence items={[...q.seq.map(String), ...Array(q.blanks || 1).fill('?')]} width={colW} />;
      case 'word':
        return (
          <View style={{ ...c.card, paddingVertical: 30, alignItems: 'center' }}>
            <Text style={{ fontFamily: font.h, fontSize: 40, lineHeight: 48, color: c.ink, textAlign: 'center' }}>{q.word}</Text>
          </View>
        );
      case 'analogy':
        return (
          <View style={{ ...c.card, paddingVertical: 28, alignItems: 'center' }}>
            <Text style={{ fontFamily: font.h, fontSize: 32, lineHeight: 40, color: c.ink, textAlign: 'center' }}>{q.pair}</Text>
          </View>
        );
      case 'figures':
        return <Matrix cells={q.matrix} width={Math.min(colW, 320)} />;
      case 'chart':
        return <ChartView chart={q.chart} width={Math.min(colW - 24, 340)} />;
      case 'tech':
        return <TechDiagram d={q.diagram} width={Math.min(colW - 24, 340)} />;
      case 'spatial':
        return <SpatialFigure d={q.diagram} width={Math.min(colW, 360)} />;
      case 'speed':
        return q.table ? <SpeedTable q={q} width={colW} /> : null;
      case 'heline':
        return (
          <View style={{ ...c.card, paddingVertical: 20, paddingHorizontal: 18 }}>
            <Text style={[t.lead, { fontFamily: font.m, fontSize: 20, lineHeight: 31, color: c.ink }]}>{isoNums(q.sentence.replace(/____/g, '_______'))}</Text>
          </View>
        );
      case 'heread':
        return (
          <View style={{ gap: 14 }}>
            <View style={{ ...c.card, paddingVertical: 18, paddingHorizontal: 18 }}>
              {q.passage.t ? <Text style={[t.strong, { fontSize: 18, marginBottom: 6 }]}>{q.passage.t}</Text> : null}
              <Text style={[t.body, { fontSize: 17, lineHeight: 28, color: c.ink }]}>{isoNums(q.passage.p)}</Text>
            </View>
            <Text style={[t.lead, { fontFamily: font.b, fontSize: 19, lineHeight: 28 }]}>{q.question}</Text>
          </View>
        );
      // אנגלית: הטקסט משמאל לימין
      case 'en':
        return (
          <View style={{ ...c.card, paddingVertical: 22, paddingHorizontal: 18 }}>
            <Text style={[EN_TEXT, { fontFamily: font.m, fontSize: 21, lineHeight: 32, color: c.ink }]}>{q.sentence.replace('___', '______')}</Text>
          </View>
        );
      case 'enctx': {
        const i = q.sentence.indexOf(q.word);
        return (
          <View style={{ ...c.card, paddingVertical: 22, paddingHorizontal: 18 }}>
            <Text style={[EN_TEXT, { fontFamily: font.m, fontSize: 21, lineHeight: 32, color: c.ink }]}>
              {q.sentence.slice(0, i)}<Text style={{ fontFamily: font.h, color: c.deep, textDecorationLine: 'underline' }}>{q.word}</Text>{q.sentence.slice(i + q.word.length)}
            </Text>
          </View>
        );
      }
      case 'enread': {
        // בתרגול (לא במבחן): השאלה גם לפני הקטע, כדי לקרוא אותו כשיודעים מה מחפשים. אחרי התשובה המשפט המוכיח מסומן
        const long = !!q.passage.t, proof = reveal && q.proof ? q.proof : null;
        const cut = proof ? proof.reduce((parts, s) => parts.flatMap((x) => { if (x.hit) return [x]; const i = x.s.indexOf(s); return i < 0 ? [x] : [{ s: x.s.slice(0, i) }, { s, hit: true }, { s: x.s.slice(i + s.length) }]; }), [{ s: q.passage.p }]) : [{ s: q.passage.p }];
        return (
          <View style={{ gap: 14 }}>
            {train && long ? (
              <View style={{ borderRadius: 16, backgroundColor: c.accentSoft, paddingVertical: 12, paddingHorizontal: 16 }}>
                <Text style={[t.sub, { fontFamily: font.b, color: c.accentInk, marginBottom: 2 }]}>קודם השאלה. מה מחפשים בקטע?</Text>
                <Text style={[EN_TEXT, { fontFamily: font.b, fontSize: 18, lineHeight: 26, color: c.ink }]}>{q.question}</Text>
              </View>
            ) : null}
            <View style={{ ...c.card, paddingVertical: 18, paddingHorizontal: 18 }}>
              {q.passage.t ? <Text style={[EN_TEXT, { fontFamily: font.b, fontSize: 18, color: c.ink, marginBottom: 6 }]}>{q.passage.t}</Text> : null}
              <Text style={[EN_TEXT, { fontFamily: font.r, fontSize: 17, lineHeight: 27, color: c.ink }]}>{cut.map((x, i) => (x.hit ? <Text key={i} style={{ fontFamily: font.b, backgroundColor: c.accentSoft }}>{x.s}</Text> : x.s))}</Text>
            </View>
            <Text style={[EN_TEXT, { fontFamily: font.b, fontSize: 19, lineHeight: 27, color: c.ink }]}>{q.question}</Text>
          </View>
        );
      }
      default:
        return null;
    }
  })();

  const poly = q.options[0]?.t === 'poly', pairs = q.options[0]?.a != null; // תשובות שהן ציור / זוג להשוואה
  const longText = q.long || q.kind === 'text' || q.diagram?.t === 'die' || q.kind === 'chart' || q.kind === 'tech';
  const stateOf = (i) => {
    if (!reveal) return chosen === i ? 'sel' : 'idle';
    if (i === q.answer) return 'ok';
    if (i === chosen) return 'bad';
    return 'idle';
  };
  const look = (st) => ({
    idle: { border: c.mist, bg: c.surface, kbg: c.deepSoft, kfg: c.slate },
    sel: { border: c.deep, bg: c.deepSoft, kbg: c.deep, kfg: c.onDeep },
    ok: { border: c.ok, bg: c.okSoft, kbg: c.ok, kfg: '#fff' },
    bad: { border: c.bad, bg: c.badSoft, kbg: c.bad, kfg: '#fff' },
  }[st]);

  const head = (
    <View style={wide ? { flex: 1 } : null}>
      <Text style={[t.sub, { fontFamily: font.m, fontSize: 16, marginBottom: 10 }]}>{TOPIC[q.topic].name}</Text>
      {longText ? <Text style={[t.lead, { fontFamily: font.b, fontSize: 20, lineHeight: 30, marginBottom: 16 }]}>{isoNums(q.prompt)}</Text> : (
        <Text style={[t.lead, { fontFamily: font.b, fontSize: 22, lineHeight: 30, marginBottom: 16 }]}>{isoNums(q.prompt)}</Text>
      )}
      {body ? <View style={{ marginBottom: 20 }}>{body}</View> : null}
    </View>
  );

  const answers = (
    <View style={wide ? { flex: 1, paddingTop: 36 } : null}>
      {q.kind === 'figures' || poly ? (
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: duo ? 'wrap' : 'nowrap' }}>
          {q.options.map((o, i) => {
            const L = look(stateOf(i));
            return (
              <Press key={i} wrapStyle={duo ? { width: '48%', flexGrow: 1 } : { flex: 1 }} onPress={() => choose(i)} accessibilityLabel={`תשובה ${LETTERS[i]}`} accessibilityState={{ selected: chosen === i }}
                style={{ borderRadius: 16, alignItems: 'center', paddingTop: 9.5, paddingBottom: 7.5 }}>
                <Tint bg={L.bg} border={L.border} fade={reveal} />
                {/* עטוף ב-View: בדפדפן SVG בלי מיקום נצבע מתחת לרקע (Tint) ונעלם */}
                <View>{poly ? <Poly cells={o.c} size={wide ? 78 : 68} /> : <FigureCell cell={o} size={duo ? 136 : wide ? 70 : 62} />}</View>
                <Text style={{ fontFamily: font.b, fontSize: 16, color: c.slate, marginTop: 2 }}>{LETTERS[i]}</Text>
                <View style={{ marginTop: 4 }}><Kbd k={i + 1} /></View>
              </Press>
            );
          })}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {q.options.map((o, i) => {
            const st = stateOf(i);
            const L = look(st);
            return (
              <Press key={i} onPress={() => choose(i)} accessibilityLabel={`תשובה ${LETTERS[i]}: ${pairs ? `${o.a}, ${o.b}` : o}`} accessibilityState={{ selected: chosen === i }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingVertical: 11.5, paddingHorizontal: 17.5, borderRadius: 16 }}>
                <Tint bg={L.bg} border={L.border} fade={reveal} />
                <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: L.kbg, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: font.b, fontSize: 16, color: L.kfg }}>{LETTERS[i]}</Text>
                </View>
                {pairs ? <PairRow a={o.a} b={o.b} ltr={q.ltr} size={width < 380 ? 16 : 18} /> : <Text style={[t.body, { flex: 1, fontFamily: font.m, fontSize: 19, lineHeight: 26, fontVariant: ['tabular-nums'] }, (q.kind === 'en' || q.kind === 'enread') && EN_TEXT]}>{q.kind === 'series' || q.optLtr ? ltr(String(o)) : String(o)}</Text>}
                {st === 'ok' ? <Pop><Ionicons name="checkmark-circle" size={24} color={c.ok} /></Pop> : st === 'bad' ? <Pop><Ionicons name="close-circle" size={24} color={c.bad} /></Pop> : <Kbd k={i + 1} />}
              </Press>
            );
          })}
        </View>
      )}
    </View>
  );

  return wide ? <View style={{ flexDirection: 'row', gap: 28, alignItems: 'flex-start' }}>{head}{answers}</View> : <View>{head}{answers}</View>;
}

// הרקע והמסגרת של תשובה. בגילוי התשובה הצבע מתחלף ב-180ms; בחירה ומעבר שאלה — מיד,
// כי שם (ובמבחנים עם שעון) אסור שמשהו ירגיש איטי.
function Tint({ bg, border, fade }) {
  const from = useRef({ bg, border });
  const to = useRef({ bg, border });
  const p = useSharedValue(1);
  if (to.current.bg !== bg || to.current.border !== border) { from.current = to.current; to.current = { bg, border }; }
  const a = from.current;
  useLayoutEffect(() => {
    if (!fade) { p.value = 1; return; }
    p.value = 0; p.value = withTiming(1, { duration: 180, easing: ease.out, ...keep });
  }, [bg, border]);
  const st = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(p.value, [0, 1], [a.bg, bg]), borderColor: interpolateColor(p.value, [0, 1], [a.border, border]),
  }), [a.bg, a.border, bg, border]);
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 16, borderWidth: 1.5 }, st]} />;
}

// אייקון נכון / לא נכון שנכנס עם הצבע
function Pop({ children }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withTiming(1, { duration: 200, easing: ease.out, ...keep }); }, []);
  const st = useAnimatedStyle(() => ({ opacity: p.value, transform: reduced ? [] : [{ scale: 0.7 + 0.3 * p.value }] }));
  return <Animated.View style={st}>{children}</Animated.View>;
}

export function Explain({ q, ok }) {
  const { c, t } = useX();
  return (
    <Rise delay={60} duration={240} distance={14} style={{ marginTop: 16, borderRadius: 18, padding: 16, backgroundColor: ok ? c.okSoft : c.badSoft }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <Ionicons name={ok ? 'checkmark-circle' : 'information-circle'} size={22} color={ok ? c.ok : c.bad} />
        <Text style={[t.strong, { color: ok ? c.ok : c.bad }]}>{ok ? 'נכון' : `התשובה הנכונה: ${LETTERS[q.answer]}`}</Text>
      </View>
      <Text style={t.body}>{rtl(isoNums(q.explain))}</Text>
      {q.proof ? (
        <View style={{ marginTop: 10, paddingStart: 12, borderStartWidth: 3, borderColor: c.accent }}>
          <Text style={[t.sub, { marginBottom: 2 }]}>המשפט שמוכיח:</Text>
          <Text style={[EN_TEXT, { fontFamily: font.m, fontSize: 16.5, lineHeight: 25, color: c.ink }]}>{q.proof.join(' … ')}</Text>
        </View>
      ) : null}
      <ExpandMore q={q} accent={ok ? c.ok : c.bad} />
    </Rise>
  );
}

// הסבר מורחב: הכלל מהשיעור שמתאים לסוג השאלה + שיטת העבודה, וקישור לשיעור המלא
function ExpandMore({ q, accent }) {
  const { c, t } = useX();
  const nav = useNavigation();
  const [open, setOpen] = useState(false);
  const more = expandFor(q);
  if (!more || (!more.rule && !more.method)) return null;
  return (
    <View style={{ marginTop: 10 }}>
      <Press onPress={() => setOpen((x) => !x)} accessibilityLabel={open ? 'להסתיר את ההסבר המורחב' : 'הסבר מורחב'} scaleTo={0.97}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 6 }}>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={accent} />
        <Text style={[t.strong, { color: accent }]}>{open ? 'להסתיר' : 'הסבר מורחב'}</Text>
      </Press>
      {open ? (
        <Rise duration={220} distance={-10} style={{ gap: 12, marginTop: 4 }}>
          {more.rule ? (
            <View>
              <Text style={[t.strong, { marginBottom: 4 }]}>{`הכלל: ${more.rule.title}`}</Text>
              {more.rule.lines.map((l, i) => <Text key={i} style={[t.body, { marginBottom: 4 }]}>{rtl(isoNums(l))}</Text>)}
            </View>
          ) : null}
          {more.method ? (
            <View>
              <Text style={[t.strong, { marginBottom: 4 }]}>{`איך ניגשים: ${more.method.title}`}</Text>
              {more.method.steps.map((s, i) => <Text key={i} style={[t.body, { marginBottom: 3 }]}>{rtl(`${i + 1}. ${isoNums(s)}`)}</Text>)}
            </View>
          ) : null}
          {nav ? (
            <Press onPress={() => nav.navigate('Lesson', { topic: lessonFor(q), peek: true })} accessibilityLabel="לשיעור המלא" scaleTo={0.97}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 }}>
              <Ionicons name="book-outline" size={18} color={c.deep} />
              <Text style={[t.strong, { color: c.deep }]}>לשיעור המלא</Text>
            </Press>
          ) : null}
        </Rise>
      ) : null}
    </View>
  );
}
