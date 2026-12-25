// סדרות — מהדורה 6: הרחבת הסוגים שעוד היו דקים (הכפלה, חזקות, סכום קודמים). לפחות 150 סדרות לכל סוג ורמה.
// שאר הסוגים — ממהדורה 5.
import { makeRng } from '../rng';
import { T, pairQuestion } from '../series';
import { series5 } from '../g5/series';

const pm = (x) => `‎${x > 0 ? '+' : '−'}${Math.abs(x)}`;
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const grow = (a, n, f) => { const s = [a]; for (let i = 0; i < n - 1; i++) s.push(f(s[i], i)); return s; };
const nz = (r, lo, hi) => { const x = r.int(lo, hi); return x === 0 ? hi : x; };

const mulUp = (r) => { const [m, a] = r.pick([[2, r.int(1, 75)], [2, r.int(1, 75)], [2, r.int(1, 75)], [3, r.int(1, 14)], [4, r.int(1, 4)], [5, r.int(1, 2)]]); return { full: seq(m === 2 && a > 20 ? 6 : m > 2 ? 6 : 7, (i) => a * m ** i), explain: `כל מספר פי ${m} מהקודם.` }; };
const mulDown = (r) => { const [m, e] = r.pick([[2, r.int(1, 75)], [2, r.int(1, 75)], [3, r.int(1, 14)]]); const n = e > 20 || m > 2 ? 6 : 7; return { full: seq(n, (i) => e * m ** (n - 1 - i)), explain: `כל מספר הוא הקודם חלקי ${m}.` }; };
const mulC = (r) => { const a = r.int(2, 14), m = r.pick([2, 2, 3]), c = nz(r, -6, 7); if (a * m + c <= a) return mulC(r); return { full: grow(a, 7, (x) => x * m + c), explain: `כל מספר = הקודם ×${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}.` }; };
const mulI = (r) => { const a = r.int(1, 12), st = r.int(1, 3); return { full: grow(a, 6, (x, i) => x * (st + i)), explain: `כופלים במספר שגדל בכל צעד: ×${st}, ×${st + 1}, ×${st + 2}…` }; };
const mulStep = (r) => { const a = r.int(4, 60), k = r.pick([1, 2, 3, 4]); if (a * 2 - k * 7 <= a) return mulStep(r); return { full: grow(a, 8, (x, i) => x * 2 - k * (i + 1)), explain: `כל מספר = הקודם ×2, פחות מספר שגדל ב־${k} בכל צעד: ${k}, ${2 * k}, ${3 * k}…` }; };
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

// רמה 3 בלבד: חוקים שלא מופיעים ברמה 2 (קודם חצי מהשאלות ברמה 3 היו אותן שאלות)
const mulAlt = (r) => { const a = r.int(1, 20), [m, k] = r.pick([[2, 3], [3, 2], [2, 4], [4, 2]]); return { full: grow(a, 7, (x, i) => x * (i % 2 === 0 ? m : k)), explain: `כופלים לסירוגין: ×${m}, ×${k}, ×${m}, ×${k}…` }; };
const dual = (r) => { const p = r.int(3, 12), q = r.int(1, 9), gp = r.int(1, 3), gq = r.int(0, 3), a = r.int(10, 40); const s = grow(a, 10, (x, i) => (i % 2 === 0 ? x + p + gp * (i / 2) : x - q - gq * ((i - 1) / 2))); if (Math.min(...s) < 1 || p === q) return dual(r); return { full: s, explain: `לסירוגין: מוסיפים ${p}, ${p + gp}, ${p + 2 * gp}…, ומחסירים ${gq ? `${q}, ${q + gq}, ${q + 2 * gq}…` : `תמיד ${q}`}.` }; };
const altHard = (r) => {
  const geo = () => { const a = r.int(1, 7); return [seq(5, (i) => a * 2 ** i), `כל מספר פי 2: ${a}, ${2 * a}, ${4 * a}…`]; };
  const sqr = () => { const a = r.int(1, 7); return [seq(5, (i) => (a + i) ** 2), `ריבועים: ${a}², ${a + 1}², ${a + 2}²…`]; };
  const inc = () => { const a = r.int(5, 40), d = r.int(1, 5), g = r.int(1, 3); return [seq(5, (i) => a + d * i + (g * i * (i - 1)) / 2), `ההפרשים גדלים: ${d}, ${d + g}, ${d + 2 * g}…`]; };
  const lin = () => { const a = r.int(40, 90), d = r.pick([3, 4, 5, 6, 7, -3, -4, -5, -6, -7]); return [seq(5, (i) => a + d * i), `בכל פעם ${pm(d)}`]; };
  const [A, B] = r.sample([geo, sqr, inc, lin], 2).map((f) => f());
  return { full: seq(10, (i) => (i % 2 === 0 ? A[0][i / 2] : B[0][(i - 1) / 2])), explain: `שתי סדרות לסירוגין. במקומות האי־זוגיים — ${A[1]}. בזוגיים — ${B[1]}.` };
};
const growOp = (r) => { const a = r.int(2, 12), k = r.int(1, 8), g = r.pick([1, 1, 2, 3]), sg = r.pick([1, 1, -1]); const s = grow(a, 9, (x, i) => (i % 2 === 0 ? x * 2 : x + sg * (k + g * ((i - 1) / 2)))); if (Math.min(...s) < 1 || s[2] <= s[0]) return growOp(r); return { full: s, explain: `שתי פעולות מתחלפות: ×2, ואז ${sg > 0 ? 'מוסיפים' : 'מחסירים'} מספר שגדל בכל פעם: ${k}, ${k + g}, ${k + 2 * g}…` }; };
const three = (r) => { const a = r.int(2, 9), k = r.int(1, 6), j = r.int(2, 9), s = grow(a, 9, (x, i) => (i % 3 === 0 ? x + k : i % 3 === 1 ? x * 2 : x - j)); if (Math.min(...s) < 1 || s[3] <= s[0]) return three(r); return { full: s, explain: `שלוש פעולות במחזור: ${pm(k)}, ×2, ${pm(-j)}, ושוב מההתחלה.` }; };

const P = {
  add: [null, null, [dual, dual, (r) => T.add[2](r)]],
  alt: [null, null, [altHard]],
  mixed: [null, null, [growOp, three]],
  mul: [[mulUp, mulUp, mulDown], [mulC, mulC, mulI], [mulStep, mulStep, mulStep, mulAlt]],
  fib: [[fib], null, null],
  powers: [[sqC(8, 7), sqC(8, 7), sq, sqDown, sqStep, cube], [sqKn, sqKn, cubeC, cubeC, kSq], [sqAlt, sqAlt, pow2, cubeC, sqKn]],
};
export function series6(seed, sub, lv) {
  const pool = P[sub]?.[lv - 1];
  if (!pool) return series5(seed, sub, lv);
  const r = makeRng(seed);
  return pairQuestion(r, sub, seed, r.pick(pool)(r));
}
