// סדרות מספרים — רמות 4 ו־5: שני חוקים שפועלים יחד, או חוק שהקצב שלו משתנה.
import { makeRng } from '../rng';
import { pairQuestion } from '../series';

const pm = (x) => `‎${x > 0 ? '+' : '−'}${Math.abs(x)}`;
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const grow = (a, n, f) => { const s = [a]; for (let i = 0; i < n - 1; i++) s.push(f(s[i], i)); return s; };
const two = (A, B) => ({ full: seq(A[0].length * 2, (i) => (i % 2 ? B : A)[0][i >> 1]), explain: `שתי סדרות לסירוגין. במקומות האי־זוגיים — ${A[1]}. בזוגיים — ${B[1]}.` });
const cyc = (r, len, rounds, g) => { // הפרשים במחזור, שגדלים בכל סיבוב
  const D = r.sample([2, 3, 4, 5, 6, 7, 8, 9, 11, -2, -3, -4, -5, -6], len); if (D.reduce((x, y) => x + y, 0) <= 0 || new Set(D).size < len) return null;
  const s = grow(r.int(12, 45), len * rounds + 2, (x, i) => x + D[i % len] + g * Math.floor(i / len)); if (Math.min(...s) < 1) return null;
  return { full: s, explain: g ? `ההפרשים במחזור של ${len}: ${D.map(pm).join(', ')}, ובכל סיבוב כל הפרש גדל ב־${g}.` : `ההפרשים חוזרים במחזור של ${len}: ${D.map(pm).join(', ')}.` };
};
const aff = (r) => { const a = r.int(1, 9), m = r.pick([2, 3]), c = r.pick([1, 2, 3, 4, 5, -1]); if (a * m + c <= a) return aff(r); return [grow(a, 5, (x) => x * m + c), `הקודם ×${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}`]; };
const sqs = (r) => { const a = r.int(1, 9), c = r.int(0, 5); return [seq(5, (i) => (a + i) ** 2 + c), `ריבועים (${a}², ${a + 1}²…)${c ? ` ועוד ${c}` : ''}`]; };
const inc = (r) => { const a = r.int(5, 60), d = r.int(1, 8), g = r.int(2, 5); return [seq(5, (i) => a + d * i + (g * i * (i - 1)) / 2), `ההפרשים גדלים: ${d}, ${d + g}, ${d + 2 * g}…`]; };
const lin = (r) => { const a = r.int(40, 95), d = r.pick([3, 4, 5, 6, 7, 8, 9, -3, -4, -5, -6, -7]); return [`${pm(d)} בכל פעם`, (i) => a + d * i]; };

