// האם שתי מילים קרובות מדי במשמעות כדי להופיע יחד באותה שאלה ("נחוש" ו"עיקש", "נמהר" ו"פזיז").
// בודקים שורש משותף בין הפירושים, ובין המילה עצמה לפירוש של האחרת. מחמירים בכוונה: עדיף לוותר על
// מסיח טוב מאשר לתת שתי תשובות נכונות.
const STOP = new Set(('מאוד לא של על את או מישהו משהו דבר יותר אדם הרבה בלי כל עם אחרי לפני גדול מהר טוב פחות מי זה אותו כמו בין שלא לפי גם ולא מדי אחד אחת כדי מתוך למשהו למישהו אחר אחרת שני קטן '
  + 'להיות לעשות לתת שיש שאין יש אין עוד רק אבל כבר אם זמן מקום אנשים דברים אחרים חדש פתאום').split(' '));
const fin = (s) => s.replace(/[ךםןףץ]/g, (c) => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }[c]));
const root = (t) => fin(t).replace(/^[ושהבכלמ](?=.{3})/, '').replace(/^(הת|מת|ית|נ)(?=.{3})/, '').replace(/(ימ|ות|ית|ה|ת|י)$/, '').replace(/[וי]/g, '').slice(0, 4);
const rootsOf = (text) => text.split(/[^א-ת]+/).filter((t) => t.length >= 2 && !STOP.has(t)).flatMap((t) => (t.length > 2 ? [t, root(t)] : [t])).filter((t) => t.length >= 2);
// נרדפות שהפירושים שלהן כתובים במילים שונות
const SAME = [['בדרך כלל', 'לא אחת'], ['לעיתים קרובות', 'בדרך כלל'], ['לעיתים קרובות', 'לא אחת']];
const cache = new Map();
const info = (w) => { if (!cache.has(w.id)) cache.set(w.id, { m: new Set(rootsOf(w.m)), w: new Set(rootsOf(w.w)) }); return cache.get(w.id); };
const hit = (a, b) => { for (const k of a) if (b.has(k)) return true; return false; };
export function closeMeaning(a, b) {
  if (SAME.some((p) => p.includes(a.w) && p.includes(b.w))) return true;
  const x = info(a), y = info(b);
  return hit(x.m, y.m) || hit(x.w, y.m) || hit(x.m, y.w) || hit(x.w, y.w);
}
