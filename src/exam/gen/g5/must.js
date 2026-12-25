// "מה בהכרח נכון" — מחולל. שלושה סוגי קטעים, וכל שאלה נבדקת על כל המצבים האפשריים:
//  • קבוצות: "כל הטייסים הם קצינים", "אף שחיין אינו רץ", "חלק מהמורים הם נהגים".
//  • תנאים: "אם רון מגיע — גם גיל מגיע".
//  • השוואה: "דני גבוה מיוסי".
// תשובה נכונה = נכונה בכל מצב שמתאים לנתונים. מסיח = יש לפחות מצב אחד שמתאים לנתונים ובו הוא שגוי.
import { makeRng, withDistractors } from '../rng';

const NAMES = ['דני', 'יואב', 'אורי', 'איתי', 'עידו', 'רון', 'גיל', 'עמית', 'נדב', 'תומר', 'אלון', 'שגיא'];
// [ברבים, ביחיד]
export const SETS = [['טייסים', 'טייס'], ['קצינים', 'קצין'], ['רופאים', 'רופא'], ['מורים', 'מורה'], ['ספורטאים', 'ספורטאי'], ['חובשים', 'חובש'], ['צלמים', 'צלם'], ['שחיינים', 'שחיין'],
  ['רצים', 'רץ'], ['מדריכים', 'מדריך'], ['מתנדבים', 'מתנדב'], ['סטודנטים', 'סטודנט'], ['נהגים', 'נהג'], ['שחקנים', 'שחקן'], ['טבחים', 'טבח'], ['מטפסים', 'מטפס'], ['אספנים', 'אספן'], ['נגנים', 'נגן'], ['ציירים', 'צייר'], ['מהנדסים', 'מהנדס']];
const ADJ = [['גבוה', 'הגבוה'], ['מהיר', 'המהיר'], ['מבוגר', 'המבוגר'], ['חזק', 'החזק'], ['כבד', 'הכבד']];

// ---- קבוצות: מצב = אילו מ־8 האזורים (שייך/לא שייך ל־A,B,C) מאוכלסים ----
const S = {
  all: (x, y) => ({ t: (n) => `כל ה${n[x][0]} הם ${n[y][0]}`, f: (m) => m.every((z) => !z[x] || z[y]) }),
  no: (x, y) => ({ t: (n) => `אף ${n[x][1]} אינו ${n[y][1]}`, f: (m) => m.every((z) => !(z[x] && z[y])) }),
  some: (x, y) => ({ t: (n) => `חלק מה${n[x][0]} הם ${n[y][0]}`, f: (m) => m.some((z) => z[x] && z[y]) }),
  someNot: (x, y) => ({ t: (n) => `חלק מה${n[x][0]} אינם ${n[y][0]}`, f: (m) => m.some((z) => z[x] && !z[y]) }),
};
const REGIONS = Array.from({ length: 8 }, (_, i) => [!!(i & 1), !!(i & 2), !!(i & 4)]);
const MODELS = Array.from({ length: 255 }, (_, i) => REGIONS.filter((_, k) => (i + 1) & (1 << k)));
const FULL = MODELS.filter((m) => [0, 1, 2].every((s) => m.some((z) => z[s])));  // בכל קבוצה יש מישהו

