// סדרות מספרים — מהדורה 5: אותן משפחות חוקים, עם הרבה יותר סדרות שונות לכל סוג ורמה.
// (בגרסה הקודמת היו רק 4 סדרות חזקות, 6 סדרות סכום ו־10 סדרות הכפלה ברמת המבחן.)
import { makeRng } from '../rng';
import { T, pairQuestion } from '../series';

const SUBS = ['add', 'mul', 'alt', 'fib', 'diff2', 'powers', 'mixed'];
const pm = (x) => `‎${x > 0 ? '+' : '−'}${Math.abs(x)}`;
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const grow = (a, n, f) => { const s = [a]; for (let i = 0; i < n - 1; i++) s.push(f(s[i], i)); return s; };

const L1 = {
  add: [(r) => {
    const d = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, -2, -3, -4, -5, -6, -7]), a = r.int(1, 45);
    return { full: seq(8, (i) => a + (d < 0 ? 60 : 0) + d * i), explain: `בכל צעד ${d > 0 ? 'מוסיפים' : 'מחסירים'} ${Math.abs(d)}.` };
  }],
  mul: [
    (r) => { const [m, a] = r.pick([[2, r.int(1, 20)], [2, r.int(1, 20)], [3, r.int(1, 7)], [3, r.int(1, 7)], [4, r.int(1, 3)], [5, r.int(1, 2)]]);
      return { full: seq(m >= 4 ? 6 : 7, (i) => a * m ** i), explain: `כל מספר פי ${m} מהקודם.` }; },
    (r) => { const [m, e] = r.pick([[2, r.int(1, 20)], [2, r.int(1, 20)], [3, r.int(1, 6)]]); // סדרה יורדת: חילוק
      return { full: seq(7, (i) => e * m ** (6 - i)), explain: `כל מספר הוא הקודם חלקי ${m}.` }; },
  ],
  alt: [(r) => {
    const a = r.int(1, 15), b = r.int(20, 50), da = r.int(2, 8), db = r.pick([2, 3, 4, 5, 6, -2, -3, -4]);
    const s = []; for (let i = 0; i < 5; i++) { s.push(a + da * i); s.push(b + db * i); }
    return { full: s, explain: `שתי סדרות לסירוגין: במקומות האי־זוגיים ${pm(da)}, ובזוגיים ${pm(db)}.` };
  }],
  fib: [(r) => { const s = [r.int(1, 9), r.int(1, 12)]; while (s.length < 8) s.push(s[s.length - 1] + s[s.length - 2]); return { full: s, explain: 'כל מספר הוא סכום שני המספרים שלפניו.' }; }],
  diff2: [(r) => { const a = r.int(1, 30), d = r.int(1, 6), dd = r.pick([1, 1, 2, 3]); return { full: grow(a, 8, (x, i) => x + d + dd * i), explain: `ההפרשים גדלים ב־${dd} בכל צעד: ${d}, ${d + dd}, ${d + 2 * dd}…` }; }],
  powers: [
    (r) => { const st = r.int(1, 9); return { full: seq(7, (i) => (st + i) ** 2), explain: `ריבועים של מספרים עוקבים: ${st}², ${st + 1}², ${st + 2}²…` }; },
    (r) => { const st = r.int(9, 15); return { full: seq(7, (i) => (st - i) ** 2), explain: `ריבועים של מספרים יורדים: ${st}², ${st - 1}², ${st - 2}²…` }; },
    (r) => { const st = r.int(1, 7), c = r.pick([1, 2, 3, 4, 5, 10, -1]); return { full: seq(7, (i) => (st + i) ** 2 + c), explain: `ריבוע ${c > 0 ? 'ועוד' : 'פחות'} ${Math.abs(c)}: ${st}² ${pm(c)}, ${st + 1}² ${pm(c)}…` }; },
    (r) => { const st = r.int(1, 6); return { full: seq(6, (i) => (st + 2 * i) ** 2), explain: `ריבועים בקפיצות של 2: ${st}², ${st + 2}², ${st + 4}²…` }; },
    (r) => { const st = r.int(1, 4); return { full: seq(6, (i) => (st + i) ** 3), explain: `חזקות שלישיות: ${st}³, ${st + 1}³, ${st + 2}³…` }; },
  ],
  mixed: [(r) => { const a = r.int(1, 30), p = r.int(3, 12), q = r.int(1, p - 1); return { full: grow(a, 8, (x, i) => (i % 2 === 0 ? x + p : x - q)), explain: `לסירוגין: ${pm(p)} ואז ${pm(-q)}.` }; }],
};

