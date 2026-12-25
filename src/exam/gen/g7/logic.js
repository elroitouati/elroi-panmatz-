// שאלות היגיון — רמות 4 ו־5. בכל שאלה בודקים את כל המצבים האפשריים, ויש בדיוק תשובה אחת.
//  סידור: רק רמזים עקיפים (אין "מיד לפני", אין מקום מדויק). רמה 5 — 7 אנשים ורמז של "אם… אז…".
//  התאמה: רמה 4 — 4 חברים, 2 תכונות ורמזים של "או". רמה 5 — 4 חברים ו־3 תכונות.
//  בהכרח נכון: רמה 4 — חמש קבוצות / 6 תנאים / 7 בתור. רמה 5 — שש קבוצות, 8 תנאים, או "מי דובר אמת".
import { makeRng, withDistractors } from '../rng';
import { SETS, ifQ } from '../g5/must';

const PEOPLE = ['אבי', 'בתיה', 'גיל', 'דנה', 'הדר', 'ורד', 'זיו'], FEM = new Set(['בתיה', 'דנה', 'הדר', 'ורד']);
const st = (n) => (FEM.has(n) ? 'עומדת' : 'עומד');
const permCache = {};
const perms = (n) => { if (permCache[n]) return permCache[n]; const go = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => go([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]))); return (permCache[n] = go(Array.from({ length: n }, (_, i) => i))); };
const ORD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'];
// מוסיפים רמזים עד שנשאר מצב אחד, ואז מורידים רמזים מיותרים
// quick = רמזים פתיחה שכבר סיננו את רוב המצבים. בטבלה של 13,824 מצבים אי אפשר לסנן הכול שוב ושוב בטלפון
function narrow(r, all, mk, max, quick) {
  let cand = all; const cl = quick ? [...quick] : [];
  for (let g = 0; g < 260 && cand.length > 1; g++) { let c = null, nx = null;
    for (let z = 0; z < (quick ? 4 : 1); z++) { const c1 = r.pick(mk)(); if (!c1 || cl.some((x) => x.t === c1.t)) continue; const n1 = cand.filter(c1.f); if (!nx || n1.length < nx.length) { c = c1; nx = n1; } }
    if (!c) continue; if (nx.length && nx.length < cand.length) { cl.push(c); cand = nx; if (quick && cl.length > max) return null; } }
  if (cand.length !== 1) return null;
  if (quick) return r.shuffle(cl);
  for (let i = cl.length - 1; i >= 0; i--) { const rest = cl.filter((_, j) => j !== i); let n = 0; for (const p of all) { let ok = true; for (const x of rest) if (!x.f(p)) { ok = false; break; } if (ok && ++n > 1) break; } if (n === 1) cl.splice(i, 1); }
  return cl.length <= max ? cl : null;
}

function order(r, lv) {
  const n = lv === 4 ? 6 : 7, all = perms(n); // מצב p: p[i] = המקום של אדם i
  for (let t = 0; t < 60; t++) {
    const N = r.sample(PEOPLE, n), s = r.pick(all), idx = N.map((_, i) => i), D = (p, a, b) => Math.abs(p[a] - p[b]);
    const mk = [
      () => { const [a, b] = r.sample(idx, 2), d = D(s, a, b); return d < 2 ? null : { t: `בין ${N[a]} ל${N[b]} ${d === 2 ? 'עומד אדם אחד' : `עומדים ${d - 1} אנשים`}.`, f: (p) => D(p, a, b) === d }; },
      () => { const [a, b, c] = r.sample(idx, 3); return s[a] < s[b] && s[a] < s[c] ? { t: `${N[a]} ${st(N[a])} לפני ${N[b]} וגם לפני ${N[c]}.`, f: (p) => p[a] < p[b] && p[a] < p[c] } : null; },
      () => { const [a, b, c] = r.sample(idx, 3); return D(s, a, b) < D(s, a, c) ? { t: `${N[a]} ${st(N[a])} קרוב יותר ל${N[b]} מאשר ל${N[c]}.`.replace('עומדת קרוב', 'עומדת קרובה'), f: (p) => D(p, a, b) < D(p, a, c) } : null; },
      () => { const [a, b] = r.sample(idx, 2); return D(s, a, b) > 1 ? { t: `${N[a]} ו${N[b]} לא עומדים זה ליד זה.`, f: (p) => D(p, a, b) > 1 } : null; },
      () => { const [a, b] = r.sample(idx, 2), e = (p) => p[a] === 0 || p[a] === n - 1; return e(s) || D(s, a, b) === 1 ? { t: `${N[a]} ${st(N[a])} בקצה השורה או ליד ${N[b]}.`, f: (p) => e(p) || D(p, a, b) === 1 } : null; },
    ];
    if (lv === 5) { const cond = () => { const [a, b, c, d] = r.sample(idx, 4), f = (p) => p[a] > p[b] || p[c] < p[d]; return f(s) ? { t: `אם ${N[a]} ${st(N[a])} לפני ${N[b]}, אז ${N[c]} ${st(N[c])} לפני ${N[d]}.`, f } : null; }; mk.push(cond, cond); }
    const cl = narrow(r, all, mk, lv === 4 ? 6 : 7); if (!cl || (lv === 5 && !cl.some((c) => /^אם /.test(c.t)))) continue;
    const k = r.int(0, n - 1), who = s.indexOf(k), list = Array.from({ length: n }, (_, i) => N[s.indexOf(i)]);
    return { text: `${n} חברים — ${N.slice(0, -1).join(', ')} ו${N[n - 1]} — עומדים בשורה (מקום 1 הוא הראשון מימין, ו"לפני" פירושו קרוב יותר למקום 1).\n${cl.map((c) => `• ${c.t}`).join('\n')}\nמי עומד במקום ה${ORD[k]}?`, ans: N[who], d: r.shuffle(N.filter((x) => x !== N[who])), ex: `הסידור היחיד שמתאים לכל הרמזים (מימין לשמאל): ${list.join(', ')}. מתחילים מהרמז שמשאיר הכי מעט אפשרויות, ומנסים כל אחת.` };
  }
  return null;
}

