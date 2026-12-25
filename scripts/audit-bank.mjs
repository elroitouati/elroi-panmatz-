// בדיקת בנק השאלות: node scripts/audit-bank.mjs [כמה זרעים לכל סוג ורמה]
// לכל תת־נושא ולכל רמה: אלפי שאלות, וכל אחת נפתרת מחדש ב"פותר" עצמאי שקורא רק את מה שהתלמיד רואה
// (הטקסט, הסדרה, המטריצה, התרשים) ולא משתמש בקוד של המחולל. בודקים:
//  1. ארבע אפשרויות שונות, בלי ערכים שבורים.   2. התשובה המסומנת נכונה.
//  3. אף אפשרות אחרת לא נכונה גם היא.          4. כמה שאלות שונות יש באמת.
import { loadExam } from './lib/load-exam.mjs';

const N = Number(process.argv[2]) || 3000;
const imp = loadExam();
const { makeQuestion, freshItem, signature, readableChart } = await imp('gen/index.js');
const { TOPICS, X_TOPICS, EN_TOPIC } = await imp('topics.js');
const { WORDS } = await imp('data/words.js');
const { PAIR_GROUPS_6: PAIR_GROUPS } = await imp('data/analogyPairs.js');
const { EN_GRAMMAR, EN_PASSAGES, EN_CONTEXT, EN_MINI, EN_RETIRED } = await imp('data/english.js');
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
  if (n >= 8 && same(d.slice(2).map((x, i) => x - d[i] - d[i + 1])) && eq(d[2], d[0] + d[1])) return 'הפרשים = סכום שניים';
  if (n >= 7) { const rem = s.slice(2).map((x, i) => x - s[i + 1] - s[i]); if (linear(rem)) return 'סכום שניים ועוד מספר שגדל'; }
  if (n >= 7) for (const [p, q] of [[2, 1], [1, 2], [3, -1], [1, 3]]) if (s.slice(2).every((x, i) => eq(x, p * s[i + 1] + q * s[i]))) return 'נסיגה';
  if (n >= 8 && [1, 4, 9, 16, 25, 36, 49].some((z, k) => s.slice(1).every((x, i) => eq(x - 2 * s[i], (k + 1 + i) ** 2)))) return '×2 ועוד ריבוע';
  if (n >= 9 && same(diffs(dd.slice(1).map((x, i) => x - 2 * dd[i])))) return '2^n ועוד ריבוע';
  if (n >= 10 && d.slice(4).every((x, i) => eq(x, d[i]))) return 'מחזור הפרשים 4';
  if (n >= 11 && same(d.slice(3).map((x, i) => x - d[i]))) return 'מחזור הפרשים 3 שגדל';
  const affine = (x) => { if (x.length < 4) return false; const e = diffs(x); return e.every((z) => z) && same(e.slice(1).map((z, i) => z / e[i])); };
  if (n >= 10 && [odd, even].every((x) => sub(x) || affine(x))) return 'לסירוגין מורכב';
  if (n === 12 && [0, 1, 2].every((k) => { const x = s.filter((_, i) => i % 3 === k); return simple(x) || (same(diffs(diffs(x))) && x.every((z) => Number.isInteger(Math.sqrt(z)))); })) return 'שלוש סדרות';
  for (const p of [3, 4]) if (n >= 2 * p + 3) {
    const pos = (k) => { const st = []; for (let i = k; i < n - 1; i += p) st.push([s[i], s[i + 1]]); const g = st.map(([a, b]) => b - a); return st.length >= 2 && (same(g) || st.every(([a, b]) => eq(b, 2 * a)) || (st.length >= 3 && linear(g) && g[1] > g[0])); };
    if (Array.from({ length: p }, (_, k) => pos(k)).every(Boolean)) return `מחזור ${p} שגדל`;
  }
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
  if (q.matrix[0].t === 'duo') { const half = (k) => solveFigures({ matrix: q.matrix.map((c) => c[k]), options: q.options.map((c) => c[k]) }), x = half('x'), y = half('y'); return x.map((v, i) => v && y[i]); }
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
  const gA = A.map((v, i) => (B ? v - B[i] : 0)), one = (re) => { const k = re.exec(P); return k && k[1]; }, LB = (x) => { const k = L.indexOf(x); if (k < 0) throw new Error(`תווית: ${x}`); return k; };
  const strip = (x) => x.replace(/^[בלמ]־?/, '');
  if ((mm = one(/מהסכום של כל העמודות בתרשים \(שתי הסדרות\) נמצא (.+)\?/))) { const k = LB(strip(mm)); ans = ((A[k] + B[k]) / (sum(A) + sum(B))) * 100; }
  else if (/רק בתקופות שבהן/.test(P)) ans = sum(A.filter((v, i) => v > B[i]));
  else if (/ההפרש בין שני הסכומים/.test(P)) ans = Math.abs(sum(gA.map((g, i) => (g > 0 ? 1 : -1) * (A[i] + B[i]))));
  else if ((mm = /^אם הערך של (.+?) ([במל].+) היה נמוך ב־(\d+)%/.exec(P))) { const V = Y(mm[1]), k = LB(strip(mm[2])); ans = (sum(A) + sum(B) - V[k] * mm[3] / 100) / L.length; }
  else if ((mm = /יהיה גדול ב־(\d+)%/.exec(P))) ans = sum(A) * (1 + mm[1] / 100) - sum(B);
  else if (/הממוצע של ההפרשים/.test(P)) ans = sum(gA.map(Math.abs)) / L.length;
  else if (/מורידים את הערך הגבוה/.test(P)) { const f = (V) => [...V].sort((x, y) => x - y).slice(1, -1).reduce((x, y) => x + y, 0) / (V.length - 2); ans = Math.abs(f(A) - f(B)); }
  else if (/מגיע מתקופות שבהן/.test(P)) ans = (sum(B.filter((v) => v > sum(A) / A.length)) / sum(B)) * 100;
  else if ((mm = /השתנה ההפרש בין שתי הסדרות (\S+(?: \d)?) (\S+(?: \d)?)\?/.exec(P))) { const g = (x) => Math.abs(gA[LB(strip(x))]); ans = (g(mm[2]) / g(mm[1]) - 1) * 100; }
  else if ((mm = /הערך של (.+) עלה ב־(\d+)% בכל תקופה, שתי/.exec(P))) ans = Y(mm[1])[L.length - 1] * (1 + mm[2] / 100) ** 2;
  else if ((mm = /הממוצע של (.+) בכל (\d+) התקופות יצא (\d+)/.exec(P))) { const V = Y(mm[1]); ans = ((mm[2] * mm[3] - sum(V)) / V[V.length - 1] - 1) * 100; }
  else if ((mm = /הבאות הערך של (.+) עלה ב־(\d+)% והערך של (.+) ירד ב־(\d+)/.exec(P))) { const z = L.length - 1; ans = Y(mm[1])[z] * (1 + mm[2] / 100) ** 2 + Y(mm[3])[z] - 2 * mm[4]; }
  else if ((mm = /שתי העמודות (.+) שייך ל(.+)\?/.exec(P))) { const k = at(P.indexOf('העמודות'))[0]; ans = (Y(mm[2])[k] / (A[k] + B[k])) * 100; }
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
const ORD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'];
function posClue(t) { // רמז סידור → פונקציה על סידור (מערך שמות)
  let m; const at = (p, x) => { const i = p.indexOf(x); if (i < 0) throw new Error(`שם לא מוכר: ${x} / ${t}`); return i; };
  t = t.replace(/\.$/, '');
  const ord = (w) => ORD.indexOf(w);
  if ((m = /^אם (.+), אז (.+)$/.exec(t))) { const a = posClue(m[1]), b = posClue(m[2]); return (p) => !a(p) || b(p); }
  if ((m = /^(\S+) עומדת? לפני (\S+) וגם לפני (\S+)$/.exec(t))) return (p) => at(p, m[1]) < Math.min(at(p, m[2]), at(p, m[3]));
  if ((m = /^(\S+) עומדת? קרובה? יותר ל(\S+) מאשר ל(\S+)$/.exec(t))) return (p) => Math.abs(at(p, m[1]) - at(p, m[2])) < Math.abs(at(p, m[1]) - at(p, m[3]));
  if ((m = /^(\S+) עומדת? בקצה השורה או ליד (\S+)$/.exec(t))) return (p) => [0, p.length - 1].includes(at(p, m[1])) || Math.abs(at(p, m[1]) - at(p, m[2])) === 1;
  if ((m = /^בין (\S+) ל(\S+) (?:עומד אדם אחד|עומדים (\d) אנשים)$/.exec(t))) return (p) => Math.abs(at(p, m[1]) - at(p, m[2])) === (m[3] ? +m[3] : 1) + 1;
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
// התאמה ברמות 4–5: בונים את הפתרון חבר אחרי חבר, ומחזיקים כל סידור שמקיים את כל הרמזים
function solveMatchHard(q) {
  const L = q.prompt.split('\n'), clues = L.filter((l) => l.startsWith('• ')).map((l) => l.slice(2).replace(/\.$/, '')), ask = L[L.length - 1];
  const names = /החברים — (.+) — יש/.exec(L[0])[1].split(/, | ו(?=\S+$)/), V = [...L[0].matchAll(/\(([^)]+)\)/g)].map((x) => x[1].split(', ')), K = ['ספורט', 'צבע', 'חיה'], P = perms([0, 1, 2, 3]);
  if (names.length !== 4) throw new Error(`שמות: ${names}`);
  const who = (w, k, v) => names.findIndex((_, i) => w[k][i] === v), kind = (t) => K.findIndex((k) => t.includes(k)); let m;
  const f = clues.map((t) => {
    if ((m = /^(\S+) — ה\S+ ה(ספורט|צבע|חיה) של (\S+) או של (\S+)$/.exec(t)) || (m = /^(\S+) — (?:הוא|היא) ה(ספורט|צבע|חיה) של (\S+) או של (\S+)$/.exec(t))) { const [, v, k, a, b] = m; return (w) => [a, b].includes(names[who(w, K.indexOf(k), v)]); }
    if ((m = /^מי שה(ספורט|צבע|חיה) שלו (\S+) — ה(ספורט|צבע|חיה) שלו (?:(אינו|אינה) )?(\S+)(?: או (\S+))?$/.exec(t))) { const [, k, v, k2, no, a, b] = m; return (w) => { const z = w[K.indexOf(k2)][who(w, K.indexOf(k), v)]; return no ? z !== a : z === a || (!!b && z === b); }; }
    if ((m = /^ה(ספורט|צבע|חיה) של (\S+) אינ[וה] (\S+)$/.exec(t))) { const [, k, a, v] = m; return (w) => w[K.indexOf(k)][names.indexOf(a)] !== v; }
    throw new Error(`רמז התאמה: ${t}`); });
  let ws = P.map((p) => [p.map((i) => V[0][i])]); for (let k = 1; k < V.length; k++) ws = ws.flatMap((w) => P.map((p) => [...w, p.map((i) => V[k][i])]));
  ws = ws.filter((w) => f.every((g) => g(w))); if (!ws.length) throw new Error('אין פתרון');
  m = /^מה ה(ספורט|צבע|חיה) של מי שה(ספורט|צבע|חיה) שלו (\S+)\?$/.exec(ask); const set = new Set(ws.map((w) => w[K.indexOf(m[1])][who(w, K.indexOf(m[2]), m[3])]));
  return q.options.map((o) => set.size === 1 && set.has(o));
}
function solveMatch(q) {
  if (/ או |חיית מחמד/.test(q.prompt) && / — [^—]+ — יש/.test(q.prompt) && /מה ה\S+ של מי שה\S+ שלו/.test(q.prompt)) return solveMatchHard(q);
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
// מי דובר אמת: מניחים על כל חבר שהוא עשה את זה, וסופרים כמה משפטים יוצאים נכונים
function solveTruth(q) {
  const L = q.prompt.split('\n'), nm = /אחד מהחברים (.+?) ו(\S+) \S+ .*?\. כל אחד/.exec(L[0]), says = L.slice(1, -1).map((l) => /^(\S+): "(.+)\."$/.exec(l).slice(1));
  const N = says.map((x) => x[0]), k = /ובדיוק אחד מהם/.test(L[0]) ? 1 : +/ובדיוק (\d) מהם/.exec(L[0])[1]; if (!nm || N.length < 4) throw new Error('חידת אמת');
  const T = (me, t, g) => { let m; if (t === 'זה לא אני') return g !== me; if ((m = /^זה לא (\S+)$/.exec(t))) return g !== m[1]; if ((m = /^זה (\S+) או (\S+)$/.exec(t))) return g === m[1] || g === m[2]; if ((m = /^זה (\S+)$/.exec(t))) return g === m[1]; throw new Error(`משפט: ${t}`); };
  const hit = N.filter((g) => says.filter(([me, t]) => T(me, t, g)).length === k);
  return q.options.map((o) => hit.length === 1 && hit[0] === o);
}
function solveMust(q) {
  if (/אמר משפט אחד/.test(q.prompt)) return solveTruth(q);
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
  if (names.length >= 4) {
    // ארבע קבוצות: מודל מרבי. העולם המותר הגדול ביותר, וממנו מוציאים מה שמקיים את הטענה
    const all4 = names.map((_, i) => i), ty = Array.from({ length: 2 ** names.length }, (_, i) => all4.map((b) => !!(i & (1 << b))));
    const P2 = prem.map(stmt), ix = (x) => names.indexOf(x);
    const uni = (z, [k, a, b]) => (k === 'all' ? !z[ix(a)] || z[ix(b)] : k === 'no' ? !(z[ix(a)] && z[ix(b)]) : true);
    const hit = (z, [k, a, b]) => z[ix(a)] && (k === 'some' ? z[ix(b)] : !z[ix(b)]);
    const okWorld = (w) => all4.every((s) => w.some((z) => z[s])) && P2.every((p) => (p[0] === 'all' || p[0] === 'no' ? w.every((z) => uni(z, p)) : w.some((z) => hit(z, p))));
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
  const g2 = (a, b) => (b ? g2(b, a % b) : a), UM = P.replace(/מטר אחד/g, '1 מ׳').replace(/קפיץ אחד/g, '1 קפיצים').replace(/ליטר אחד/g, '1 ליטר').replace(/סיבוב אחד/g, '1 סיבובים'), M = nums(UM);
  if (/ייפגשו הסימנים/.test(P)) { const s2 = /כעבור כמה שניות/.test(P), a = N[0], b = s2 ? N[2] : N[1]; // הפעם הראשונה: הקטן ביותר שמתאים לשני הגלגלים
    let k = 1; while ((k * a) % b) k++; ans = s2 ? (k * 60) / N[1] : k; }
  else if (/תוך כמה שניות ישלים גלגל ד׳/.test(P)) ans = (N[5] * 60) / (((N[1] * N[0]) / N[2]) * (N[3] / N[4]));
  else if (/כמה סיבובים ישלים ו׳/.test(P)) ans = (M[6] * M[0] * M[2] * M[4]) / (M[1] * M[3] * M[5]);
  else if (/^מוט אחיד/.test(P)) { const [Len, W0, p0, x0] = M; ans = /הקצה השמאלי תלויים/.test(P) ? (W0 * (Len / 2 - p0) + x0 * (Len - p0)) / p0 : (W0 * (Len / 2 - p0)) / p0; }
  else if (/^קורה באורך/.test(P)) ans = (M[1] * M[2]) / M[0];
  else if (/^שני מנופים מחוברים/.test(P)) ans = (M[0] * M[1] * M[3]) / (M[2] * M[4]);
  else if (/בגלל חיכוך/.test(P)) ans = (M[0] / M[1]) * (1 + M[2] / 100);
  else if (/מושכים את החבל בקצב/.test(P)) { const v0 = /מטר אחד/.test(P) ? 1 : /שני מטרים/.test(P) ? 2 : N[1]; ans = (N[0] * N[N.length - 1]) / v0; }
  else if (/מערכת גלגלות שנייה/.test(P)) { const z = /זניח/.test(P), [w0, p0, n0, m0] = z ? [N[0], 0, N[1], N[2]] : N; ans = (w0 + p0) / n0 / m0; }
  else if (/המספר הקטן ביותר של חבלים/.test(P)) return q.options.map((o) => { const n0 = v(o), f = (n1) => n1 * N[1] * N[2] >= N[0]; return f(n0) && !f(n0 - 1); });
  else if (/^רפסודה/.test(P)) ans = N[0] * (N[1] - N[2]);
  else if (/קפיצים זהים, זה לצד זה, וכל אחד נמתח/.test(P)) ans = (M[2] / (M[0] / M[1])) * (M[3] / M[4]);
  else if (/שלוש כמויות מים/.test(P)) ans = (M[0] * M[1] + M[2] * M[3] + M[4] * M[5]) / (M[0] + M[2] + M[4]);
  else if (/מניחים עליה \d+ משקולות/.test(P)) ans = (N[0] * (1 - N[1] / 100)) / N[2];
  else if (/על אותו ציר של ב׳ מורכב גלגל ג׳ \(\d+ שיניים/.test(P)) ans = N[4] * N[0] * N[2] / (N[1] * N[3]);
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
const T1 = '(?:(\\d+) (?:שעות|ימים)|(שעתיים|יומיים)|(שעה אחת|יום אחד))', tt = (a, b, c) => (c ? 1 : b ? 2 : +a);
const ARITH = [
  [/הוציא (\S+) מהכסף שלו על ספרים, אחר כך (\S+) מהיתרה על אוכל, ואז (\S+) ממה .*לו (\d+) ש״ח/, (m, x) => eq(x * (1 - frac(m[1])) * (1 - frac(m[2])) * (1 - frac(m[3])), +m[4])],
  [/מכל מים מלא עד (\S+) מהנפח.* הוסיפו (\d+) ליטר, .* עד (\d+\/\d+)/, (m, x) => eq(x * frac(m[1]) + +m[2], x * frac(m[3]))],
  [/בשכבה, 1\/(\d+) נסעו .*, 1\/(\d+) הלכו .* עוד (\d+), ונשארו (\d+)/, (m, x) => eq(x * (1 - 1 / m[1]) * (1 - 1 / m[2]) - m[3], +m[4])],
  [/יש ביחד (\d+) ש״ח\. (\S+) מהכסף של \S+ שווים ל־(\S+) מהכסף/, (m, x) => eq(x * frac(m[2]), (m[1] - x) * frac(m[3]))],
  [/ב־(\d+) גרם תמיסה יש (\d+)% מלח\. התאדו ממנה (\d+)/, (m, x) => eq(m[1] * m[2], (m[1] - m[3]) * x)],
  [/במפעל (\d+)% .* יש ל־(\d+)% מהגברים ול־(\d+)% מהנשים\. לאיזה/, (m, x) => eq(x, (m[1] * m[2] + (100 - m[1]) * m[3]) / 100)],
  [/במפעל (\d+)% .* יש ל־(\d+)% מהגברים ול־(\d+)% מהנשים, ובסך הכול ל־(\d+)/, (m, x) => eq((x * (m[1] * m[2] + (100 - m[1]) * m[3])) / 10000, +m[4])],
  [/חולצה ב־(\d+)%, .* נמכרו (\d+)% פחות .* עכשיו (\d+)/, (m, x) => eq(x * (1 + m[1] / 100) * (1 - m[2] / 100), +m[3])],
  [/לכחולים בקופסה הוא (\d+):(\d+)\. הוציאו (\d+) אדומים והוסיפו (\d+)/, (m, x) => eq(x - m[3], (x * m[2]) / m[1] + +m[4])],
  [/היחס בין הגיל .* הוא (\d+):(\d+)\. בעוד (\d+) שנים היחס יהיה (\d+):(\d+)/, (m, x) => eq((x + +m[3]) / ((x * m[2]) / m[1] + +m[3]), m[4] / m[5])],
  [/חילקו ביניהם (\d+) ש״ח\. .* הוא (\d+):(\d+), .* הוא (\d+):(\d+)/, (m, x) => { const y = (x * m[4]) / m[5]; return eq(x + y + (y * m[2]) / m[3], +m[1]); }],
  [/היחס בין המהירות .* הוא (\d+):(\d+)\. .* מסיים (\d+) דקות אחרי/, (m, x) => eq(x * m[1], (x + +m[3]) * m[2])],
  [new RegExp(`^המרחק בין שתי ערים (\\d+) .* במהירות (\\d+) קמ״ש\\. אחרי ${T1} יצאה .* במהירות (\\d+) .*נפגשו`), (m, x) => eq(x / m[2] - tt(m[3], m[4], m[5]), (m[1] - x) / m[6])],
  [new RegExp(`^נהג נסע (\\d+) ק״מ במהירות (\\d+) .* מנוחה של ${T1}, .* עוד (\\d+) ק״מ במהירות (\\d+)`.replace('של ', 'של ').replace(' מנוחה', ' למנוחה')), (m, x) => eq(x * (m[1] / m[2] + tt(m[3], m[4], m[5]) + m[6] / m[7]), +m[1] + +m[6])],
  [new RegExp(`^סירה שטה (\\d+) ק״מ עם הזרם ב־?${T1}, .* הזרם ב־?${T1}\\. מה מהירות (הזרם|הסירה)`), (m, x) => { const a = m[1] / tt(m[2], m[3], m[4]), b = m[1] / tt(m[5], m[6], m[7]); return m[8] === 'הזרם' ? eq(a - x, b + x) : eq(a - x, x - b); }],
  [/^רכבת באורך (\d+) מטר נוסעת (\d+) .* באורך (\d+) מטר נוסעת (\d+) .*(באותו כיוון|בכיוון ההפוך)/, (m, x) => eq(x * (m[5] === 'באותו כיוון' ? m[2] - m[4] : +m[2] + +m[4]), +m[1] + +m[3])],
  [new RegExp(`^שלושה פועלים ביחד מסיימים עבודה (?:ב־(\\d+) ימים|(ביומיים))\\. .* ב־(\\d+) ימים, .* ב־(\\d+) ימים\\. בכמה`), (m, x) => eq(1 / x + 1 / m[3] + 1 / m[4], 1 / (m[2] ? 2 : m[1]))],
  [/^(\d+) פועלים שעובדים (\d+) שעות ביום .* ב־(\d+) ימים\. .* (\d+) פועלים שעובדים (\d+)/, (m, x) => eq(m[1] * m[2] * m[3], m[4] * m[5] * x)],
  [new RegExp(`^ברז ממלא בריכה ריקה (?:ב־(\\d+) שעות|(בשעתיים))\\. אחרי ${T1} פתחו .* ב־(\\d+) שעות`), (m, x) => { const a = m[2] ? 2 : +m[1]; return eq((tt(m[3], m[4], m[5]) + x) / a - x / m[6], 1); }],
  [/מהר פי (\d+) מפועל ב׳, .* מהר פי (\d+) מפועל ג׳\. .* עבודה (?:ב־(\d+) ימים|(ביומיים))/, (m, x) => eq((1 / x) * (1 + 1 / m[1] + 1 / (m[1] * m[2])), 1 / (m[4] ? 2 : m[3]))],
  [/^הממוצע של (\d+) מספרים הוא (\d+)\. הוסיפו שני מספרים שווים, .* ל־(\d+)/, (m, x) => eq(m[1] * m[2] + 2 * x, (+m[1] + 2) * m[3])],
  [/^הממוצע של (\d+) ציונים הוא (\d+)\. מוחקים את הציונים (\d+) ו־(\d+)/, (m, x) => eq(x * (m[1] - 2) + +m[3] + +m[4], m[1] * m[2])],
  [/^בכיתה (?:יש (\d+) בנות יותר מבנים|יש (בת אחת) יותר .*?)\. .* במבחן (\d+), של הבנות (\d+), .* (\d+)\. כמה/, (m, x) => { const k = m[2] ? 1 : +m[1], b = (x - k) / 2; return eq(b * m[3] + (b + k) * m[4], x * m[5]); }],
  [/חמישה מספרים שונים .* כולם (\d+), .* הקטנים (\d+), .* הגדולים (\d+)/, (m, x) => eq(3 * m[2] + 3 * m[3] - x, 5 * m[1])],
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
const inG = (x, k) => x.set.has(k) || (x.g.sym && x.set.has(k.split(':').reverse().join(':')));
function solveAnalogy(q) {
  if (/חורג/.test(q.prompt)) { const K = q.options.map(pairKey); return K.map((k, i) => GP.some((x) => !inG(x, k) && K.every((z, j) => j === i || inG(x, z)))); }
  if (/שני זוגות עם אותם/.test(q.prompt)) {
    const cut = (t) => t.split('  |  ').map(pairKey), [a, b] = cut(/נתונים שני זוגות: (.+)/.exec(q.prompt)[1]), rel = (k, l) => GP.some((x) => inG(x, k) && inG(x, l));
    return q.options.map((o) => { const [c, d] = cut(o); return rel(a, c) && rel(b, d); });
  }
  if (!q.group) return null; // מהמאגר הקבוע
  const mine = GP.filter((x) => x.set.has(pairKey(q.pair)));
  return q.options.map((o) => mine.some((x) => x.g.id === q.group && (x.set.has(pairKey(o)) || (x.g.sym && x.set.has(pairKey(o).split(':').reverse().join(':'))))));
}
const norm = (m) => m.split(/[,/;]| או /).map((x) => x.trim());
const W = Object.fromEntries(WORDS.map((w) => [w.id, w]));
const HEW = WORDS.filter((x) => x.tier !== 'E');
const near2 = (x, y) => norm(x.m).some((k) => norm(y.m).includes(k)) || norm(x.m).includes(y.w) || norm(y.m).includes(x.w);
function solveVocab(q) {
  const w = W[q.wordId];
  if (q.whole) { // צמדים של "מילה — פירוש"
    const ok = q.options.map((o) => { const i = o.indexOf(' — '), a = o.slice(0, i), b = o.slice(i + 3), xs = HEW.filter((x) => x.w === a); if (!xs.length) throw new Error(`מילה לא מוכרת: ${a}`); return xs.some((x) => x.m === b || HEW.some((y) => y.m === b && near2(x, y))); });
    return /לא מתאים/.test(q.prompt) ? ok.map((x) => !x) : ok;
  }
  return q.options.map((o) => HEW.some((x) => (q.kind === 'word' ? x.m === o : x.w === o) && (x.id === w.id || norm(x.m).some((y) => norm(w.m).includes(y)) || norm(x.m).includes(w.w) || norm(w.m).includes(x.w))));
}

const SOLVE = { vocab: solveVocab, analogies: solveAnalogy, series: solveSeries, arithmetic: solveArithmetic, figures: solveFigures, technical: solveTechnical, charts: solveCharts,
  logic: (q, it) => (q.sub === 'order' ? solveOrder(q) : q.sub === 'match' ? solveMatch(q) : /^m\d+$/.test(it.ref || '') ? null : solveMust(q)) };

// ------------------------------------------------------------------ הרצה
let total = 0, solved = 0, problems = 0;
const fail = {};
// ---------- ארבעת הנושאים הנוספים: פותרים מחדש מתוך מה שרואים על המסך ----------
const xNums = (s) => (s.match(/\d+/g) || []).map(Number), V = { add: (a, b) => a.map((x, i) => x + b[i]), neg: (a) => a.map((x) => -x), eq: (a, b) => a.every((x, i) => x === b[i]) };
// תמונת הערימה: בכל קרן במקביל לכיוון המבט — איזו פאה נפגעת ראשונה. שתי ערימות עם אותה תמונה = אי אפשר לדעת
function cubeImage(h) {
  const W = h.length, D = h[0].length, img = [];
  for (let a = -D + 0.13; a < W; a += 0.24) for (let b = -Math.max(W, D) + 0.07; b < 6; b += 0.24) { // נקודה על מישור, והולכים אחורה לאורך (1,1,1)
    let hit = '.';
    for (let t = 8; t > -8; t -= 0.05) { const x = a + t, y = t, z = b + t, i = Math.floor(x), j = Math.floor(y); if (z < 0) break; if (i >= 0 && j >= 0 && i < W && j < D && z < h[i][j]) { const p = t + 0.05, dx = Math.floor(a + p) !== i, dy = Math.floor(p) !== j, dz = Math.floor(b + p) !== Math.floor(z); hit = dz ? 'T' : dx ? 'R' : dy ? 'L' : '?'; break; } }
    img.push(hit);
  }
  return img.join('');
}
// קובייה שמתגלגלת על הפריסה ומטביעה את הפאות: כך הדף עוטף אותה מבפנים, ולכן ימין ושמאל מתחלפים
function wrapNet(cells) {
  const at = Object.fromEntries(cells.map(([x, y, s]) => [`${x},${y}`, s])), out = {}, seen = new Set();
  const go = (x, y, die) => { const k = `${x},${y}`; if (seen.has(k) || !at[k]) return; seen.add(k); out[die.b] = at[k];
    go(x + 1, y, { ...die, b: die.r, r: die.t, t: die.l, l: die.b }); go(x - 1, y, { ...die, b: die.l, l: die.t, t: die.r, r: die.b }); go(x, y + 1, { ...die, b: die.f, f: die.t, t: die.k, k: die.b }); go(x, y - 1, { ...die, b: die.k, k: die.t, t: die.f, f: die.b }); };
  go(cells[0][0], cells[0][1], { b: 'D', t: 'U', l: 'W', r: 'E', f: 'S', k: 'N' });
  return out; // כיוון בעולם → אות
}
const VEC = { D: [0, 0, -1], U: [0, 0, 1], W: [-1, 0, 0], E: [1, 0, 0], S: [0, -1, 0], N: [0, 1, 0] }, crossV = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const polyKey = (c) => { const x = Math.min(...c.map((q) => q[0])), y = Math.min(...c.map((q) => q[1])); return c.map((q) => `${q[0] - x},${q[1] - y},${q[2]}`).sort().join(' '); };
SOLVE.speed = (q) => {
  if (q.sub === 'pair') { const odd = /שונים/.test(q.prompt); return q.options.map((o) => (o.a !== o.b) === odd); }
  const n = q.table.rows ? q.table.rows.filter(([a, b]) => a === b).length : q.table.lines ? q.table.lines.flat().filter((x) => x === /"(.)"/.exec(q.prompt)[1]).length : null;
  if (n != null) return q.options.map((o) => Number(o) === n);
  const m = /הקוד (\d+)/.exec(q.prompt); if (new Set(q.table.key.map((x) => x[1])).size !== q.table.key.length) return [true, true, true, true];
  return m ? q.options.map((o) => q.table.key.some(([w, k]) => w === o && k === m[1])) : q.options.map((o) => q.table.key.find(([w]) => w === /"(.+)"/.exec(q.prompt)[1])[1] === o);
};
SOLVE.instr = (q) => {
  const L = q.prompt.split('\n');
  if (q.sub === 'count') { L.shift(); const seq = xNums(L[0]), d = xNums(L[1])[0], [m, p] = xNums(L[2]); let n = seq.filter((x) => x === d).length; n = n % 2 ? n + p : n * m; const big = L.find((x) => /^אם התוצאה/.test(x)); if (big) { const [k, s] = xNums(big); if (n > k) n -= s; } if (/הימנית ביותר/.test(q.prompt)) n += seq[seq.length - 1]; return q.options.map((o) => Number(o) === n); }
  if (q.sub === 'sort') { const list = L[0].replace(/^המילים: |\.$/g, '').split(', ').sort(new Intl.Collator('he').compare), ord = ['', 'ראשונה', 'שנייה', 'שלישית', 'רביעית', 'חמישית', 'שישית'], k = ord.findIndex((x) => x && new RegExp(`(תהיה |המילה ה)${x}`).test(L[2])), w = /מהסוף/.test(L[2]) ? list[list.length - k] : list[k - 1], j = ord.findIndex((x) => x && L[2].includes(`האות ה${x}`)); return q.options.map((o) => o === (j > 0 ? w[j - 1] : w)); }
  if (q.sub === 'path') { const g = q.diagram.g, s = xNums(L[0])[0]; let y = g.findIndex((r) => r.includes(s)), x = g[y].indexOf(s); for (const [, k, d] of L[0].matchAll(/(משבצת אחת|שתי משבצות|שלוש משבצות) (למעלה|למטה|ימינה|שמאלה)/g)) { const n = { 'משבצת אחת': 1, 'שתי משבצות': 2, 'שלוש משבצות': 3 }[k]; y += d === 'למטה' ? n : d === 'למעלה' ? -n : 0; x += d === 'ימינה' ? n : d === 'שמאלה' ? -n : 0; } let v = g[y][x]; if (/זוגי/.test(L[1])) v = v % 2 ? v + 1 : v / 2; return q.options.map((o) => Number(o) === v); }
  const fact = L[L.length - 2], v = xNums(fact)[0], R = L.slice(0, L.indexOf('')), lim = xNums(R[0])[0], place = (s) => / ([אבגד])[.,]/.exec(s)[1], big = v > lim; let to = place(big ? R[0] : R[1]);
  const flag = R[2] && /אם היא ([^,]+),/.exec(R[2])[1], has = (f) => fact.split(', ').some((x) => x.replace(/\.$/, '').replace(/^ו?היא /, '') === f);
  if (flag && has(flag)) to = place(R[2]);
  if (R[3] && big && has(/וגם ([^:]+):/.exec(R[3])[1])) to = place(R[3]);
  return q.options.map((o) => o.endsWith(` ${to}`));
};
SOLVE.spatial = (q, it, i) => {
  const d = q.diagram;
  if (q.sub === 'cubes') { const n = d.h.flat().reduce((a, x) => a + x, 0), box = /תיבה/.test(q.prompt) ? xNums(q.prompt).reduce((a, x) => a * x, 1) - n : n;
    if (i % 10 === 1) { const img = cubeImage(d.h); d.h.forEach((r, a) => r.forEach((x, b) => [x - 1, x + 1].forEach((v) => { if (v < 0) return; const h = d.h.map((z) => z.slice()); h[a][b] = v; if (cubeImage(h) === img) throw new Error('גובה עמודה לא נראה'); }))); }
    return q.options.map((o) => Number(o) === box); }
  if (q.sub === 'net') { const w = wrapNet(d.cells), dir = (s) => Object.keys(w).find((k) => w[k] === s); if (Object.keys(w).length !== 6) throw new Error('פריסה לא מתקפלת');
    const m = /הפאה ([A-F]) למעלה, והפאה ([A-F]) פונה/.exec(q.prompt); let v; if (m) v = V.neg(crossV(VEC[dir(m[1])], VEC[dir(m[2])])); else v = V.neg(VEC[dir(/מול ([A-F])/.exec(q.prompt)[1])]); // מינוס: הגלגול נותן את הצד הפנימי
    const s = w[Object.keys(VEC).find((k) => V.eq(VEC[k], v.map((x) => x + 0)))]; return q.options.map((o) => o === s); }
  if (q.sub === 'turn') { const turns = [0, 1, 2, 3].map((k) => { let c = d.c; for (let j = 0; j < k; j++) c = c.map(([x, y, z]) => [y, -x, z]); return polyKey(c); }), same = q.options.map((o) => turns.includes(polyKey(o.c))); return /ראי/.test(q.prompt) ? same.map((x) => !x) : same; }
  let f = { [d.top]: [0, 0, 1], [d.front]: [0, -1, 0], [d.right]: [1, 0, 0] }; for (const [, a, b] of q.prompt.matchAll(/([A-F]) מול ([A-F])/g)) f[b] = V.neg(f[a]);
  const mv = q.prompt.split('\n')[1].match(/ימינה|שמאלה|קדימה|אחורה/g); for (const m of mv) f = Object.fromEntries(Object.entries(f).map(([k, [x, y, z]]) => [k, m === 'ימינה' ? [z, y, -x] : m === 'שמאלה' ? [-z, y, x] : m === 'קדימה' ? [x, -z, y] : [x, z, -y]]));
  const side = /תהיה למעלה/.test(q.prompt) ? [0, 0, 1] : /פונה אליך\?/.test(q.prompt) ? [0, -1, 0] : [1, 0, 0]; return q.options.map((o) => V.eq(f[o].map((x) => x + 0), side));
};
SOLVE.hebrew = () => null; // פריטים קבועים, נבדקים למטה

const rows = [];
for (const t of [...TOPICS, ...X_TOPICS]) for (const [sub, name] of t.subs) {
  const per = [];
  for (const lv of t.maxLv ? [1, 2, 3] : [1, 2, 3, 4, 5]) {
    const S = new Set();
    for (let i = 1; i <= (t.id === 'logic' && lv > 3 ? Math.min(N, 600) : N); i++) {
      const it = freshItem({ topic: t.id, sub, seed: (i * 2654435761 + lv * 97) >>> 0, lv }), q = makeQuestion(it);
      total++; S.add(signature(q));
      const bad = (why) => { problems++; const k = `${t.id}/${sub}/רמה ${lv}: ${why}`; (fail[k] = fail[k] || { n: 0, ex: q }).n++; };
      const o = q.options.map((x) => J(x));
      if (o.length !== 4 || new Set(o).size !== 4 || !(q.answer >= 0 && q.answer < 4)) { bad('אפשרויות כפולות או חסרות'); continue; }
      if (/NaN|undefined|Infinity|null/.test(J([q.prompt, q.options, q.explain, q.seq || 0]))) { bad('ערך שבור'); continue; }
      if (q.chart && !readableChart(q.chart)) bad('תרשים לא קריא');
      const re = makeQuestion({ topic: t.id, sub: q.sub, seed: it.seed, ref: q.ref, qid: q.id });
      if (J(re.options) !== J(q.options) || re.answer !== q.answer) bad('לא נבנית מחדש זהה');
      let ok; try { ok = SOLVE[t.id](q, it, i); } catch (e) { bad(`הפותר נכשל: ${String(e.message).replace(/\d+/g, '#').slice(0, 60)}`); continue; }
      if (!ok) continue;
      solved++;
      if (!ok[q.answer]) bad('התשובה המסומנת לא נכונה'); else if (ok.filter(Boolean).length > 1) bad('יותר מתשובה נכונה אחת');
    }
    per.push(S.size);
  }
  rows.push([t.id, sub, name, per]);
}
// עברית: מאגר קבוע
const HB = await imp('data/hebrew.js'), heAll = [...[...HB.HE_LONG, ...HB.HE_SHORT].flatMap((p) => p.q.map((q, i) => ({ id: `${p.id}.${i}`, ...q }))), ...HB.HE_SAME, ...HB.HE_FILL];
for (const x of heAll) if (x.o.length !== 4 || new Set(x.o).size !== 4 || x.o.some((o) => !o) || !x.e || (x.sub === 'hFill' && x.s.split('____').length !== 3)) { problems++; fail[`עברית ${x.id}`] = { n: 1, ex: x }; }
// אנגלית: מאגר קבוע
const en = { n: 0, bad: 0 };
const enBad = (why, x) => { en.bad++; problems++; fail[`אנגלית: ${why}`] = { n: (fail[`אנגלית: ${why}`]?.n || 0) + 1, ex: x }; };
const ids = new Set();
for (const g of EN_GRAMMAR) { en.n++; if (ids.has(g.id)) enBad('מזהה כפול', g); ids.add(g.id); if (new Set(g.o).size !== 4 || !g.s.includes('___') || !g.e) enBad('דקדוק', g); }
for (const c of EN_CONTEXT) { en.n++; if (ids.has(c.id)) enBad('מזהה כפול', c); ids.add(c.id); if (new Set(c.o).size !== 4 || !c.s.includes(c.w)) enBad('מילה בהקשר', c); }
for (const p of EN_MINI) { en.n++; const q = p.q[0]; if (ids.has(p.id)) enBad('מזהה כפול', p); ids.add(p.id); if (p.q.length !== 1 || new Set(q.o).size !== 4 || !q.e) enBad('קטע קצרצר', p); }
for (const p of EN_PASSAGES) { if (ids.has(p.id)) enBad('מזהה כפול', p); ids.add(p.id); if (p.q.length !== 3) enBad('קטע בלי 3 שאלות', p); for (const q of p.q) { en.n++; if (new Set(q.o).size !== 4 || !q.e) enBad('קריאה', q); } }
const sents = [...EN_GRAMMAR.map((g) => [g.id, g.s]), ...EN_CONTEXT.map((c) => [c.id, c.s]), ...EN_MINI.map((p) => [p.id, p.p])].filter(([id]) => !EN_RETIRED.has(id)).map((x) => x[1]); if (new Set(sents).size !== sents.length) enBad('משפט כפול', sents.filter((x, i) => sents.indexOf(x) !== i).slice(0, 3));

console.log(`תת־נושא                          שאלות שונות מתוך ${N} (רמות 1–5)`);
for (const [t, s, name, p] of rows) console.log(`${t.padEnd(11)}${s.padEnd(10)}${p.map((x) => String(x).padStart(6)).join('')}   ${name}`);
console.log(`עברית: ${heAll.length} שאלות קבועות`);
console.log(`אנגלית: ${en.n} שאלות קבועות · ${EN_TOPIC.subs.map(([s]) => `${s} ${EN_POOL[s].length}`).join(', ')}`);
console.log(`\nנבדקו ${total} שאלות, מתוכן ${solved} נפתרו מחדש בפותר עצמאי. בעיות: ${problems}`);
for (const [k, v] of Object.entries(fail).sort((a, b) => b[1].n - a[1].n)) console.log(`✗ ${k} — ${v.n}\n   ${J({ p: v.ex.prompt, w: v.ex.word, s: v.ex.seq, m: v.ex.matrix, o: v.ex.options || v.ex, a: v.ex.answer }).slice(0, 420)}`);
process.exit(problems ? 1 : 0);
