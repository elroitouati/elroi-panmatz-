// סדרות צורות — רמות 4 ו־5: בכל תא שני ציורים, ולכל אחד חוק משלו. פותרים שתי מטריצות בבת אחת.
//  רמה 4: החוק הראשי ברמה 2, והשני ברמת המבחן.   רמה 5: הראשי ברמה 3 והשני ברמה 2.
import { makeRng } from '../rng';
import { figures6 } from '../g6/figures';

const SUBS = ['rotate', 'union', 'xor', 'count', 'shade'];
const next = (s) => (s + 0x9e3779b1) >>> 0;
export function figures7(seed, sub, lv) {
  const r = makeRng(seed), s = SUBS.includes(sub) ? sub : 'rotate';
  const other = r.pick(SUBS.filter((x) => x !== s && !(s === 'union' && x === 'xor') && !(s === 'xor' && x === 'union')));
  let a = figures6(seed, s, lv === 4 ? 2 : 3), b = figures6(next(seed), other, lv === 4 ? 1 : 2);
  const side = r.chance(0.5), put = (x, y) => ({ t: 'duo', x: side ? x : y, y: side ? y : x });
  const w = (q) => r.shuffle(q.options.filter((_, i) => i !== q.answer)), wa = w(a), wb = w(b), ca = a.options[a.answer], cb = b.options[b.answer];
  const right = put(ca, cb), options = r.shuffle([right, put(wa[0], cb), put(ca, wb[0]), r.chance(0.5) ? put(wa[1], cb) : put(ca, wb[1])]);
  return { topic: 'figures', sub: s, seed, kind: 'figures', ltr: true, prompt: 'בכל תא שני ציורים, ולכל אחד חוק משלו. איזה תא משלים את המטריצה?', matrix: a.matrix.map((c, i) => put(c, b.matrix[i])), options, answer: options.indexOf(right),
    explain: `פותרים כל ציור לבד. הציור השמאלי: ${side ? a.explain : b.explain} הציור הימני: ${side ? b.explain : a.explain}` };
}
