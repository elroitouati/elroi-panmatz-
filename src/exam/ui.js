import React, { useMemo, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedStyle, useAnimatedProps, withTiming, useSharedValue } from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';
import Press from '../components/Press';
import Moment from './components/Moment';
import taskCheck from '../../assets/anim/task-check.json';
import { dir, ltr } from '../design/rtl';
import { ease, keep } from '../design/tokens';
import { useExam } from './ExamContext';
import { useExamColors, textStyles, ON_FLOW, font } from './theme';

// ============================================================================
//  אבני הבניין של עולם המבחן ("חצות וזהב"). כרטיסים לבנים בקו דק וצל רך על
//  רקע שנהב, פינות 22. הכפתור הראשי — כחול לילה; על הרקע הזורם — זהב.
//  זהב = הצבע המבטא היחיד: התקדמות, השלמה, הפעולה הראשית בגיבור.
// ============================================================================

export function useX() {
  const ex = useExam();
  const c = useExamColors(ex?.state?.settings?.theme || 'light');
  return useMemo(() => ({ c, t: textStyles(c, dir.start), s: makeShared(c) }), [c]);
}

function makeShared(c) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: c.paper },
    card: { ...c.card, padding: 18 },
    row: { flexDirection: 'row', alignItems: 'center' },
    hair: { height: StyleSheet.hairlineWidth, backgroundColor: c.mist },
  });
}

export function Btn({ label, onPress, variant = 'primary', icon, disabled, sub, style, wrapStyle }) {
  const { c } = useX();
  const v = {
    primary: { bg: c.deep, fg: c.onDeep, border: c.deep },
    line: { bg: c.surface, fg: c.ink, border: c.mist },
    flow: { bg: ON_FLOW.btnBg, fg: ON_FLOW.btnFg, border: ON_FLOW.btnBg },
    flowLine: { bg: 'transparent', fg: ON_FLOW.ink, border: ON_FLOW.line },
    accent: { bg: c.accent, fg: c.onAccent, border: c.accent },
    ok: { bg: c.okSoft, fg: c.ok, border: 'transparent' },
    bad: { bg: c.badSoft, fg: c.bad, border: 'transparent' },
  }[variant];
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityLabel={label} wrapStyle={wrapStyle}
      style={[{ minHeight: 56, borderRadius: 16, backgroundColor: v.bg, borderWidth: 1, borderColor: v.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 8, opacity: disabled ? 0.32 : 1 },
        variant === 'primary' && !c.dark && !disabled ? BTN_SHADOW : null, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {icon ? <Ionicons name={icon} size={20} color={v.fg} /> : null}
        <Text style={{ fontFamily: font.b, fontSize: 18, lineHeight: 24, color: v.fg, textAlign: 'center' }} numberOfLines={1}>{label}</Text>
      </View>
      {sub ? <Text style={{ fontFamily: font.m, fontSize: 15, lineHeight: 20, color: v.fg, opacity: 0.75, textAlign: 'center' }} numberOfLines={1}>{sub}</Text> : null}
    </Press>
  );
}

// צל עדין לכפתור הראשי (בהיר בלבד)
const BTN_SHADOW = Platform.select({
  android: { elevation: 3 },
  default: { shadowColor: '#0E1626', shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
});

export function Pill({ label, icon, onPress, active, style }) {
  const { c } = useX();
  return (
    <Press onPress={onPress} accessibilityLabel={label} scaleTo={0.96}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1,
        borderColor: active ? c.deep : c.line, backgroundColor: active ? c.deep : c.surface }, style]}>
      {icon ? <Ionicons name={icon} size={18} color={active ? c.onDeep : c.deep} /> : null}
      {label ? <Text style={{ fontFamily: font.b, fontSize: 15, color: active ? c.onDeep : c.deep }}>{label}</Text> : null}
    </Press>
  );
}

export function IconCircle({ icon, onPress, label, size = 44 }) {
  const { c } = useX();
  return (
    <Press onPress={onPress} accessibilityLabel={label} scaleTo={0.94} hitSlop={6}
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={22} color={c.ink} />
    </Press>
  );
}

export function Tile({ icon, title, sub, big, onPress, children }) {
  const { c, t } = useX();
  return (
    <Press onPress={onPress} accessibilityLabel={title} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, ...c.card, paddingVertical: 16, paddingHorizontal: 18 }}>
      {icon ? (
        <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.deepSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={23} color={c.deep} />
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={t.strong} numberOfLines={1}>{title}</Text>
        {sub ? <Text style={t.sub} numberOfLines={2}>{sub}</Text> : null}
        {children}
      </View>
      {big != null ? <Text style={t.num}>{big}</Text> : null}
      {onPress ? <Ionicons name="chevron-back" size={20} color={c.steel} /> : null}
    </Press>
  );
}

export function Bar({ value, color, track, height = 8 }) {
  const { c } = useX();
  const w = useSharedValue(0);
  React.useEffect(() => { w.value = withTiming(Math.max(0, Math.min(1, value)), { duration: 300, easing: ease.inOut, ...keep }); }, [value]);
  const st = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={{ height, borderRadius: 99, backgroundColor: track || c.mist, overflow: 'hidden' }}>
      <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, start: 0, borderRadius: 99, backgroundColor: color || c.deep }, st]} />
    </View>
  );
}

