import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Line, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { readiness, diagnosticDay, startOf, fmtDay, TARGET } from '../engine/brain';
import { addDays, dayDiff } from '../engine/time';
import { ON_FLOW, font } from '../theme';

// ============================================================================
//  גרף המוכנות (על הרקע הזורם): הקו הזהוב = המוכנות בפועל מיום האבחון עד היום,
//  הקו המקווקו = הקצב שצריך עד היעד. תצוגה בלבד — אותה נוסחת readiness.
//  ציר הזמן משמאל לימין, כמו בכל גרף, עם תאריכים בקצוות.
// ============================================================================
const H = 132, PAD = 8;

export default function PaceChart({ state, today, p }) {
  const [w, setW] = useState(0);
  const exam = state.settings.examDate;
  const from = diagnosticDay(state) || startOf(state);
  const total = Math.max(1, dayDiff(from, exam));
  const passed = Math.min(total, Math.max(0, dayDiff(from, today)));

  const points = useMemo(() => {
    const step = Math.max(1, Math.ceil(passed / 24));
    const days = [];
    for (let i = 0; i < passed; i += step) days.push(i);
    days.push(passed);
    return days.map((i) => {
      const d = addDays(from, i);
      return { i, v: i === passed ? p.now : readiness(state.attempts.filter((a) => a.d && a.d <= d)) };
    });
  }, [state.attempts, from, passed]);

  // נקודת ההתחלה של קו הקצב — נגזרת מאותו חישוב של pace()
  const start = p.progress < 1 ? (p.expected - TARGET * p.progress) / (1 - p.progress) : TARGET;
  const x = (i) => PAD + (i / total) * (w - PAD * 2);
  const y = (v) => H - 6 - Math.max(0, Math.min(1, v)) * (H - 16);
  const line = points.map((q, k) => `${k ? 'L' : 'M'}${x(q.i).toFixed(1)},${y(q.v).toFixed(1)}`).join(' ');
  const last = points[points.length - 1];

  return (
    <View style={{ marginTop: 18 }} onLayout={(e) => setW(Math.floor(e.nativeEvent.layout.width))}
      accessible accessibilityLabel={`גרף מוכנות: היום ${Math.round(p.now * 100)} אחוז, הקצב מצפה ל־${Math.round(p.expected * 100)} אחוז`}>
      {w > 0 ? (
        <Svg width={w} height={H}>
          <Defs>
            <LinearGradient id="paceFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={ON_FLOW.accent} stopOpacity="0.32" />
              <Stop offset="1" stopColor={ON_FLOW.accent} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          {[0, 0.5, 1].map((v) => <Line key={v} x1={PAD} x2={w - PAD} y1={y(v)} y2={y(v)} stroke={ON_FLOW.faint} strokeWidth={1} />)}
          <Line x1={x(0)} y1={y(start)} x2={x(total)} y2={y(TARGET)} stroke={ON_FLOW.dim} strokeWidth={2} strokeDasharray="5 6" strokeLinecap="round" />
          <Circle cx={x(total)} cy={y(TARGET)} r={5} fill="none" stroke={ON_FLOW.ink} strokeWidth={2} />
          {points.length > 1 ? <Path d={`${line} L${x(last.i)},${y(0)} L${x(0)},${y(0)} Z`} fill="url(#paceFill)" /> : null}
          {points.length > 1 ? <Path d={line} stroke={ON_FLOW.accent} strokeWidth={3.5} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
          <Circle cx={x(last.i)} cy={y(last.v)} r={10} fill={ON_FLOW.accent} fillOpacity={0.25} />
          <Circle cx={x(last.i)} cy={y(last.v)} r={5.5} fill={ON_FLOW.accent} />
        </Svg>
      ) : <View style={{ height: H }} />}
      {/* הגרף משמאל לימין, ולכן שורת התאריכים הפוכה לכיוון הטקסט */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={{ fontFamily: font.m, fontSize: 14, color: ON_FLOW.dim }}>{`המבחן · ${fmtDay(exam)}`}</Text>
        <Text style={{ fontFamily: font.m, fontSize: 14, color: ON_FLOW.dim }}>{fmtDay(from)}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 12 }}>
        <Key color={ON_FLOW.accent} label={`המוכנות שלך ${Math.round(p.now * 100)}%`} />
        <Key dashed color={ON_FLOW.dim} label={`הקצב להיום ${Math.round(p.expected * 100)}%`} />
      </View>
    </View>
  );
}

function Key({ color, label, dashed }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {dashed ? (
        <View style={{ flexDirection: 'row', gap: 3 }}>{[0, 1, 2].map((i) => <View key={i} style={{ width: 5, height: 3, borderRadius: 2, backgroundColor: color }} />)}</View>
      ) : <View style={{ width: 20, height: 4, borderRadius: 2, backgroundColor: color }} />}
      <Text style={{ fontFamily: font.b, fontSize: 15, color: ON_FLOW.ink }}>{label}</Text>
    </View>
  );
}
