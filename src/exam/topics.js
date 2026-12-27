// שמונת הנושאים של מבחן תיל, תתי־הנושאים שלהם, ומשקל משוער במבחן.
// משקל = חלק השאלות המשוער (לפי הסימולציה: 180 שאלות). משמש למדד המוכנות.

export const TOPICS = [
  { id: 'vocab', name: 'אוצר מילים', short: 'מילים', icon: 'text', weight: 25,
    subs: [['tierA', 'מילים נפוצות'], ['tierB', 'מילים נדירות'], ['phrases', 'ביטויים'], ['tierC', 'מילים קשות']] },
  { id: 'analogies', name: 'אנלוגיות', short: 'אנלוגיות', icon: 'swap-horizontal', weight: 25,
    subs: [['tool', 'כלי ובעל מקצוע'], ['part', 'חלק ושלם'], ['cause', 'סיבה ותוצאה'], ['degree', 'דרגה ועוצמה'],
      ['opposite', 'ניגוד'], ['category', 'סוג וקבוצה'], ['function', 'תפקיד'], ['material', 'חומר ומוצר']] },
  { id: 'series', name: 'סדרות מספרים', short: 'סדרות', icon: 'trending-up', weight: 25,
    subs: [['add', 'הפרשים במחזור'], ['mul', 'הכפלה וחיבור'], ['alt', 'שתי סדרות לסירוגין'], ['fib', 'סכום קודמים'],
      ['diff2', 'הפרשים של הפרשים'], ['powers', 'ריבועים וחזקות'], ['mixed', 'פעולות מתחלפות']] },
  { id: 'arithmetic', name: 'שאלות חשבון', short: 'חשבון', icon: 'calculator', weight: 22,
    subs: [['fractions', 'שברים'], ['percent', 'אחוזים'], ['ratio', 'יחס'], ['motion', 'תנועה'], ['work', 'הספק'], ['average', 'ממוצע']] },
  { id: 'figures', name: 'סדרות צורות', short: 'צורות', icon: 'shapes', weight: 25,
    subs: [['rotate', 'סיבוב כפול'], ['union', 'חיבור'], ['xor', 'ביטול'], ['count', 'תנועה על המסגרת'], ['shade', 'שלוש תכונות']] },
  { id: 'logic', name: 'שאלות היגיון', short: 'היגיון', icon: 'git-network', weight: 20,
    subs: [['order', 'סידור בשורה'], ['match', 'טבלת התאמה'], ['must', 'מה בהכרח נכון']] },
  { id: 'technical', name: 'הבנה טכנית', short: 'טכנית', icon: 'cog', weight: 22,
    subs: [['gears', 'גלגלי שיניים'], ['levers', 'מנופים'], ['pulleys', 'גלגלות'], ['concepts', 'עקרונות פיזיקליים']] },
  { id: 'charts', name: 'הסקה מתרשים', short: 'תרשימים', icon: 'bar-chart', weight: 16,
    subs: [['read', 'קריאת ערך'], ['compare', 'השוואה'], ['change', 'שינוי ואחוזים']] },
];

// אנגלית — נושא תשיעי, נפרד: לא נכנס למוכנות הפסיכוטכני, לתרגול המעורב ולאבחון שלו.
export const EN_TOPIC = { id: 'english', name: 'אנגלית', short: 'אנגלית', icon: 'language', weight: 0,
  subs: [['gPres', 'הווה פשוט ומתמשך'], ['gPast', 'עבר פשוט וחריגים'], ['gPastCont', 'עבר מתמשך'], ['gPerf', 'הווה מושלם'],
    ['gFut', 'עתיד ותנאי ראשון'], ['gComp', 'השוואה'], ['gPrep', 'מילות יחס'], ['gArt', 'a/an/the וכמויות'],
    ['gConn', 'מילות קישור'], ['gRel', 'כינויי זיקה'], ['gModal', 'פעלים מודאליים'], ['gPass', 'סביל ותנאי שני'], ['gWord', 'בחירת מילה'],
    ['rMain', 'קריאה: רעיון מרכזי'], ['rDetail', 'קריאה: פרט'], ['rInfer', 'קריאה: הסקה'], ['rPurpose', 'קריאה: מטרה'],
    ['ctx', 'מילים בהקשר']] };
