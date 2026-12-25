// שאלות חשבון — מהדורה 6: תבניות חדשות לרמה 3 באחוזים, הספק וממוצע (קודם חצי מהשאלות שם היו שאלות של רמה 2).
// כל השאר — ממהדורה 5.
import { makeRng, withDistractors } from '../rng';
import { arithmetic5 } from '../g5/arithmetic';

const int = Number.isInteger;
const days = (n) => (n === 1 ? 'יום אחד' : n === 2 ? 'יומיים' : `${n} ימים`);
const TRIO = []; for (let a = 3; a <= 40; a++) for (let b = a; b <= 40; b++) for (let c = b; c <= 60; c++) { const t = 1 / (1 / a + 1 / b + 1 / c); if (Math.abs(t - Math.round(t)) < 1e-9 && t >= 2) TRIO.push([a, b, c, Math.round(t)]); }
const FILL = []; for (let a = 3; a <= 30; a++) for (let b = a + 1; b <= 30; b++) for (let c = 4; c <= 40; c++) { if (c === a || c === b) continue; const v = 1 / a + 1 / b - 1 / c, t = 1 / v; if (v > 0 && Math.abs(t - Math.round(t)) < 1e-9 && t >= 2 && t <= 24) FILL.push([a, b, c, Math.round(t)]); }

