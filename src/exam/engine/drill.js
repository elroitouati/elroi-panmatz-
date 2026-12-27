// ============================================================================
//  שורות המעקב (claude:) כתרגול אמיתי: מזהים מהשורה את הנושא, את סוגי השאלות ואת האורך,
//  ולחיצה עליה פותחת תרגול של בדיוק זה. סיום התרגול מסמן את השורה.
//  השורות נכתבות בטקסט חופשי, ולכן הזיהוי לפי המזהה (series-mixed) ולפי מילים בכותרת וביעד.
//  שורה שאי אפשר לתרגל באפליקציה (מבחן חיצוני, השלמה) מחזירה null ונשארת לסימון.
// ============================================================================
import { TOPIC, TOPICS, TIME_BUDGET, subName } from '../topics';

const WORDS_EN = [
  [/הווה מושלם/, 'gPerf'], [/הווה(?! מושלם)/, 'gPres'], [/עבר מתמשך/, 'gPastCont'], [/עבר פשוט|חריגים/, 'gPast'], [/עתיד|תנאי ראשון/, 'gFut'],
  [/השווא/, 'gComp'], [/מילות יחס|יחסות/, 'gPrep'], [/יידוע|a\/an|כמויות/, 'gArt'], [/קישור/, 'gConn'], [/זיקה/, 'gRel'], [/מודאל/, 'gModal'],
  [/סביל|תנאי שני/, 'gPass'], [/בחירת מיל/, 'gWord'], [/רעיון מרכזי/, 'rMain'], [/פרט/, 'rDetail'], [/הסקה/, 'rInfer'], [/מטרת? הקטע|מטרה/, 'rPurpose'], [/מילים בהקשר/, 'ctx'],
];
const WORDS = [
  [/יחס|פרופורציה/, 'arithmetic', 'ratio'], [/אחוזים/, 'arithmetic', 'percent'], [/תנועה על המסגרת/, 'figures', 'count'], [/תנועה|מהירות/, 'arithmetic', 'motion'],
  [/הספק/, 'arithmetic', 'work'], [/ממוצע/, 'arithmetic', 'average'], [/שברים/, 'arithmetic', 'fractions'],
  [/xor|ביטול/i, 'figures', 'xor'], [/סיבוב/, 'figures', 'rotate'], [/שלוש תכונות/, 'figures', 'shade'], [/צורות/, 'figures', null],
  [/חייב|בהכרח/, 'logic', 'must'], [/סידור/, 'logic', 'order'], [/טבלת|התאמה/, 'logic', 'match'], [/היגיון|לוגיקה/, 'logic', null],
  [/גלגלי שיניים/, 'technical', 'gears'], [/גלגלות/, 'technical', 'pulleys'], [/מנופים|מנוף/, 'technical', 'levers'], [/עקרונות/, 'technical', 'concepts'], [/טכני/, 'technical', null],
  [/מתחלפות|שני חוקים|מעורבות/, 'series', 'mixed'], [/לסירוגין/, 'series', 'alt'], [/סכום קודמים/, 'series', 'fib'], [/ריבועים|חזקות/, 'series', 'powers'],
  [/הפרשים של/, 'series', 'diff2'], [/הפרשים במחזור/, 'series', 'add'], [/הכפלה/, 'series', 'mul'], [/סדרות/, 'series', null],
  [/קריאת ערך/, 'charts', 'read'], [/תרשים|תרשימים|גרפים/, 'charts', null], [/אנלוגי/, 'analogies', null], [/אוצר מילים/, 'vocab', null],
];
const EN_GRAMMAR = ['gPres', 'gPast', 'gPastCont', 'gPerf', 'gFut', 'gComp', 'gPrep', 'gArt', 'gConn', 'gRel', 'gModal', 'gPass', 'gWord'];
const EN_READING = ['rDetail', 'rInfer', 'rMain', 'rPurpose'];
const uniq = (l) => [...new Set(l)];

export function drillFor(row) {
  const id = String(row?.goal_id || '').replace(/^claude:/, ''), tokens = id.split(/[-_:]/), title = String(row?.title || ''), text = `${title} ${row?.target || ''}`;
  if (/^(makeup|sample|test)/.test(id) || /^השלמ|מבחן דוגמ/.test(title)) return null;
  let topic = null, subs = [], all = false;
  if (tokens[0] === 'en' || tokens.includes('english') || /אנגלית/.test(title)) {
    topic = 'english';
    subs = uniq(WORDS_EN.filter(([re]) => re.test(text)).map(([, s]) => s));
    if (!subs.length) { all = true; subs = tokens.includes('grammar') || /דקדוק/.test(text) ? EN_GRAMMAR : /קריאה|קטע/.test(text) ? EN_READING : []; }
  } else {
    const byId = TOPICS.find((t) => tokens.includes(t.id)), hit = [title, text].map((s) => WORDS.filter(([re]) => re.test(s))).find((l) => l.length);
    topic = byId?.id || hit?.[0][1] || TOPICS.find((t) => t.subs.some(([s]) => tokens.includes(s)))?.id || null;
    if (!topic) return null;
    const own = TOPIC[topic].subs.map(([s]) => s).filter((s) => tokens.includes(s));
    // קודם מה שהמזהה והכותרת אומרים. היעד (שיש בו גם נתונים על סוגים אחרים) רק אם אין שם כלום
    const from = (s) => WORDS.filter(([re, t, x]) => t === topic && x && re.test(s)).map(([, , x]) => x);
    subs = uniq([...own, ...from(title)]);
    if (!subs.length) subs = uniq(from(text));
  }
  const m = /(\d+)\s*דק/.exec(text), q = /^\s*(\d+) שאלות/.exec(row?.target || ''), minutes = Math.min(30, m ? Number(m[1]) : 10);
  // זמן לשאלה, ועוד כ־25 שניות לקרוא את ההסבר
  const sec = (topic === 'english' ? (subs.some((s) => EN_READING.includes(s)) ? 50 : 20) : TIME_BUDGET[topic]) + 25;
  const count = Math.max(5, Math.min(20, q ? Number(q[1]) : Math.round((minutes * 60) / sec)));
  const what = all || !subs.length ? (subs === EN_GRAMMAR ? 'דקדוק' : subs === EN_READING ? 'הבנת הנקרא' : TOPIC[topic].name) : subs.map((s) => subName(topic, s)).join(', ');
  return { topic, subs, count, minutes: q && !m ? Math.max(1, Math.round((count * sec) / 60)) : minutes, sub: `${count} שאלות · ${what}` };
}