// הרמה הנוכחית: מדרגות עולות (מלאות עד הרמה שלך) ושם הרמה. לא רק צבע — גם מספר המדרגות וגם מילה
export function LevelSteps({ level, max = 5, label, size = 'sm', stack }) {
  const { c, t } = useX();
  const h = size === 'lg' ? 20 : 13, w = size === 'lg' ? 9 : 6;
  return (
    <View style={stack ? { alignItems: 'flex-start', gap: 3 } : { flexDirection: 'row', alignItems: 'center', gap: size === 'lg' ? 10 : 7 }} accessible accessibilityLabel={`רמה ${level} מתוך ${max}: ${label}`}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: h }}>
        {Array.from({ length: max }, (_, i) => (
          <View key={i} style={{ width: w, height: Math.round(h * (0.4 + (0.6 * (i + 1)) / max)), borderRadius: 2.5, backgroundColor: i < level ? c.accent : c.mist }} />
        ))}
      </View>
      <Text style={size === 'lg' ? t.strong : [t.sub, { fontSize: 15 }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

export function MiniRing({ value, size = 42, stroke = 4 }) {
  const { c } = useX();
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.mist} strokeWidth={stroke} fill="none" />
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={value >= 0.8 ? c.ok : c.accent} strokeWidth={stroke} fill="none" strokeLinecap="round"
        strokeDasharray={`${C} ${C}`} strokeDashoffset={C * (1 - Math.max(0, Math.min(1, value)))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </Svg>
  );
}

export function SectionTitle({ children, style }) {
  const { t } = useX();
  return <Text style={[t.h2, { marginTop: 30, marginBottom: 12, marginHorizontal: 4 }, style]}>{children}</Text>;
}

// הסימון "מתפוצץ" רק כשהמשימה הושלמה עכשיו — לא בטעינת המסך. אם זה קרה כשהמסך היה מאחור
// (חזרה מתרגול), הוא מחכה עד שהמסך שוב מול העיניים.
export function CheckDot({ done, onFlow }) {
  const { c } = useX();
  const focused = useIsFocused();
  const [shown, setShown] = useState(done);
  const [burst, setBurst] = useState(false);
  useEffect(() => {
    if (!focused || done === shown) return;
    setBurst(done); setShown(done);
  }, [focused, done, shown]);
  // הושלם = זהב (הצבע המבטא), עם וי כהה
  const fill = onFlow ? ON_FLOW.accent : c.accent;
  if (shown && burst) return <View style={{ width: 28, height: 28 }}><Moment source={taskCheck} size={60} style={{ position: 'absolute', top: -16, start: -16 }} /></View>;
  return (
    <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: shown ? fill : onFlow ? ON_FLOW.line : c.ring, backgroundColor: shown ? fill : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
      {shown ? <Ionicons name="checkmark" size={17} color={c.onAccent} /> : null}
    </View>
  );
}

// טבעת התקדמות בגיבור (על הרקע הזורם): זהב על מסלול שקוף, ומספר במרכז
const ACircle = Animated.createAnimatedComponent(Circle);
export function HeroRing({ value, size = 92, stroke = 8, label, sub }) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  const p = useSharedValue(0);
  useEffect(() => { p.value = withTiming(v, { duration: 420, easing: ease.inOut, ...keep }); }, [v]);
  const ring = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - p.value), strokeOpacity: p.value > 0.002 ? 1 : 0 }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={ON_FLOW.track} strokeWidth={stroke} fill="none" />
        <ACircle cx={size / 2} cy={size / 2} r={r} stroke={ON_FLOW.accent} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${C} ${C}`} animatedProps={ring} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      {label != null ? <Text style={{ fontFamily: font.h, fontSize: Math.round(size * 0.26), lineHeight: Math.round(size * 0.31), color: ON_FLOW.ink, fontVariant: ['tabular-nums'] }}>{ltr(label)}</Text> : null}
      {sub ? <Text style={{ fontFamily: font.m, fontSize: 13, lineHeight: 16, color: ON_FLOW.dim }}>{sub}</Text> : null}
    </View>
  );
}

export { ON_FLOW, font };

// ---------------------------------------------------------------------------
//  גרסת המחשב
// ---------------------------------------------------------------------------
export const WEB = Platform.OS === 'web';
export const MAX_W = 820;

// רוחב התוכן בפועל (בדפדפן העמוד מוגבל ל-820 ובמרכז)
export function useContentWidth() {
  const { width } = useWindowDimensions();
  return Math.min(width, MAX_W);
}

// קיצורי מקלדת (רק בדפדפן). handler(key, event) — מחזיר true אם טופל.
export function useKeys(handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!WEB || typeof document === 'undefined') return undefined;
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (ref.current(e.key, e)) e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
}

export function Kbd({ k }) {
  const { c } = useX();
  if (!WEB) return null;
  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 1 }}>
      <Text style={{ fontFamily: font.m, fontSize: 13, color: c.steel }}>{k}</Text>
    </View>
  );
}
