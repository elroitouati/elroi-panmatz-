import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, Platform, useWindowDimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, useReducedMotion } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Moment from './Moment';
import { useX, Btn, ON_FLOW, font, useKeys } from '../ui';
import { ease, keep } from '../../design/tokens';
import { haptic } from '../../design/haptics';
import { ltr } from '../../design/rtl';

// ============================================================================
//  מסך סיום מלא (סימולציה / כל משימות היום). רגע נדיר — לכן מותר לו לקחת מקום.
//  לא חוסם: לחיצה בכל מקום, או Enter, סוגרת מיד. burst = הרגע (ms) שבו האור
//  פורץ באנימציה; הרטט והטקסט מתוזמנים אליו.
// ============================================================================
const WEB_DIR = Platform.OS === 'web' ? { dir: 'rtl' } : {};

export default function Finale({ visible, onClose, source, burst, title, body, stats = [], button = 'המשך' }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { c } = useX();
  const k = c.dark
    ? { base: '#0A101B', stops: ['#1F385F', '#12213A', '#0A101B'], ink: ON_FLOW.ink, dim: ON_FLOW.dim }
    : { base: c.paper, stops: ['#FFFFFF', '#FAF7EF', '#EFE9DA'], ink: c.ink, dim: c.slate };
  const reduced = useReducedMotion();
  const at = reduced ? 0 : burst;
  const bg = useSharedValue(0);
  const opened = useRef(0);

  useEffect(() => {
    if (!visible) return undefined;
    opened.current = Date.now();
    bg.value = 0; bg.value = withTiming(1, { duration: 220, easing: ease.out, ...keep });
    const h = setTimeout(() => haptic.success(), at);
    return () => clearTimeout(h);
  }, [visible]);
  const bgStyle = useAnimatedStyle(() => ({ opacity: bg.value }));
  // לחיצה שנשארה מהמסך הקודם לא סוגרת בטעות
  const close = () => { if (Date.now() - opened.current > 350) onClose(); };
  useKeys((key) => { if (visible && key === 'Enter') { close(); return true; } return false; });

  if (!visible) return null;
  const size = Math.min(width * 1.42, height * 0.62, 620);

  return (
    <Modal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: k.base }, bgStyle]} {...WEB_DIR} accessibilityViewIsModal>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="finaleBg" cx="50%" cy="34%" rx="95%" ry="62%">
              <Stop offset="0" stopColor={k.stops[0]} /><Stop offset="0.5" stopColor={k.stops[1]} /><Stop offset="1" stopColor={k.stops[2]} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#finaleBg)" />
        </Svg>
        <Pressable style={styles.fill} onPress={close} accessibilityLabel="דילוג">
          <View style={[styles.stage, { paddingTop: insets.top + 8 }]}>
            <Moment source={source} size={size} style={{ marginBottom: -size * 0.1 }} />
          </View>
          <View style={[styles.copy, { paddingBottom: insets.bottom + 24 }]}>
            <Rise delay={at + 330}><Text style={[styles.title, { color: k.ink }]} accessibilityRole="header">{title}</Text></Rise>
            {body ? <Rise delay={at + 440}><Text style={[styles.body, { color: k.dim }]}>{body}</Text></Rise> : null}
            {stats.length ? (
              <Rise delay={at + 580}>
                <View style={styles.stats}>
                  {stats.map((s) => (
                    <View key={s.label} style={styles.stat} accessible accessibilityLabel={`${s.label}: ${s.value}`}>
                      <Text style={[styles.big, { color: k.ink }]}>{ltr(s.value)}</Text>
                      <Text style={[styles.label, { color: k.dim }]}>{s.label}</Text>
                    </View>
                  ))}
                </View>
              </Rise>
            ) : null}
            <Rise delay={at + 760} style={styles.cta}><Btn variant={c.dark ? 'flow' : 'primary'} label={button} onPress={close} /></Rise>
          </View>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

// עלייה עדינה של תוכן שנכנס. בהפחתת תנועה — עמעום בלבד.
export function Rise({ delay = 0, distance = 16, duration = 300, children, style }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withDelay(delay, withTiming(1, { duration, easing: ease.out, ...keep }), keep.reduceMotion); }, []);
  const st = useAnimatedStyle(() => ({ opacity: p.value, transform: reduced ? [] : [{ translateY: (1 - p.value) * distance }] }));
  return <Animated.View style={[style, st]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  copy: { paddingHorizontal: 24, width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: { fontFamily: font.h, fontSize: 32, lineHeight: 40, textAlign: 'center' },
  body: { fontFamily: font.r, fontSize: 17, lineHeight: 26, textAlign: 'center', marginTop: 6 },
  stats: { flexDirection: 'row', justifyContent: 'center', gap: 34, marginTop: 24 },
  stat: { alignItems: 'center' },
  big: { fontFamily: font.h, fontSize: 26, lineHeight: 32, fontVariant: ['tabular-nums'] },
  label: { fontFamily: font.m, fontSize: 15, lineHeight: 20 },
  cta: { marginTop: 30 },
});
