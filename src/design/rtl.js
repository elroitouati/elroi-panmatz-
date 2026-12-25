// ============================================================================
//  כיוון ובידוד דו-כיווני
//  האפליקציה נעולה RTL (I18nManager.forceRTL ב-App.js). הקובץ הזה הוא
//  נקודת ההחלטה היחידה לגבי כיוון — אין ערכי 'right'/'left' מפוזרים במסכים.
// ============================================================================

import { I18nManager, Platform } from 'react-native';

// יישור טקסט לוגי. RN לא תומך ב-textAlign: 'start', ולכן ממפים כאן פעם אחת.
// כשה-RTL פעיל, אנדרואיד מחליף left↔right (doLeftAndRightSwapInRTL):
// 'left' מתרנדר בצד ימין. בהרצה הראשונה, לפני שה-RTL נכנס לתוקף, אין החלפה.
const swap = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL !== false;
// בדפדפן (גרסת המחשב) הכיוון נקבע ב-dir="rtl" על השורש — RNW לא מכיר את
// I18nManager, אבל מסדר שורות ו-start/end לפי ה-dir. לכן שם תמיד RTL.
export const IS_RTL = Platform.OS === 'web' ? true : I18nManager.isRTL;

export const dir = {
  start: swap ? 'left' : 'right',   // תחילת השורה בעברית — תמיד ימין על המסך
  end: swap ? 'right' : 'left',     // סופה — תמיד שמאל על המסך
};

// ---------------------------------------------------------------------------
//  בידוד דו-כיווני
// ---------------------------------------------------------------------------
//  בלי בידוד, מספר או מחרוזת לטינית בתוך משפט עברי גוררים איתם את הפיסוק:
//  "יעד היום: 5 חז׳." עלול להתרנדר עם הנקודה בצד הלא נכון, ומספר טלפון
//  או שעה עלולים להתהפך. LRI (U+2066) פותח קטע LTR, PDI (U+2069) סוגר.

const LRI = '⁦';  // LEFT-TO-RIGHT ISOLATE
const FSI = '⁨';  // FIRST STRONG ISOLATE
const PDI = '⁩';  // POP DIRECTIONAL ISOLATE

// מספרים, שעות, תאריכים, אחוזים — תמיד LTR.
export function ltr(value) {
  if (value === null || value === undefined) return '';
  return LRI + String(value) + PDI;
}

// ביטויים מספריים בתוך טקסט עברי — רשימות ("‎+8, ‎+6", "70, 76") ותרגילים ("5×12 = 60",
// "4k : (8k+8) = 5:12", "1/3 + 1/6") — מבודדים כ־LTR, אחרת בכיוון מימין לשמאל הסדר שלהם
// מתהפך על המסך. ביטוי מתחיל בספרה (או סוגר/סימן) ונגמר בספרה, ולא כולל אותיות עבריות.
const EXPR = /\u200e?[-+\u2212]?[\d(][\d\s.,+\-\u2212\u00d7\u00f7=:/()kx%\u200e\u00b2\u00b3\u2026]*[\d)%\u00b2\u00b3]/g;
const HAS_OP = /\d\s*[,+\-\u2212\u00d7\u00f7=:/]\s*[\d(\u200ekx+\-\u2212]|[)k]\s*[+\-\u2212\u00d7=:]/;
export function isoNums(text) {
  if (!text) return text;
  return String(text).replace(EXPR, isoExpr);
}
// "רבעון 4: 15" או "2024: 45, 2025: 50" — תווית ואחריה ערך, לא יחס (5:12). אם מבודדים
// הכול יחד זה מוצג הפוך ("15 :4"), ולכן מפרידים בנקודתיים ומבודדים רק תרגילים של ממש.
function isoExpr(m) {
  const k = m.search(/[\d%)]:\s/);
  if (k >= 0) {
    const left = m.slice(0, k + 1);
    return `${/[+\u2212\u00d7\u00f7=/]/.test(left) ? LRI + left + PDI : left}:${isoNums(m.slice(k + 2))}`;
  }
  return HAS_OP.test(m) ? LRI + m + PDI : m;
}

// טקסט שכיוונו נקבע לפי התו החזק הראשון (שם קובץ, כתובת, שם באנגלית).
export function isolate(value) {
  if (value === null || value === undefined) return '';
  return FSI + String(value) + PDI;
}

// טקסט עברי שמתחיל במילה באנגלית ("yesterday = עבר פשוט") נקבע אוטומטית כמשמאל לימין והסדר מתהפך.
// סימן כיוון (RLM) בתחילת כל שורה שומר אותו מימין לשמאל. טקסט בלי עברית לא משתנה.
export const rtl = (text) => String(text).split('\n').map((l) => (/[א-ת]/.test(l) && /^[^א-ת]*[A-Za-z]/.test(l) ? `\u200F${l}` : l)).join('\n');
