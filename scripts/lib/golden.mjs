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
