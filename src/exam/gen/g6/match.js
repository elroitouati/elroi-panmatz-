// טבלת התאמה, רמה 2 אמיתית (קודם היא הייתה זהה לרמת המבחן): 3 חברים, ולכל אחד ספורט וצבע.
// רמה 1 — 3 חברים ותכונה אחת. רמה 3 — 4 חברים ושתי תכונות.
import { makeRng, withDistractors } from '../rng';

const PEOPLE = ['אבי', 'בתיה', 'גיל', 'דנה', 'הדר', 'ורד', 'זיו'];
const SP = ['ריצה', 'שחייה', 'כדורסל', 'טניס', 'כדורגל', 'ג׳ודו'], CO = ['אדום', 'כחול', 'ירוק', 'צהוב', 'סגול', 'לבן'];
const P3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

export function match6(seed) {
  const r = makeRng(seed);
  for (let t = 0; t < 300; t++) {
    const N = r.sample(PEOPLE, 3), S = r.sample(SP, 3), C = r.sample(CO, 3), s = r.pick(P3), c = r.pick(P3); // s[i] = הספורט של חבר i
    const i3 = [0, 1, 2], not = (v) => r.pick(i3.filter((x) => x !== v));
    let cand = P3.flatMap((a) => P3.map((b) => [a, b])); const clues = [];
    const mk = [
      () => { const i = r.pick(i3), v = not(s[i]); return [`הספורט של ${N[i]} אינו ${S[v]}.`, (a) => a[i] !== v]; },
      () => { const i = r.pick(i3), v = not(c[i]); return [`הצבע של ${N[i]} אינו ${C[v]}.`, (a, b) => b[i] !== v]; },
      () => { const i = r.pick(i3); return [`מי שהספורט שלו ${S[s[i]]} — הצבע שלו ${C[c[i]]}.`, (a, b) => b[a.indexOf(s[i])] === c[i]]; },
      () => { const i = r.pick(i3), v = not(c[i]); return [`מי שהספורט שלו ${S[s[i]]} — הצבע שלו אינו ${C[v]}.`, (a, b) => b[a.indexOf(s[i])] !== v]; },
      () => { const i = r.pick(i3), v = not(s[i]); return [`מי שהצבע שלו ${C[c[i]]} — הספורט שלו אינו ${S[v]}.`, (a, b) => a[b.indexOf(c[i])] !== v]; },
    ];
    for (let g = 0; g < 200 && cand.length > 1; g++) {
      const [text, f] = r.pick(mk)(), next = cand.filter(([a, b]) => f(a, b));
      if (next.length < cand.length) { clues.push([text, f]); cand = next; }
    }
    // בלי רמזים מיותרים
    for (let i = clues.length - 1; i >= 0; i--) { const rest = clues.filter((_, j) => j !== i); if (P3.flatMap((a) => P3.map((b) => [a, b])).filter(([a, b]) => rest.every(([, f]) => f(a, b))).length === 1) clues.splice(i, 1); }
    const k = r.pick(i3), color = C[c[k]], ans = S[s[k]];
    if (cand.length !== 1 || clues.length < 3 || clues.length > 5 || clues.some(([x]) => x.includes(`${ans} — הצבע שלו ${color}`))) continue;
    const wrong = S.filter((x) => x !== ans).concat('אי אפשר לדעת');
    const { options, answer } = withDistractors(r, ans, wrong, String);
    return { topic: 'logic', sub: 'match', seed, kind: 'text', v: 3,
      prompt: `לכל אחד מהחברים — ${N[0]}, ${N[1]} ו${N[2]} — יש ספורט אהוב שונה (${S.join(', ')}) וצבע אהוב שונה (${C.join(', ')}).\n${clues.map(([x]) => `• ${x}`).join('\n')}\nמה הספורט של מי שהצבע האהוב שלו ${color}?`,
      options, answer, explain: `מציירים שתי טבלאות של 3 על 3 ומסמנים X לפי הרמזים. הפתרון: ${N.map((n, i) => `${n} — ${S[s[i]]}, ${C[c[i]]}`).join('; ')}. לכן התשובה: ${ans}.` };
  }
  throw new Error('no match question');
}