export function setsQ(r, lv) {
  const n = r.sample(SETS, 3);
  const kinds = lv === 1 ? ['all', 'all', 'no', 'some'] : ['all', 'no', 'some', 'someNot'];
  for (let k = 0; k < 200; k++) {
    const pr = [S[r.pick(kinds)](...r.shuffle([0, 1])), S[r.pick(kinds)](...r.shuffle([1, 2]))];
    const strict = MODELS.filter((m) => pr.every((p) => p.f(m))), full = FULL.filter((m) => pr.every((p) => p.f(m)));
    if (full.length < 2) continue;
    // טענות על הקשר בין הקבוצה הראשונה לשלישית (לא נאמר עליו כלום), ועוד היפוכים של הנתונים
    const cand = ['all', 'no', 'some', 'someNot'].flatMap((t) => [S[t](0, 2), S[t](2, 0)]);
    const extra = ['all', 'no', 'someNot'].flatMap((t) => [S[t](0, 1), S[t](1, 0), S[t](1, 2), S[t](2, 1)]);
    const sure = cand.filter((c) => strict.every(c.f) || (full.every(c.f) && strict.length === full.length));
    const open = (c) => !full.every(c.f);
    const said = new Set(pr.map((p) => p.t(n)));
    const wrong = [...r.shuffle(cand.filter(open)), ...r.shuffle(extra.filter(open))].map((c) => c.t(n)).filter((t) => !said.has(t));
    const someS = full.every(S.some(0, 2).f), noS = full.every(S.no(0, 2).f);
    const unknown = `אי אפשר לדעת אם יש ${n[0][1]} שהוא ${n[2][1]}`;
    const premise = pr.map((p) => `${p.t(n)}.`);
    if (sure.length) {
      const c = r.pick(sure), w = wrong.slice(0, 3);
      if ((someS || noS) && r.chance(0.5)) w[2] = unknown;
      if (w.length < 3) continue;
      return { premise, correct: c.t(n), wrong: w, explain: `בכל מצב שמתאים לנתונים, הטענה "${c.t(n)}" נכונה. לכל אחת מהטענות האחרות אפשר למצוא מצב שמתאים לנתונים ובו היא לא נכונה.` };
    }
    if (someS || noS || !full.some(S.some(0, 2).f) || r.chance(0.5)) continue; // לא יותר מדי "אי אפשר לדעת"
    if (full.some((m) => false)) continue;
    const w = [S.some(0, 2).t(n), S.no(0, 2).t(n), ...wrong.filter((t) => t !== S.some(0, 2).t(n) && t !== S.no(0, 2).t(n))].slice(0, 3);
    if (w.length < 3) continue;
    return { premise, correct: unknown, wrong: w, explain: `הנתונים לא מחברים בין ה${n[0][0]} ל${n[2][0]}: יש מצב שמתאים לנתונים ובו יש ${n[0][1]} שהוא ${n[2][1]}, ויש מצב שמתאים ובו אין.` };
  }
  return null;
}

// ---- תנאים: מי מגיע ומי לא ----
export function ifQ(r, lv, size) {
  const nm = r.sample(NAMES, size || (lv === 1 ? 3 : 4)), N = nm.length;
  const says = (i, v) => `${nm[i]} ${v ? 'הגיע' : 'לא הגיע'}`;
  const pres = (i, v, also) => `${also && v ? 'גם ' : ''}${nm[i]} ${v ? 'מגיע' : 'לא מגיע'}`;
  for (let k = 0; k < 200; k++) {
    const pr = [];
    let cur = true;
    for (let i = 0; i < N - 1; i++) { // שרשרת: אם 0 — אז 1, אם 1 — אז 2…
      const to = r.chance(0.65); const a = cur; pr.push({ t: `אם ${pres(i, a)} — ${pres(i + 1, to, a)}.`, f: (m) => m[i] !== a || m[i + 1] === to }); cur = r.chance(lv === 1 ? 0.9 : 0.7) ? to : !to;
    }
    const at = r.pick([0, N - 1, N - 1, r.int(0, N - 1)]), val = r.chance(0.5);
    pr.push({ t: `${says(at, val)}.`, f: (m) => m[at] === val });
    const ms = Array.from({ length: 2 ** N }, (_, i) => nm.map((_, b) => !!(i & (1 << b)))).filter((m) => pr.every((p) => p.f(m)));
    if (!ms.length) continue;
    const facts = [];
    for (let i = 0; i < N; i++) if (i !== at) for (const v of [true, false]) facts.push({ i, v, t: says(i, v), ok: ms.every((m) => m[i] === v), never: ms.every((m) => m[i] !== v) });
    const sure = facts.filter((x) => x.ok), open = [...new Set(facts.filter((x) => !x.ok && !x.never).map((x) => x.i))];
    if (sure.length) {
      const far = [...sure].sort((x, y) => Math.abs(y.i - at) - Math.abs(x.i - at))[0], c = lv === 1 ? r.pick(sure) : far;
      const w = r.shuffle([...facts.filter((x) => !x.ok).map((x) => x.t), ...sure.map((x) => `אי אפשר לדעת אם ${nm[x.i]} הגיע`)]).filter((t, i, a) => a.indexOf(t) === i);
      if (w.length < 3) continue;
      return { premise: r.shuffle(pr.slice(0, -1)).concat(pr[pr.length - 1]).map((p) => p.t), correct: c.t, wrong: w.slice(0, 3), explain: `מתחילים מהעובדה "${says(at, val)}" והולכים לפי התנאים. זכור: מ"אם א׳ אז ב׳" נובע ש"אם לא ב׳ אז לא א׳". לכן בהכרח ${sure.map((x) => x.t).join(', ')}.` };
    }
    if (open.length && r.chance(0.6)) {
      const i = r.pick(open), w = r.shuffle([says(i, true), says(i, false), ...facts.filter((x) => x.i !== i).map((x) => x.t)]).slice(0, 3);
      if (w.length < 3) continue;
      return { premise: pr.map((p) => p.t), correct: `אי אפשר לדעת אם ${nm[i]} הגיע`, wrong: [says(i, true), says(i, false), facts.find((x) => x.i !== i)?.t || `כולם הגיעו`], explain: `"אם א׳ אז ב׳" לא אומר ש"אם ב׳ אז א׳". מ"${says(at, val)}" אי אפשר להסיק כלום על ${nm[i]}.` };
    }
  }
  return null;
}

