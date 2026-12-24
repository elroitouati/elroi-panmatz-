// נקודת כניסה אחת: makeQuestion({ topic, sub, seed, ref, v }) → שאלה שלמה.
// אותו seed = אותה שאלה בדיוק (חזרה ממחברת הטעויות, סימולציה שנשמרה).
//
// גרסאות: v2 = המחוללים הקשים בפורמט של תיל (ברירת המחדל לכל שאלה חדשה).
// v1 = המחוללים הקודמים — רק כדי ששאלה ישנה (טעות שנשמרה, מבחן קודם) תיבנה
// מחדש בדיוק כמו שהייתה. שאלה ישנה מזוהה לפי המזהה שלה (בלי ‎":v2"‎ בסוף).
import { seriesQuestion } from './series';
import { arithmeticQuestion } from './arithmetic';
import { chartsQuestion } from './charts';
import { figuresQuestion } from './figures';
import { logicQuestion } from './logic';
import { logicQuestion as logic2 } from './v2/logic';
import { technicalQuestion } from './technical';
import { seriesQuestion as series1 } from './v1/series';
import { arithmeticQuestion as arithmetic1 } from './v1/arithmetic';
import { chartsQuestion as charts1 } from './v1/charts';
import { figuresQuestion as figures1 } from './v1/figures';
import { logicQuestion as logic1 } from './v1/logic';
import { technicalQuestion as technical1 } from './v1/technical';
import { vocabQuestion } from './vocab';
import { analogiesQuestion } from './analogies';
import { englishQuestion } from './english';

export const GEN_VERSION = 4;

const GEN = {
  3: null, // = גרסה 2, חוץ מהיגיון ברמת המבחן (למטה)
  2: {
    vocab: (s, sub, ref) => vocabQuestion(s, sub, ref, true),
    analogies: (s, sub, ref) => analogiesQuestion(s, sub, ref),
    series: (s, sub) => seriesQuestion(s, sub),
    arithmetic: (s, sub) => arithmeticQuestion(s, sub),
    figures: (s, sub) => figuresQuestion(s, sub),
    logic: (s, sub) => logic2(s, sub),
    technical: (s, sub, ref) => technicalQuestion(s, sub, ref),
    charts: (s, sub) => chartsQuestion(s, sub),
  },
  1: {
    vocab: (s, sub, ref) => vocabQuestion(s, sub, ref),
    analogies: (s, sub, ref) => analogiesQuestion(s, sub, ref),
    series: (s, sub) => series1(s, sub),
    arithmetic: (s, sub) => arithmetic1(s, sub),
    figures: (s, sub) => figures1(s, sub),
    logic: (s, sub) => logic1(s, sub),
    technical: (s, sub, ref) => technical1(s, sub, ref),
    charts: (s, sub) => charts1(s, sub),
  },
};
// גרסה 3: שאלות ההיגיון ירדו לרמת המבחן של תיל (4–5 פריטים, 2–4 רמזים). שאר הנושאים — כמו גרסה 2.
GEN[3] = { ...GEN[2], logic: (s, sub) => logicQuestion(s, sub) };

// במחולל הראשון חלק מהמסיחים יצאו עם הרבה ספרות אחרי הנקודה (13.3333…) — מעגלים לספרה אחת
function tidy(q) {
  const options = q.options.map((o) => (typeof o === 'string' ? o.replace(/\d+\.\d{2,}/g, (m) => String(Math.round(Number(m) * 10) / 10)) : o));
  return new Set(options).size === options.length ? { ...q, options } : q;
}

