// צורות — מהדורה 6: רמה 2 אמיתית לסיבוב ולתנועה (קודם היא הייתה זהה לרמת המבחן). שאר השאלות — ממהדורה 5.
//  • סיבוב, רמה 2: שני מחוגים באותו כיוון, בקצב שונה.   • כמות, רמה 2: התא השלישי = סכום או הפרש של שני הראשונים.
import { makeRng, withDistractors } from '../rng';
import { figures5, opAnswers } from '../g5/figures';

const m8 = (x) => ((x % 8) + 8) % 8;
const key = (c) => JSON.stringify(c);
const deg = (s) => `${Math.abs(s) * 45}° ${s > 0 ? 'עם כיוון השעון' : 'נגד כיוון השעון'}`;

function hands(r) {
  const sg = r.pick([1, -1]), [s1, s2] = r.pick([[1, 2], [2, 1], [0, 1], [0, 2], [1, 0], [2, 0], [2, 3], [3, 1]]).map((x) => x * sg), cells = [];
  for (let row = 0; row < 3; row++) { const a = r.int(0, 7), b = r.int(0, 7); for (let c = 0; c < 3; c++) cells.push({ t: 'hands', a: m8(a + s1 * c), b: m8(b + s2 * c) }); }
  const c = cells[8], say = (s) => (s ? `מסתובב ${deg(s)} בכל תא` : 'לא זז');
  return { cells, correct: c, wrong: [{ ...c, a: m8(c.a + 1) }, { ...c, b: m8(c.b + 1) }, { ...c, a: c.b, b: c.a }, { ...c, b: m8(c.b - 1) }, { ...c, a: m8(c.a + 4) }],
    explain: `משמאל לימין: המחוג הארוך (עם הנקודה) ${say(s1)}, והמחוג הקצר ${say(s2)}. עוקבים אחרי כל מחוג לבד.` };
}
function sums(r) {
  const plus = r.chance(0.6), ks = r.shuffle(['dot', 'square', 'tri']), perRow = r.chance(0.5), cells = [];
  for (let row = 0; row < 3; row++) {
    let a, b; if (plus) { a = r.int(1, 5); b = r.int(1, Math.min(4, 9 - a)); } else { a = r.int(3, 9); b = r.int(1, a - 1); }
    [a, b, plus ? a + b : a - b].forEach((n) => cells.push({ t: 'many', k: perRow ? ks[row] : ks[0], n }));
  }
  const [x, y, c] = [cells[6], cells[7], cells[8]];
  const wrong = [{ ...c, n: plus ? Math.abs(x.n - y.n) : x.n + y.n }, { ...c, n: c.n + 1 }, { ...c, n: c.n - 1 }, { ...c, k: ks[perRow ? 0 : 1] }, { ...c, n: c.n + 2 }, { ...c, n: y.n }].filter((w) => w.n >= 1 && w.n <= 9);
  return { cells, correct: c, wrong, explain: `בכל שורה, מספר הצורות בתא השלישי הוא ${plus ? 'סכום' : 'ההפרש'} של שני התאים הראשונים: ${x.n} ${plus ? '+' : '−'} ${y.n} = ${c.n}.`, plus };
}
// השורות הראשונות חייבות לפסול חוק אחר ("גדל בקבוע"), אחרת יש שתי תשובות אפשריות
const clear = (q) => { const n = q.cells.map((c) => c.n); return !(n[1] - n[0] === n[2] - n[1] && n[4] - n[3] === n[5] - n[4]) && !(n[0] + n[1] === n[2] && n[0] - n[1] === n[2]); };

