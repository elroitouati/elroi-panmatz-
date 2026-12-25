// סדרות — מהדורה 6: הרחבת הסוגים שעוד היו דקים (הכפלה, חזקות, סכום קודמים). לפחות 150 סדרות לכל סוג ורמה.
// שאר הסוגים — ממהדורה 5.
import { makeRng } from '../rng';
import { pairQuestion } from '../series';
import { series5 } from '../g5/series';

const pm = (x) => `‎${x > 0 ? '+' : '−'}${Math.abs(x)}`;
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const grow = (a, n, f) => { const s = [a]; for (let i = 0; i < n - 1; i++) s.push(f(s[i], i)); return s; };
const nz = (r, lo, hi) => { const x = r.int(lo, hi); return x === 0 ? hi : x; };

const mulUp = (r) => { const [m, a] = r.pick([[2, r.int(1, 75)], [2, r.int(1, 75)], [2, r.int(1, 75)], [3, r.int(1, 14)], [4, r.int(1, 4)], [5, r.int(1, 2)]]); return { full: seq(m === 2 && a > 20 ? 6 : m > 2 ? 6 : 7, (i) => a * m ** i), explain: `כל מספר פי ${m} מהקודם.` }; };
const mulDown = (r) => { const [m, e] = r.pick([[2, r.int(1, 75)], [2, r.int(1, 75)], [3, r.int(1, 14)]]); const n = e > 20 || m > 2 ? 6 : 7; return { full: seq(n, (i) => e * m ** (n - 1 - i)), explain: `כל מספר הוא הקודם חלקי ${m}.` }; };
const mulC = (r) => { const a = r.int(2, 14), m = r.pick([2, 2, 3]), c = nz(r, -6, 7); if (a * m + c <= a) return mulC(r); return { full: grow(a, 7, (x) => x * m + c), explain: `כל מספר = הקודם ×${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}.` }; };
const mulI = (r) => { const a = r.int(1, 12), st = r.int(1, 3); return { full: grow(a, 6, (x, i) => x * (st + i)), explain: `כופלים במספר שגדל בכל צעד: ×${st}, ×${st + 1}, ×${st + 2}…` }; };
const mulStep = (r) => { const a = r.int(4, 40), k = r.pick([1, 2, 3]); if (a * 2 - k * 7 <= a) return mulStep(r); return { full: grow(a, 8, (x, i) => x * 2 - k * (i + 1)), explain: `כל מספר = הקודם ×2, פחות מספר שגדל ב־${k} בכל צעד: ${k}, ${2 * k}, ${3 * k}…` }; };
const fib = (r) => { const s = [r.int(1, 12), r.int(1, 16)]; while (s.length < 8) s.push(s[s.length - 1] + s[s.length - 2]); return { full: s, explain: 'כל מספר הוא סכום שני המספרים שלפניו.' }; };

const sq = (r) => { const st = r.int(1, 14); return { full: seq(7, (i) => (st + i) ** 2), explain: `ריבועים של מספרים עוקבים: ${st}², ${st + 1}², ${st + 2}²…` }; };
const sqDown = (r) => { const st = r.int(9, 20); return { full: seq(7, (i) => (st - i) ** 2), explain: `ריבועים של מספרים יורדים: ${st}², ${st - 1}², ${st - 2}²…` }; };
const sqC = (hi, n) => (r) => { const st = r.int(1, hi), c = nz(r, -5, 10); return { full: seq(n, (i) => (st + i) ** 2 + c), explain: `ריבוע ${c > 0 ? 'ועוד' : 'פחות'} ${Math.abs(c)}: ${st}² ${pm(c)}, ${st + 1}² ${pm(c)}…` }; };
const sqStep = (r) => { const st = r.int(1, 9); return { full: seq(6, (i) => (st + 2 * i) ** 2), explain: `ריבועים בקפיצות של 2: ${st}², ${st + 2}², ${st + 4}²…` }; };
const cube = (r) => { const st = r.int(1, 5); return { full: seq(6, (i) => (st + i) ** 3), explain: `חזקות שלישיות: ${st}³, ${st + 1}³, ${st + 2}³…` }; };
const sqKn = (r) => { const st = r.int(1, 9), k = nz(r, -3, 5); if (st + k < 0) return sqKn(r); return { full: seq(7, (i) => (st + i) ** 2 + k * (st + i)), explain: `n² ${k > 0 ? '+' : '−'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}n עבור n = ${st}, ${st + 1}, ${st + 2}…` }; };
const cubeC = (r) => { const st = r.int(1, 5), c = nz(r, -6, 8); return { full: seq(7, (i) => (st + i) ** 3 + c), explain: `חזקה שלישית ${c > 0 ? 'ועוד' : 'פחות'} ${Math.abs(c)}: ${st}³ ${pm(c)}, ${st + 1}³ ${pm(c)}…` }; };
const kSq = (r) => { const st = r.int(1, 8), k = r.pick([2, 3, 4, 5]); return { full: seq(7, (i) => k * (st + i) ** 2), explain: `ריבועים כפול ${k}: ${k}×${st}², ${k}×${st + 1}², ${k}×${st + 2}²…` }; };
const sqAlt = (r) => { const st = r.int(3, 12), c = r.int(1, 7); return { full: seq(8, (i) => (st + i) ** 2 + (i % 2 === 0 ? c : -c)), explain: `ריבועים, לסירוגין ${pm(c)} ו־${pm(-c)}: ${st}² ${pm(c)}, ${st + 1}² ${pm(-c)}…` }; };
const pow2 = (r) => { const st = r.int(0, 4), k = nz(r, 1, 6); return { full: seq(8, (i) => 2 ** (st + i) + k * i), explain: `חזקות של 2 (${2 ** st}, ${2 ** (st + 1)}, ${2 ** (st + 2)}…), ועוד 0, ${k}, ${2 * k}…` }; };

const P = {
  mul: [[mulUp, mulUp, mulDown], [mulC, mulC, mulI], [mulStep, mulStep, mulC, mulI]],
  fib: [[fib], null, null],
  powers: [[sqC(8, 7), sqC(8, 7), sq, sqDown, sqStep, cube], [sqKn, sqKn, cubeC, cubeC, kSq], [sqAlt, sqAlt, pow2, cubeC, sqKn]],
};
export function series6(seed, sub, lv) {
  const pool = P[sub]?.[lv - 1];
  if (!pool) return series5(seed, sub, lv);
  const r = makeRng(seed);
  return pairQuestion(r, sub, seed, r.pick(pool)(r));
}