const ATTR = [
  { all: 'ספורט אהוב שונה', of: 'הספורט של', whose: 'מי שהספורט שלו', his: 'הספורט שלו', not: 'אינו', is: 'הוא', v: ['ריצה', 'שחייה', 'כדורסל', 'טניס', 'כדורגל', 'ג׳ודו'] },
  { all: 'צבע אהוב שונה', of: 'הצבע של', whose: 'מי שהצבע שלו', his: 'הצבע שלו', not: 'אינו', is: 'הוא', v: ['אדום', 'כחול', 'ירוק', 'צהוב', 'סגול', 'לבן'] },
  { all: 'חיית מחמד שונה', of: 'החיה של', whose: 'מי שהחיה שלו', his: 'החיה שלו', not: 'אינה', is: 'היא', v: ['כלב', 'חתול', 'תוכי', 'אוגר', 'דג', 'ארנב'] },
];
// כל המצבים (24 בחזקת מספר התכונות), פעם אחת. לכל תכונה: [ערך של כל חבר, חבר של כל ערך]
const worldCache = {};
function worlds(m) {
  if (worldCache[m]) return worldCache[m];
  const P = perms(4).map((p) => { const q = [...p]; q.inv = p.map((_, v) => p.indexOf(v)); return q; });
  let all = P.map((p) => [p]); for (let i = 1; i < m; i++) all = all.flatMap((c) => P.map((p) => [...c, p]));
  return (worldCache[m] = all);
}
function match(r, lv) {
  const m = lv === 4 ? 2 : 3, A = ATTR.slice(0, m), all = worlds(m);
  for (let t = 0; t < 60; t++) {
    const N = r.sample(PEOPLE, 4), V = A.map((a) => r.sample(a.v, 4)), s = r.pick(all), i4 = [0, 1, 2, 3]; // s[t][i] = הערך של חבר i בתכונה t
    const at = (c, x, v) => c[x].inv[v], ax = A.map((_, i) => i);
    const mk = [
      () => { const x = r.pick(ax), i = r.pick(i4), v = r.pick(i4.filter((z) => z !== s[x][i])); return { t: `${A[x].of} ${N[i]} ${A[x].not} ${V[x][v]}.`, f: (c) => c[x][i] !== v }; },
      () => { const [x, y] = r.sample(ax, 2), i = r.pick(i4), v = r.pick(i4.filter((z) => z !== s[y][i])), u = s[x][i]; return { t: `${A[x].whose} ${V[x][u]} — ${A[y].his} ${A[y].not} ${V[y][v]}.`, f: (c) => c[y][at(c, x, u)] !== v }; },
      () => { const [x, y] = r.sample(ax, 2), i = r.pick(i4), v = r.pick(i4.filter((z) => z !== s[y][i])), u = s[x][i], w = s[y][i], [p, q] = r.shuffle([v, w]); return { t: `${A[x].whose} ${V[x][u]} — ${A[y].his} ${V[y][p]} או ${V[y][q]}.`, f: (c) => [v, w].includes(c[y][at(c, x, u)]) }; },
      () => { const x = r.pick(ax), i = r.pick(i4), j = r.pick(i4.filter((z) => z !== i)), v = s[x][i], [p, q] = r.shuffle([i, j]); return { t: `${V[x][v]} — ${A[x].is} ${A[x].of.replace(' של', '')} של ${N[p]} או של ${N[q]}.`, f: (c) => c[x][i] === v || c[x][j] === v }; },
    ];
    let cl;
    if (lv === 5) { // שלושה רמזים ישירים שמחברים שתי תכונות, וכל השאר עקיפים
      const link = (x, y, i) => { const u = s[x][i], v = s[y][i]; return { t: `${A[x].whose} ${V[x][u]} — ${A[y].his} ${V[y][v]}.`, f: (c) => c[y][c[x].inv[u]] === v }; };
      const open = r.sample(i4, 3).map((i) => link(...r.sample(ax, 2), i)), small = all.filter((c) => open[0].f(c) && open[1].f(c) && open[2].f(c));
      for (let k = 0; !cl && k < 25; k++) cl = narrow(r, small, mk, 9, open);
    } else cl = narrow(r, all, mk, 7);
    if (!cl) continue;
    const [x, y] = r.sample(ax, 2), i = r.pick(i4), u = s[x][i], ans = V[y][s[y][i]];
    if (cl.some((c) => c.t === `${A[x].whose} ${V[x][u]} — ${A[y].his} ${ans}.` || c.t === `${A[y].whose} ${ans} — ${A[x].his} ${V[x][u]}.`)) continue;
    const list = A.map((a, k) => `${a.all} (${V[k].join(', ')})`), head = list.length === 2 ? `${list[0]} ו${list[1]}` : `${list[0]}, ${list[1]} ו${list[2]}`;
    return { text: `לכל אחד מהחברים — ${N.slice(0, 3).join(', ')} ו${N[3]} — יש ${head}.\n${cl.map((c) => `• ${c.t}`).join('\n')}\n${y === 2 ? 'מה החיה' : y === 1 ? 'מה הצבע' : 'מה הספורט'} של ${A[x].whose} ${V[x][u]}?`, ans, d: r.shuffle(V[y].filter((z) => z !== ans)),
      ex: `מציירים טבלה ומסמנים X לפי הרמזים. הפתרון: ${N.map((n, k) => `${n} — ${V.map((z, q) => z[s[q][k]]).join(', ')}`).join('; ')}.` };
  }
  return null;
}

