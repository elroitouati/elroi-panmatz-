// ============================================================================
//  עולם המבחן — "חצות וזהב". בהיר כברירת מחדל, כהה לבחירה.
//  ניטרלים: נייר שנהב חם וכחול לילה עמוק. צבע מבטא אחד — זהב (אותו זהב של
//  עולם הכושר), רק להתקדמות, השלמה והפעולה הראשית על רקע כהה.
//  ניגודיות: ink/slate לטקסט (7:1 / 6:1), steel רק לאייקונים וטקסט גדול,
//  accentInk לטקסט זהוב על רקע בהיר (4.6:1). אדום וירוק — רק נכון/טעות.
// ============================================================================
import { useColorScheme, Platform, StyleSheet } from 'react-native';

const HAIR = StyleSheet.hairlineWidth;

// כרטיס: לבן על שנהב, קו דק וצל רך (בכהה: גוון משטח וקו בלבד — צל לא נראה)
const cardLight = {
  backgroundColor: '#FFFFFF', borderRadius: 22, borderWidth: HAIR, borderColor: 'rgba(14,22,38,0.08)',
  ...Platform.select({
    android: { elevation: 2 },
    default: { shadowColor: '#0E1626', shadowOpacity: 0.07, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } },
  }),
};
const cardDark = { backgroundColor: '#141D2E', borderRadius: 22, borderWidth: 1, borderColor: 'rgba(242,241,236,0.08)' };

export const LIGHT = {
  dark: false,
  paper: '#F5F3EE', surface: '#FFFFFF', ink: '#0E1626', deep: '#13233B', steel: '#7A879C', slate: '#4A5568', mist: '#E4E1D9',
  line: 'rgba(14,22,38,0.08)', ring: '#C3BFB4',
  accent: '#D9A62A', accentSoft: 'rgba(217,166,42,0.16)', accentInk: '#8A6410', onAccent: '#1B1505',
  ok: '#1F7A55', okSoft: 'rgba(31,122,85,0.11)', bad: '#B23B33', badSoft: 'rgba(178,59,51,0.10)', deepSoft: 'rgba(19,35,59,0.06)', segOn: '#FFFFFF',
  onDeep: '#F7F5EF', glass: 'rgba(245,243,238,0.88)', scrim: 'rgba(8,13,24,0.52)', pressed: '#EFECE5', shadow: '#0E1626',
  card: cardLight,
};

export const DARK = {
  dark: true,
  paper: '#0A101B', surface: '#141D2E', ink: '#F2F1EC', deep: '#E9E5D8', steel: '#8A97AD', slate: '#B9C2D0', mist: '#263247',
  line: 'rgba(242,241,236,0.08)', ring: '#46546B',
  accent: '#EBC25A', accentSoft: 'rgba(235,194,90,0.16)', accentInk: '#EBC25A', onAccent: '#1B1505',
  ok: '#5BC594', okSoft: 'rgba(91,197,148,0.14)', bad: '#EE8A80', badSoft: 'rgba(238,138,128,0.13)', deepSoft: 'rgba(233,229,216,0.07)', segOn: '#33425B',
  onDeep: '#0A101B', glass: 'rgba(10,16,27,0.88)', scrim: 'rgba(0,0,0,0.6)', pressed: '#1B2638', shadow: '#000000',
  card: cardDark,
};

// על הרקע הזורם (כחול לילה) — טקסט שנהב, והכפתור הראשי בזהב
export const ON_FLOW = {
  ink: '#F7F4EA', dim: 'rgba(247,244,234,0.74)', faint: 'rgba(247,244,234,0.14)', line: 'rgba(247,244,234,0.32)',
  btnBg: '#EBC25A', btnFg: '#14213A', accent: '#EBC25A', track: 'rgba(247,244,234,0.18)',
};

export function useExamColors(pref) {
  const sys = useColorScheme();
  const dark = pref === 'dark' || (pref === 'system' && sys === 'dark');
  return dark ? DARK : LIGHT;
}

// טיפוגרפיה: קפיצות ברורות בגודל ובמשקל (בעברית אין אותיות גדולות להיררכיה).
// המינימום 15 (בקשה מפורשת). ריווח אותיות 0.
const F = { r: 'Heebo_400Regular', m: 'Heebo_500Medium', b: 'Heebo_700Bold', h: 'Heebo_900Black' };
export const font = F;
export function textStyles(c, start) {
  const t = (size, lh, family, color = c.ink) => ({ fontSize: size, lineHeight: lh, fontFamily: family, color, textAlign: start, letterSpacing: 0, includeFontPadding: false });
  return {
    over: t(15, 20, F.m, c.slate),
    title: t(34, 40, F.h),
    h2: t(15, 20, F.b, c.slate),
    h3: t(26, 32, F.h),
    lead: t(19, 28, F.r),
    body: t(17, 26, F.r),
    bodyDim: t(17, 26, F.r, c.slate),
    strong: t(18, 24, F.b),
    sub: t(15, 21, F.r, c.slate),
    num: { ...t(26, 30, F.h, c.deep), fontVariant: ['tabular-nums'] },
  };
}