// ---- השוואה: מצב = סדר מלא של האנשים ----
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
// strict: כל מי שמשתתף בהשוואה חייב להופיע בנתונים (אחרת "הגבוה מכולם" תלוי במישהו שלא הוזכר)
export function cmpQ(r, lv, size, strict) {
  const n = size || (lv === 1 ? r.pick([3, 4]) : r.pick([4, 5])), nm = r.sample(NAMES, n), [adj, top] = r.pick(ADJ), idx = nm.map((_, i) => i);
  const gt = (p, a, b) => p.indexOf(a) < p.indexOf(b); // ראשון ברשימה = הכי גבוה
  for (let k = 0; k < 200; k++) {
    const sol = r.shuffle(idx), pr = [];
    let ms = perms(idx);
    for (let g = 0; g < 30 && pr.length < n - (lv === 1 ? 1 : r.int(0, 1)); g++) {
      const [a, b] = r.sample(idx, 2), [x, y] = gt(sol, a, b) ? [a, b] : [b, a], nx = ms.filter((p) => gt(p, x, y));
      if (nx.length === ms.length) continue;
      pr.push([x, y, `${nm[x]} ${adj} מ${nm[y]}.`]); ms = nx;
    }
    if (pr.length < 2 || (strict && new Set(pr.flatMap((p) => p.slice(0, 2))).size < n)) continue;
    const said = new Set(pr.map(([x, y]) => `${x}>${y}`));
    const cl = [];
    for (const a of idx) for (const b of idx) if (a !== b && !said.has(`${a}>${b}`)) cl.push({ t: `${nm[a]} ${adj} מ${nm[b]}`, ok: ms.every((p) => gt(p, a, b)), never: ms.every((p) => !gt(p, a, b)) });
    for (const a of idx) cl.push({ t: `${nm[a]} הוא ${top} מכולם`, ok: ms.every((p) => p[0] === a), never: ms.every((p) => p[0] !== a) });
    const sure = r.shuffle(cl.filter((x) => x.ok)), wrong = r.shuffle(cl.filter((x) => !x.ok));
    const not = lv >= 2 && sure.length >= 3 && r.chance(0.4), never = wrong.filter((x) => x.never);
    const order = ms.length === 1 ? `הסדר: ${ms[0].map((i) => nm[i]).join(', ')} (הראשון הוא ${top} ביותר).` : `יש ${ms.length} סדרים אפשריים.`;
    if (not && never.length) return { not: true, premise: pr.map((p) => p[2]), correct: never[0].t, wrong: sure.slice(0, 3).map((x) => x.t), explain: `${order} "${never[0].t}" סותר את הנתונים.` };
    if (!sure.length || wrong.length < 3) continue;
    return { premise: pr.map((p) => p[2]), correct: sure[0].t, wrong: wrong.slice(0, 3).map((x) => x.t), explain: `${order} "${sure[0].t}" נכון ${ms.length === 1 ? 'לפי הסדר הזה' : 'בכולם'}; את הטענות האחרות אי אפשר להסיק מהנתונים.` };
  }
  return null;
}

export function must5(seed, lv) {
  const r = makeRng(seed);
  let q = null;
  for (let k = 0; !q && k < 60; k++) q = r.pick([setsQ, setsQ, ifQ, cmpQ])(r, lv);
  const { options, answer } = withDistractors(r, q.correct, q.wrong, String);
  return { topic: 'logic', sub: 'must', seed, kind: 'text', prompt: `${q.premise.join('\n')}\n${q.not ? 'איזו טענה איננה נכונה?' : 'איזו טענה בהכרח נכונה?'}`, options, answer, explain: q.explain };
}
