// תפיסה מרחבית — ספירת קוביות, פריסה של קובייה, סיבוב מול תמונת ראי, גלגול קובייה.
import { makeRng, withDistractors } from '../rng';

const base = (sub, seed) => ({ topic: 'spatial', sub, seed, kind: 'spatial' });
const LET = ['A', 'B', 'C', 'D', 'E', 'F']; // לועזית, כדי שלא יתבלבלו עם א–ד של התשובות

// ---------- ערימת קוביות ----------
// h[i][j] = גובה העמודה. i גדל לכיוון הצופה מימין, j לכיוון הצופה משמאל. מבט איזומטרי מכיוון (1,1,1).
// ראש העמודה נראה אם קו מבט מאחד משני חצאי הפאה העליונה לא נחסם. כל עמודה חייבת להיראות, אחרת אי אפשר לדעת את הגובה.
export function topVisible(h, i, j) {
  const z = h[i][j];
  return [[2 / 3, 1 / 3], [1 / 3, 2 / 3]].some(([u, v]) => {
    for (let t = 0.02; t < 6; t += 0.02) { const a = Math.floor(i + u + t), b = Math.floor(j + v + t); if (a >= h.length || b >= h[0].length) return true; if (h[a][b] > z + t) return false; }
    return true;
  });
}
const sum = (h) => h.flat().reduce((a, x) => a + x, 0);
function cubes(seed, lv) {
  const r = makeRng(seed), [w, d, max] = [null, [2, 3, 3], [3, 3, 3], [3, 4, 4]][lv];
  let h, k = 0;
  do { h = Array.from({ length: w }, () => Array.from({ length: d }, () => r.pick(lv === 1 ? [1, 1, 2, 2, 3, 0] : [0, 1, 1, 2, 2, 3, max]))); k++; }
  while (k < 4000 && (h.some((row, i) => row.some((_, j) => !topVisible(h, i, j))) || sum(h) < 4 + lv * 2 || h[w - 1].every((x) => !x) || h.every((row) => !row[d - 1]) || h[0].every((x) => !x) || h.every((row) => !row[0])));
  const n = sum(h), hi = Math.max(...h.flat()), fill = lv === 3 && r.chance(0.5), ans = fill ? w * d * hi - n : n, cols = h.flat().filter(Boolean).sort((a, b) => b - a).join(' + ');
  const seenTop = h.flat().filter(Boolean).length;
  const { options, answer } = withDistractors(r, ans, [fill ? n : null, ...r.shuffle([ans - 1, ans + 1, ans + 2, ans - 2]), seenTop].filter((x) => x != null && x > 0), String);
  return { ...base('cubes', seed), diagram: { t: 'cubes', h }, prompt: fill ? `כמה קוביות צריך להוסיף כדי להשלים לתיבה מלאה של ${w} על ${d} ובגובה ${hi}?` : 'כמה קוביות יש בערימה? מתחת לכל קובייה גבוהה יש קוביות עד הרצפה.', options: options.map(String), answer,
    explain: `סופרים לפי עמודות: ${cols} = ${n}.${fill ? ` תיבה מלאה: ${w} × ${d} × ${hi} = ${w * d * hi}, ולכן חסרות ${ans}.` : ' הקוביות הנסתרות שמתחת לגבוהות נספרות גם הן.'}` };
}