// גרסה 4: רמה מסתגלת לכל נושא (lv). 1 = רמת המבחן, 2 = קצת מעל, 3 = מאתגר.
// אף פעם לא מתחת לרמת המבחן. רמה 1 בנויה ברובה על המחוללים הראשונים (שתואמים לדוגמאות של תיל).
GEN[4] = {
  vocab: (s, sub, ref, lv) => vocabQuestion(s, sub, ref, lv >= 2),
  analogies: (s, sub, ref) => analogiesQuestion(s, sub, ref),
  series: (s, sub, ref, lv) => seriesQuestion(s, sub, lv),
  arithmetic: (s, sub, ref, lv) => (lv === 1 ? arithmetic1(s, sub) : arithmeticQuestion(s, sub, lv)),
  figures: (s, sub, ref, lv) => {
    if (lv === 3) return figuresQuestion(s, sub);
    // רמה 2: חיבור/ביטול — בגרסה הקשה (שורה או טור); שאר החוקים — כמו במבחן.
    // תת־הנושא נקבע קודם (גם כשלא נבחר מראש), כדי שהשחזור ייתן בדיוק אותה שאלה.
    const q1 = figures1(s, sub);
    return lv === 2 && (q1.sub === 'union' || q1.sub === 'xor') ? figuresQuestion(s, q1.sub) : q1;
  },
  logic: (s, sub, ref, lv) => logicQuestion(s, sub, lv),
  technical: (s, sub, ref, lv) => (lv === 1 ? tidy(technical1(s, sub, ref)) : technicalQuestion(s, sub, ref)),
  charts: (s, sub, ref, lv) => (lv === 1 ? charts1(s, sub) : chartsQuestion(s, sub)),
  // אנגלית: פריטים מהבנק (רמות 1–4)
  english: (s, sub, ref, lv) => englishQuestion(s, sub, ref, lv),
};
export const LEVELS = [null, 'רמת המבחן', 'מעל המבחן', 'מאתגר'];

// גרסת השאלה: מפורשת (v), או לפי המזהה השמור (‎:vN‎ בסוף; בלי סיומת = גרסה 1), או החדשה
export function versionOf(it) {
  if (it.v) return it.v;
  if (it.qid) { const m = /:v(\d+)(?::L\d)?$/.exec(it.qid); return m ? Number(m[1]) : 1; }
  return GEN_VERSION;
}

// ref = מזהה פריט קבוע (מילה / אנלוגיה / שאלה טכנית) כשרוצים בדיוק אותו פריט
// רמת השאלה (גרסה 4): מפורשת (lv) או מהמזהה השמור (‎:L2‎ בסוף)
export function levelOf(it) {
  if (it.lv) return it.lv;
  const m = it.qid && /:L(\d)$/.exec(it.qid);
  return m ? Number(m[1]) : 1;
}

// תרשים קריא: כל ערך יושב על קו רשת, ויש מקום למספר ליד כל קו.
export const MAX_GRID_ROWS = 13;
export function readableChart(chart) {
  const all = chart.values.flat();
  return all.every((v) => v % chart.step === 0) && Math.max(...all) / chart.step + 1 <= MAX_GRID_ROWS;
}
// לכל שאלה חדשה לפני שמציגים אותה. מחולל "שינוי באחוזים" ברמת המבחן מזיז לפעמים ערך אל מחוץ לרשת
// (30→15 ברשת של 10), ואז אי אפשר לקרוא אותו. מדלגים לזרע הבא במקום לשנות את המחולל — כך שאלה שמורה
// (עם qid) נבנית בדיוק כמו שהייתה, וגם גרסה ישנה של האפליקציה במכשיר אחר בונה את אותה שאלה.
export function freshItem(it) {
  if (it.topic !== 'charts' || it.qid) return it;
  let q = makeQuestion(it);
  if (readableChart(q.chart)) return it;
  const sub = q.sub; // תת־הנושא שנבחר נשמר, כדי שהתמהיל לא ישתנה
  let seed = it.seed >>> 0;
  for (let k = 0; k < 300 && !readableChart(q.chart); k++) { seed = (seed + 0x9e3779b1) >>> 0; q = makeQuestion({ ...it, sub, seed }); }
  return { ...it, sub, seed };
}

export function makeQuestion(it) {
  const { topic, sub, seed, ref } = it;
  const v = versionOf(it);
  const en = topic === 'english';
  const lv = v >= 4 ? Math.min(en ? 4 : 3, Math.max(1, levelOf(it))) : null;
  const q = (en ? GEN[4] : GEN[v])[topic](seed >>> 0, sub, ref, lv);
  q.ref = ref || (en ? q.ref : null) || q.wordId || q.itemId || null;
  q.v = v;
  // המזהה נבנה מהערכים שנבחרו בפועל — זהה בין יצירה ראשונה לשחזור
  q.lv = lv;
  q.id = `${topic}:${q.sub}:${seed >>> 0}:${q.ref || ''}${v >= 2 ? `:v${v}` : ''}${lv ? `:L${lv}` : ''}`;
  return q;
}