const W = { // הרחבות לרמות 2–3
  mulC: (r) => { const a = r.int(2, 9), m = r.pick([2, 2, 3]), c = r.pick([1, 2, 3, 4, 5, -1, -2, -3]); if (a * m + c <= a) return W.mulC(r); return { full: grow(a, m === 3 ? 7 : 8, (x) => x * m + c), explain: `כל מספר = הקודם ×${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}.` }; },
  mulI: (r) => { const a = r.int(1, 6), st = r.int(1, 2); return { full: grow(a, 7, (x, i) => x * (st + i)), explain: `כופלים במספר שגדל בכל צעד: ×${st}, ×${st + 1}, ×${st + 2}…` }; },
  mulMinus: (r) => { const a = r.int(3, 20); return { full: grow(a, 8, (x, i) => x * 2 - (i + 1)), explain: 'כל מספר = הקודם ×2, פחות מספר הצעד (1, 2, 3…).' }; },
  fibK: (r) => { const k = r.pick([1, 2, 3, -1, -2, -3]), s = [r.int(3, 9), r.int(4, 12)]; while (s.length < 8) s.push(s[s.length - 1] + s[s.length - 2] + k); return { full: s, explain: `כל מספר = סכום שני הקודמים ${k > 0 ? 'ועוד' : 'פחות'} ${Math.abs(k)}.` }; },
  fib3: (r) => { const s = [r.int(0, 5), r.int(1, 6), r.int(1, 6)]; while (s.length < 9) s.push(s[s.length - 1] + s[s.length - 2] + s[s.length - 3]); return { full: s, explain: 'כל מספר הוא סכום שלושת המספרים שלפניו.' }; },
  nn: (r) => { const st = r.int(1, 9), sg = r.pick([1, -1]); return { full: seq(8, (i) => (st + i) ** 2 + sg * (st + i)), explain: `n² ${sg > 0 ? '+' : '−'} n עבור n = ${st}, ${st + 1}, ${st + 2}…` }; },
  cubeC: (r) => { const st = r.int(1, 4), c = r.pick([1, 2, 3, 4, 5, -1, -2, -3]); return { full: seq(7, (i) => (st + i) ** 3 + c), explain: `חזקה שלישית ${c > 0 ? 'ועוד' : 'פחות'} ${Math.abs(c)}: ${st}³ ${pm(c)}, ${st + 1}³ ${pm(c)}…` }; },
  kSq: (r) => { const st = r.int(1, 6), k = r.pick([2, 3, 5]); return { full: seq(7, (i) => k * (st + i) ** 2), explain: `ריבועים כפול ${k}: ${k}×${st}², ${k}×${st + 1}², ${k}×${st + 2}²…` }; },
  sqAlt: (r) => { const st = r.int(2, 9), c = r.int(1, 4); return { full: seq(8, (i) => (st + i) ** 2 + (i % 2 === 0 ? c : -c)), explain: `ריבועים, לסירוגין ${pm(c)} ו־${pm(-c)}: ${st}² ${pm(c)}, ${st + 1}² ${pm(-c)}…` }; },
  pow2: (r) => { const st = r.int(0, 3), k = r.pick([1, 2, 3]); return { full: seq(8, (i) => 2 ** (st + i) + k * i), explain: `חזקות של 2 (${2 ** st}, ${2 ** (st + 1)}, ${2 ** (st + 2)}…), ועוד 0, ${k}, ${2 * k}…` }; },
  mK: (r) => { const a = r.int(3, 12), m = r.pick([2, 2, 3]), k = r.int(1, 8); if (a * m - k <= a) return W.mK(r); return { full: grow(a, 8, (x, i) => (i % 2 === 0 ? x * m : x - k)), explain: `שתי פעולות מתחלפות: ×${m} ואז ${pm(-k)}.` }; },
  kM: (r) => { const a = r.int(1, 12), k = r.int(2, 9); return { full: grow(a, 8, (x, i) => (i % 2 === 0 ? x + k : x * 2)), explain: `שתי פעולות מתחלפות: ${pm(k)} ואז ×2.` }; },
  three: (r) => { const a = r.int(2, 9), k = r.int(1, 6), j = r.int(2, 9), s = grow(a, 9, (x, i) => (i % 3 === 0 ? x + k : i % 3 === 1 ? x * 2 : x - j)); if (Math.min(...s) < 1 || s[3] <= s[0]) return W.three(r); return { full: s, explain: `שלוש פעולות במחזור: ${pm(k)}, ×2, ${pm(-j)}, ושוב מההתחלה.` }; },
  d2: (r) => { const a = r.int(1, 25), d = r.int(1, 6), dd = r.int(2, 5); return { full: grow(a, 9, (x, i) => x + d + dd * i), explain: `ההפרשים גדלים ב־${dd} בכל צעד: ${d}, ${d + dd}, ${d + 2 * dd}…` }; },
  dDown: (r) => { const a = r.int(5, 40), d = r.int(18, 30), dd = r.int(2, 3); return { full: grow(a, 8, (x, i) => x + d - dd * i), explain: `ההפרשים קטנים ב־${dd} בכל צעד: ${d}, ${d - dd}, ${d - 2 * dd}…` }; },
  dMul: (r) => { const a = r.int(1, 20), d = r.int(1, 5); return { full: grow(a, 8, (x, i) => x + d * 2 ** i), explain: `ההפרשים מוכפלים ב־2 בכל צעד: ${d}, ${2 * d}, ${4 * d}…` }; },
};
const L2 = {
  add: [T.add[0], T.add[1]], mul: [W.mulC, W.mulC, W.mulI], alt: [T.alt[0], T.alt[1]], fib: [T.fib[0], W.fibK],
  diff2: [W.d2, W.dDown, W.dMul], powers: [W.nn, W.cubeC, W.kSq], mixed: [W.mK, W.kM],
};
const L3 = {
  add: T.add, mul: [W.mulC, W.mulI, W.mulMinus], alt: T.alt, fib: [W.fib3, W.fibK, W.fib3], diff2: [W.dMul, T.diff2[1], W.d2],
  powers: [W.nn, W.cubeC, W.pow2, W.sqAlt, W.kSq], mixed: [W.mK, W.kM, W.three],
};

export function series5(seed, sub, lv) {
  const r = makeRng(seed);
  const picked = r.pick(SUBS);
  const s = SUBS.includes(sub) ? sub : picked;
  return pairQuestion(r, s, seed, r.pick([L1, L2, L3][lv - 1][s])(r));
}
