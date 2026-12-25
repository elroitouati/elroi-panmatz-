// הבנת הוראות — הוראה עם כמה שלבים או תנאים, ומבצעים אותה בדיוק. רמה = כמה שלבים ותנאים.
import { makeRng, withDistractors } from '../rng';

const ltr = (s) => `\u2066${s}\u2069`; // הרצף נקרא תמיד משמאל לימין, גם בתוך טקסט עברי

const base = (sub, seed) => ({ topic: 'instr', sub, seed, kind: 'text' });
const out = (r, q, right, wrong) => { const { options, answer } = withDistractors(r, right, wrong, String); return { ...q, options: options.map(String), answer }; };
const nums = (r, c, k = 1) => r.shuffle([c - 1, c + 1, c + 2, c - 2, c + 3, c + 4, c - 3].map((x) => x * k)).filter((x) => x >= 0);

// ספירה ואז תנאי: "אם יצא זוגי… אחרת…"
function count(seed, lv) {
  const r = makeRng(seed), d = r.int(1, 9), len = [0, 9, 11, 13][lv], n = r.int(2, 5), at = new Set(r.sample(Array.from({ length: len }, (_, i) => i), n));
  const seq = Array.from({ length: len }, (_, i) => (at.has(i) ? d : r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d))));
  const m = r.int(2, 4), p = r.int(2, 6), even = n % 2 === 0;
  let ans = even ? n * m : n + p, other = even ? n + p : n * m;
  let extra = '', exx = '';
  if (lv >= 2) { const k = r.int(4, 9), s = r.int(1, 3), big = ans > k; extra = `\nאם התוצאה גדולה מ־${k}, החסר ממנה ${s}.`; exx = big ? ` ${ans} גדול מ־${k}, ולכן ${ans} − ${s} = ${ans - s}.` : ` ${ans} אינו גדול מ־${k}, ולכן לא מחסירים.`; if (big) { other = ans; ans -= s; } }
  if (lv === 3) { const last = seq[len - 1]; extra += '\nלסיום, הוסף את הספרה הימנית ביותר ברצף.'; exx += ` ועוד הספרה הימנית ביותר (${last}): ${ans + last}.`; other = ans; ans += last; }
  return out(r, { ...base('count', seed), prompt: `לפניך רצף:\n${ltr(seq.join('  '))}\nספור כמה פעמים מופיעה הספרה ${d}.\nאם יצא מספר זוגי, כפול אותו ב־${m}. אם יצא אי־זוגי, הוסף לו ${p}.${extra}\nמה התוצאה?`,
    explain: `הספרה ${d} מופיעה ${n} פעמים. ${n} ${even ? `זוגי: ${n} × ${m} = ${n * m}` : `אי־זוגי: ${n} + ${p} = ${n + p}`}.${exx}` }, ans, [other, n, ...nums(r, ans)].filter((x) => x !== ans));
}