const P = {
  add: [[(r) => cyc(r, 4, 2, 0)], [(r) => cyc(r, 3, 3, r.pick([1, 2, 3]))]],
  mul: [
    [(r) => { const a = r.int(2, 14), k = r.int(1, 6); return { full: grow(a, 7, (x, i) => x * 3 - k * (i + 1)), explain: `כל מספר = הקודם ×3, פחות מספר שגדל בכל צעד: ${k}, ${2 * k}, ${3 * k}…` }; }, (r) => { const a = r.int(1, 14), k = r.int(1, 7); return { full: grow(a, 8, (x, i) => x * 2 + k * (i + 1)), explain: `כל מספר = הקודם ×2, ועוד מספר שגדל בכל צעד: ${k}, ${2 * k}, ${3 * k}…` }; }],
    [(r) => { const a = r.int(1, 45), st = r.int(1, 4); return { full: grow(a, 8, (x, i) => x * 2 + (st + i) ** 2), explain: `כל מספר = הקודם ×2, ועוד ריבוע: ${st ** 2}, ${(st + 1) ** 2}, ${(st + 2) ** 2}…` }; }],
  ],
  alt: [
    [(r) => { const [A, B] = r.sample([aff, sqs, inc], 2); return two(A(r), B(r)); }],
    [(r) => { const L = [lin(r), lin(r), lin(r)]; const g = r.int(1, 9), q = r.int(1, 9), f = r.shuffle([L[0], [`כל מספר פי 2`, (i) => g * 2 ** i], [`ריבועים של ${q}, ${q + 1}, ${q + 2}…`, (i) => (q + i) ** 2]]); return { full: seq(12, (i) => f[i % 3][1](Math.floor(i / 3))), explain: `שלוש סדרות משולבות, כל אחת בכל מקום שלישי: ${f.map((x) => x[0]).join('; ')}.` }; }],
  ],
  fib: [
    [(r) => { const k = r.int(1, 4), s = [r.int(1, 9), r.int(1, 12)]; while (s.length < 8) s.push(s[s.length - 1] + s[s.length - 2] + k * (s.length - 1)); return { full: s, explain: `כל מספר = סכום שני הקודמים, ועוד מספר שגדל בכל צעד: ${k}, ${2 * k}, ${3 * k}…` }; }],
    [(r) => { const [p, q, t] = r.pick([[2, 1, 'פעמיים המספר הקודם, ועוד המספר שלפניו'], [1, 2, 'המספר הקודם, ועוד פעמיים המספר שלפניו'], [3, -1, 'שלוש פעמים המספר הקודם, פחות המספר שלפניו'], [1, 3, 'המספר הקודם, ועוד שלוש פעמים המספר שלפניו']]), a = r.int(1, 8), b = r.int(1, 12); if (b <= a && p === 3) return null; const s = [a, b]; while (s.length < 8) s.push(p * s[s.length - 1] + q * s[s.length - 2]); return { full: s, explain: `כל מספר = ${t}.` }; }],
  ],
  diff2: [
    [(r) => { const a = r.int(1, 30), d = r.int(1, 7), e = r.int(1, 4), g = r.int(1, 3); let D = d, E = e; const s = [a]; for (let i = 0; i < 8; i++) { s.push(s[i] + D); D += E; E += g; } return { full: s, explain: `ההפרשים (${d}, ${d + e}, ${d + 2 * e + g}…) גדלים בעצמם בקצב שעולה ב־${g} בכל צעד.` }; }],
    [(r) => { const a = r.int(1, 30), D = [r.int(1, 7), r.int(1, 9)]; while (D.length < 8) D.push(D[D.length - 1] + D[D.length - 2]); return { full: grow(a, 9, (x, i) => x + D[i]), explain: `כל הפרש הוא סכום שני ההפרשים שלפניו: ${D.slice(0, 5).join(', ')}…` }; }],
  ],
  powers: [
    [(r) => { const st = r.int(1, 8), k = r.pick([2, 3, 4, 5]), c = r.pick([1, 2, 3, 4, 5, -1, -2]); return { full: seq(7, (i) => k * (st + i) ** 2 + c), explain: `ריבועים כפול ${k} ${c > 0 ? 'ועוד' : 'פחות'} ${Math.abs(c)}: ${k}×${st}² ${pm(c)}, ${k}×${st + 1}² ${pm(c)}…` }; }, (r) => { const st = r.int(1, 6), k = r.pick([1, 2, 3, 4, -1]); return { full: seq(7, (i) => (st + i) ** 3 + k * (st + i)), explain: `n³ ${k > 0 ? '+' : '−'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}n עבור n = ${st}, ${st + 1}, ${st + 2}…` }; }],
    [(r) => { const st = r.int(0, 4), n = r.int(1, 9), c = r.int(0, 6); return { full: seq(9, (i) => 2 ** (st + i) + (n + i) ** 2 + c), explain: `חזקה של 2 ועוד ריבוע${c ? ` ועוד ${c}` : ''}: ${2 ** st}+${n}², ${2 ** (st + 1)}+${n + 1}², ${2 ** (st + 2)}+${n + 2}²…` }; }],
  ],
  mixed: [
    [(r) => { const a = r.int(3, 14), k = r.int(1, 7), j = r.int(2, 9), g = r.int(1, 3); const s = grow(a, 11, (x, i) => (i % 3 === 0 ? x * 2 : i % 3 === 1 ? x - j : x + k + g * Math.floor(i / 3))); if (Math.min(...s) < 1) return null; return { full: s, explain: `שלוש פעולות במחזור: ×2, ${pm(-j)}, ואז מוסיפים מספר שגדל בכל סיבוב: ${k}, ${k + g}, ${k + 2 * g}…` }; }],
    [(r) => { const a = r.int(2, 9), k = r.int(1, 9), j = r.int(2, 9), l = r.int(1, 9); const s = grow(a, 12, (x, i) => [x + k, x * 2, x - j, x + l][i % 4]); if (Math.min(...s) < 1 || s[4] <= s[0]) return null; return { full: s, explain: `ארבע פעולות במחזור: ${pm(k)}, ×2, ${pm(-j)}, ${pm(l)}, ושוב מההתחלה.` }; }],
  ],
};
export function series7(seed, sub, lv) {
  const r = makeRng(seed), s = P[sub] ? sub : 'add', make = r.pick(P[s][lv - 4]);
  for (let k = 0; k < 500; k++) { const b = make(r); if (b) return pairQuestion(r, s, seed, b); }
  throw new Error('no series');
}
