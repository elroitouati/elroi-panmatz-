import React, { useEffect, useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path, Line, Circle } from 'react-native-svg';
import { diagnosticDay, startOf, fmtDay } from '../engine/brain';
import { forecastHistory, projectScore } from '../engine/forecast';
import { oldScore } from '../engine/forecastOld';
import Press from '../../components/Press';
import { dayDiff } from '../engine/time';
import { ON_FLOW, font } from '../theme';
import { dir, ltr } from '../../design/rtl';

// ============================================================================
//  ציון משוער 0–100: הקו הזהוב = הציון, הרצועה = הטווח הסביר, הקו הדק = הרצפה (גם ביום חלש),
//  המקווקו = הדרך ל־100 עד יום המבחן, העיגול הריק = לאן מגיעים בקצב הנוכחי,
//  והעיגולים הלבנים = תוצאות אמיתיות, כדי שאפשר יהיה לראות כמה ההערכה צודקת.
// ============================================================================
const H = 168, PAD = 8, AX = 26;
const T = ({ s, children, style }) => <Text style={[{ fontFamily: font.r, fontSize: s || 15, color: ON_FLOW.dim, textAlign: dir.start }, style]}>{children}</Text>;

export default function ScoreView({ state, today }) {
  const [w, setW] = useState(0);
  const exam = state.settings.examDate, from = diagnosticDay(state) || startOf(state);
  const total = Math.max(1, dayDiff(from, exam)), left = Math.max(0, dayDiff(today, exam));
  const hist = useMemo(() => forecastHistory(state, from, today), [state.attempts, state.sessions, from, today]);
  const now = hist[hist.length - 1], end = projectScore(hist, left);
  const tests = (state.sessions || []).filter((s) => ['diagnostic', 'weekly', 'sim'].includes(s.mode) && s.complete && s.n && s.d >= from);
  if (!now) return null;
  const pc = (v) => Math.round(v * 100);
  const x = (i) => AX + (i / total) * (w - AX - PAD), y = (v) => H - 8 - Math.max(0, Math.min(1, v)) * (H - 20);
  const path = (pts) => pts.map(([i, v], k) => `${k ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const band = `${path(hist.map((h) => [h.i, h.hi]))} ${path([...hist].reverse().map((h) => [h.i, h.lo])).replace('M', 'L')} Z`;
  const gap = 100 - pc(now.score);
  const week = [...hist].reverse().find((h) => now.i - h.i >= 7), delta = week ? pc(now.score) - pc(week.score) : null;
  const best = [...now.topics].sort((a, b) => b.gain - a.gain).slice(0, 3);
  const pts = (b) => Math.max(1, Math.round(b.gain * 100));
  return (
    <View>
      <NewScoreNote before={oldScore(state.attempts, state.sessions)} after={now.score} pc={pc} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Text style={{ fontFamily: font.h, fontSize: 64, lineHeight: 68, color: ON_FLOW.ink, fontVariant: ['tabular-nums'] }}>{pc(now.score)}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.b, fontSize: 18, color: ON_FLOW.ink, textAlign: dir.start }}>הציון המשוער שלך היום</Text>
          <T style={{ marginTop: 2, color: ON_FLOW.accent, fontFamily: font.b }}>{gap ? `חסרות לך ${gap} נקודות ל־100` : 'הגעת למקסימום'}</T>
          <T s={14} style={{ marginTop: 2 }}>{[`בין ${pc(now.lo)} ל־${pc(now.hi)}`, delta == null ? '' : delta > 0 ? `עלית ${delta} השבוע` : delta < 0 ? `ירדת ${-delta} השבוע` : 'לא זזת השבוע'].filter(Boolean).join(' · ')}</T>
        </View>
      </View>
      <View style={{ marginTop: 16 }} onLayout={(e) => setW(Math.floor(e.nativeEvent.layout.width))} accessible
        accessibilityLabel={`גרף ציון משוער: היום ${pc(now.score)}, רצפה ${pc(now.strict)}, ביום המבחן בקצב הנוכחי ${pc(end.score)}`}>
        {w > 0 ? (
          <View>
            <Svg width={w} height={H}>
              {[0, 0.25, 0.5, 0.75, 1].map((v) => <Line key={v} x1={AX} x2={w - PAD} y1={y(v)} y2={y(v)} stroke={ON_FLOW.faint} strokeWidth={1} />)}
              {hist.length > 1 ? <Path d={band} fill={ON_FLOW.accent} fillOpacity={0.17} /> : null}
              {left ? <Line x1={x(now.i)} y1={y(now.score)} x2={x(total)} y2={y(1)} stroke={ON_FLOW.ink} strokeOpacity={0.75} strokeWidth={2} strokeDasharray="5 6" strokeLinecap="round" /> : null}
              {left ? <Circle cx={x(total)} cy={y(end.score)} r={5} fill="none" stroke={ON_FLOW.ink} strokeWidth={2} /> : null}
              {hist.length > 1 ? <Path d={path(hist.map((h) => [h.i, h.strict]))} stroke={ON_FLOW.accent} strokeOpacity={0.7} strokeWidth={1.5} fill="none" strokeLinejoin="round" /> : null}
              {hist.length > 1 ? <Path d={path(hist.map((h) => [h.i, h.score]))} stroke={ON_FLOW.accent} strokeWidth={3.5} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
              {tests.map((s) => <Circle key={s.id} cx={x(dayDiff(from, s.d))} cy={y(s.correct / s.n)} r={4.5} fill={ON_FLOW.ink} />)}
              <Circle cx={x(now.i)} cy={y(now.score)} r={10} fill={ON_FLOW.accent} fillOpacity={0.25} />
              <Circle cx={x(now.i)} cy={y(now.score)} r={5.5} fill={ON_FLOW.accent} />
            </Svg>
            {[0, 50, 100].map((v) => <Text key={v} style={{ position: 'absolute', end: 0, top: y(v / 100) - 9, width: AX - 4, fontFamily: font.m, fontSize: 12, color: ON_FLOW.dim, textAlign: dir.end }}>{v}</Text>)}
          </View>
        ) : <View style={{ height: H }} />}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
          <T s={14}>{`המבחן · ${fmtDay(exam)}`}</T><T s={14}>{fmtDay(from)}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 8, marginTop: 12 }}>
        <Key mark={<View style={{ width: 20, height: 4, borderRadius: 2, backgroundColor: ON_FLOW.accent }} />} label="הציון שלך" />
        <Key mark={<View style={{ width: 20, height: 1.5, backgroundColor: ON_FLOW.accent }} />} label={`רצפה: ${pc(now.strict)}`} />
        <Key mark={<View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: ON_FLOW.ink }} />} label="מבחנים שעשית" />
        {left ? <Key mark={<View style={{ flexDirection: 'row', gap: 3 }}>{[0, 1, 2].map((i) => <View key={i} style={{ width: 5, height: 3, borderRadius: 2, backgroundColor: ON_FLOW.ink }} />)}</View>} label="הדרך ל־100" /> : null}
        {left ? <Key mark={<View style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: ON_FLOW.ink }} />} label={`בקצב הנוכחי: ${pc(end.score)}`} /> : null}
      </View>
      <View style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderColor: ON_FLOW.faint, gap: 6 }}>
        <T s={14}>הכי שווה לך עכשיו</T>
        <Text style={{ fontFamily: font.b, fontSize: 17, color: ON_FLOW.ink, textAlign: dir.start }}>{`${best[0].name} · עד ${pts(best[0])} נקודות`}</Text>
        <T s={14}>{`אחר כך: ${best.slice(1).map((b) => `${b.name} (${pts(b)})`).join(', ')}`}</T>
        <T s={14} style={{ lineHeight: 20, marginTop: 4 }}>הציון הוא הסיכוי שתענה נכון על שאלה ברמת המבחן. הצלחה בשאלה קשה מעלה יותר. הרצפה היא מה שצפוי גם ביום חלש. זה אחוז תשובות נכונות, לא ציון של תיל.</T>
      </View>
    </View>
  );
}
// פעם אחת: למה המספר השתנה. נסגר בלחיצה ולא חוזר במכשיר הזה
const NOTE_KEY = 'exam-score-model-2';
function NewScoreNote({ before, after, pc }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { AsyncStorage.getItem(NOTE_KEY).then((v) => setOpen(!v)).catch(() => {}); }, []);
  if (!open || before == null) return null;
  const close = () => { setOpen(false); AsyncStorage.setItem(NOTE_KEY, '1').catch(() => {}); };
  return (
    <View style={{ borderWidth: 1, borderColor: ON_FLOW.accent, borderRadius: 14, padding: 14, marginBottom: 16, gap: 6 }}>
      <Text style={{ fontFamily: font.b, fontSize: 16, color: ON_FLOW.ink, textAlign: dir.start }}>{`החישוב השתנה: קודם ${pc(before)}, עכשיו ${pc(after)}`}</Text>
      <T s={14} style={{ lineHeight: 20, color: ON_FLOW.ink }}>זה שינוי בחישוב, לא ביכולת שלך. קודם הוצג רק הקצה הנמוך, ועליית רמה הייתה יכולה להוריד אותו. עכשיו מוצג האמצע, ושאלות קשות נחשבות לטובתך.</T>
      <Press onPress={close} accessibilityRole="button" accessibilityLabel="הבנתי" style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ fontFamily: font.b, fontSize: 15, color: ON_FLOW.accent }}>הבנתי</Text>
      </Press>
    </View>
  );
}
function Key({ mark, label }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{mark}<Text style={{ fontFamily: font.b, fontSize: 15, color: ON_FLOW.ink }}>{label}</Text></View>;
}
