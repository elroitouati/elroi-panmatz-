// בדיקת בנק השאלות: node scripts/audit-bank.mjs [כמה זרעים לכל סוג ורמה]
// לכל תת־נושא ולכל רמה: אלפי שאלות, וכל אחת נפתרת מחדש ב"פותר" עצמאי שקורא רק את מה שהתלמיד רואה
// (הטקסט, הסדרה, המטריצה, התרשים) ולא משתמש בקוד של המחולל. בודקים:
//  1. ארבע אפשרויות שונות, בלי ערכים שבורים.   2. התשובה המסומנת נכונה.
//  3. אף אפשרות אחרת לא נכונה גם היא.          4. כמה שאלות שונות יש באמת.
import { loadExam } from './lib/load-exam.mjs';

const N = Number(process.argv[2]) || 3000;
const imp = loadExam();
const { makeQuestion, freshItem, signature, readableChart } = await imp('gen/index.js');
const { TOPICS, EN_TOPIC } = await imp('topics.js');
const { WORDS } = await imp('data/words.js');
const { PAIR_GROUPS_6: PAIR_GROUPS } = await imp('data/analogyPairs.js');
const { EN_GRAMMAR, EN_PASSAGES, EN_CONTEXT } = await imp('data/english.js');
const { EN_POOL } = await imp('gen/english.js');

const eq = (a, b) => Math.abs(a - b) < 1e-6;
const J = JSON.stringify;
const nums = (s) => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);

// ------------------------------------------------------------------ סדרות
const diffs = (s) => s.slice(1).map((x, i) => x - s[i]);
const same = (a) => a.every((x) => eq(x, a[0]));
const linear = (s) => same(diffs(s));
const simple = (s) => s.length >= 3 && (linear(s) || (s.every((x) => x) && same(s.slice(1).map((x, i) => x / s[i]))));
function fits(s) { // האם הסדרה המלאה מצייתת לחוק מוכר אחד
  const d = diffs(s), dd = diffs(d), ddd = diffs(dd), n = s.length;
  const odd = s.filter((_, i) => i % 2 === 0), even = s.filter((_, i) => i % 2 === 1);
  if (linear(s)) return 'הפרש קבוע';
  if (s.every((x) => x) && same(s.slice(1).map((x, i) => x / s[i]))) return 'יחס קבוע';
  if (same(dd)) return 'הפרש שני קבוע';
  if (n >= 6 && same(ddd)) return 'חזקה שלישית';
  if (d.every((x) => x) && same(d.slice(1).map((x, i) => x / d[i]))) return 'הפרשים מוכפלים / ax+b';
  if (n >= 6 && s.slice(2).every((x, i) => eq(x - s[i + 1] - s[i], s[2] - s[1] - s[0]))) return 'סכום שניים';
  if (n >= 7 && s.slice(3).every((x, i) => eq(x, s[i] + s[i + 1] + s[i + 2]))) return 'סכום שלושה';
  if (s.every((x) => x)) { const q = s.slice(1).map((x, i) => x / s[i]); if (q.every(Number.isInteger) && linear(q)) return 'כפל עולה'; }
  for (const m of [2, 3]) if (n >= 6 && linear(s.slice(1).map((x, i) => x - m * s[i]))) return `×${m} ועוד מספר שמשתנה בקצב קבוע`;
  const quad = (x) => x.length >= 4 && same(diffs(diffs(x)));
  const sub = (x) => simple(x) || quad(x);
  if (n >= 7 && sub(odd) && sub(even)) return 'לסירוגין';
  if (n >= 8 && same(diffs(diffs(odd))) && same(diffs(diffs(even)))) return 'ריבועים לסירוגין';
  // פעולות מתחלפות במחזור 2–3: כל מקום במחזור הוא +k או ×m
  for (const p of [2, 3]) if (n >= p * 2 + 2) {
    const okPos = (k) => { const st = []; for (let i = k; i < n - 1; i += p) st.push([s[i], s[i + 1]]); return st.length >= 2 && (same(st.map(([a, b]) => b - a)) || (st.every(([a]) => a) && same(st.map(([a, b]) => b / a)) && st[0][1] !== 0)); };
    if (Array.from({ length: p }, (_, k) => okPos(k)).every(Boolean)) return `מחזור ${p}`;
  }
  const dO = d.filter((_, i) => i % 2 === 0), dE = d.filter((_, i) => i % 2 === 1);
  if (d.length >= 7 && linear(dO) && linear(dE)) return 'הפרשים לסירוגין';
  if (n >= 9 && same(s.slice(1).filter((_, i) => i % 2 === 0).map((x, i) => x / s[2 * i])) && linear(dE)) return 'כפל ואז תוספת שגדלה';
  if (J(d) === J([2, 3, 5, 7, 11, 13, 17, 19].slice(0, d.length))) return 'ראשוניים';
  if (n >= 8 && linear(dd.slice(1).map((x, i) => x - 2 * dd[i]))) return 'חזקות 2 ועוד סדרה';
  return null;
}
function solveSeries(q) {
  const ok = q.options.map((o) => fits([...q.seq, ...o.split(', ').map(Number)]));
  return ok.map((x) => !!x);
}

// ------------------------------------------------------------------ צורות
const U = (a, b) => [...new Set([...a, ...b])].sort((x, y) => x - y).join();
const X = (a, b) => [...a, ...b].filter((x) => !(a.includes(x) && b.includes(x))).sort((x, y) => x - y).join();
const mod8 = (x) => ((x % 8) + 8) % 8;
function solveFigures(q) {
  const m = q.matrix, t = m[0].t;
  const grid = (o) => [...m, o];
  return q.options.map((o) => {
    if (o.t !== t) return false;
    const g = grid(o), rows = [0, 3, 6].map((i) => g.slice(i, i + 3)), cols = [0, 1, 2].map((i) => [g[i], g[i + 3], g[i + 6]]);
    if (t === 'spokes' || t === 'grid') return [rows, cols].some((L) => [U, X].some((op) => L.every(([a, b, c]) => op(a.s, b.s) === [...c.s].sort((x, y) => x - y).join())));
    const step = (key) => { const s = rows.flatMap((L) => [mod8(L[1][key] - L[0][key]), mod8(L[2][key] - L[1][key])]); return same(s); };
    if (t === 'arrow' || t === 'flag') return step('a');
    if (t === 'hands' || t === 'move') return step('a') && step('b');
    if (t === 'many') { const kOk = rows.every((L) => L.every((c) => c.k === L[0].k)); if (kOk && (rows.every((L) => L[0].n + L[1].n === L[2].n) || rows.every((L) => L[0].n - L[1].n === L[2].n))) return true; const s = rows.flatMap((L) => [L[1].n - L[0].n, L[2].n - L[1].n]); return same(s) && rows.every((L) => L.every((c) => c.k === L[0].k)); }
    // כמות = סכום / הפרש בשורה, וצורה ומילוי בריבוע לטיני
    if (t === 'multi' && ['k', 'f'].every((p) => [...rows, ...cols].every((L) => new Set(L.map((c) => c[p])).size === 3)) && [1, -1].some((z) => rows.every((L) => L[0].n + z * L[1].n === L[2].n))) return true;
    // צורה/כמות/מילוי: כל תכונה — קבועה בכל המטריצה, או פעם אחת בכל שורה וטור
    return ['k', 'n', 'f'].every((p) => { const v = g.map((c) => c[p]); return same2(v) || [...rows, ...cols].every((L) => new Set(L.map((c) => c[p])).size === 3); });
  });
}
const same2 = (a) => a.every((x) => x === a[0]);

