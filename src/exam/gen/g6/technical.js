// גלגלי שיניים, מנופים וגלגלות — רמה 3 אמיתית (קודם רמות 2 ו־3 היו אותו מחולל). רמות 1–2 — ממהדורה 5.
import { makeRng, withDistractors } from '../rng';
import { technical5 } from '../g5/technical';

const int = Number.isInteger;
const TEETH = [10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48, 60];
const P = {
  gears: [
    // שני גלגלים על אותו ציר
    (r) => { const [a, b, c, d] = [0, 0, 0, 0].map(() => r.pick(TEETH)), k = r.int(2, 12), m = (k * a) / b, ans = (m * c) / d;
      if (a === b || c === d || b === c || !int(m) || !int(ans) || ans > 200 || ans === k) return null;
      return { prompt: `גלגל א׳ (${a} שיניים) משולב בגלגל ב׳ (${b} שיניים). על אותו ציר של ב׳ מורכב גלגל ג׳ (${c} שיניים), והוא משולב בגלגל ד׳ (${d} שיניים). גלגל א׳ השלים ${k} סיבובים. כמה סיבובים השלים גלגל ד׳?`,
        ans, d: [m, (k * a) / d, (m * d) / c, k, ans * 2], u: '', explain: `ב׳ משלים ${k}×${a}/${b} = ${m}. ג׳ על אותו ציר, ולכן גם הוא ${m}. ד׳: ${m}×${c}/${d} = ${ans}.` }; },
    // כמה זמן ייקח
    (r) => { const a = r.pick(TEETH), b = r.pick(TEETH), rpm = r.pick([20, 30, 40, 60, 90, 120]), n = r.int(4, 40), rb = (a * rpm) / b, ans = (n * 60) / rb;
      if (a === b || !int(rb) || !int(ans) || ans < 2 || ans > 180) return null;
      return { prompt: `גלגל א׳ (${a} שיניים) מסתובב ${rpm} סיבובים בדקה ומשולב בגלגל ב׳ (${b} שיניים). תוך כמה שניות ישלים גלגל ב׳ ${n} סיבובים?`,
        ans, d: [(n * 60) / rpm, (n * 60 * a) / (rpm * b * 1), rb, ans * 2, ans + 5, ans - 3], u: ' שניות', explain: `גלגל ב׳: ${a}×${rpm}/${b} = ${rb} סיבובים בדקה. ${n} סיבובים הם ${n}/${rb} דקה = ${ans} שניות.` }; },
    // כמה שיניים בגלגל האחרון
    (r) => { const a = r.pick(TEETH), b = r.pick(TEETH), c = r.pick(TEETH), k = r.int(2, 12), t = (a * k) / c;
      if (a === c || a === b || b === c || !int(t) || t === k || t > 90) return null;
      return { prompt: `שלושה גלגלי שיניים משולבים בשורה. לגלגל א׳ ${a} שיניים ולגלגל ב׳ (באמצע) ${b} שיניים. כשגלגל א׳ השלים ${k} סיבובים, גלגל ג׳ השלים ${t}. כמה שיניים יש לגלגל ג׳?`,
        ans: c, d: [(a * t) / k, (b * k) / t, b, c + 4, c - 2, c + 2], u: '', explain: `הגלגל האמצעי לא משנה את היחס. עברו ${a}×${k} = ${a * k} שיניים, ולכן לג׳ יש ${a * k}/${t} = ${c} שיניים.` }; },
  ],
  levers: [
    // שני משקלים מול משקל ידוע ומשקל חסר
    (r) => { const w1 = r.int(1, 12) * 5, d1 = r.int(1, 4), w2 = r.int(1, 12) * 5, d2 = r.int(1, 6), w3 = r.int(1, 10) * 5, d3 = r.int(1, 5), d4 = r.int(1, 6), m = w1 * d1 + w2 * d2 - w3 * d3, ans = m / d4;
      if (d1 === d2 || d3 === d4 || !int(ans) || ans < 5 || ans > 200) return null;
      return { prompt: `על מוט, בצד ימין של נקודת המשען: ${w1} ק״ג במרחק ${d1} מ׳ ו־${w2} ק״ג במרחק ${d2} מ׳. בצד שמאל: ${w3} ק״ג במרחק ${d3} מ׳. איזה משקל נוסף צריך לשים בצד שמאל, במרחק ${d4} מ׳, כדי שהמוט יהיה מאוזן?`,
        ans, d: [(m + w3 * d3) / d4, w1 + w2 - w3, ans + 5, ans - 5, ans + 10, ans * 2], u: ' ק״ג', explain: `ימין: ${w1}×${d1} + ${w2}×${d2} = ${m + w3 * d3}. שמאל עכשיו: ${w3}×${d3} = ${w3 * d3}. חסר ${m}, ובמרחק ${d4}: ${m}/${d4} = ${ans} ק״ג.` }; },
    // איפה נקודת המשען
    (r) => { const w1 = r.int(2, 20) * 5, w2 = r.int(2, 20) * 5, L = r.int(3, 16), ans = (w2 * L) / (w1 + w2);
      if (w1 === w2 || !int(ans) || ans === L - ans) return null;
      return { prompt: `על קצות מוט באורך ${L} מ׳ (משקל המוט זניח) תלויים משקלים: ${w1} ק״ג בקצה הימני ו־${w2} ק״ג בקצה השמאלי. באיזה מרחק מהקצה הימני צריך לשים את נקודת המשען כדי שהמוט יהיה מאוזן?`,
        ans, d: [L - ans, L / 2, ans + 1, ans - 1, ans + 2, ans + 3], u: ' מ׳', explain: `המשקל הכבד קרוב יותר למשען. המרחק מהקצה הימני: ${w2}×${L}/(${w1}+${w2}) = ${ans} מ׳. בדיקה: ${w1}×${ans} = ${w2}×${L - ans} = ${w1 * ans}.` }; },
    // שני משקלים, ומרחק חסר
    (r) => { const w1 = r.int(1, 12) * 5, d1 = r.int(1, 4), w2 = r.int(1, 12) * 5, d2 = r.int(1, 6), w3 = r.int(2, 20) * 5, m = w1 * d1 + w2 * d2, ans = m / w3;
      if (d1 === d2 || !int(ans) || ans > 8 || w3 === w1 + w2) return null;
      return { prompt: `על מוט, בצד ימין של נקודת המשען: ${w1} ק״ג במרחק ${d1} מ׳ ו־${w2} ק״ג במרחק ${d2} מ׳. באיזה מרחק בצד שמאל צריך לשים משקל של ${w3} ק״ג כדי שהמוט יהיה מאוזן?`,
        ans, d: [d1 + d2, ans + 1, ans - 1, ans + 2, ans + 3], u: ' מ׳', explain: `ימין: ${w1}×${d1} + ${w2}×${d2} = ${m}. ${m}/${w3} = ${ans} מ׳.` }; },
  ],
  pulleys: [
    // גם הגלגלת שוקלת
    (r) => { const n = r.int(2, 6), p = r.int(1, 8) * 5, w = r.int(4, 60) * 5, ans = (w + p) / n;
      if (!int(ans)) return null;
      return { prompt: `משא של ${w} ק״ג תלוי על גלגלת שמשקלה ${p} ק״ג, ו־${n} חבלים מחזיקים את שניהם. איזה כוח צריך כדי להרים אותם (בלי חיכוך)?`,
        ans, d: [w / n, w / n + p, w + p, (w - p) / n, ans + 5, ans - 5], u: ' ק״ג', explain: `מרימים גם את הגלגלת: ${w}+${p} = ${w + p}. מתחלק בין ${n} חבלים: ${ans} ק״ג.` }; },
    // מוסיפים חבלים
    (r) => { const n = r.int(2, 5), f = r.int(3, 40) * 5, k = r.int(n + 1, 8), ans = (n * f) / k;
      if (!int(ans)) return null;
      return { prompt: `במערכת גלגלות עם ${n} חבלים צריך כוח של ${f} ק״ג כדי להרים משא (בלי חיכוך). איזה כוח יספיק לאותו משא במערכת עם ${k} חבלים?`,
        ans, d: [f, f / k, (f * k) / n, n * f, ans + 5, ans - 5], u: ' ק״ג', explain: `המשא שוקל ${n}×${f} = ${n * f} ק״ג. ב־${k} חבלים: ${n * f}/${k} = ${ans} ק״ג.` }; },
    // מהחבל שמשכו — אל הכוח
    (r) => { const n = r.int(2, 6), h = r.int(2, 12), f = r.int(2, 30) * 5, w = n * f;
      return { prompt: `כדי להרים משא של ${w} ק״ג לגובה ${h} מ׳ במערכת גלגלות משכו ${n * h} מ׳ חבל (בלי חיכוך). באיזה כוח משכו?`,
        ans: f, d: [w, w / h, w / (n * h), w / (n + 1), f + 5, f + 10, f - 5], u: ' ק״ג', explain: `משכו חבל ארוך פי ${n * h}/${h} = ${n}, ולכן הכוח קטן פי ${n}: ${w}/${n} = ${f} ק״ג.` }; },
  ],
};

export function technical6(seed, sub, lv) {
  if (lv < 3 || !P[sub]) return technical5(seed, sub, lv);
  const r = makeRng(seed), make = r.pick(P[sub]);
  for (let k = 0; k < 5000; k++) {
    const q = make(r); if (!q) continue;
    const { options, answer } = withDistractors(r, q.ans, [...q.d, q.ans + 1, q.ans + 2, q.ans + 3].filter((x) => int(x) && x > 0), String);
    return { topic: 'technical', sub, seed, kind: 'text', diagram: null, prompt: q.prompt, options: options.map((o) => `${o}${q.u}`), answer, explain: q.explain };
  }
  throw new Error('no technical question');
}
