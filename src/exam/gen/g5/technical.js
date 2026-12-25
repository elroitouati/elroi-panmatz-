// הבנה טכנית — מהדורה 5: יותר תרגילי מנופים וגלגלות (היו 78 ו־12 ברמת המבחן). גלגלי שיניים — כמו קודם.
import { makeRng, withDistractors } from '../rng';
import { technicalQuestion as hard } from '../technical';
import { technicalQuestion as easy } from '../v1/technical';

const int = Number.isInteger;
const until = (r, fn) => { for (let k = 0; k < 500; k++) { const q = fn(r); if (q) return q; } throw new Error('no question'); };

const lever1 = (r) => until(r, () => {
  const w = r.int(1, 24) * 5, d1 = r.int(1, 6), d2 = r.int(1, 8), ans = (w * d1) / d2;
  if (!int(ans) || d1 === d2 || ans > 200) return null;
  return { diagram: { type: 'lever', w, d1, d2 },
    prompt: `על מוט, במרחק ${d1} מ׳ מנקודת המשען, מונח משקל של ${w} ק״ג. איזה משקל צריך לשים בצד השני, במרחק ${d2} מ׳, כדי שהמוט יהיה מאוזן?`,
    ans, d: [(w * d2) / d1, w, ans + 10, ans - 5, ans + 5], u: ' ק״ג',
    explain: `באיזון, משקל × מרחק שווה בשני הצדדים. ${w}×${d1} = ${w * d1}, ולכן ${w * d1}/${d2} = ${ans} ק״ג.` };
});
const leverDist = (r) => until(r, () => {
  const w = r.int(1, 16) * 5, d1 = r.int(1, 6), w2 = r.int(1, 16) * 5, d2 = (w * d1) / w2;
  if (!int(d2) || w === w2 || d2 > 8) return null;
  return { diagram: null, prompt: `על מוט, במרחק ${d1} מ׳ מנקודת המשען, מונח משקל של ${w} ק״ג. באיזה מרחק בצד השני צריך להניח משקל של ${w2} ק״ג כדי שהמוט יהיה מאוזן?`,
    ans: d2, d: [d1, d2 + 1, d2 - 1, d2 + 2, d1 + 1], u: ' מ׳', explain: `${w}×${d1} = ${w * d1}. ${w * d1}/${w2} = ${d2} מ׳. משקל ${w2 > w ? 'גדול יותר — קרוב' : 'קטן יותר — רחוק'} יותר למשען.` };
});
const lever2 = (r) => until(r, () => {
  const w1 = r.int(1, 10) * 5, w2 = r.int(1, 10) * 5, d1 = r.int(1, 3), d2 = r.int(d1 + 1, 6), d3 = r.int(1, 6), m = w1 * d1 + w2 * d2, ans = m / d3;
  if (!int(ans) || ans > 250 || ans === w1 + w2) return null;
  return { diagram: { type: 'lever2', right: [[w1, d1], [w2, d2]], left: d3 },
    prompt: `על מוט, בצד ימין של נקודת המשען, מונחים ${w1} ק״ג במרחק ${d1} מ׳ ו־${w2} ק״ג במרחק ${d2} מ׳. איזה משקל צריך לשים בצד שמאל, במרחק ${d3} מ׳, כדי שהמוט יהיה מאוזן?`,
    ans, d: [w1 + w2, ((w1 + w2) * d2) / d3, (w1 + w2) / d3, ans + 10, ans - 10, ans + 20], u: ' ק״ג',
    explain: `סכום המומנטים בימין: ${w1}×${d1} + ${w2}×${d2} = ${m}. בשמאל: x×${d3} = ${m}, ולכן x = ${ans} ק״ג.` };
});
const pulleyForce = (r) => { const n = r.int(2, 6), f = r.int(2, 20) * 5, w = n * f;
  return { diagram: { type: 'pulley', n, w }, prompt: `במערכת הגלגלות שבתרשים ${n} חבלים מחזיקים משא של ${w} ק״ג. איזה כוח צריך כדי להרים אותו (בלי חיכוך)?`,
    ans: f, d: [w, w / (n + 1), w / (n - 1), w * 2, f + 5, f + 10], u: ' ק״ג', explain: `המשקל מתחלק שווה בין החבלים: ${w}/${n} = ${f} ק״ג. בתמורה מושכים חבל ארוך פי ${n}.` }; };
const pulleyRope = (r) => { const n = r.int(2, 6), h = r.int(2, 9), w = n * r.int(4, 20) * 5;
  return { diagram: { type: 'pulley', n, w }, prompt: `במערכת הגלגלות שבתרשים ${n} חבלים מחזיקים את המשא. כדי להרים את המשא ${h} מטרים, כמה מטרים של חבל צריך למשוך?`,
    ans: n * h, d: [h, h / n, (n + 1) * h, (n - 1) * h, n * h + 2, n + h], u: ' מ׳', explain: `כל אחד מ־${n} החבלים מתקצר ב־${h} מ׳: ${n}×${h} = ${n * h} מ׳. מה שחוסכים בכוח משלמים במרחק.` }; };
const pulleyCount = (r) => { const n = r.int(2, 6), f = r.int(2, 16) * 5, w = n * f;
  return { diagram: null, prompt: `משא של ${w} ק״ג מורם במערכת גלגלות בכוח של ${f} ק״ג בלבד (בלי חיכוך). כמה חבלים מחזיקים את המשא?`,
    ans: n, d: [n + 1, n - 1, n + 2, n * 2], u: '', explain: `הכוח הוא המשקל חלקי מספר החבלים: ${w}/${f} = ${n} חבלים.` }; };

export function technical5(seed, sub, lv) {
  const r = makeRng(seed);
  if (sub !== 'levers' && sub !== 'pulleys') return lv === 1 ? easy(seed, 'gears') : hard(seed, 'gears');
  const pool = sub === 'levers' ? (lv === 1 ? [lever1, lever1, leverDist] : [lever2, lever2, leverDist]) : lv === 1 ? [pulleyForce, pulleyForce, pulleyRope] : [pulleyForce, pulleyRope, pulleyCount];
  const q = r.pick(pool)(r);
  const { options, answer } = withDistractors(r, q.ans, [...q.d, q.ans + 1, q.ans + 2, q.ans + 3].filter((x) => int(x) && x > 0), String);
  return { topic: 'technical', sub, seed, kind: q.diagram ? 'tech' : 'text', diagram: q.diagram, prompt: q.prompt, options: options.map((o) => `${o}${q.u}`), answer, explain: q.explain };
}
