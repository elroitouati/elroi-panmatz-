// זריזות ודיוק — השוואת שורות, ספירת התאמות, קידוד וספירת סימן. ההבדלים קטנים בכוונה:
// שתי ספרות סמוכות שהתחלפו, או תו שנראה דומה. רמה 1 קצר, 2 ארוך ומעורב, 3 ארוך ורב שורות.
import { makeRng, withDistractors } from '../rng';

const TWIN_D = { 0: '8', 8: '3', 3: '8', 6: '9', 9: '6', 1: '7', 7: '1', 5: '6', 2: '7', 4: '9' };
const TWIN_L = { B: '8', O: 'Q', Q: 'O', M: 'N', N: 'M', E: 'F', F: 'E', P: 'R', R: 'P', V: 'W', W: 'V', K: 'X', X: 'K', C: 'G', G: 'C', S: 'Z', Z: 'S', H: 'K', T: 'Y', Y: 'V', L: 'T', D: 'O', A: 'H', J: 'L' };
const TWIN_H = { ד: 'ר', ר: 'ד', ו: 'ז', ז: 'ו', ה: 'ח', ח: 'ה', ב: 'כ', כ: 'ב', י: 'ו', נ: 'ג', ג: 'נ', ע: 'צ', צ: 'ע', ט: 'מ', מ: 'ט', ת: 'ח' };
const FIRST = ['אורי', 'נועה', 'דניאל', 'מיכל', 'יונתן', 'תמר', 'איתמר', 'שירה', 'רונית', 'גלעד', 'הדס', 'עומר', 'מרדכי', 'חנה', 'זהבה', 'אביגיל', 'נחום', 'יהודית', 'ברכה', 'אלעזר', 'דוד', 'רותם', 'עדי', 'שמעון'];
const LAST = ['ברק', 'כהן', 'דרורי', 'רוזנברג', 'זהבי', 'חדד', 'הררי', 'גבאי', 'נחמני', 'אוחיון', 'מזרחי', 'שטרן', 'וייס', 'ביטון', 'קפלן', 'סבג', 'עמר', 'צדוק', 'פרידמן', 'לביא', 'יעקובי', 'תורגמן', 'אדרי', 'בר־נתן'];
const DIG = '0123456789', LET = 'ABCDEFGHJKLMNPQRSTVWXYZ';

const digits = (r, n) => Array.from({ length: n }, () => r.pick([...DIG])).join('');
function make(r, type, lv) {
  if (type === 'num') return digits(r, 6 + lv * 2);
  if (type === 'code') return `${r.pick([...LET])}${r.pick([...LET])}${digits(r, 1)}-${digits(r, 2 + lv)}-${r.pick([...LET])}${r.pick([...LET])}`;
  return `${r.pick(FIRST)} ${r.pick(LAST)}`;
}
// שינוי קטן אחד: החלפת שני תווים סמוכים, או תו שנראה דומה
export function nudge(r, s) {
  const a = [...s], spots = [];
  for (let i = 0; i < a.length; i++) {
    const tw = TWIN_D[a[i]] || TWIN_L[a[i]] || TWIN_H[a[i]];
    if (tw) spots.push(['twin', i, tw]);
    if (i + 1 < a.length && a[i] !== a[i + 1] && /[0-9א-תA-Z]/.test(a[i]) && /[0-9א-תA-Z]/.test(a[i + 1]) && !/[ךםןףץ]/.test(a[i] + a[i + 1])) spots.push(['swap', i]);
  }
  const [k, i, tw] = r.pick(spots), b = a.slice();
  if (k === 'twin') b[i] = tw; else [b[i], b[i + 1]] = [b[i + 1], b[i]];
  return { s: b.join(''), why: k === 'twin' ? `"${a[i]}" התחלף ב־"${tw}"` : `"${a[i]}" ו־"${a[i + 1]}" החליפו מקום` };
}
const TYPES = { 1: ['num', 'name'], 2: ['num', 'code', 'name'], 3: ['code', 'num'] };
const uniq = (r, n, f) => { const S = new Set(); let k = 0; while (S.size < n && k++ < 400) S.add(f()); return [...S]; };
const base = (sub, seed) => ({ topic: 'speed', sub, seed });