// ---------- פריסה של קובייה ----------
const NETS = [ // עמודה, שורה של כל אחת משש הפאות. רמה 1: צלבים. מרמה 2: גם מדרגות
  [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
];
const neg = (v) => v.map((x) => -x), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// קיפול: לכל ריבוע הנורמל החוצה (n), הכיוון ימינה (x) ולמטה (y) על הדף. הציור הוא הצד החיצוני.
export function fold(cells) {
  const at = {}, key = (c) => c.join(); at[key(cells[0])] = { n: [0, 0, 1], x: [1, 0, 0], y: [0, -1, 0] };
  const queue = [cells[0]];
  while (queue.length) {
    const c = queue.shift(), f = at[key(c)];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const e = [c[0] + dx, c[1] + dy];
      if (!cells.some((z) => key(z) === key(e)) || at[key(e)]) continue;
      at[key(e)] = dx === 1 ? { n: f.x, x: neg(f.n), y: f.y } : dx === -1 ? { n: neg(f.x), x: f.n, y: f.y } : dy === 1 ? { n: f.y, x: f.x, y: neg(f.n) } : { n: neg(f.y), x: f.x, y: f.n };
      queue.push(e);
    }
  }
  return cells.map((c) => at[key(c)]);
}
const turnNet = (r, net) => { let c = net.map((x) => x.slice()); if (r.chance(0.5)) c = c.map(([x, y]) => [-x, y]); for (let k = r.int(0, 3); k > 0; k--) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map((q) => q[0])), my = Math.min(...c.map((q) => q[1])); return c.map(([x, y]) => [x - mx, y - my]); };
const eq = (a, b) => a.every((x, i) => x === b[i]);
function net(seed, lv) {
  const r = makeRng(seed), cells = turnNet(r, r.pick(lv === 1 ? NETS.slice(0, 6) : NETS)), f = fold(cells), L = r.shuffle(LET), i = r.int(0, 5), opp = (a) => f.findIndex((z) => eq(z.n, neg(f[a].n)));
  const diagram = { t: 'net', cells: cells.map((c, k) => [...c, L[k]]) }, o = opp(i), rest = [0, 1, 2, 3, 4, 5].filter((k) => k !== i && k !== o);
  const pairs = `הזוגות הנגדיים: ${[0, 1, 2, 3, 4, 5].filter((a) => a < opp(a)).map((a) => `${L[a]} מול ${L[opp(a)]}`).join(', ')}.`;
  if (lv < 3) {
    const { options, answer } = withDistractors(r, L[o], r.shuffle(rest).map((k) => L[k]), String);
    return { ...base('net', seed), diagram, prompt: `מקפלים את הפריסה לקובייה. איזו אות תהיה מול ${L[i]}?`, options, answer, explain: `${pairs} בשורה של שלושה ריבועים, הראשון והשלישי הם נגדיים.` };
  }
  // רמה 3: פאה אחת למעלה ואחת לפנים. מה מימין?
  const front = r.pick(rest), right = cross(f[front].n, neg(f[i].n)), k = f.findIndex((z) => eq(z.n, right)), left = opp(k);
  const { options, answer } = withDistractors(r, L[k], [L[left], ...r.shuffle([L[o], L[opp(front)]])], String);
  return { ...base('net', seed), diagram, prompt: `מקפלים את הפריסה לקובייה, והאותיות בצד החיצוני. הפאה ${L[i]} למעלה, והפאה ${L[front]} פונה אליך. איזו אות תהיה בצד ימין?`, options, answer,
    explain: `${pairs} לכן בצדדים נשארות ${L[k]} ו־${L[left]}. לפי הסדר שלהן סביב ${L[i]} בפריסה, ${L[k]} מימין ו־${L[left]} משמאל.` };
}