// ------------------------------------------------------------------ תרשימים
function solveCharts(q) {
  const { labels: L, series } = q.chart, two = Array.isArray(q.chart.values[0]);
  const A = two ? q.chart.values[0] : q.chart.values, B = two ? q.chart.values[1] : null;
  const sum = (a) => a.reduce((x, y) => x + y, 0), P = q.prompt;
  const at = (after = 0) => L.map((l, i) => [P.indexOf(l, after), i]).filter(([k]) => k >= 0).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  let ans;
  let mm; const Y = (name) => (name === series?.[0] ? A : B);
  if ((mm = /שתי העמודות (.+) שייך ל(.+)\?/.exec(P))) { const k = at(P.indexOf('העמודות'))[0]; ans = (Y(mm[2])[k] / (A[k] + B[k])) * 100; }
  else if (/יחד בכל התקופות/.test(P)) { const k = at(P.indexOf('שבין')); ans = 0; for (let i = k[0]; i <= k[1]; i++) ans += A[i] + B[i]; }
  else if ((mm = /בכמה אחוזים גדול הסכום הכולל של (.+) מהסכום הכולל של (.+)\?/.exec(P))) ans = (sum(Y(mm[1])) / sum(Y(mm[2])) - 1) * 100;
  else if ((mm = /גדול הממוצע לתקופה של (.+) מהממוצע לתקופה של (.+)\?/.exec(P))) ans = sum(Y(mm[1])) / L.length - sum(Y(mm[2])) / L.length;
  else if ((mm = /הערך של (.+) גבוה מהממוצע של (.+)\?/.exec(P))) { const av = sum(Y(mm[2])) / L.length; ans = Y(mm[1]).filter((x) => x > av).length; }
  else if (/השתנה הסכום של שתי הסדרות/.test(P)) { const k = at(P.indexOf('יחד')); const f = (i) => A[i] + B[i]; ans = (f(k[1]) / f(k[0]) - 1) * 100; }
  else if ((mm = /הערך של (.+) עלה ב־(\d+)%, והערך של (.+) ירד ב־(\d+)%/.exec(P))) { const z = L.length - 1; ans = Y(mm[1])[z] * (100 + +mm[2]) / 100 + Y(mm[3])[z] * (100 - mm[4]) / 100; }
  else if (/אחוז מהסכום הכולל/.test(P)) ans = (A[at(P.indexOf('מהווה'))[0]] / sum(A)) * 100;
  else if (two && /מה הסכום של/.test(P)) { const k = at(P.indexOf('מה הסכום') + 5); ans = A[k[0]] + B[k[1] ?? k[0]]; }
  else if (/ההפרש בין .* הוא הגדול ביותר/.test(P)) { const g = A.map((v, i) => Math.abs(v - B[i])), mx = Math.max(...g); return q.options.map((o) => g[L.indexOf(o)] === mx); }
  else if (/בכמה גדול הסכום הכולל/.test(P)) ans = Math.abs(sum(A) - sum(B));
  else if (/הממוצע של כל/.test(P)) ans = (sum(A) + sum(B)) / (2 * A.length);
  else if (/בכמה אחוזים השתנה/.test(P)) { const k = at(P.indexOf('השתנה')); ans = ((A[k[1]] - A[k[0]]) / A[k[0]]) * 100; }
  else if (/מה הסכום של/.test(P)) { const k = at(); ans = A[k[0]] + A[k[1]]; }
  else if (/הגבוה ביותר לנמוך ביותר/.test(P)) ans = Math.max(...A) - Math.min(...A);
  else if (/בכמה מהתקופות הערך גבוה מהממוצע/.test(P)) { const av = sum(A) / A.length; ans = A.filter((v) => v > av).length; }
  else return null;
  return q.options.map((o) => eq(parseFloat(o), ans));
}

