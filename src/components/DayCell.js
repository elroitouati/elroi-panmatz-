import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, interpolateColor } from 'react-native-reanimated';
import { colors, duration, ease, type, keep } from '../design/tokens';
import { ltr } from '../design/rtl';

// ============================================================================
//  תא יום בלוח — משבצת שקטה (העיצוב ב-Figma: "לוח · כיוון א").
//  הזהב נשאר רק באייקון; המצב נקרא מהצורה ולא רק מהצבע:
//  בוצע = משבצת עדינה + אייקון האימון בזהב (או וי, ביום בלי אימון מתוכנן)
//  הושלם / הצלת רצף = משבצת + חץ מעגלי · פספוס = איקס אדום, בלי משבצת
//  מוצדק = תחבושת · התאוששות = עלה · היום = משבצת שמנת מלאה
//  אימון חלופי (סקי) = פס אחד מאחורי כל הימים, שמצויר במסך עצמו.
//  הפס הכחול למטה = פסיכוטכני: מלא / חצי / מסלול ריק. שעון עצר = סימולציה.
//  סימון "בוצע" ממלא את המשבצת ב-180ms, כמעבר — כך שביטול באמצע מתהפך מהמקום.
// ============================================================================

export const TILE_H = 56;
export const EXAM_BLUE = '#9DBCE6';
const EXAM_ON_CREAM = '#3F6796';
const TILE = 'rgba(245,242,230,0.08)';
const CLEAR = 'rgba(245,242,230,0)';

// פס הפסיכוטכני. value: 0 = לא נעשה, 0.5 = חלקי, 1 = הושלם
export function ExamBar({ value, color = EXAM_BLUE }) {
  return (
    <View style={styles.bar}>
      <View style={[StyleSheet.absoluteFill, styles.barTrack, { backgroundColor: color }]} />
      {value > 0 ? <View style={[styles.barFill, { width: 16 * value, backgroundColor: color }]} /> : null}
    </View>
  );
}

function ExamMark({ exam, onCream }) {
  const color = onCream ? EXAM_ON_CREAM : EXAM_BLUE;
  const s = exam?.status;
  if (exam?.kind === 'sim' && (s === 'future' || s === 'today')) return <Ionicons name="stopwatch" size={10} color={color} />;
  if (s === 'excused') return <Ionicons name="bandage" size={9} color={color} />;
  if (s === 'done') return <ExamBar value={1} color={color} />;
  if (s === 'partial') return <ExamBar value={0.5} color={color} />;
  if (s === 'missed') return <ExamBar value={0} color={color} />;
  return null;
}

export default function DayCell({ day, status, isToday, planIcon, recovery, inBand, onPress, label, exam }) {
  const done = status === 'done';
  const madeup = status === 'madeup' || status === 'saved'; // הצלת רצף — אותו סימן כמו השלמה
  const missed = status === 'missed';
  const filled = !isToday && !inBand && (done || madeup);
  const d = useSharedValue(filled ? 1 : 0);
  const s = useSharedValue(1);

  useEffect(() => {
    d.value = withTiming(filled ? 1 : 0, { duration: duration.toggle, easing: ease.out, ...keep });
  }, [filled]);

  const tile = useAnimatedStyle(() => ({
    backgroundColor: isToday ? colors.ink : interpolateColor(d.value, [0, 1], [CLEAR, TILE]),
    transform: [{ scale: s.value }],
  }), [isToday]);
  const press = (v) => { s.value = withTiming(v, { duration: duration.press, easing: ease.out }); };

  const strong = done || madeup || isToday || inBand;
  const numColor = isToday ? colors.bgDeep : strong ? colors.ink : missed ? colors.ink2 : colors.ink3;
  const accent = isToday ? colors.bgDeep : colors.gold;
  const icon = inBand && !isToday ? null
    : madeup ? ['refresh', accent]
    : missed ? ['close', colors.red]
    : status === 'excused' ? ['bandage-outline', isToday ? accent : colors.ink3]
    : recovery ? ['leaf-outline', isToday ? accent : colors.ink2]
    : done ? [isToday ? 'checkmark-circle' : planIcon || 'checkmark', accent]
    : planIcon ? [planIcon, isToday ? accent : colors.ink4]
    : null;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => press(0.94)}
      onPressOut={() => press(1)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.wrap}
    >
      <Animated.View style={[styles.tile, tile]}>
        <Animated.Text style={[styles.num, strong && styles.bold, { color: numColor }]} allowFontScaling={false}>
          {ltr(day)}
        </Animated.Text>
        <View style={styles.iconRow}>
          {icon ? <Ionicons name={icon[0]} size={14} color={icon[1]} /> : null}
        </View>
        <View style={styles.examRow}><ExamMark exam={exam} onCream={isToday} /></View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 2 },
  tile: { height: TILE_H, borderRadius: 14, alignItems: 'center', paddingTop: 5 },
  num: {
    fontFamily: type.family.medium, fontSize: 17, lineHeight: 21, textAlign: 'center',
    includeFontPadding: false, ...type.tabular,
  },
  bold: { fontFamily: type.family.bold },
  iconRow: { height: 15, marginTop: 1, alignItems: 'center', justifyContent: 'center' },
  examRow: { height: 10, alignItems: 'center', justifyContent: 'center' },
  bar: { width: 16, height: 3, borderRadius: 2, overflow: 'hidden' },
  barTrack: { opacity: 0.28 },
  barFill: { position: 'absolute', top: 0, bottom: 0, start: 0, borderRadius: 2 },
});