// ---------- סיבוב מול תמונת ראי ----------
const norm = (c) => { const x = Math.min(...c.map((q) => q[0])), y = Math.min(...c.map((q) => q[1])); return c.map((q) => [q[0] - x, q[1] - y, q[2] || 0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
const rot = (c, k) => { let o = c; for (let i = 0; i < ((k % 4) + 4) % 4; i++) o = o.map(([x, y, d]) => [-y, x, d]); return norm(o); }, flip = (c) => norm(c.map(([x, y, d]) => [-x, y, d])), id = (c) => JSON.stringify(norm(c));
export const isTurn = (a, b) => [0, 1, 2, 3].some((k) => id(rot(a, k)) === id(b));
function turn(seed, lv) {
  const r = makeRng(seed), size = 4 + lv; let c;
  do { c = [[0, 0, 0]]; while (c.length < size) { const [x, y] = r.pick(c), [a, b] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (!c.some((q) => q[0] === x + a && q[1] === y + b)) c.push([x + a, y + b, 0]); } if (lv > 1) c = c.map((q, i) => [q[0], q[1], i === 2 ? 1 : 0]); c = norm(c); }
  while (Math.max(...c.map((q) => Math.max(q[0], q[1]))) > 3 || isTurn(c, flip(c)) || new Set([0, 1, 2, 3].map((k) => id(rot(c, k)))).size < 4);
  const S = (x) => ({ t: 'poly', c: x }), m = flip(c), odd = lv === 3 && r.chance(0.5), k = r.int(1, 3);
  const right = odd ? S(rot(m, r.int(0, 3))) : S(rot(c, k)), wrong = odd ? r.shuffle([1, 2, 3]).map((q) => S(rot(c, q))) : r.shuffle([0, 1, 2, 3]).slice(0, 3).map((q) => S(rot(m, q)));
  const { options, answer } = withDistractors(r, right, wrong);
  return { ...base('turn', seed), whole: true, diagram: S(c), prompt: odd ? 'שלוש מהתשובות הן הצורה הזאת אחרי סיבוב. איזו היא תמונת ראי?' : 'איזו תשובה היא אותה צורה אחרי סיבוב, בלי להפוך אותה?', options, answer,
    explain: odd ? 'שום סיבוב לא יביא את התשובה הזאת לצורה המקורית, רק היפוך כמו במראה.' : `זו הצורה אחרי סיבוב של ${k * 90}° עם כיוון השעון. שאר התשובות הן תמונת ראי שלה. בוחרים קצה בולט אחד ובודקים לאיזה צד פונה ההמשך שלו.` };
}

// ---------- גלגול קובייה ----------
const ROLL = { 'ימינה': (s) => ({ t: s.l, r: s.t, b: s.r, l: s.b, f: s.f, k: s.k }), 'שמאלה': (s) => ({ t: s.r, l: s.t, b: s.l, r: s.b, f: s.f, k: s.k }), 'קדימה, אליך': (s) => ({ t: s.k, f: s.t, b: s.f, k: s.b, l: s.l, r: s.r }), 'אחורה, ממך והלאה': (s) => ({ t: s.f, k: s.t, b: s.k, f: s.b, l: s.l, r: s.r }) };
export const rollDie = (s, moves) => moves.reduce((a, m) => ROLL[m](a), s);
function die(seed, lv) {
  const r = makeRng(seed), L = r.shuffle(LET), s = { t: L[0], f: L[1], r: L[2], b: L[3], k: L[4], l: L[5] }, names = Object.keys(ROLL), back = { 0: 1, 1: 0, 2: 3, 3: 2 }; let moves = [];
  do { moves = []; while (moves.length < lv) { const m = r.pick(names), p = moves.length ? names.indexOf(moves[moves.length - 1]) : -1; if (p >= 0 && back[p] === names.indexOf(m)) continue; moves.push(m); } }
  while (lv > 1 && new Set(moves.map((m) => names.indexOf(m) >> 1)).size < 2); // לפחות שני כיוונים, אחרת אין מה לדמיין
  const end = rollDie(s, moves), side = lv === 1 ? 't' : r.pick(['t', 'f', 'r'].filter((x) => end[x] !== s[x])), where = { t: 'למעלה', f: 'בפאה שפונה אליך', r: 'בצד ימין' }[side], tops = [s.t]; let q = s; moves.forEach((m) => { q = ROLL[m](q); tops.push(q.t); });
  const { options, answer } = withDistractors(r, end[side], [s[side], ...r.shuffle([end.t, end.f, end.r, end.b, end.k, end.l])], String);
  return { ...base('die', seed), diagram: { t: 'die', top: s.t, front: s.f, right: s.r }, prompt: `בקובייה: ${s.t} מול ${s.b}, ${s.f} מול ${s.k}, ${s.r} מול ${s.l}.\nמגלגלים אותה ${moves.map((m) => (m.includes(',') ? m.replace(',', ' (') + ')' : m)).join(', ואז ').replace(/ \( /g, ' (')}. איזו אות תהיה ${where}?`, options, answer,
    explain: `למעלה, שלב אחר שלב: ${tops.join(', ואז ')}. בכל גלגול ארבע פאות מתחלפות במעגל, ושתי הפאות שבצירים לא זזות.${side === 't' ? '' : ` בסוף ${where}: ${end[side]}.`}` };
}
const MAKE = { cubes, net, turn, die };
export const spatialQuestion = (seed, sub, lv = 1) => (MAKE[sub] || MAKE[makeRng(seed ^ 0x3c6f).pick(Object.keys(MAKE))])(seed, Math.min(3, Math.max(1, lv)));