// ------------------------------------------------------------------ היגיון
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const ORD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
function posClue(t) { // רמז סידור → פונקציה על סידור (מערך שמות)
  let m; const at = (p, x) => { const i = p.indexOf(x); if (i < 0) throw new Error(`שם לא מוכר: ${x} / ${t}`); return i; };
  t = t.replace(/\.$/, '');
  const ord = (w) => ORD.indexOf(w);
  if ((m = /^המבחן ב(.+) יתקיים לפני המבחן ב(.+)$/.exec(t))) return (p) => at(p, m[1]) < at(p, m[2]);
  if ((m = /^המבחן ב(.+) יתקיים יום אחרי המבחן ב(.+)$/.exec(t))) return (p) => at(p, m[1]) - at(p, m[2]) === 1;
  if ((m = /^המבחנים ב(.+) וב(.+?) (לא )?יתקיימו בימים סמוכים$/.exec(t))) return (p) => (Math.abs(at(p, m[1]) - at(p, m[2])) === 1) !== !!m[3];
  if ((m = /^המבחן ב(.+?) (לא )?יתקיים ביום (.+)$/.exec(t))) return (p) => (at(p, m[1]) === ord(m[3])) !== !!m[2];
  if ((m = /^חנות (.+) (לא )?נמצאת ליד חנות (.+)$/.exec(t))) return (p) => (Math.abs(at(p, m[1].replace(/ לא$/, '')) - at(p, m[3])) === 1) !== (!!m[2] || / לא$/.test(m[1]));
  if ((m = /^(?:חנות )?(.+?) (?:נמצאת|עומד|עומדת) באחד מקצות השורה$/.exec(t))) return (p) => [0, p.length - 1].includes(at(p, m[1]));
  if ((m = /^(.+) לא בקצוות השורה$/.exec(t))) return (p) => at(p, m[1]) > 0 && at(p, m[1]) < p.length - 1;
  if ((m = /^בין (.+) ל(.+?) (?:עומד אדם אחד|עומדים (\d) אנשים), ו.+ לפני .+$/.exec(t))) return (p) => at(p, m[2]) - at(p, m[1]) === (m[3] ? +m[3] : 1) + 1;
  if ((m = /^(.+?) עומדת? מיד לפני (.+)$/.exec(t))) return (p) => at(p, m[2]) - at(p, m[1]) === 1;
  if ((m = /^(.+?) עומדת? לפני (.+?)(?: \(לא בהכרח מיד\))?$/.exec(t))) return (p) => at(p, m[1]) < at(p, m[2]);
  if ((m = /^(.+?) עומדת? במקום (אי־)?זוגי$/.exec(t))) return (p) => (at(p, m[1]) % 2 === 0) === !!m[2];
  if ((m = /^(.+?) (לא )?עומדת? במקום ה(.+)$/.exec(t))) return (p) => (at(p, m[1]) === ord(m[3])) !== !!m[2];
  if ((m = /^(.+) ו(.+?) (לא )?עומדים זה ליד זה$/.exec(t))) return (p) => (Math.abs(at(p, m[1]) - at(p, m[2])) === 1) !== !!m[3];
  throw new Error(`רמז לא מוכר: ${t}`);
}
const NAMES7 = ['אבי', 'בתיה', 'גיל', 'דנה', 'הדר', 'ורד', 'זיו'], SHOPS = ['התקליטים', 'הבגדים', 'הנעליים', 'הצעצועים', 'הספרים'], TESTS = ['אנגלית', 'ספרות', 'היסטוריה', 'מתמטיקה', 'ביולוגיה'];
function solveOrder(q) {
  const lines = q.prompt.split('\n'), clues = lines.filter((l) => l.startsWith('• ')).map((l) => l.slice(2)), ask = lines[lines.length - 1];
  const n = nums(lines[0])[0], pool = /חנויות/.test(lines[0]) ? SHOPS : /מבחנים/.test(lines[0]) ? TESTS : NAMES7;
  const text = `${lines.join(' ')} ${q.options.join(' ')}`;
  let items = pool.filter((x) => (pool === SHOPS ? text.includes(`חנות ${x}`) : pool === TESTS ? text.includes(`ב${x}`) || q.options.includes(x) : new RegExp(`(^|[ ול•])${x}($|[ .,?])`).test(text)));
  // פריט שלא הוזכר בכלל: משלימים מהמאגר (הוא חסר משמעות לפתרון, אבל תופס מקום)
  for (const x of pool) if (items.length < n && !items.includes(x)) items.push(x);
  if (items.length !== n) throw new Error(`פריטים: ${items} / ${n}`);
  const f = clues.map(posClue), ms = perms(items).filter((p) => f.every((g) => g(p)));
  const NO = 'אין פתרון', strip = (o) => o.replace(/^חנות /, '');
  if (!ms.length) return q.options.map((o) => o === NO);
  if (/איננ?ו נכון|איננה נכונה/.test(ask)) return q.options.map((o) => ms.every((p) => !posClue(o)(p)));
  let m;
  if ((m = /(?:מי עומד במקום ה|איזה מבחן יתקיים ביום )(.+)\?/.exec(ask))) return q.options.map((o) => o !== NO && ms.every((p) => p[ORD.indexOf(m[1])] === o));
  if ((m = /(?:מי עומד ליד |ליד חנות )(.+)\?/.exec(ask))) return q.options.map((o) => o !== NO && ms.every((p) => Math.abs(p.indexOf(strip(o)) - p.indexOf(m[1])) === 1));
  throw new Error(`שאלה לא מוכרת: ${ask}`);
}
function solveMatch(q) {
  const lines = q.prompt.split('\n'), head = lines[0], clues = lines.filter((l) => l.startsWith('• ')).map((l) => l.slice(2).replace(/\.$/, '')), ask = lines[lines.length - 1];
  const names = NAMES7.filter((n) => new RegExp(`(^|[ ול—-])ו?${n}($|[ ,])`).test(head.split('יש')[0]));
  const vals = head.match(/\(([^)]+)\)/g)?.map((x) => x.slice(1, -1).split(', ')) || [head.split(': ')[1].replace(/\.$/, '').split(', ')];
  const P = perms(names.map((_, i) => i)); let m;
  if (vals.length === 1) {
    const V = vals[0], ms = perms(V).filter((p) => clues.every((t) => {
      if ((m = /^ל(.+) אין (.+)$/.exec(t))) return p[names.indexOf(m[1])] !== m[2];
      if ((m = /^ל(.+) יש (.+)$/.exec(t))) return p[names.indexOf(m[1])] === m[2];
      if ((m = /^ה.+ של (.+) ושל (.+) (?:הוא|היא) לא (.+)$/.exec(t))) return p[names.indexOf(m[1])] !== m[3] && p[names.indexOf(m[2])] !== m[3];
      throw new Error(`רמז התאמה: ${t}`); }));
    const who = names.indexOf(/של (.+)\?$/.exec(ask)[1]); const set = new Set(ms.map((p) => p[who]));
    return q.options.map((o) => (set.size === 1 ? o === [...set][0] : o === 'אי אפשר לדעת'));
  }
  const [SP, CO] = vals, ms = [];
  for (const a of P) for (const b of P) { const sp = a.map((i) => SP[i]), co = b.map((i) => CO[i]);
    if (clues.every((t) => {
      if ((m = /^הספורט של (.+) אינו (.+)$/.exec(t))) return sp[names.indexOf(m[1])] !== m[2];
      if ((m = /^הצבע של (.+) ושל (.+) אינו (.+)$/.exec(t))) return co[names.indexOf(m[1])] !== m[3] && co[names.indexOf(m[2])] !== m[3];
      if ((m = /^הצבע של (.+) אינו (.+)$/.exec(t))) return co[names.indexOf(m[1])] !== m[2];
      if ((m = /^הצבע של (.+) הוא (.+)$/.exec(t))) return co[names.indexOf(m[1])] === m[2];
      if ((m = /^מי שהספורט שלו (.+) — הצבע שלו אינו (.+)$/.exec(t))) return co[sp.indexOf(m[1])] !== m[2];
      if ((m = /^מי שהספורט שלו (.+) — הצבע שלו (.+)$/.exec(t))) return co[sp.indexOf(m[1])] === m[2];
      if ((m = /^מי שהצבע שלו (.+) — הספורט שלו אינו (.+)$/.exec(t))) return sp[co.indexOf(m[1])] !== m[2];
      throw new Error(`רמז התאמה: ${t}`); })) ms.push([sp, co]); }
  const color = /שלו (.+)\?$/.exec(ask)[1], set = new Set(ms.map(([sp, co]) => sp[co.indexOf(color)]));
  return q.options.map((o) => (set.size === 1 ? o === [...set][0] : o === 'אי אפשר לדעת'));
}
function solveMust(q) {
  const lines = q.prompt.split('\n'), ask = lines.pop(), prem = lines.map((l) => l.replace(/\.$/, '')), not = /איננה/.test(ask);
  let m;
  const judge = (ms, val, unk) => q.options.map((o) => { const u = unk(o); if (u) { const v = ms.map(u); return v.some(Boolean) && v.some((x) => !x); } const f = val(o); return not ? ms.every((x) => !f(x)) : ms.every(f); });
  if (/ (גבוה|מהיר|מבוגר|חזק|כבד) מ/.test(prem[0])) {
    const R = /^(\S+) (?:גבוה|מהיר|מבוגר|חזק|כבד) מ(\S+)$/, nm = [...new Set([...prem, ...q.options].flatMap((t) => { const k = R.exec(t) || /^(\S+) הוא /.exec(t); return k ? k.slice(1) : []; }))];
    const val = (t) => { const k = R.exec(t); if (k) return (p) => p.indexOf(k[1]) < p.indexOf(k[2]); const z = /^(\S+) הוא ה\S+ מכולם$/.exec(t); if (!z) throw new Error(t); return (p) => p[0] === z[1]; };
    return judge(perms(nm).filter((p) => prem.every((t) => val(t)(p))), val, () => null);
  }
  if (prem.some((t) => /^אם /.test(t))) {
    const lit = (t) => { const k = /^(?:גם )?(\S+) (לא )?(?:מגיע|הגיע)$/.exec(t); if (!k) throw new Error(`תנאי: ${t}`); return [k[1], !k[2]]; };
    const nm = [...new Set(prem.flatMap((t) => (/^אם /.test(t) ? t.slice(3).split(' — ').map((x) => lit(x)[0]) : [lit(t)[0]])))];
    const val = (t) => { const [n, v] = lit(t); return (w) => w[n] === v; };
    const worlds = Array.from({ length: 2 ** nm.length }, (_, i) => Object.fromEntries(nm.map((n, b) => [n, !!(i & (1 << b))])));
    const ms = worlds.filter((w) => prem.every((t) => { if (!/^אם /.test(t)) return val(t)(w); const [a, b] = t.slice(3).split(' — '); return !val(a)(w) || val(b)(w); }));
    return judge(ms, val, (o) => { const k = /^אי אפשר לדעת אם (\S+) הגיע$/.exec(o); return k ? (w) => w[k[1]] : null; });
  }
  // קבוצות: עולם = עד 4 אנשים, לכל אחד 3 תכונות; בכל קבוצה יש לפחות אדם אחד
  const T = q.prompt.split('\n').concat(q.options), root = (w) => w.replace(/ים$|אים$|ה$|אי$/, '').replace(/א$/, '').replace(/[נצכמפ]$/, (c) => ({ נ: 'ן', צ: 'ץ', כ: 'ך', מ: 'ם', פ: 'ף' }[c]));
  const stmt = (t) => { t = t.replace(/\.$/, '');
    if ((m = /^כל ה(\S+) הם (\S+)$/.exec(t))) return ['all', root(m[1]), root(m[2])];
    if ((m = /^אף (\S+) אינו (\S+)$/.exec(t))) return ['no', root(m[1]), root(m[2])];
    if ((m = /^חלק מה(\S+) הם (\S+)$/.exec(t))) return ['some', root(m[1]), root(m[2])];
    if ((m = /^חלק מה(\S+) אינם (\S+)$/.exec(t))) return ['someNot', root(m[1]), root(m[2])];
    if ((m = /^אי אפשר לדעת אם יש (\S+) שהוא (\S+)$/.exec(t))) return ['unk', root(m[1]), root(m[2])];
    throw new Error(`טענה: ${t}`); };
  const names = [...new Set(prem.concat(q.options).flatMap((t) => stmt(t).slice(1)))];
  if (names.length === 4) {
    // ארבע קבוצות: מודל מרבי. העולם המותר הגדול ביותר, וממנו מוציאים מה שמקיים את הטענה
    const ty = Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].map((b) => !!(i & (1 << b))));
    const P2 = prem.map(stmt), ix = (x) => names.indexOf(x);
    const uni = (z, [k, a, b]) => (k === 'all' ? !z[ix(a)] || z[ix(b)] : k === 'no' ? !(z[ix(a)] && z[ix(b)]) : true);
    const hit = (z, [k, a, b]) => z[ix(a)] && (k === 'some' ? z[ix(b)] : !z[ix(b)]);
    const okWorld = (w) => [0, 1, 2, 3].every((s) => w.some((z) => z[s])) && P2.every((p) => (p[0] === 'all' || p[0] === 'no' ? w.every((z) => uni(z, p)) : w.some((z) => hit(z, p))));
    const max = ty.filter((z) => P2.every((p) => uni(z, p)));
    if (!okWorld(max)) throw new Error('נתונים סותרים');
    const must = (s) => (s[0] === 'all' || s[0] === 'no' ? max.every((z) => uni(z, s)) : !okWorld(max.filter((z) => !hit(z, s))));
    return q.options.map((o) => { const s = stmt(o); return s[0] === 'unk' ? !must(['some', s[1], s[2]]) && !must(['no', s[1], s[2]]) : must(s); });
  }
  if (names.length !== 3) throw new Error(`קבוצות: ${names}`);
  const ev = ([k, a, b]) => { const i = names.indexOf(a), j = names.indexOf(b); return (w) => (k === 'all' ? w.every((x) => !x[i] || x[j]) : k === 'no' ? !w.some((x) => x[i] && x[j]) : k === 'someNot' ? w.some((x) => x[i] && !x[j]) : w.some((x) => x[i] && x[j])); };
  const types = Array.from({ length: 8 }, (_, i) => [i & 1, i & 2, i & 4].map(Boolean)), worlds = [];
  for (let i = 1; i < 256; i++) { const w = types.filter((_, b) => i & (1 << b)); if ([0, 1, 2].every((s) => w.some((x) => x[s]))) worlds.push(w); }
  return judge(worlds.filter((w) => prem.every((t) => ev(stmt(t))(w))), (o) => ev(stmt(o)), (o) => { const s = stmt(o); return s[0] === 'unk' ? ev(['some', s[1], s[2]]) : null; });
}

