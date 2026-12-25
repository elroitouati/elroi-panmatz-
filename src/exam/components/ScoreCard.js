import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Line, Circle } from 'react-native-svg';
import { diagnosticDay, startOf, fmtDay } from '../engine/brain';
import { forecast, forecastHistory, projectScore } from '../engine/forecast';
import { dayDiff } from '../engine/time';
import { ON_FLOW, font } from '../theme';
import { dir, ltr } from '../../design/rtl';
import Flow from '../../components/Flow';

// ============================================================================
//  הערכת ציון 0–100: הקו הזהוב = ההערכה בכל יום, הרצועה = הטווח הסביר, המקווקו = עד יום המבחן,
//  והעיגולים הלבנים = תוצאות אמיתיות של בדיקות וסימולציות, כדי שאפשר יהיה לראות כמה ההערכה צודקת.
// ============================================================================
const H = 168, PAD = 8, AX = 26;
const T = ({ s, children, style }) => <Text style={[{ fontFamily: font.r, fontSize: s || 15, color: ON_FLOW.dim, textAlign: dir.start }, style]}>{children}</Text>;

export default function ScoreCard({ state, today }) {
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
  const cone = `${path([[now.i, now.hi], [total, end.hi], [total, end.lo], [now.i, now.lo]])} Z`;
  const best = [...now.topics].sort((a, b) => b.gain - a.gain).slice(0, 3);
  return (
    <Flow variant="exam" style={{ padding: 22, marginTop: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Text style={{ fontFamily: font.h, fontSize: 64, lineHeight: 68, color: ON_FLOW.ink, fontVariant: ['tabular-nums'] }}>{pc(now.score)}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.b, fontSize: 18, color: ON_FLOW.ink, textAlign: dir.start }}>הציון המשוער שלך היום</Text>
          <T style={{ marginTop: 2 }}>{`סביר בין ${pc(now.lo)} ל־${pc(now.hi)}, מתוך 100`}</T>
        </View>
      </View>
      <View style={{ marginTop: 16 }} onLayout={(e) => setW(Math.floor(e.nativeEvent.layout.width))} accessible
        accessibilityLabel={`גרף ציון משוער: היום ${pc(now.score)}, ביום המבחן ${pc(end.score)}`}>
        {w > 0 ? (
          <View>
            <Svg width={w} height={H}>
              {[0, 0.25, 0.5, 0.75, 1].map((v) => <Line key={v} x1={AX} x2={w - PAD} y1={y(v)} y2={y(v)} stroke={ON_FLOW.faint} strokeWidth={1} />)}
              {hist.length > 1 ? <Path d={band} fill={ON_FLOW.accent} fillOpacity={0.17} /> : null}
              {left ? <Path d={cone} fill={ON_FLOW.ink} fillOpacity={0.08} /> : null}
              {left ? <Line x1={x(now.i)} y1={y(now.score)} x2={x(total)} y2={y(end.score)} stroke={ON_FLOW.ink} strokeOpacity={0.75} strokeWidth={2} strokeDasharray="5 6" strokeLinecap="round" /> : null}
              {left ? <Circle cx={x(total)} cy={y(end.score)} r={5} fill="none" stroke={ON_FLOW.ink} strokeWidth={2} /> : null}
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
        <Key mark={<View style={{ width: 20, height: 4, borderRadius: 2, backgroundColor: ON_FLOW.accent }} />} label="ההערכה" />
        <Key mark={<View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: ON_FLOW.ink }} />} label="מבחנים שעשית" />
        {left ? <Key mark={<View style={{ flexDirection: 'row', gap: 3 }}>{[0, 1, 2].map((i) => <View key={i} style={{ width: 5, height: 3, borderRadius: 2, backgroundColor: ON_FLOW.ink }} />)}</View>} label={`ביום המבחן: ${pc(end.score)} (${ltr(`${pc(end.lo)}–${pc(end.hi)}`)})`} /> : null}
      </View>
      <View style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderColor: ON_FLOW.faint, gap: 6 }}>
        <Text style={{ fontFamily: font.b, fontSize: 16, color: ON_FLOW.ink, textAlign: dir.start }}>איפה מחכות הכי הרבה נקודות</Text>
        <T style={{ lineHeight: 22, color: ON_FLOW.ink }}>{best.map((b) => `${b.name} (עד ${Math.max(1, Math.round(b.gain * 100))})`).join(' · ')}</T>
        <T s={14} style={{ lineHeight: 20, marginTop: 4 }}>זו הערכה של אחוז התשובות הנכונות, לא הבטחה. היא מתעדכנת אחרי כל תרגול. תיל נותנים ציון 200–800 ולא מפרסמים איך הוא מחושב.</T>
      </View>
    </Flow>
  );
}
function Key({ mark, label }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{mark}<Text style={{ fontFamily: font.b, fontSize: 15, color: ON_FLOW.ink }}>{label}</Text></View>;
}