const WORDS = ['מחשבון', 'שולחן', 'מנורה', 'ארון', 'דלת', 'כיסא', 'גינה', 'חלון', 'ספרייה', 'רכבת', 'תפוח', 'צלחת', 'נמל', 'לוח', 'פרפר', 'קופסה', 'בקבוק', 'טלפון', 'ילקוט', 'עיפרון', 'סולם', 'הר', 'זית', 'אגוז', 'מדף', 'שעון', 'גשר', 'כדור', 'עוגה', 'תרמיל'];
const ORD = ['', 'ראשונה', 'שנייה', 'שלישית', 'רביעית', 'חמישית', 'שישית'], MORD = ['', 'הראשונה', 'השנייה', 'השלישית', 'הרביעית', 'החמישית', 'השישית'];
const FIN = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }, abc = (w) => [...w].map((x) => String.fromCharCode(1488 + 'אבגדהוזחטיכלמנסעפצקרשת'.indexOf(FIN[x] || x))).join('');
export const byAbc = (list) => [...list].sort((a, b) => (abc(a) < abc(b) ? -1 : 1));
// סידור לפי האלף־בית, ואז לקיחת מילה (וברמות הגבוהות: אות מתוכה)
function sort(seed, lv) {
  const r = makeRng(seed), n = [0, 5, 6, 6][lv];
  let list; do { list = r.sample(WORDS, n); } while (list.some((w) => w.length < (lv === 3 ? 3 : 2)));
  const s = byAbc(list), back = lv >= 2 && r.chance(0.5), k = r.int(2, n - 1), w = back ? s[n - k] : s[k - 1];
  const head = `המילים: ${list.join(', ')}.\nסדר אותן לפי סדר האלף־בית.`, ex = `הסדר: ${s.join(', ')}. המילה ה${ORD[k]}${back ? ' מהסוף' : ''} היא "${w}".`;
  if (lv < 3) return out(r, { ...base('sort', seed), prompt: `${head}\nאיזו מילה תהיה ${ORD[k]}${back ? ' מהסוף' : ''}?`, explain: ex }, w, r.shuffle(s.filter((x) => x !== w)));
  const j = r.int(1, Math.min(4, w.length)), L = [...w][j - 1], pool = [...new Set(list.map((x) => [...x][j - 1]).filter(Boolean).concat([...w], [...'אבגדהלמנרשת']))].filter((x) => x !== L);
  return out(r, { ...base('sort', seed), prompt: `${head}\nקח את המילה ה${ORD[k]}${back ? ' מהסוף' : ''}, וכתוב את האות ${MORD[j]} שלה. איזו אות יצאה?`, explain: `${ex} האות ${MORD[j]} שלה: ${L}.` }, L, r.shuffle(pool.slice(0, 6)));
}

// מסלול על לוח מספרים
const DIR = [['למעלה', -1, 0], ['למטה', 1, 0], ['ימינה', 0, 1], ['שמאלה', 0, -1]];
function path(seed, lv) {
  const r = makeRng(seed), size = lv === 1 ? 4 : 5, vals = r.shuffle(Array.from({ length: 90 }, (_, i) => i + 10)).slice(0, size * size), g = Array.from({ length: size }, (_, i) => vals.slice(i * size, (i + 1) * size));
  let y = r.int(0, size - 1), x = r.int(0, size - 1); const from = g[y][x], steps = [], seen = [from];
  const ok = (d, k) => { const a = y + d[1] * k, b = x + d[2] * k; return a >= 0 && b >= 0 && a < size && b < size; };
  let prev = null;
  for (let i = 0; i < 2 + lv; i++) {
    const can = DIR.flatMap((d) => [1, 2, 3].filter((k) => ok(d, k)).map((k) => [d, k])).filter(([d]) => !prev || (d[1] !== prev[1] && d[1] !== -prev[1]) || (d[2] !== prev[2] && d[2] !== -prev[2]));
    const [d, k] = r.pick(can); y += d[1] * k; x += d[2] * k; prev = d; steps.push(`${k === 1 ? 'משבצת אחת' : k === 2 ? 'שתי משבצות' : 'שלוש משבצות'} ${d[0]}`); seen.push(g[y][x]);
  }
  let ans = g[y][x], tail = 'על איזה מספר עצרת?', ex = '';
  const cells = [g[y - 1]?.[x], g[y + 1]?.[x], g[y][x - 1], g[y][x + 1]].filter((v) => v != null);
  let wrong = r.shuffle(cells);
  if (lv === 3) { const e = ans % 2 === 0; ex = e ? ` ${ans} זוגי, ולכן חצי ממנו: ${ans / 2}.` : ` ${ans} אי־זוגי, ולכן מוסיפים 1: ${ans + 1}.`; tail = 'אם המספר שעצרת עליו זוגי, חלק אותו ב־2. אם הוא אי־זוגי, הוסף לו 1. מה התוצאה?'; const f = (v) => (v % 2 === 0 ? v / 2 : v + 1); wrong = [ans, ...wrong.map(f)]; ans = f(ans); }
  return out(r, { ...base('path', seed), kind: 'spatial', long: true, diagram: { t: 'grid', g }, prompt: `התחל במספר ${from}. זוז ${steps.join(', ואז ')}.\n${tail}`, explain: `המסלול: ${seen.join(' ← ')}.${ex}` }, ans, [...wrong, ...seen, ...vals].filter((v) => v !== ans));
}

