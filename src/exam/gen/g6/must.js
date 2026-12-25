// "מה בהכרח נכון" — מהדורה 6: רמה 3 אמיתית. רמות 1–2 כמו במהדורה 5.
//  • ארבע קבוצות ושלושה נתונים, והשאלה על הקשר בין הראשונה לאחרונה.
//  • שרשרת של 4 תנאים (5 אנשים).   • השוואה בין 6 אנשים.
// הוכחה מדויקת: עולם = אוסף "סוגי אנשים" (16 צירופים של שייכות לארבע הקבוצות).
//  טענת "כל / אף" נובעת אם ורק אם אין סוג מותר שמפר אותה; טענת "חלק" נובעת אם ורק אם יש נתון שמחייב
//  מישהו קיים, וכל הסוגים המותרים שיכולים לקיים אותו מקיימים גם את הטענה.
import { makeRng, withDistractors } from '../rng';
import { SETS, setsQ, ifQ, cmpQ } from '../g5/must';

const TYPES = Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].map((b) => !!(i & (1 << b))));
const UNI = { all: (x, y) => (z) => !z[x] || z[y], no: (x, y) => (z) => !(z[x] && z[y]) };
const EX = { some: (x, y) => (z) => z[x] && z[y], someNot: (x, y) => (z) => z[x] && !z[y] };
const say = (k, x, y, n) => (k === 'all' ? `כל ה${n[x][0]} הם ${n[y][0]}` : k === 'no' ? `אף ${n[x][1]} אינו ${n[y][1]}` : k === 'some' ? `חלק מה${n[x][0]} הם ${n[y][0]}` : `חלק מה${n[x][0]} אינם ${n[y][0]}`);

function chainQ(r) {
  const n = r.sample(SETS, 4);
  for (let t = 0; t < 400; t++) {
    const pr = [[0, 1], [1, 2], [2, 3]].map((p) => [r.pick(['all', 'all', 'no', 'some', 'someNot']), ...r.shuffle(p)]);
    const ok = TYPES.filter((z) => pr.every(([k, x, y]) => !UNI[k] || UNI[k](x, y)(z)));
    const need = pr.filter(([k]) => EX[k]).map(([k, x, y]) => ok.filter(EX[k](x, y)));
    const groups = [0, 1, 2, 3].map((s) => ok.filter((z) => z[s])); // בכל קבוצה יש מישהו
    if ([...need, ...groups].some((w) => !w.length)) continue;
    const sure = (k, x, y, imp) => (UNI[k] ? ok.every(UNI[k](x, y)) : [...need, ...(imp ? groups : [])].some((w) => w.every(EX[k](x, y))));
    const cand = ['all', 'no', 'some', 'someNot'].flatMap((k) => [[k, 0, 3], [k, 3, 0]]);
    const mid = ['all', 'no', 'some', 'someNot'].flatMap((k) => [[k, 0, 2], [k, 2, 0], [k, 1, 3], [k, 3, 1], [k, 1, 0], [k, 3, 2]]);
    const said = new Set(pr.map((p) => say(...p, n)));
    const yes = cand.filter((c) => sure(...c, false)), no = (list) => r.shuffle(list.filter((c) => !sure(...c, true))).map((c) => say(...c, n)).filter((x) => !said.has(x));
    const premise = r.shuffle(pr).map((p) => `${say(...p, n)}.`);
    const some = sure('some', 0, 3, true), none = sure('no', 0, 3, true), unk = `אי אפשר לדעת אם יש ${n[0][1]} שהוא ${n[3][1]}`;
    if (yes.length) {
      const w = [...no(cand).slice(0, 2), ...no(mid), ...no(cand).slice(2)].slice(0, 3);
      if ((some || none) && r.chance(0.5)) w[2] = unk;
      if (w.length < 3) continue;
      const c = say(...r.pick(yes), n);
      return { premise, correct: c, wrong: w, explain: `מחברים את הנתונים לשרשרת: ${n.map((x) => x[0]).join(' ← ')}. בכל מצב שמתאים לשלושתם, "${c}" נכון. לכל טענה אחרת אפשר למצוא מצב שמתאים לנתונים ובו היא שגויה.` };
    }
    if (some || none || r.chance(0.8)) continue;
    const w = [say('some', 0, 3, n), say('no', 0, 3, n), ...no(mid)].slice(0, 3);
    if (w.length < 3) continue;
    return { premise, correct: unk, wrong: w, explain: `השרשרת נקטעת באמצע: יש מצב שמתאים לכל הנתונים ובו יש ${n[0][1]} שהוא ${n[3][1]}, ויש מצב שמתאים ובו אין.` };
  }
  return null;
}

export function must6(seed, lv) {
  const r = makeRng(seed);
  let q = null;
  for (let k = 0; !q && k < 60; k++) q = r.pick(lv < 3 ? [setsQ, setsQ, ifQ, (x) => cmpQ(x, lv, null, true)] : [chainQ, chainQ, (x) => ifQ(x, 3, 5), (x) => cmpQ(x, 3, 6, true)])(r, lv);
  const { options, answer } = withDistractors(r, q.correct, q.wrong, String);
  return { topic: 'logic', sub: 'must', seed, kind: 'text', prompt: `${q.premise.join('\n')}\n${q.not ? 'איזו טענה איננה נכונה?' : 'איזו טענה בהכרח נכונה?'}`, options, answer, explain: q.explain };
}