// ---- קבוצות: שרשרת של n קבוצות (כמו ברמה 3, ארוכה יותר). ההוכחה — על כל סוגי האנשים האפשריים ----
const UNI = { all: (x, y) => (z) => !z[x] || z[y], no: (x, y) => (z) => !(z[x] && z[y]) }, EX = { some: (x, y) => (z) => z[x] && z[y], someNot: (x, y) => (z) => z[x] && !z[y] };
const say = (k, x, y, n) => (k === 'all' ? `כל ה${n[x][0]} הם ${n[y][0]}` : k === 'no' ? `אף ${n[x][1]} אינו ${n[y][1]}` : k === 'some' ? `חלק מה${n[x][0]} הם ${n[y][0]}` : `חלק מה${n[x][0]} אינם ${n[y][0]}`);
function chain(r, len) {
  const n = r.sample(SETS, len), L = len - 1, ix = n.map((_, i) => i), TY = Array.from({ length: 2 ** len }, (_, i) => ix.map((b) => !!(i & (1 << b)))), KS = ['all', 'no', 'some', 'someNot'];
  for (let t = 0; t < 500; t++) {
    const odd = r.int(0, L - 1), pr = ix.slice(1).map((i) => (i - 1 === odd ? [r.pick(['no', 'some', 'someNot', 'all']), ...r.shuffle([i - 1, i])] : ['all', ...(r.chance(0.8) === i - 1 < odd ? [i, i - 1] : [i - 1, i])]));
    const ok = TY.filter((z) => pr.every(([k, x, y]) => !UNI[k] || UNI[k](x, y)(z))), need = pr.filter(([k]) => EX[k]).map(([k, x, y]) => ok.filter(EX[k](x, y))), groups = ix.map((s) => ok.filter((z) => z[s]));
    if ([...need, ...groups].some((w) => !w.length)) continue;
    const sure = (k, x, y, imp) => (UNI[k] ? ok.every(UNI[k](x, y)) : [...need, ...(imp ? groups : [])].some((w) => w.every(EX[k](x, y))));
    const ends = KS.flatMap((k) => [[k, 0, L], [k, L, 0]]), mid = KS.flatMap((k) => [[k, 0, L - 1], [k, L - 1, 0], [k, 1, L], [k, L, 1]]), said = new Set(pr.map((p) => say(...p, n)));
    const yes = ends.filter((c) => sure(...c, false)), no = (list) => r.shuffle(list.filter((c) => !sure(...c, true))).map((c) => say(...c, n)).filter((x) => !said.has(x)); if (!yes.length) continue;
    const w = [...no(ends).slice(0, 2), ...no(mid), ...no(ends).slice(2)].slice(0, 3); if (new Set(w).size < 3) continue;
    const c = say(...r.pick(yes), n);
    return { premise: r.shuffle(pr).map((p) => `${say(...p, n)}.`), correct: c, wrong: w, explain: `מסדרים את הנתונים בשרשרת: ${n.map((x) => x[0]).join(' ← ')}, ומתקדמים קבוצה אחרי קבוצה. "${c}" נכון בכל מצב שמתאים לנתונים; לכל טענה אחרת יש מצב שמתאים ובו היא שגויה.` };
  }
  return null;
}
// ---- מי דובר אמת: בדיוק אחד עשה, ובדיוק k אמרו אמת ----
const MEN = ['דני', 'יואב', 'אורי', 'איתי', 'עידו', 'רון', 'עמית', 'נדב', 'תומר', 'אלון', 'שגיא'];
const DEED = ['שבר את החלון', 'לקח את הכדור', 'השאיר את האור דולק', 'אכל את העוגה', 'איבד את המפתח', 'שכח לנעול את השער'];
function truth(r, size) {
  for (let t = 0; t < 300; t++) {
    const N = r.sample(MEN, size), ix = N.map((_, i) => i), deed = r.pick(DEED), S = ix.map((i) => { const j = r.pick(ix.filter((x) => x !== i)), k = r.pick(ix.filter((x) => x !== i && x !== j)); return r.pick([
      { t: 'זה לא אני', f: (g) => g !== i }, { t: `זה ${N[j]}`, f: (g) => g === j }, { t: `זה לא ${N[j]}`, f: (g) => g !== j }, { t: `זה ${N[j]} או ${N[k]}`, f: (g) => g === j || g === k }]); });
    if (new Set(S.map((x) => x.t)).size < size - 1) continue;
    const cnt = ix.map((g) => S.filter((x) => x.f(g)).length), k = r.pick([1, 1, 2, size - 1]), hit = ix.filter((g) => cnt[g] === k); if (hit.length !== 1) continue;
    return { ask: `מי ${deed}?`, premise: [`בדיוק אחד מהחברים ${N.slice(0, -1).join(', ')} ו${N[size - 1]} ${deed}. כל אחד אמר משפט אחד, ובדיוק ${k === 1 ? 'אחד מהם אמר' : `${k} מהם אמרו`} אמת.`, ...ix.map((i) => `${N[i]}: "${S[i].t}."`)], correct: N[hit[0]], wrong: r.shuffle(N.filter((_, i) => i !== hit[0])).slice(0, 3),
      explain: `בודקים כל אחד בתורו וסופרים כמה אמרו אמת: ${ix.map((g) => `אם זה ${N[g]} — ${cnt[g]}`).join(', ')}. רק אצל ${N[hit[0]]} יוצא בדיוק ${k}.` };
  }
  return null;
}
// שרשרת תנאים שבאמת צריך ללכת בה כמה צעדים (לא תשובה שצמודה לעובדה)
function deepIf(r, size, steps) {
  for (let k = 0; k < 60; k++) { const q = ifQ(r, 3, size); if (q && (/^אי אפשר/.test(q.correct) || q.explain.split('לכן בהכרח ')[1].split(', ').length >= steps)) return q; }
  return null;
}
function must(r, lv) {
  const q = lv === 4 ? r.pick([(x) => chain(x, 5), (x) => chain(x, 5), (x) => deepIf(x, 6, 3), (x) => truth(x, 4)])(r) : r.pick([(x) => chain(x, 6), (x) => deepIf(x, 8, 4), (x) => truth(x, 5), (x) => truth(x, 5)])(r);
  return q && { text: `${q.premise.join('\n')}\n${q.ask || 'איזו טענה בהכרח נכונה?'}`, ans: q.correct, d: q.wrong, ex: q.explain };
}

export function logic7(seed, sub, lv) {
  const r = makeRng(seed), s = ['order', 'match', 'must'].includes(sub) ? sub : 'order'; let q = null;
  for (let k = 0; !q && k < 40; k++) q = (s === 'order' ? order : s === 'match' ? match : must)(r, lv);
  const { options, answer } = withDistractors(r, q.ans, q.d, String);
  return { topic: 'logic', sub: s, seed, kind: 'text', v: 3, prompt: q.text, options, answer, explain: q.ex };
}