// כללי מיון עם חריגים: מי שמתאים לחריג לא הולך לפי הכלל
const CASES = [
  { what: 'חבילה', unit: 'ק״ג', num: 'משקלה', big: 'כבדה מ', flag: ['שבירה', 'אינה שבירה'], hot: ['דחופה', 'אינה דחופה'], place: 'מדף', go: 'לאיזה מדף היא תגיע?', rule: 'מניחים אותה תמיד במדף' },
  { what: 'פנייה', unit: 'ימים', num: 'היא ממתינה', big: 'ממתינה יותר מ', flag: ['כוללת מסמך', 'אינה כוללת מסמך'], hot: ['של לקוח קבוע', 'של לקוח חדש'], place: 'עמדה', go: 'לאיזו עמדה היא תגיע?', rule: 'שולחים אותה תמיד לעמדה' },
  { what: 'קופסה', unit: 'ס״מ', num: 'אורכה', big: 'ארוכה מ', flag: ['אדומה', 'כחולה'], hot: ['מסומנת בכוכב', 'אינה מסומנת'], place: 'תא', go: 'לאיזה תא היא תגיע?', rule: 'מכניסים אותה תמיד לתא' },
];
export function rulesAnswer({ v, lim, flag, hot, map, lv }) { // הסדר: חריג עליון, חריג, ואז הכלל לפי הגודל
  if (lv === 3 && hot && v > lim) return map[3];
  if (lv >= 2 && flag) return map[2];
  return v > lim ? map[0] : map[1];
}
function rules(seed, lv) {
  const r = makeRng(seed), c = r.pick(CASES), map = r.shuffle(['א', 'ב', 'ג', 'ד']), lim = r.int(4, 12), v = r.chance(0.5) ? lim + r.int(0, 4) : Math.max(2, lim - r.int(1, 3)), flag = r.chance(0.5), hot = r.chance(0.5);
  const ln = [`${c.what} ש${c.big === 'ממתינה יותר מ' ? 'ממתינה יותר מ' : c.big}־${lim} ${c.unit}: ${c.place} ${map[0]}.`, `כל ${c.what} אחרת: ${c.place} ${map[1]}.`];
  if (lv >= 2) ln.push(`אבל אם היא ${c.flag[0]}, ${c.rule} ${map[2]}${lv === 3 ? ', חוץ מהמקרה הבא' : ''}.`);
  if (lv === 3) ln.push(`אם היא גם ${c.big}־${lim} ${c.unit} וגם ${c.hot[0]}: ${c.place} ${map[3]}, גם אם היא ${c.flag[0]}.`);
  const facts = [`${c.num} ${v} ${c.unit}`, ...(lv >= 2 ? [`היא ${c.flag[flag ? 0 : 1]}`] : []), ...(lv === 3 ? [`והיא ${c.hot[hot ? 0 : 1]}`] : [])];
  const ans = rulesAnswer({ v, lim, flag, hot, map, lv }), cmp = v > lim ? `${v} גדול מ־${lim}` : v === lim ? `${v} אינו גדול מ־${lim} (הוא שווה לו)` : `${v} קטן מ־${lim}`;
  const why = ans === map[3] && lv === 3 ? `${cmp}, והיא ${c.hot[0]}: החריג האחרון גובר על כל השאר.` : ans === map[2] && lv >= 2 ? `היא ${c.flag[0]}, והחריג גובר על הכלל של הגודל.` : `אין חריג שמתאים. ${cmp}.`;
  const q = { ...base('rules', seed), prompt: `${ln.join('\n')}\n\n${c.what}: ${facts.join(', ')}.\n${c.go}`, explain: `${why} לכן ${c.place} ${ans}.` };
  const order = ['א', 'ב', 'ג', 'ד'];
  return { ...q, options: order.map((x) => `${c.place} ${x}`), answer: order.indexOf(ans) };
}
const MAKE = { count, sort, path, rules };
export const instrQuestion = (seed, sub, lv = 1) => (MAKE[sub] || MAKE[makeRng(seed ^ 0x77a1).pick(Object.keys(MAKE))])(seed, Math.min(3, Math.max(1, lv)));
