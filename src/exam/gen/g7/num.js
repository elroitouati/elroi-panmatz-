// בסיס משותף לשאלות עם תשובה מספרית ברמות 4–5: מגרילים עד שכל המספרים יוצאים שלמים,
// והמסיחים הם טעויות נפוצות (d) ואחריהן מספרים קרובים.
import { makeRng, withDistractors } from '../rng';

export const int = Number.isInteger;
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const sum = (a) => a.reduce((x, y) => x + y, 0);
// 'שעתיים', 'יומיים' — עברית תקינה
export const days = (n) => (n === 1 ? 'יום אחד' : n === 2 ? 'יומיים' : `${n} ימים`);
export const hours = (n) => (n === 1 ? 'שעה אחת' : n === 2 ? 'שעתיים' : `${n} שעות`);

export function numeric(topic, sub, seed, pool, extra = {}) {
  const r = makeRng(seed), make = r.pick(pool);
  for (let k = 0; k < 20000; k++) {
    const q = make(r);
    if (!q || !int(q.ans)) continue;
    const a = Math.abs(q.ans), g = q.g || (a >= 400 ? 50 : a >= 200 ? 20 : a >= 60 ? 5 : 1);
    const near = r.shuffle([1, 2, -1, -2]).concat([3, 4, 5]).map((x) => q.ans + x * g);
    const ok = (x) => int(x) && x !== q.ans && (q.neg ? x > -100 : x > 0) && (!q.max || x <= q.max);
    const { options, answer } = withDistractors(r, q.ans, [...q.d, ...near].filter(ok), String);
    if (options.length < 4) continue;
    return { topic, sub, seed, kind: 'text', prompt: q.text, options: options.map((o) => `${o}${q.u || ''}`), answer, explain: q.ex, ...extra, ...(q.chart ? { kind: 'chart', chart: q.chart } : null) };
  }
  throw new Error(`no question: ${topic}/${sub}`);
}