// ------------------------------------------------------------------ עקרונות: כל סיפור מחושב מחדש מהטקסט
const CONCEPT = [
  [/הרעם אחרי (\d+) שניות/, (m) => m[1] * 340],
  [/קפיץ נמתח (\d+) ס״מ כשתולים עליו (\d+) ק״ג\. .* עליו (\d+) ק״ג/, (m) => (m[1] / m[2]) * m[3]],
  [/עומד (\d+) מטרים לפני מראה/, (m) => m[1] * 2], [/במראה שטוחה הוא (\d+) מטרים/, (m) => m[1] / 2],
  [/גוף שמשקלו (\d+) גרם ונפחו (\d+) סמ״ק/, (m) => (+m[1] < +m[2] ? 'הוא יצוף' : 'הוא ישקע')],
  [/^(\d+) נורות מחוברות (בטור|במקביל).*?\. (?:(\d+) נורות|(נורה אחת))/, (m) => (m[2] === 'בטור' ? 0 : m[1] - (m[4] ? 1 : m[3]))],
  [/כלים זהים מחוברים.*באחד גובה המים (\d+) ס״מ ובשני (\d+)/, (m) => (+m[1] + +m[2]) / 2],
  [/מערבבים (ליטר|כוס|דלי) מים בטמפרטורה (\d+) מעלות עם \1 מים בטמפרטורה (\d+)/, (m) => (+m[2] + +m[3]) / 2],
  [/ארגז שמשקלו (\d+) ק״ג עומד על משטח של (\d+)/, (m) => m[1] / m[2]],
  [/מערבבים (\d+) ליטר מים בטמפרטורה (\d+) מעלות עם (\d+) ליטר מים בטמפרטורה (\d+)/, (m) => (m[1] * m[2] + m[3] * m[4]) / (+m[1] + +m[3])],
  [/הבוכנה הקטנה (\d+) סמ״ר ושטח הגדולה (\d+) סמ״ר\. .* בכוח של (\d+)/, (m) => (m[3] / m[1]) * m[2]],
  [/ארגז של (\d+) ק״ג לגובה (?:(\d+) מטרים|(מטר אחד)) על משטח משופע באורך (\d+)/, (m) => (m[1] * (m[3] ? 1 : m[2])) / m[4]],
  [/^גלגל בקוטר (\d+) ס״מ מחובר ברצועה לגלגל בקוטר (\d+) ס״מ\. הראשון השלים (\d+)/, (m) => (m[1] * m[3]) / m[2]],
  [/ששטחו (\d+) סמ״ר\. .* ששטחו (\d+) סמ״ר/, (m) => `הוא יגדל פי ${m[1] / m[2]}`],
  [/שומעים הד אחרי (\d+) שניות/, (m) => (m[1] * 340) / 2],
  [/בכלי מדידה (\d+) סמ״ק מים\. .* שמשקלה (\d+) גרם, והמים עולים ל־(\d+)/, (m) => m[2] / (m[3] - m[1])],
  [/קפיץ אחד ב־(\d+) ס״מ\. תולים אותו על (\d+) קפיצים/, (m) => m[1] / m[2]], [/קפיץ אחד ב־(\d+) ס״מ\. מחברים (\d+) קפיצים/, (m) => m[1] * m[2]],
  [/נורה א׳ מחוברת בטור לקבוצה של (\d+) נורות .* במקביל\. (?:(נורה א׳ נשרפה)|(נורה אחת)|(\d+) נורות)/, (m) => (m[2] ? 0 : 1 + (m[1] - (m[3] ? 1 : m[4])))],
  [/שלושה ענפים .*בראשון (\d+) .*בשני (\d+) .*בשלישי (\d+)/, (m) => +m[3]],
  [/גלגל א׳ \(קוטר (\d+) .*גלגל ב׳ \(קוטר (\d+) .*גלגל ג׳ \(קוטר (\d+) .*לגלגל ד׳ \(קוטר (\d+) .*השלים (?:(\d+) סיבובים|(סיבוב אחד))/, (m) => ((m[6] ? 1 : +m[5]) * (m[1] / m[2]) * m[3]) / m[4]],
  [/שנפחה (\d+) סמ״ק ומשקלה (\d+) גרם צפה .* נמצאים (מעל|מתחת)/, (m) => (m[3] === 'מעל' ? m[1] - m[2] : +m[2])],
  [/ערבבו (\d+) ליטר מים בטמפרטורה (\d+) מעלות עם (\d+) ליטר מים אחרים, והתערובת יצאה (\d+)/, (m) => (m[4] * (+m[1] + +m[3]) - m[1] * m[2]) / m[3]],
  [/משא של (\d+) ק״ג תלוי .* עם (\d+) חבלים\. .* במרחק (\d+) מ׳ .* במרחק (\d+) מ׳/, (m) => ((m[1] / m[2]) * m[3]) / m[4]],
  [/לוחצים עליה במרחק (\d+) מ׳ .* גדול פי (\d+) מהקטנה\. לוחצים בכוח של (\d+)/, (m) => m[1] * m[2] * m[3]],
];
function solveConcept(q) {
  if (/^tc/.test(q.ref || '')) return null; // המאגר הקבוע נבדק ידנית
  for (const [re, f] of CONCEPT) { const m = re.exec(q.prompt); if (m) { const a = f(m); return q.options.map((o) => (typeof a === 'string' ? o === a : eq(parseFloat(o), a))); } }
  throw new Error(`עיקרון בלי פותר: ${q.prompt}`);
}

// ------------------------------------------------------------------ טכני
function solveTechnical(q) {
  const P = q.prompt, d = q.diagram, v = (o) => parseFloat(o); let m, ans;
  const N = nums(P);
  if (/על אותו ציר של ב׳ מורכב גלגל ג׳ \(\d+ שיניים/.test(P)) ans = N[4] * N[0] * N[2] / (N[1] * N[3]);
  else if (/תוך כמה שניות/.test(P)) ans = (N[3] * N[2] * 60) / (N[0] * N[1]);
  else if (/כמה שיניים יש לגלגל ג׳/.test(P)) ans = (N[0] * N[2]) / N[3];
  else if (/משקל נוסף/.test(P)) ans = (N[0] * N[1] + N[2] * N[3] - N[4] * N[5]) / N[6];
  else if (/נקודת המשען כדי/.test(P)) return q.options.map((o) => eq(N[1] * v(o), N[2] * (N[0] - v(o))));
  else if (/באיזה מרחק בצד שמאל/.test(P)) ans = (N[0] * N[1] + N[2] * N[3]) / N[4];
  else if (/תלוי על גלגלת שמשקלה/.test(P)) ans = (N[0] + N[1]) / N[2];
  else if (/יספיק לאותו משא/.test(P)) ans = (N[0] * N[1]) / N[2];
  else if (/באיזה כוח משכו/.test(P)) ans = (N[0] * N[1]) / N[2];
  else if ((m = /מונחים (\d+) ק״ג במרחק (\d+) מ׳ ו־(\d+) ק״ג במרחק (\d+) מ׳.*במרחק (\d+) מ׳/.exec(P))) ans = (m[1] * m[2] + m[3] * m[4]) / m[5];
  else if ((m = /במרחק (\d+) מ׳ מנקודת המשען, מונח משקל של (\d+) ק״ג\. איזה משקל .*במרחק (\d+) מ׳/.exec(P))) ans = (m[1] * m[2]) / m[3];
  else if ((m = /במרחק (\d+) מ׳ מנקודת המשען, מונח משקל של (\d+) ק״ג\. באיזה מרחק .*משקל של (\d+) ק״ג/.exec(P))) ans = (m[1] * m[2]) / m[3];
  else if ((m = /(\d+) חבלים מחזיקים משא של (\d+) ק״ג/.exec(P))) ans = m[2] / m[1];
  else if ((m = /(\d+) חבלים מחזיקים את המשא.*המשא (\d+) מטרים/.exec(P))) ans = m[1] * m[2];
  else if ((m = /משא של (\d+) ק״ג מורם .* בכוח של (\d+) ק״ג/.exec(P))) ans = m[1] / m[2];
  else if (/לאיזה כיוון/.test(P)) {
    const cw = 'עם כיוון השעון', ccw = 'נגד כיוון השעון', first = P.indexOf(ccw) >= 0 ? ccw : cw, n = nums(P)[0], HEB = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳'];
    const k = /הגלגל השמאלי/.test(P) ? n - 1 : HEB.indexOf(/מסתובב גלגל (.+)\?/.exec(P)[1]);
    return q.options.map((o) => o === (k % 2 ? (first === cw ? ccw : cw) : first));
  } else if ((m = /לגלגל א׳ (\d+) שיניים, לגלגל ב׳ \(באמצע\) \d+ שיניים, ולגלגל ג׳ (\d+) שיניים\. גלגל א׳ השלים (\d+)/.exec(P))) ans = (m[1] * m[3]) / m[2];
  else if ((m = /גלגל א׳ \((\d+) שיניים\) מסתובב (\d+) סיבובים בדקה ומשולב בגלגל ב׳ \((\d+) שיניים\)/.exec(P))) ans = (m[1] * m[2]) / m[3];
  else if ((m = /לגלגל א׳ יש (\d+) שיניים ולגלגל ב׳ יש (\d+) שיניים\. גלגל א׳ השלים (\d+)/.exec(P))) ans = (m[1] * m[3]) / m[2];
  else return solveConcept(q);
  if (d?.type === 'pulley' && !(P.includes(String(d.n)))) throw new Error('תרשים לא תואם');
  return q.options.map((o) => eq(v(o), ans));
}

// ------------------------------------------------------------------ חשבון: מציבים כל אפשרות בסיפור ובודקים אם הוא מסתדר
const H = '(?:ב?־?(\\d+) שעות|(ב?שעתיים))', hh = (a, b) => (b ? 2 : +a), frac = (s) => { const [a, b] = s.split('/'); return a / b; };
const ARITH = [
  [/מערבבים (\d+) גרם תמיסה שיש בה (\d+)% סוכר עם (\d+) גרם תמיסה שיש בה (\d+)%/, (m, x) => eq(m[1] * (m[2] - x), m[3] * (x - m[4]))],
  [/מוצר עלה ב־(\d+)%, ואחר כך ירד ב־(\d+)% מהמחיר החדש\. עכשיו הוא עולה (\d+)/, (m, x) => eq(x * (1 + m[1] / 100) * (1 - m[2] / 100), +m[3])],
  [/סוחר קנה מוצר ב־(\d+) .* ב־(\d+)%\. .* של (\d+)%/, (m, x) => eq(+m[1] + x, m[1] * (1 + m[2] / 100) * (1 - m[3] / 100))],
  [/הראשון לבדו ב־(\d+) ימים, השני ב־(\d+) ימים והשלישי ב־(\d+)/, (m, x) => eq(x / m[1] + x / m[2] + x / m[3], 1)],
  [/ברז א׳ ממלא בריכה ב־(\d+) שעות וברז ב׳ ב־(\d+) שעות\. .* מלאה ב־(\d+)/, (m, x) => eq(x / m[1] + x / m[2] - x / m[3], 1)],
  [/^(\d+) פועלים אמורים לסיים עבודה ב־(\d+) ימים\. אחרי (?:(\d+) ימים|(יומיים)|(יום אחד)) הצטרפו אליהם עוד (\d+)/, (m, x) => { const t = m[5] ? 1 : m[4] ? 2 : +m[3]; return eq(m[1] * t + (+m[1] + +m[6]) * x, m[1] * m[2]); }],
  [/בקבוצה א׳ (\d+) תלמידים עם ממוצע (\d+)\. בקבוצה ב׳ הממוצע (\d+)\. .* הוא (\d+)/, (m, x) => eq(m[1] * m[2] + x * m[3], (+m[1] + x) * m[4])],
  [/הממוצע של (\d+) מספרים יצא (\d+)\. .*המספר (\d+) נרשם בטעות (\d+)/, (m, x) => eq(x * m[1], m[1] * m[2] - m[4] + +m[3])],
  [/הממוצע של (\d+) מספרים הוא (\d+)\. הממוצע של (\d+) מהם הוא (\d+)/, (m, x) => eq(m[3] * m[4] + (m[1] - m[3]) * x, m[1] * m[2])],
  [/היו (\d+) ש״ח\. \S+ הוציא (\d+\/\d+) מהכסף, ואחר כך חצי/, (m, x) => eq(x * 2, m[1] * (1 - frac(m[2])))],
  [/^(\d+\/\d+) מה.*ואלה (\d+)\./, (m, x) => eq(x * frac(m[1]), +m[2])],
  [/מסלול של (\d+) ק״מ בשלושה ימים.*צעד (\d+\/\d+) .*השני (\d+\/\d+)/, (m, x) => eq(x, m[1] * (1 - frac(m[2]) - frac(m[3])))],
  [/הוציא (\d+\/\d+) מהכסף שלו על ספרים, ואחר כך (\d+\/\d+) מהיתרה.*נשארו לו (\d+)/, (m, x) => eq(x * (1 - frac(m[1])) * (1 - frac(m[2])), +m[3])],
  [/שלושה צבעים: (\d+\/\d+) .*, (\d+\/\d+) .*ושאר (\d+)/, (m, x) => eq(x * (1 - frac(m[1]) - frac(m[2])), +m[3])],
  [/לבלות (\d+\/\d+) מהזמן בשינה.*שווה בין (.+)\. איזה/, (m, x, o) => eq(frac(o), (1 - frac(m[1])) / m[2].split(', ').length)],
  [/המחיר המקורי (\d+) ש״ח, ויש הנחה של (\d+)%/, (m, x) => eq(x, m[1] * (1 - m[2] / 100))],
  [/^(\d+) תלמידים הם (\d+)%/, (m, x) => eq(x * m[2] / 100, +m[1])],
  [/מתוך (\d+) שאלות בחוברת, (\d+)/, (m, x) => eq(m[1] * x / 100, +m[2])],
  [/היה (\d+) ש״ח\. הוא עלה ב־(\d+)%, ואחר כך ירד ב־(\d+)%/, (m, x) => eq(x, m[1] * (1 + m[2] / 100) * (1 - m[3] / 100))],
  [/אחרי הנחה של (\d+)% שילמו (\d+)/, (m, x) => eq(x * (1 - m[1] / 100), +m[2])],
  [/מעיל (\d+) ש״ח\. ניתנה הנחה של (\d+)%, ובקופה עוד (\d+)%/, (m, x) => eq(x, m[1] * (1 - m[2] / 100) * (1 - m[3] / 100))],
  [/מוצר עלה ב־(\d+)%, ואחר כך ירד ב־(\d+)%/, (m, x) => eq(x, ((1 + m[1] / 100) * (1 - m[2] / 100) - 1) * 100)],
  [/בכלי (\d+) גרם תמיסה שבה (\d+)% מלח.*יהיה (\d+)%/, (m, x) => eq(m[1] * m[2], (+m[1] + x) * m[3])],
  [/באוטובוס (\d+) נשים, ו־(\d+)% מהנוסעים הם גברים\. בתחנה ירדו (\d+)/, (m, x) => { const t = m[1] / (1 - m[2] / 100), g = t - m[1]; return eq(x, (g / (t - m[3])) * 100); }],
  [/היחס בין .+ הוא (\d+):(\d+)\. יש (?:\S+ )?(\d+) .+ בסך הכול\. כמה מהם/, (m, x) => eq(x / (m[3] - x), m[2] / m[1])],
  [/היחס בין .+ הוא (\d+):(\d+)\. יש (?:\S+ )?(\d+) .+ יותר מ.+ בסך הכול\?/, (m, x) => { const u = m[3] / (m[2] - m[1]); return eq(x, u * (+m[1] + +m[2])); }],
  [/היחס בין .+ הוא (\d+):(\d+)\. יש (?:\S+ )?(\d+) .+\. כמה .+ יש\?/, (m, x) => eq(m[3] / x, m[1] / m[2])],
  [/להכין (\d+) עוגות צריך (\d+) ביצים.* ל־(\d+) עוגות/, (m, x) => eq(x / m[3], m[2] / m[1])],
  [/^(\d+) מחברות עולות (\d+).* (\d+) מחברות\?/, (m, x) => eq(x / m[3], m[2] / m[1])],
  [/צורכת (\d+) ליטר דלק ל־(\d+) ק״מ.* ל־(\d+) ק״מ/, (m, x) => eq(x / m[3], m[1] / m[2])],
  [/במפה, (\d+) ס״מ מייצגים (\d+) ק״מ.* (\d+) ס״מ\?/, (m, x) => eq(x / m[3], m[2] / m[1])],
  [/מדפיסה (\d+) דפים ב־(\d+) דקות.* ב־(\d+) דקות/, (m, x) => eq(x / m[3], m[1] / m[2])],
  [/ב־(\d+) ארגזים יש (\d+) בקבוקים.* ב־(\d+) ארגזים/, (m, x) => eq(x / m[3], m[2] / m[1])],
  [/^(\S+), (\S+) ו(\S+) מחלקים ביניהם (\d+) ש״ח ביחס (\d+):(\d+):(\d+).*מקבל (\S+)\?/, (m, x) => { const p = [+m[5], +m[6], +m[7]], i = [m[1], m[2], m[3]].indexOf(m[8]); return eq(x * (p[0] + p[1] + p[2]), m[4] * p[i]); }],
  [/עץ ב׳ הוא (\d+):(\d+), והיחס בין עץ ב׳ לעץ ג׳ הוא (\d+):(\d+)/, (m, x, o) => { const [p, q] = o.split(':'); return eq(p / q, (m[1] / m[2]) * (m[3] / m[4])); }],
  [/בנים לבנות היה (\d+):(\d+)\. הצטרפו (\d+) בנות, ועכשיו היחס (\d+):(\d+)/, (m, x) => { const b = (x * m[1]) / (+m[1] + +m[2]), g = x - b; return eq(b / (g + +m[3]), m[4] / m[5]); }],
  [/אבא מבוגר פי (\d+) מבנו\. בעוד (\d+) שנים הוא יהיה מבוגר מבנו פי (\d+)/, (m, x) => eq(x + +m[2], m[3] * (x / m[1] + +m[2]))],
  [/בכל מחזור (\d+) סוכריות על מקל, (\d+) סוכריות מנטה ו־(\d+) .*מייצרת (\d+) סוכריות במחזור/, (m, x) => eq(x / m[4], m[1] / (+m[1] + +m[2] + +m[3]))],
  [new RegExp(`מכונית נסעה (\\d+) ק״מ ${H}, במהירות קבועה\\. כמה ק״מ היא תיסע ${H}`), (m, x) => eq(x / hh(m[4], m[5]), m[1] / hh(m[2], m[3]))],
  [/מהירות אחד (\d+) קמ״ש ושל השני (\d+) קמ״ש\. הם נפגשים אחרי (?:(\d+) שעות|(שעתיים))/, (m, x) => eq(x, (+m[1] + +m[2]) * hh(m[3], m[4]))],
  [/ערים (\d+) ק״מ.*אחת במהירות (\d+) קמ״ש והשנייה במהירות (\d+)/, (m, x) => eq(x * (+m[2] + +m[3]), +m[1])],
  [/נסע (\d+) ק״מ במהירות (\d+) קמ״ש, וחזר .* במהירות (\d+)/, (m, x) => eq((2 * m[1]) / x, m[1] / m[2] + m[1] / m[3])],
  [/מעיר במהירות (\d+) קמ״ש\. (?:(\d+) שעות|(שעתיים)|(שעה)) אחריה .* במהירות (\d+)/, (m, x) => eq(m[5] * x, m[1] * (x + (m[4] ? 1 : hh(m[2], m[3]))))],
  [/רכבת באורך (\d+) מטר נוסעת (\d+) .* באורך (\d+)/, (m, x) => eq(x * m[2], +m[1] + +m[3])],
  [/מעגלי באורך (\d+) מטר, (באותו כיוון|בכיוונים הפוכים)\. מהירות אחד (\d+) .* השני (\d+)/, (m, x) => eq(m[2] === 'באותו כיוון' ? (m[3] - m[4]) * x : (+m[3] + +m[4]) * x, +m[1])],
  [/מהירות סירה במים עומדים (\d+) קמ״ש, ומהירות הזרם (\d+) קמ״ש\. הסירה שטה (\d+)/, (m, x) => eq(x, m[3] / (+m[1] + +m[2]) + m[3] / (m[1] - m[2]))],
  [/תחנות (\d+) ק״מ\. .* כל אחת (\d+) קמ״ש\. כל רכבת עוצרת אחרי (\d+) ק״מ ל־(\d+) דקות/, (m, x) => eq(2 * (m[2] / 60) * (x - m[4]), +m[1])],
  [/^(?:ברז אחד ממלא בריכה|מדפסת אחת מסיימת עבודה|פועל אחד בונה קיר) ב־(\d+) \S+, ו.+ ב־(\d+) /, (m, x) => eq(1 / x, 1 / m[1] + 1 / m[2])],
  [/^(\d+) פועלים מסיימים עבודה (?:ב־(\d+) ימים|(ביומיים))\. .* (\d+) פועלים/, (m, x) => eq(x * m[4], m[1] * (m[3] ? 2 : +m[2]))],
  [new RegExp(`^(\\d+) מכונות זהות מייצרות (\\d+) ברגים ${H}\\. .*אחת ${H}`), (m, x) => eq(x, (m[2] / m[1] / hh(m[3], m[4])) * hh(m[5], m[6]))],
  [/ברז ממלא בריכה ב־(\d+) שעות, ופתח ניקוז .* ב־(\d+) שעות/, (m, x) => eq(1 / x, 1 / m[1] - 1 / m[2])],
  [/(?:צבעי|פועל) א׳ צובע בית ב־(\d+) ימים\. .* אותו (?:ב־(\d+) ימים|(ביומיים))/, (m, x) => eq(1 / m[1] + 1 / x, 1 / (m[3] ? 2 : m[2]))],
  [/פועל א׳ מסיים עבודה ב־(\d+) ימים,? ופועל ב׳ ב־(\d+) ימים\. הם עבדו יחד (?:(\d+) ימים|(יומיים)|(יום אחד))/, (m, x) => { const t = m[5] ? 1 : m[4] ? 2 : +m[3]; return eq(t / m[1] + (t + x) / m[2], 1); }],
  [/הממוצע של \S+ ב־(\d+) מבחנים הוא (\d+)\. איזה ציון .* יהיה (\d+)/, (m, x) => eq((m[1] * m[2] + x) / (+m[1] + 1), +m[3])],
  [/מה הממוצע של המספרים (.+)\?/, (m, x) => { const v = nums(m[1]); return eq(x, v.reduce((a, b) => a + b, 0) / v.length); }],
  [/הממוצע של (\d+) מספרים הוא (\d+)\. \d+ מהם הם (.+)\. מה/, (m, x) => eq(nums(m[3]).reduce((a, b) => a + b, 0) + x, m[1] * m[2])],
  [/בכיתה א׳ (\d+) תלמידים עם ממוצע (\d+), ובכיתה ב׳ (\d+) תלמידים עם ממוצע (\d+)/, (m, x) => eq(x * (+m[1] + +m[3]), m[1] * m[2] + m[3] * m[4])],
  [/הממוצע של (\d+) מספרים הוא (\d+)\. הוציאו מספר אחד, והממוצע של הנותרים הוא (\d+)/, (m, x) => eq((m[1] * m[2] - x) / (m[1] - 1), +m[3])],
  [/סכומם של (\d+) מספרים \S+ עוקבים הוא (\d+)/, (m, x) => eq(Array.from({ length: +m[1] }, (_, i) => x - 2 * i).reduce((a, b) => a + b, 0), +m[2])],
  [/הממוצע של עמית ב־(\d+) מבחנים הוא (\d+)\. .* ממוצע (\d+) בכל (\d+)/, (m, x) => eq(m[1] * m[2] + 2 * x, m[3] * m[4])],
];
function solveArithmetic(q) {
  for (const [re, f] of ARITH) { const m = re.exec(q.prompt); if (m) return q.options.map((o) => f(m, parseFloat(o), o)); }
  throw new Error(`שאלת חשבון בלי פותר: ${q.prompt}`);
}

// ------------------------------------------------------------------ אנלוגיות, מילים
const pairKey = (o) => o.split(' : ').join(':');
const GP = Object.values(PAIR_GROUPS).map((g) => ({ g, set: new Set(g.pairs.map((p) => p.join(':'))) }));
function solveAnalogy(q) {
  if (!q.group) return null; // מהמאגר הקבוע
  const mine = GP.filter((x) => x.set.has(pairKey(q.pair)));
  return q.options.map((o) => mine.some((x) => x.g.id === q.group && (x.set.has(pairKey(o)) || (x.g.sym && x.set.has(pairKey(o).split(':').reverse().join(':'))))));
}
const norm = (m) => m.split(/[,/;]| או /).map((x) => x.trim());
const W = Object.fromEntries(WORDS.map((w) => [w.id, w]));
const HEW = WORDS.filter((x) => x.tier !== 'E');
function solveVocab(q) {
  const w = W[q.wordId];
  return q.options.map((o) => HEW.some((x) => (q.kind === 'word' ? x.m === o : x.w === o) && (x.id === w.id || norm(x.m).some((y) => norm(w.m).includes(y)) || norm(x.m).includes(w.w) || norm(w.m).includes(x.w))));
}

const SOLVE = { vocab: solveVocab, analogies: solveAnalogy, series: solveSeries, arithmetic: solveArithmetic, figures: solveFigures, technical: solveTechnical, charts: solveCharts,
  logic: (q, it) => (q.sub === 'order' ? solveOrder(q) : q.sub === 'match' ? solveMatch(q) : /^m\d+$/.test(it.ref || '') ? null : solveMust(q)) };

// ------------------------------------------------------------------ הרצה
let total = 0, solved = 0, problems = 0;
const fail = {};
const rows = [];
for (const t of TOPICS) for (const [sub, name] of t.subs) {
  const per = [];
  for (const lv of [1, 2, 3]) {
    const S = new Set();
    for (let i = 1; i <= N; i++) {
      const it = freshItem({ topic: t.id, sub, seed: (i * 2654435761 + lv * 97) >>> 0, lv }), q = makeQuestion(it);
      total++; S.add(signature(q));
      const bad = (why) => { problems++; const k = `${t.id}/${sub}/רמה ${lv}: ${why}`; (fail[k] = fail[k] || { n: 0, ex: q }).n++; };
      const o = q.options.map((x) => J(x));
      if (o.length !== 4 || new Set(o).size !== 4 || !(q.answer >= 0 && q.answer < 4)) { bad('אפשרויות כפולות או חסרות'); continue; }
      if (/NaN|undefined|Infinity|null/.test(J([q.prompt, q.options, q.explain, q.seq || 0]))) { bad('ערך שבור'); continue; }
      if (q.chart && !readableChart(q.chart)) bad('תרשים לא קריא');
      const re = makeQuestion({ topic: t.id, sub: q.sub, seed: it.seed, ref: q.ref, qid: q.id });
      if (J(re.options) !== J(q.options) || re.answer !== q.answer) bad('לא נבנית מחדש זהה');
      let ok; try { ok = SOLVE[t.id](q, it); } catch (e) { bad(`הפותר נכשל: ${String(e.message).replace(/\d+/g, '#').slice(0, 60)}`); continue; }
      if (!ok) continue;
      solved++;
      if (!ok[q.answer]) bad('התשובה המסומנת לא נכונה'); else if (ok.filter(Boolean).length > 1) bad('יותר מתשובה נכונה אחת');
    }
    per.push(S.size);
  }
  rows.push([t.id, sub, name, per]);
}
// אנגלית: מאגר קבוע
const en = { n: 0, bad: 0 };
const enBad = (why, x) => { en.bad++; problems++; fail[`אנגלית: ${why}`] = { n: (fail[`אנגלית: ${why}`]?.n || 0) + 1, ex: x }; };
const ids = new Set();
for (const g of EN_GRAMMAR) { en.n++; if (ids.has(g.id)) enBad('מזהה כפול', g); ids.add(g.id); if (new Set(g.o).size !== 4 || !g.s.includes('___') || !g.e) enBad('דקדוק', g); }
for (const c of EN_CONTEXT) { en.n++; if (ids.has(c.id)) enBad('מזהה כפול', c); ids.add(c.id); if (new Set(c.o).size !== 4 || !c.s.includes(c.w)) enBad('מילה בהקשר', c); }
for (const p of EN_PASSAGES) { if (ids.has(p.id)) enBad('מזהה כפול', p); ids.add(p.id); if (p.q.length !== 3) enBad('קטע בלי 3 שאלות', p); for (const q of p.q) { en.n++; if (new Set(q.o).size !== 4 || !q.e) enBad('קריאה', q); } }
const sents = [...EN_GRAMMAR.map((g) => g.s + J([...g.o].sort())), ...EN_CONTEXT.map((c) => c.s)]; if (new Set(sents).size !== sents.length) enBad('משפט כפול', sents.filter((x, i) => sents.indexOf(x) !== i).slice(0, 3));

console.log(`תת־נושא                          שאלות שונות מתוך ${N} (רמה 1 / 2 / 3)`);
for (const [t, s, name, p] of rows) console.log(`${t.padEnd(11)}${s.padEnd(10)}${p.map((x) => String(x).padStart(6)).join('')}   ${name}`);
console.log(`אנגלית: ${en.n} שאלות קבועות · ${EN_TOPIC.subs.map(([s]) => `${s} ${EN_POOL[s].length}`).join(', ')}`);
console.log(`\nנבדקו ${total} שאלות, מתוכן ${solved} נפתרו מחדש בפותר עצמאי. בעיות: ${problems}`);
for (const [k, v] of Object.entries(fail).sort((a, b) => b[1].n - a[1].n)) console.log(`✗ ${k} — ${v.n}\n   ${J({ p: v.ex.prompt, w: v.ex.word, s: v.ex.seq, m: v.ex.matrix, o: v.ex.options || v.ex, a: v.ex.answer }).slice(0, 420)}`);
process.exit(problems ? 1 : 0);