function pair(seed, lv) {
  const r = makeRng(seed), type = r.pick(TYPES[lv]), odd = r.chance(0.6); // odd: שורה אחת שונה. אחרת: שורה אחת זהה
  const rows = uniq(r, 4, () => make(r, type, lv)), at = r.int(0, 3);
  let why = '';
  const items = rows.map((a, i) => { if ((i === at) !== odd) return { a, b: a }; const n = nudge(r, a); if (i === at) why = n.why; return { a, b: n.s }; });
  return { ...base('pair', seed), kind: 'speed', ltr: type !== 'name', prompt: odd ? 'באיזו שורה שני הצדדים שונים?' : 'באיזו שורה שני הצדדים זהים לגמרי?', options: items, answer: at,
    explain: odd ? `בשורה הזאת ${why}. בשאר השורות שני הצדדים זהים. משווים בקטעים של 3 תווים.` : 'בכל שאר השורות יש הבדל של תו אחד או שני תווים שהחליפו מקום. מספיק הבדל אחד כדי לפסול שורה.' };
}
function same(seed, lv) {
  const r = makeRng(seed), type = r.pick(TYPES[lv]), n = [0, 5, 6, 8][lv], k = r.int(1, n - 1), src = uniq(r, n, () => make(r, type, lv));
  const good = new Set(r.sample(src.map((_, i) => i), k)), whys = [];
  const rows = src.map((a, i) => { if (good.has(i)) return [a, a]; const x = nudge(r, a); whys.push(`שורה ${i + 1}: ${x.why}`); return [a, x.s]; });
  const w = r.shuffle([k - 1, k + 1, k + 2, k - 2].filter((x) => x >= 0 && x <= n)), { options, answer } = withDistractors(r, k, w, String);
  return { ...base('same', seed), kind: 'speed', ltr: type !== 'name', prompt: `בכמה מתוך ${n} השורות שני הצדדים זהים לגמרי?`, table: { rows }, options: options.map(String), answer, explain: `${whys.join('. ')}. ${k === 1 ? 'נשארה שורה זהה אחת' : `נשארו ${k} שורות זהות`}.` };
}
const NOUNS = ['ספר', 'מפה', 'סיר', 'שער', 'גשר', 'כפית', 'מנעול', 'עיפרון', 'חלון', 'שטיח', 'מטרייה', 'פנס', 'ארנק', 'מברג', 'כרית', 'שעון', 'מראה', 'דלי', 'סולם', 'מספריים', 'מגבת', 'צלחת', 'תיק', 'כיסא'];
function code(seed, lv) {
  const r = makeRng(seed), n = [0, 6, 9, 12][lv], len = lv === 1 ? 4 : lv === 2 ? 4 : 5, words = r.sample(NOUNS, n);
  // קודים מאותן ספרות בסדר שונה — כדי שהשוואה במבט אחד לא תספיק
  const seedD = r.sample([...DIG].slice(1), len), codes = uniq(r, n, () => r.shuffle(seedD).join('')), key = words.map((w, i) => [w, codes[i]]);
  const back = lv > 1 && r.chance(0.4), at = r.int(0, n - 1);
  if (back) {
    const { options, answer } = withDistractors(r, words[at], r.shuffle(words.filter((_, i) => i !== at)), String);
    return { ...base('code', seed), kind: 'speed', prompt: `לאיזו מילה מתאים הקוד ${codes[at]}?`, table: { key }, options, answer, explain: `במפתח: ${words[at]} = ${codes[at]}. מחפשים לפי שתי הספרות הראשונות, ואז בודקים את השאר.` };
  }
  const near = [];
  for (let i = 0; i + 1 < len; i++) { const a = [...codes[at]]; [a[i], a[i + 1]] = [a[i + 1], a[i]]; near.push(a.join('')); }
  const { options, answer } = withDistractors(r, codes[at], r.shuffle([...near, ...codes.filter((_, i) => i !== at).slice(0, 2)]), String);
  return { ...base('code', seed), kind: 'speed', optLtr: true, prompt: `מה הקוד של "${words[at]}"?`, table: { key }, options, answer, explain: `במפתח: ${words[at]} = ${codes[at]}. בשאר התשובות אותן ספרות בסדר אחר.` };
}
const SETS = [['6', '9', '8', '3', '0'], ['ד', 'ר', 'ך', 'ו', 'ז'], ['ה', 'ח', 'ת', 'ם', 'ס'], ['M', 'N', 'W', 'V', 'H'], ['ב', 'כ', 'נ', 'ג', 'פ'], ['O', 'Q', 'C', 'G', 'D']];
function find(seed, lv) {
  const r = makeRng(seed), set = r.pick(SETS), t = r.pick(set), rows = [0, 2, 3, 4][lv], per = lv === 1 ? 10 : 12, total = rows * per, n = r.int(3, 5 + lv * 2);
  const at = new Set(r.sample(Array.from({ length: total }, (_, i) => i), n)), rest = set.filter((x) => x !== t);
  const cells = Array.from({ length: total }, (_, i) => (at.has(i) ? t : r.pick(rest))), lines = Array.from({ length: rows }, (_, i) => cells.slice(i * per, (i + 1) * per));
  const { options, answer } = withDistractors(r, n, r.shuffle([n - 1, n + 1, n + 2, n - 2].filter((x) => x > 0)), String);
  return { ...base('find', seed), kind: 'speed', ltr: true, prompt: `כמה פעמים מופיע "${t}"?`, table: { lines }, options: options.map(String), answer, explain: `${lines.map((l, i) => `שורה ${i + 1}: ${l.filter((x) => x === t).length}`).join(', ')}. בסך הכול ${n}. סופרים כל שורה לבד ומחברים.` };
}
const MAKE = { pair, same, code, find };
export const speedQuestion = (seed, sub, lv = 1) => (MAKE[sub] || MAKE[makeRng(seed ^ 0x5bd1).pick(Object.keys(MAKE))])(seed, Math.min(3, Math.max(1, lv)));
