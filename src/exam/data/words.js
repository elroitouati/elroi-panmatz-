// מאגר המילים. כל מילה: { id, w, m (פירוש קצר), s (משפט), tier: 'A'|'B'|'P'|'C' }.
import A from './wordsA';
import B from './wordsB';
import P from './phrases';
import C from './wordsC';
import { EN_CARDS, EN_CONTEXT } from './english';

function parse(raw, tier, prefix) {
  const seen = new Set();
  const out = [];
  raw.trim().split('\n').forEach((line) => {
    const [w, m, s] = line.split('|').map((x) => (x || '').trim());
    if (!w || !m || seen.has(w)) return;
    seen.add(w);
    out.push({ id: `${prefix}:${w}`, w, m, s, tier });
  });
  return out;
}

const BASE = [...parse(A, 'A', 'a'), ...parse(B, 'B', 'b'), ...parse(P, 'P', 'p')];
// שכבה ג (מילים קשות) — בלי מילים שכבר קיימות בשכבות האחרות
const known = new Set(BASE.map((x) => x.w));
// אנגלית (E): כרטיסיות דקדוק מדף האנגלית + המילים מ"מילים בהקשר". לא נכנסות לחבילה העברית.
const EN = [
  ...EN_CARDS.map((c) => ({ id: `e:${c.w}`, w: c.w, m: c.m, s: c.s, tier: 'E', cat: c.cat })),
  ...EN_CONTEXT.map((c) => ({ id: `e:${c.w}`, w: c.w, m: c.o[0], s: c.s, tier: 'E', cat: 'מילים' })),
].filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i);
export const WORDS = [...BASE, ...parse(C, 'C', 'c').filter((x) => !known.has(x.w)), ...EN];
export const WORD = Object.fromEntries(WORDS.map((x) => [x.id, x]));
export const TIERS = [
  { id: 'A', name: 'מילים נפוצות', sub: 'tierA' },
  { id: 'B', name: 'מילים נדירות', sub: 'tierB' },
  { id: 'P', name: 'ביטויים ומילות קישור', sub: 'phrases' },
  { id: 'C', name: 'מילים קשות', sub: 'tierC' },
  { id: 'E', name: 'אנגלית', sub: null },
];
export const wordsOfTier = (t) => WORDS.filter((x) => x.tier === t);
