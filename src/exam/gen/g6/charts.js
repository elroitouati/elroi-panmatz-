// הסקה מתרשים — רמה 3 אמיתית (קודם רמות 2 ו־3 היו אותו מחולל).
// אותו תרשים כמו ברמה 2 (שתי סדרות), אבל כל שאלה דורשת לפחות שני שלבי חישוב.
import { makeRng, withDistractors } from '../rng';

const SETS = [
  { title: 'מכירות של שתי חנויות (ביחידות)', labels: ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי'], series: ['חנות א׳', 'חנות ב׳'] },
  { title: 'מספר מתגייסים לשתי יחידות', labels: ['2021', '2022', '2023', '2024', '2025'], series: ['יחידה א׳', 'יחידה ב׳'] },
  { title: 'כמות גשם בשתי ערים (מ״מ)', labels: ['אוק׳', 'נוב׳', 'דצמ׳', 'ינו׳', 'פבר׳', 'מרץ'], series: ['חיפה', 'באר שבע'] },
  { title: 'ייצור בשני מפעלים (בטונות)', labels: ['רבעון 1', 'רבעון 2', 'רבעון 3', 'רבעון 4'], series: ['מפעל א׳', 'מפעל ב׳'] },
  { title: 'מבקרים בשני מוזיאונים (באלפים)', labels: ['יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'], series: ['מוזיאון א׳', 'מוזיאון ב׳'] },
];
const SUBS = ['read', 'compare', 'change'];
const int = Number.isInteger;
const sum = (a) => a.reduce((x, y) => x + y, 0);
const pre = (p, l) => (/^\d/.test(l) ? `${p}־${l}` : `${p}${l}`);

const KINDS = {
  read: [
    // חלק של סדרה אחת מתוך שתי העמודות באותה תקופה
    ({ r, A, B, L, S, n }) => { const k = r.int(0, n - 1), w = r.int(0, 1), V = [A, B][w], all = A[k] + B[k], ans = (V[k] / all) * 100;
      if (!int(ans) || ans === 50) return null;
      return { pct: true, ans, text: `איזה אחוז מהסכום של שתי העמודות ${pre('ב', L[k])} שייך ל${S[w]}?`, d: [100 - ans, Math.round((V[k] / sum(V)) * 100), Math.round((V[k] / (all - V[k])) * 100), ans + 10, ans - 10],
        ex: `${pre('ב', L[k])}: ${A[k]} + ${B[k]} = ${all}. ${S[w]}: ${V[k]}. ${V[k]}/${all} = ${ans}%.` }; },
    // סכום של שלוש תקופות רצופות בשתי הסדרות
    ({ r, A, B, L, S, n }) => { const i = r.int(0, n - 3), a = sum(A.slice(i, i + 3)), b = sum(B.slice(i, i + 3)), ans = a + b;
      return { ans, text: `מה הסכום של ${S[0]} ו${S[1]} יחד בכל התקופות שבין ${L[i]} ל${/^\d/.test(L[i + 2]) ? '־' : ''}${L[i + 2]} (כולל)?`, d: [ans - A[i + 1] - B[i + 1], a * 2, b * 2, ans - A[i + 2] - B[i + 2]],
        ex: `${S[0]}: ${A.slice(i, i + 3).join(' + ')} = ${a}. ${S[1]}: ${B.slice(i, i + 3).join(' + ')} = ${b}. ביחד ${ans}.` }; },
  ],
  compare: [
    // בכמה אחוזים סכום אחד גדול מהשני
    ({ A, B, S }) => { const a = sum(A), b = sum(B), w = a > b ? 0 : 1, hi = Math.max(a, b), lo = Math.min(a, b), ans = ((hi - lo) / lo) * 100;
      if (!int(ans) || ans < 5) return null;
      return { pct: true, ans, text: `בכמה אחוזים גדול הסכום הכולל של ${S[w]} מהסכום הכולל של ${S[1 - w]}?`, d: [Math.round(((hi - lo) / hi) * 100), Math.round((lo / hi) * 100), ans + 10, ans - 5, ans + 5],
        ex: `${S[0]}: ${a}. ${S[1]}: ${b}. ההפרש ${hi - lo} מחולק בסכום הקטן ${lo}: ${ans}%.` }; },
    // הפרש ממוצעים
    ({ A, B, S, n }) => { const a = sum(A), b = sum(B), ans = Math.abs(a - b) / n; if (!int(ans) || !ans) return null; const w = a > b ? 0 : 1;
      return { ans, text: `בכמה גדול הממוצע לתקופה של ${S[w]} מהממוצע לתקופה של ${S[1 - w]}?`, d: [Math.abs(a - b), Math.abs(a - b) / 2, ans * 2, ans + 2, ans - 2],
        ex: `סכומים: ${a} ו־${b}. ההפרש ${Math.abs(a - b)} חלקי ${n} תקופות = ${ans}.` }; },
    // מעל הממוצע של הסדרה השנייה
    ({ A, B, S, n }) => { const av = sum(B) / n; if (!int(av)) return null; const ans = A.filter((v) => v > av).length; if (!ans || ans === n || A.includes(av)) return null;
      return { small: true, ans, text: `בכמה תקופות היה הערך של ${S[0]} גבוה מהממוצע של ${S[1]}?`, d: [n - ans, A.filter((v, i) => v > B[i]).length, ans + 1, ans - 1, ans + 2],
        ex: `הממוצע של ${S[1]}: ${sum(B)}/${n} = ${av}. ב${S[0]} גבוהים ממנו: ${A.filter((v) => v > av).join(', ')} — ${ans === 1 ? 'תקופה אחת' : `${ans} תקופות`}.` }; },
  ],
  change: [
    // שינוי באחוזים של שתי הסדרות יחד
    ({ r, A, B, L, n }) => { const i = r.int(0, n - 2), j = r.int(i + 1, n - 1), a = A[i] + B[i], b = A[j] + B[j], ans = ((b - a) / a) * 100;
      if (!int(ans) || !ans || Math.abs(ans) > 150) return null;
      return { pct: true, ans, text: `בכמה אחוזים השתנה הסכום של שתי הסדרות יחד ${pre('מ', L[i])} ${pre('ל', L[j])}? (שלילי = ירידה)`, d: [Math.round(((b - a) / b) * 100), -ans, Math.round(((A[j] - A[i]) / A[i]) * 100), ans + 10, ans - 10],
        ex: `${L[i]}: ${A[i]} + ${B[i]} = ${a}. ${L[j]}: ${A[j]} + ${B[j]} = ${b}. השינוי ${b - a} חלקי ${a}: ${ans}%.` }; },
    // תחזית: שני שינויים שונים, ואז סכום
    ({ r, A, B, L, S, n }) => { const p = r.pick([10, 20, 25, 50]), q = r.pick([10, 20, 25, 50]), a = A[n - 1] * (1 + p / 100), b = B[n - 1] * (1 - q / 100), ans = a + b;
      if (!int(a) || !int(b)) return null;
      return { ans, text: `בתקופה שאחרי ${L[n - 1]} הערך של ${S[0]} עלה ב־${p}%, והערך של ${S[1]} ירד ב־${q}%. מה היה הסכום של שניהם באותה תקופה?`, d: [A[n - 1] + B[n - 1], A[n - 1] * (1 - p / 100) + B[n - 1] * (1 + q / 100), ((A[n - 1] + B[n - 1]) * (100 + p - q)) / 100, a + B[n - 1]],
        ex: `${S[0]}: ${A[n - 1]} ועוד ${p}% = ${a}. ${S[1]}: ${B[n - 1]} פחות ${q}% = ${b}. ביחד ${ans}.` }; },
  ],
};

export function charts6(seed, sub) {
  const r = makeRng(seed), picked = r.pick(SUBS), s = SUBS.includes(sub) ? sub : picked;
  const kind = r.pick(KINDS[s]);
  for (let k = 0; k < 4000; k++) {
    const set = r.pick(SETS), step = r.pick([10, 20]), L = set.labels, n = L.length;
    const A = L.map(() => step * r.int(2, 11)), B = L.map(() => step * r.int(2, 11));
    const q = kind({ r, A, B, L, S: set.series, n });
    if (!q) continue;
    const g = q.pct ? 5 : q.small ? 1 : step;
    const ds = [...q.d, ...[1, -1, 2, -2, 3].map((x) => q.ans + x * g)].filter((x) => int(x) && x !== q.ans && (s === 'change' && q.pct ? x > -100 : x > 0) && (!q.small || x <= n));
    const { options, answer } = withDistractors(r, q.ans, ds, String);
    if (options.length < 4) continue;
    return { topic: 'charts', sub: s, seed, kind: 'chart', v: 2, chart: { type: 'bars2', title: set.title, labels: L, series: set.series, values: [A, B], step }, prompt: q.text, options: options.map((o) => (q.pct ? `${o}%` : String(o))), answer, explain: q.ex };
  }
  throw new Error('no chart question');
}