const Q = {
  percent: [
    (r) => { const x = r.int(1, 12) * 100, y = r.int(1, 12) * 100, p = r.int(1, 12) * 5, q = r.int(1, 12) * 5, ans = (x * p + y * q) / (x + y); if (p === q || x === y || !int(ans)) return null;
      return { pct: true, ans, text: `מערבבים ${x} גרם תמיסה שיש בה ${p}% סוכר עם ${y} גרם תמיסה שיש בה ${q}% סוכר. מה אחוז הסוכר בתערובת?`, d: [(p + q) / 2, p + q, ans + 5, ans - 5, ans + 2], ex: `סוכר: ${(x * p) / 100} + ${(y * q) / 100} = ${(x * p + y * q) / 100} גרם, מתוך ${x + y} גרם. זה ${ans}%. לא הממוצע הפשוט, כי הכמויות שונות.` }; },
    (r) => { const base = r.int(2, 60) * 10, p = r.pick([10, 20, 25, 30, 40, 50, 60]), q = r.pick([10, 20, 25, 30, 40, 50]), mid = base * (1 + p / 100), end = mid * (1 - q / 100); if (!int(mid) || !int(end) || end === base) return null;
      return { ans: base, text: `מחיר של מוצר עלה ב־${p}%, ואחר כך ירד ב־${q}% מהמחיר החדש. עכשיו הוא עולה ${end} ש״ח. מה היה המחיר בהתחלה?`, d: [mid, end * (1 - (p - q) / 100), end, base + 20, base - 10], ex: `לפני הירידה: ${end}×100/${100 - q} = ${mid}. לפני העלייה: ${mid}×100/${100 + p} = ${base}.` }; },
    (r) => { const cost = r.int(2, 40) * 10, p = r.pick([20, 25, 30, 40, 50, 60, 80, 100]), q = r.pick([5, 10, 20, 25, 30]), price = cost * (1 + p / 100), sell = price * (1 - q / 100), ans = sell - cost; if (!int(price) || !int(sell) || ans <= 0) return null;
      return { ans, text: `סוחר קנה מוצר ב־${cost} ש״ח וקבע לו מחיר גבוה ב־${p}%. לקוח קיבל הנחה של ${q}% מהמחיר הזה. כמה ש״ח הרוויח הסוחר?`, d: [(cost * (p - q)) / 100, price - cost, sell, ans + 5, ans + 10], ex: `המחיר שנקבע: ${price}. אחרי ההנחה: ${sell}. רווח: ${sell} − ${cost} = ${ans} ש״ח.` }; },
  ],
  work: [
    (r) => { const [x, y, z, t] = r.pick(TRIO), [a, b, c] = r.shuffle([x, y, z]);
      return { ans: t, text: `שלושה פועלים עושים אותה עבודה: הראשון לבדו ב־${a} ימים, השני ב־${b} ימים והשלישי ב־${c} ימים. בכמה ימים יסיימו אותה שלושתם יחד?`, d: [Math.round((a + b + c) / 3), Math.min(a, b, c), t + 1, t + 2, t - 1], ex: `ביום אחד: 1/${a} + 1/${b} + 1/${c} = 1/${t} מהעבודה. לכן ${days(t)}.` }; },
    (r) => { const [x, y, c, t] = r.pick(FILL), [a, b] = r.shuffle([x, y]);
      return { ans: t, text: `ברז א׳ ממלא בריכה ב־${a} שעות וברז ב׳ ב־${b} שעות. פתח ניקוז מרוקן בריכה מלאה ב־${c} שעות. פותחים את שלושתם כשהבריכה ריקה. בכמה שעות היא תתמלא?`, d: [a + b - c, Math.round((a * b) / (a + b)), t + 1, t + 3, t - 1, t * 2], ex: `בשעה: 1/${a} + 1/${b} − 1/${c} = 1/${t} מהבריכה. לכן ${t} שעות.` }; },
    (r) => { const w = r.int(2, 12), D = r.int(4, 24), t = r.int(1, D - 2), k = r.int(1, 10), ans = (w * (D - t)) / (w + k); if (!int(ans) || ans < 1) return null;
      return { ans, text: `${w} פועלים אמורים לסיים עבודה ב־${D} ימים. אחרי ${days(t)} הצטרפו אליהם עוד ${k} פועלים באותו קצב. תוך כמה ימים נוספים תסתיים העבודה?`, d: [D - t, (w * D) / (w + k), ans + 1, ans + 2, ans - 1], ex: `נשארו ${w}×${D - t} = ${w * (D - t)} ימי עבודה. עכשיו יש ${w + k} פועלים: ${w * (D - t)}/${w + k} = ${ans}.` }; },
  ],
  average: [
    (r) => { const n1 = r.int(4, 30), a = r.int(60, 95), b = r.int(60, 95), m = r.int(61, 94), ans = (n1 * (a - m)) / (m - b); if (m === b || a === m || !int(ans) || ans < 2 || ans > 40 || ans === n1) return null;
      return { ans, text: `בקבוצה א׳ ${n1} תלמידים עם ממוצע ${a}. בקבוצה ב׳ הממוצע ${b}. הממוצע של שתי הקבוצות יחד הוא ${m}. כמה תלמידים בקבוצה ב׳?`, d: [n1, n1 + ans, ans + 2, ans - 1, ans + 5], ex: `כל תלמיד בא׳ רחוק מהממוצע המשותף ב־${Math.abs(a - m)}, ובב׳ ב־${Math.abs(b - m)}. ${n1}×${Math.abs(a - m)} = ${n1 * Math.abs(a - m)}, חלקי ${Math.abs(b - m)} = ${ans}.` }; },
    (r) => { const n = r.int(4, 12), A = r.int(20, 90), x = r.int(12, 95), y = r.int(12, 95), ans = A + (x - y) / n; if (x === y || !int(ans) || ans < 5) return null;
      return { ans, text: `הממוצע של ${n} מספרים יצא ${A}. התברר שבמקום המספר ${x} נרשם בטעות ${y}. מה הממוצע הנכון?`, d: [A - (x - y) / n, A + (x - y), A, ans + 1, ans - 1], ex: `הסכום צריך להשתנות ב־${x} − ${y} = ${x - y}. חלקי ${n}: ${(x - y) / n}. הממוצע הנכון: ${ans}.` }; },
    (r) => { const n = r.int(4, 9), k = r.int(2, n - 2), A = r.int(20, 80), B = r.int(20, 80), ans = (n * A - k * B) / (n - k); if (A === B || !int(ans) || ans < 5 || ans > 120) return null;
      return { ans, text: `הממוצע של ${n} מספרים הוא ${A}. הממוצע של ${k} מהם הוא ${B}. מה הממוצע של ${n - k} המספרים הנותרים?`, d: [2 * A - B, A, n * A - k * B, ans + 2, ans - 2], ex: `סכום הכול: ${n * A}. סכום ה־${k}: ${k * B}. נשאר ${n * A - k * B}, חלקי ${n - k} = ${ans}.` }; },
  ],
};

export function arithmetic6(seed, sub, lv) {
  const r = makeRng(seed);
  if (lv < 3 || !Q[sub] || r.chance(0.2)) return arithmetic5(seed, sub, lv);
  const make = r.pick(Q[sub]);
  for (let k = 0; k < 5000; k++) {
    const q = make(r); if (!q) continue;
    const g = q.ans >= 200 ? 20 : q.ans >= 40 ? 5 : 1;
    const { options, answer } = withDistractors(r, q.ans, [...q.d, ...[1, 2, 3, 4].map((x) => q.ans + x * g)].filter((x) => int(x) && x > 0 && (!q.pct || x < 100)), String);
    return { topic: 'arithmetic', sub, seed, kind: 'text', prompt: q.text, options: options.map((o) => (q.pct ? `${o}%` : String(o))), answer, explain: q.ex };
  }
  throw new Error('no arithmetic question');
}
