// ============================================================================
//  "הסבר מורחב" לשאלה: מעבר להסבר הקצר של השאלה עצמה —
//  הכלל מהשיעור שמתאים לסוג השאלה, ושיטת העבודה של הנושא.
//  נבנה מתוך השיעורים (lessons.js), כך שאין תוכן כפול לתחזק.
// ============================================================================
import { LESSONS } from './lessons';

// סוג שאלה → כותרת השקופית בשיעור שמסבירה אותו
const RULE = {
  vocab: { tierA: 'משפט קודם, פירוש אחר כך', tierB: 'שורש המילה', phrases: 'משפט קודם, פירוש אחר כך', _: 'חיובי או שלילי?' },
  analogies: { degree: 'כשיש שתי תשובות טובות', category: 'סדר המילים חשוב', part: 'סדר המילים חשוב', _: 'משפט קשר' },
  series: { add: 'הפרשים משתנים', mul: 'הכפלה', alt: 'שתי סדרות שזורות', fib: 'סכום הקודמים וחזקות', diff2: 'הפרשים משתנים', powers: 'סכום הקודמים וחזקות', mixed: 'שתי סדרות שזורות', _: 'הפרש קבוע' },
  arithmetic: { percent: 'אחוזים — "מכמה?"', fractions: 'אחוזים — "מכמה?"', ratio: 'יחס = חלקים', motion: 'תנועה: דרך = מהירות × זמן', work: 'הספק: כמה בשעה', average: 'ממוצע = סכום ÷ מספר' },
  figures: { rotate: 'סיבוב — לפעמים כפול', union: 'חיבור', xor: 'ביטול', count: 'תנועה וספירה', shade: 'כל אחד פעם אחת' },
  logic: { order: 'סידור: מציירים מקומות', match: 'טבלת התאמה', must: '"בהכרח" מול "ייתכן"' },
  technical: { gears: 'גלגלי שיניים: כיוון', levers: 'מנוף', pulleys: 'גלגלות', concepts: 'לחץ, חום וציפה' },
  charts: { read: 'קודם הצירים', compare: 'ממוצע במבט', change: 'שינוי באחוזים' },
  english: { gPres: 'הרמז שבמשפט קובע את הזמן', gPast: 'הרמז שבמשפט קובע את הזמן', gPastCont: 'הרמז שבמשפט קובע את הזמן', gPerf: 'הרמז שבמשפט קובע את הזמן', gFut: 'הרמז שבמשפט קובע את הזמן',
    gModal: 'צורת הפועל אחרי מילות עזר', gPass: 'צורת הפועל אחרי מילות עזר', gComp: 'מילות יחס, השוואה וכמויות', gPrep: 'מילות יחס, השוואה וכמויות', gArt: 'מילות יחס, השוואה וכמויות',
    gConn: 'מילות קישור', gRel: 'מילות קישור', rMain: 'ארבעה סוגי שאלות קריאה', rDetail: 'ארבעה סוגי שאלות קריאה', rInfer: 'ארבעה סוגי שאלות קריאה', rPurpose: 'ארבעה סוגי שאלות קריאה', ctx: 'ארבעה סוגי שאלות קריאה' },
};
// בשאלות גלגלי שיניים על מהירות / סיבובים — השקופית של המהירות
const SPEED = /סיבוב|מהיר|שיניים/;

const textOf = (slide) => [...(slide.body || [])];

export function expandFor(q) {
  const slides = LESSONS[q?.topic] || [];
  if (!slides.length) return null;
  const map = RULE[q.topic] || {};
  let title = map[q.sub] || map._;
  if (q.topic === 'technical' && q.sub === 'gears' && SPEED.test(q.prompt || '') && /כמה/.test(q.prompt || '')) title = 'גלגלי שיניים: מהירות';
  const rule = slides.find((s) => s.title === title) || slides.find((s) => /^חוק/.test(s.tag));
  const method = slides.find((s) => s.tag === 'שיטה');
  return {
    rule: rule ? { title: rule.title, lines: textOf(rule) } : null,
    method: method ? { title: method.title, steps: method.steps || textOf(method) } : null,
  };
}
