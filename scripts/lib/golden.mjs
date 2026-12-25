// חותמת לכל גרסאות המחוללים (v1–v4, כל הרמות): שאלה שכבר נשמרה במכשיר חייבת להיבנות בדיוק אותו דבר.
import crypto from 'node:crypto';
export function goldenHash(makeQuestion, topics, n = 250) {
  const out = {};
  for (const t of topics) {
    const h = crypto.createHash('sha1');
    for (const [sub] of [...t.subs.filter(([s]) => s !== 'tierC'), [null]]) for (const [v, lv] of [[1], [2], [3], [4, 1], [4, 2], [4, 3]]) for (let s = 1; s <= n; s++) {
      const q = makeQuestion({ topic: t.id, sub, seed: (s * 2654435761) >>> 0, v, lv });
      const again = makeQuestion({ topic: t.id, sub: q.sub, seed: q.seed, ref: q.ref, qid: q.id });
      h.update(JSON.stringify([q.id, q.prompt, q.options, q.answer, q.seq, q.matrix, q.chart, again.options, again.answer]));
    }
    out[t.id] = h.digest('hex').slice(0, 16);
  }
  return out;
}
// חותמת למהדורה 5 (ref 'g5')
export function goldenG5(makeQuestion, topics, n = 200) {
  const h = crypto.createHash('sha1');
  for (const t of topics) for (const [sub] of t.subs) {
    if (['vocab', 'charts'].includes(t.id) || ['order', 'match', 'concepts'].includes(sub)) continue;
    for (const lv of [1, 2, 3]) for (let s = 1; s <= n; s++) { const q = makeQuestion({ topic: t.id, sub, seed: (s * 2654435761) >>> 0, ref: 'g5', lv }); h.update(JSON.stringify([q.id, q.prompt, q.pair, q.options, q.answer, q.seq, q.matrix, q.diagram])); }
  }
  return h.digest('hex').slice(0, 16);
}
// חותמת למהדורה 6, רמות 1–3 (ref 'g6', ומילים עם '~')
export function goldenG6(makeQuestion, topics, wordIds, n = 150) {
  const h = crypto.createHash('sha1');
  const add = (it) => { const q = makeQuestion(it); h.update(JSON.stringify([q.id, q.prompt, q.word, q.pair, q.options, q.answer, q.seq, q.matrix, q.diagram, q.chart])); };
  for (const t of topics) for (const [sub] of t.subs) {
    if (t.id === 'vocab' || sub === 'order') continue;
    for (const lv of t.id === 'charts' ? [3] : sub === 'match' ? [2] : [1, 2, 3]) for (let s = 1; s <= n; s++) add({ topic: t.id, sub, seed: (s * 2654435761) >>> 0, ref: 'g6', lv });
  }
  wordIds.forEach((id, i) => { for (const lv of [2, 3]) add({ topic: 'vocab', sub: null, seed: i * 7919 + 1, ref: `${id}~`, lv }); });
  return h.digest('hex').slice(0, 16);
}