// חיבור / ביטול, רמה 3: יותר קווים ומשבצות בכל תא, וכל המסיחים שונים מהתשובה בפריט אחד או שניים בלבד
const srt = (a) => [...new Set(a)].sort((x, y) => x - y);
function dense(r, s) {
  const un = s === 'union', N = un ? 8 : 9, t = un ? 'spokes' : 'grid', all = Array.from({ length: N }, (_, i) => i);
  const op = (a, b) => srt([...a, ...b].filter((x) => un || !(a.includes(x) && b.includes(x))));
  for (let k = 0; k < 600; k++) {
    const byCol = r.chance(0.5), g = [[], [], []]; let bad = false;
    for (let i = 0; i < 3; i++) {
      const a = srt(r.sample(all, un ? r.int(3, 4) : r.int(4, 6))), b = srt(r.sample(all, un ? r.int(2, 4) : r.int(4, 6))), c = op(a, b);
      if (c.length < 2 || c.length > N - 1 || !a.some((x) => b.includes(x)) || String(a) === String(b)) bad = true;
      if (byCol) { g[0][i] = a; g[1][i] = b; g[2][i] = c; } else { g[i][0] = a; g[i][1] = b; g[i][2] = c; }
    }
    const cells = g.flat().map((x) => ({ t, s: x }));
    if (bad || opAnswers(cells).size !== 1) continue;
    const c = cells[8].s, drop = r.pick(c), more = r.pick(all.filter((x) => !c.includes(x))), drop2 = r.pick(c.filter((x) => x !== drop));
    const wrong = r.shuffle([c.filter((x) => x !== drop), srt([...c, more]), srt([...c.filter((x) => x !== drop2), more])]).map((x) => ({ t, s: x }));
    return { cells, correct: cells[8], wrong, explain: `${byCol ? 'בכל טור, מלמעלה למטה' : 'בכל שורה, משמאל לימין'}: ${un ? 'התא השלישי מחבר את כל הקווים של שני התאים הראשונים' : 'משבצת ששחורה בשני התאים הראשונים נמחקת, ומשבצת ששחורה רק באחד מהם נשארת'}. התשובות דומות מאוד — בודקים ${un ? 'קו־קו' : 'משבצת־משבצת'}.` };
  }
  return null;
}
// שלוש תכונות, רמה 3: צורה ומילוי פעם אחת בכל שורה וטור, והכמות = סכום (או הפרש) של שני התאים הראשונים בשורה
function mixed(r) {
  const plus = r.chance(0.6), K = r.shuffle(['circle', 'square', 'tri']), F = r.shuffle(['none', 'half', 'full']), sk = r.pick([1, 2]), sf = r.pick([1, 2]);
  const rows = r.shuffle(plus ? [[1, 1, 2], [1, 2, 3], [2, 1, 3]] : [[2, 1, 1], [3, 1, 2], [3, 2, 1]]), cells = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) cells.push({ t: 'multi', k: K[(row * sk + col) % 3], f: F[(row * sf + col) % 3], n: rows[row][col] });
  const c = cells[8], o = (arr, v) => r.pick(arr.filter((x) => x !== v));
  const wrong = r.shuffle([{ ...c, n: o([1, 2, 3], c.n) }, { ...c, k: o(K, c.k) }, { ...c, f: o(F, c.f) }]);
  return { cells, correct: c, wrong, explain: `כל צורה וכל מילוי מופיעים פעם אחת בכל שורה ובכל טור. הכמות היא חוק אחר: בכל שורה, התא השלישי הוא ${plus ? 'סכום' : 'ההפרש'} של שני הראשונים: ${rows[2][0]} ${plus ? '+' : '−'} ${rows[2][1]} = ${c.n}.` };
}

export function figures6(seed, sub, lv) {
  const top = lv === 3 && ['union', 'xor', 'shade'].includes(sub);
  if (!top && (lv !== 2 || (sub !== 'rotate' && sub !== 'count'))) return figures5(seed, sub, lv);
  const r = makeRng(seed);
  if (top) {
    const q3 = sub === 'shade' ? mixed(r) : dense(r, sub);
    if (!q3) return figures5(seed, sub, lv);
    const { options, answer } = withDistractors(r, q3.correct, q3.wrong, key);
    return { topic: 'figures', sub, seed, kind: 'figures', ltr: true, prompt: 'איזה תא משלים את המטריצה?', matrix: q3.cells.slice(0, 8), options, answer, explain: q3.explain };
  }
  let q = sub === 'rotate' ? hands(r) : sums(r);
  for (let k = 0; sub === 'count' && !clear(q) && k < 50; k++) q = sums(r);
  const { options, answer } = withDistractors(r, q.correct, q.wrong, key);
  return { topic: 'figures', sub, seed, kind: 'figures', ltr: true, prompt: 'איזה תא משלים את המטריצה?', matrix: q.cells.slice(0, 8), options, answer, explain: q.explain };
}
