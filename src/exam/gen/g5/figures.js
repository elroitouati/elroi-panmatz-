// סדרות צורות — מהדורה 5.
//  • חיבור / ביטול: בלי מטריצות דו־משמעיות. במחולל הקודם, כשבשתי השורות הראשונות לא היה אף קו
//    משותף, גם "חיבור" וגם "ביטול" התאימו — ושתי התשובות הופיעו באפשרויות (כ־8% מהשאלות).
//  • בלי "תאומים": ברמת המבחן הופיעה לפעמים (כ־22%) אפשרות שנראית זהה לתשובה הנכונה אבל נחשבה טעות.
//  • תנועה וספירה, צורה ומילוי ברמת המבחן: הרבה יותר מטריצות שונות (היו 6 ו־36).
import { makeRng, withDistractors } from '../rng';
import { figuresQuestion as hard } from '../figures';
import { figuresQuestion as easy } from '../v1/figures';

const SUBS = ['rotate', 'union', 'xor', 'count', 'shade'];
const key = (c) => JSON.stringify(c);
const sig = (a) => [...a].sort((x, y) => x - y).join();
const uni = (a, b) => sig(new Set([...a, ...b]));
const xor = (a, b) => sig([...a, ...b].filter((x) => !(a.includes(x) && b.includes(x))));
const step = (s) => (s + 0x9e3779b1) >>> 0;

// כל התשובות שאפשר להגיע אליהן בחוק חיבור או ביטול, לפי שורה או לפי טור
export function opAnswers(m) {
  const g = m.map((c) => c.s), out = new Set();
  for (const op of [uni, xor]) {
    if (op(g[0], g[1]) === sig(g[2]) && op(g[3], g[4]) === sig(g[5])) out.add(op(g[6], g[7]));
    if (op(g[0], g[3]) === sig(g[6]) && op(g[1], g[4]) === sig(g[7])) out.add(op(g[2], g[5]));
  }
  return out;
}
function opQuestion(seed, s, lv) {
  let sd = seed;
  for (let k = 0; k < 400; k++, sd = step(sd)) {
    const q = lv === 1 ? easy(sd, s) : hard(sd, s);
    const a = q.matrix[6].s, b = q.matrix[7].s, c = q.matrix[2].s, d = q.matrix[5].s;
    const overlap = (x, y) => x.some((z) => y.includes(z));
    // בשאלת ביטול חייב להיות משהו שמתבטל גם בשורה האחרונה — אחרת זו שאלת חיבור
    const twins = new Set(q.options.map((o) => sig(o.s))).size < 4 || q.options.some((o) => 'a' in o);
    if (!twins && opAnswers(q.matrix).size === 1 && (overlap(a, b) || overlap(c, d))) return { ...q, seed };
  }
  return { ...hard(seed, s), seed };
}

function count(r) {
  const stp = r.pick([1, 1, 2, -1]), kinds = ['dot', 'square', 'tri'];
  const bases = r.sample(stp === 1 ? [1, 2, 3, 4, 5, 6] : stp === 2 ? [1, 2, 3, 4] : [3, 4, 5, 6, 7], 3);
  const perRow = r.chance(0.5), ks = r.shuffle(kinds);
  const cells = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) cells.push({ t: 'many', k: perRow ? ks[row] : ks[0], n: bases[row] + stp * col });
  const c = cells[8];
  const wrong = r.shuffle([{ ...c, n: c.n + 1 }, { ...c, n: c.n - 1 }, { ...c, k: ks[perRow ? 0 : 1] }, { ...c, n: c.n - stp }, { ...c, n: c.n + stp }]).filter((x) => x.n >= 1 && x.n <= 9);
  return { cells, correct: c, wrong: [...wrong, { ...c, k: ks[1], n: c.n + 1 }, { ...c, n: c.n + 2 }].filter((x) => x.n <= 9),
    explain: `בכל שורה, משמאל לימין, מספר הצורות ${stp > 0 ? 'גדל' : 'קטן'} ב־${Math.abs(stp)}${perRow ? ', ולכל שורה צורה משלה' : ''}. בשורה האחרונה: ${cells[6].n}, ${cells[7].n}, ${c.n}.` };
}
// כל תכונה מופיעה פעם אחת בכל שורה ובכל טור. שני סידורים אפשריים של ריבוע לטיני
function shade(r, lv) {
  const A = (row, col) => (row + col) % 3, B = (row, col) => (row * 2 + col) % 3;
  const [f1, f2] = r.chance(0.5) ? [A, B] : [B, A];
  const K = r.shuffle(['circle', 'square', 'tri']), F = r.shuffle(['none', 'half', 'full']), N = r.shuffle([1, 2, 3]);
  const mode = lv === 1 ? r.pick(['kf', 'kn', 'nf']) : 'knf';
  const f3 = r.chance(0.5) ? A : B;
  const mk = (row, col) => {
    if (mode === 'kf') return { t: 'shape', k: K[f1(row, col)], f: F[f2(row, col)] };
    if (mode === 'kn') return { t: 'multi', k: K[f1(row, col)], n: N[f2(row, col)], f: F[0] };
    if (mode === 'nf') return { t: 'multi', k: K[0], n: N[f1(row, col)], f: F[f2(row, col)] };
    return { t: 'multi', k: K[f1(row, col)], n: N[f2(row, col)], f: F[f3(row, col)] };
  };
  const cells = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) cells.push(mk(row, col));
  const c = cells[8], alt = (arr, v) => r.pick(arr.filter((x) => x !== v));
  const props = mode === 'kf' ? ['k', 'f'] : mode === 'kn' ? ['k', 'n'] : mode === 'nf' ? ['n', 'f'] : ['k', 'n', 'f'];
  const src = { k: K, f: F, n: N };
  const wrong = [];
  for (const p of props) wrong.push({ ...c, [p]: alt(src[p], c[p]) });
  wrong.push(props.reduce((o, p) => ({ ...o, [p]: alt(src[p], c[p]) }), c));
  for (const p of props) for (const v of src[p]) wrong.push({ ...c, [p]: v });
  const name = { k: 'צורה', f: 'סוג מילוי', n: 'כמות' };
  return { cells, correct: c, wrong, explain: `בכל שורה ובכל טור מופיעים פעם אחת בלבד: כל ${props.map((p) => name[p]).join(', כל ')}. בודקים כל תכונה לבד — מה שחסר בשורה האחרונה הוא התשובה.` };
}

export function figures5(seed, sub, lv) {
  const r = makeRng(seed);
  const picked = r.pick(SUBS);
  const s = SUBS.includes(sub) ? sub : picked;
  if (s === 'union' || s === 'xor') return opQuestion(seed, s, lv);
  if (s === 'rotate' || (s === 'count' && lv === 3)) return lv === 3 ? hard(seed, s) : easy(seed, s);
  const q = s === 'count' ? count(r) : shade(r, lv);
  const { options, answer } = withDistractors(r, q.correct, q.wrong, key);
  return { topic: 'figures', sub: s, seed, kind: 'figures', ltr: true, prompt: 'איזה תא משלים את המטריצה?', matrix: q.cells.slice(0, 8), options, answer, explain: q.explain };
}