// ארבעה פרקים שמופיעים במבחני תיל ולא היו באפליקציה. נוספו אחרי מבחן הדוגמה של 25.12.
// כמו האנגלית: תרגול ומוכנות משלהם, ולכן המוכנות בשמונת הנושאים לא נפגעת מזה שהם חדשים. שלוש רמות.
export const X_TOPICS = [
  { id: 'hebrew', name: 'הבנת הנקרא בעברית', short: 'עברית', icon: 'reader', weight: 0, maxLv: 3,
    subs: [['hDetail', 'פרט בקטע'], ['hInfer', 'מסקנה מהקטע'], ['hMain', 'רעיון מרכזי'], ['hSame', 'ניסוח מחדש'], ['hFill', 'השלמת משפט']] },
  { id: 'speed', name: 'זריזות ודיוק', short: 'זריזות', icon: 'flash', weight: 0, maxLv: 3,
    subs: [['pair', 'השוואת שורות'], ['same', 'כמה שורות זהות'], ['code', 'קידוד'], ['find', 'ספירת סימן']] },
  { id: 'spatial', name: 'תפיסה מרחבית', short: 'מרחבית', icon: 'cube', weight: 0, maxLv: 3,
    subs: [['cubes', 'ספירת קוביות'], ['net', 'פריסת קובייה'], ['turn', 'סיבוב ותמונת ראי'], ['die', 'גלגול קובייה']] },
  { id: 'instr', name: 'הבנת הוראות', short: 'הוראות', icon: 'list', weight: 0, maxLv: 3,
    subs: [['count', 'ספירה ותנאי'], ['sort', 'סידור לפי הוראה'], ['path', 'מסלול על לוח'], ['rules', 'כללים וחריגים']] },
];
export const X_FROM = '2026-12-26'; // מתי הם נכנסים לתוכנית, לבדיקה השבועית ולסימולציה
// 27.12: אלרואי ביקש להוריד את ארבעת הנושאים הנוספים מהתוכנית היומית, מהבדיקה השבועית, מהסימולציה
// מהציון המשוער ומכל המסכים. ההגדרה שלהם נשארת כדי ששאלה ישנה תמיד תיפתח.
export const X_ON = false;
// נושאים עם מוכנות נפרדת — לא נספרים במוכנות, בקצב ובביטחון של שמונת הנושאים
export const SIDE = new Set([EN_TOPIC.id, ...X_TOPICS.map((t) => t.id)]);
export const ALL_TOPICS = [...TOPICS, ...X_TOPICS, EN_TOPIC];
// הנושאים שמוצגים במסך התרגול
export const SHOWN_TOPICS = X_ON ? ALL_TOPICS : [...TOPICS, EN_TOPIC];
export const TOPIC = Object.fromEntries(ALL_TOPICS.map((t) => [t.id, t]));
export const TOTAL_WEIGHT = TOPICS.reduce((s, t) => s + t.weight, 0);

// סוגים שמעל רמת המבחן: מתורגלים ונמדדים, אבל לא נכנסים לממוצע החוזק והמוכנות —
// אחרת הוספה של סוג חדש שעוד לא תורגל הייתה מורידה את המוכנות בלי סיבה.
export const EXTRA_SUBS = new Set(['tierC']);
// זמן יעד לשאלה (שניות) — לפי חלוקת הזמן בסימולציה
export const TIME_BUDGET = { vocab: 24, analogies: 29, series: 43, arithmetic: 82, figures: 72, logic: 105, technical: 60, charts: 86, english: 25, hebrew: 45, speed: 20, spatial: 40, instr: 45 };

export function subName(topicId, subId) {
  const t = TOPIC[topicId];
  const s = t && t.subs.find((x) => x[0] === subId);
  return s ? s[1] : '';
}

// מבנה הסימולציה המלאה — 180 שאלות, 180 דקות (הערכה; יעודכן כשיהיו פרטים רשמיים)
export const SIM_SECTIONS = [
  { topic: 'vocab', count: 25, minutes: 10 },
  { topic: 'analogies', count: 25, minutes: 12 },
  { topic: 'series', count: 25, minutes: 18 },
  { topic: 'arithmetic', count: 22, minutes: 30 },
  { topic: 'figures', count: 25, minutes: 30 },
  { topic: 'logic', count: 20, minutes: 35 },
  { topic: 'technical', count: 22, minutes: 22 },
  { topic: 'charts', count: 16, minutes: 23 },
];
// הסימולציה עם ארבעת הנושאים הנוספים (13 פרקים). לא בשימוש כל עוד X_ON כבוי; נשארת לנוסחת הציון הישנה.
export const SIM_SECTIONS_13 = [
  { topic: 'vocab', count: 20, minutes: 8 },
  { topic: 'analogies', count: 20, minutes: 10 },
  { topic: 'series', count: 20, minutes: 15 },
  { topic: 'arithmetic', count: 18, minutes: 25 },
  { topic: 'figures', count: 20, minutes: 24 },
  { topic: 'speed', count: 16, minutes: 5 },
  { topic: 'logic', count: 16, minutes: 28 },
  { topic: 'technical', count: 18, minutes: 18 },
  { topic: 'charts', count: 12, minutes: 17 },
  { topic: 'hebrew', count: 10, minutes: 10 },
  { topic: 'spatial', count: 10, minutes: 8 },
  { topic: 'instr', count: 8, minutes: 6 },
  { topic: 'english', count: 8, minutes: 6 },
];
// מ־X_FROM: שמונת הפרקים ופרק אנגלית קצר
const SIM_SECTIONS_9 = [...SIM_SECTIONS, { topic: 'english', count: 8, minutes: 6 }];
export const simSections = (day) => (day >= X_FROM ? (X_ON ? SIM_SECTIONS_13 : SIM_SECTIONS_9) : SIM_SECTIONS);
export const simSize = (day) => simSections(day).reduce((a, x) => a + x.count, 0);
