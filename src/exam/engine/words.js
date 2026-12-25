// ============================================================================
//  תוכנית המילים עד המבחן:
//  1. סבב מיון (25–28.12): כל מילה שעוד לא נראתה עוברת פעם אחת, עם בדיקת פירוש.
//     ידע ← קופסה 3, וחוזרת פעם אחת לאישור (מפוזר עד 17.1). לא ידע ← קופסה 1, ללימוד.
//  2. אחרי המיון: 18 מילים חדשות ביום מתוך אלה שלא ידע. מכסה שלא נוצלה עוברת הלאה,
//     ואם נשאר מעט זמן — המכסה עולה כדי שכל מילה תיראה עד 12.1.
//  3. החבילה היומית = כל מה שהגיע זמנו לחזרה (בלי תקרה) + המילים החדשות של היום.
//  שדות נוספים על כרטיס (רק מתווספים): sort 'k' = ידע במיון, 'u' = לא ידע; sortAt = יום המיון;
//  intro = היום שבו נלמדה לראשונה בכרטיסיות.
// ============================================================================
import { WORDS } from '../data/words';
import { addDays, weekdayOf } from './time';
import { isDue } from './srs';

export const SORT_FROM = '2026-12-25', SORT_TO = '2026-12-28';
export const NEW_FROM = '2026-12-27';
export const SEEN_BY = '2027-01-12';
const CONFIRM_BY = '2027-01-17'; // חזרות האישור מתפזרות עד יומיים לפני המבחן
export const NEW_BASE = 18;      // 15–20 חדשות ביום
const NEW_MAX = 45;              // גם אחרי פספוס של כמה ימים
const SORT_MAX = 170;            // מילים במיון ביום אחד
const EASY_PER_DAY = 8;          // מילים נפוצות שתמיד ידעת — חוזרות לאט, לאישור אחד
const SEC_SORT = 5.5;

const byTier = (t) => WORDS.filter((w) => w.tier === t);
// סדר: קודם מילים קשות ונדירות (ג׳, ב׳, ג׳, ב׳, ביטוי…), ומילים נפוצות (א׳) אחרי שהן נגמרות
export const HARD_ORDER = (() => {
  const C = byTier('C'), B = byTier('B'), P = byTier('P'), out = [];
  for (let i = 0; C.length || B.length || P.length; i++) {
    const take = [C, B, C, B, P][i % 5];
    const w = take.shift() || C.shift() || B.shift() || P.shift();
    if (w) out.push(w);
  }
  return [...out, ...byTier('A')];
})();

// ימי לימוד בטווח: בלי ימי חופש ובלי ימי סימולציה
export function studyDays(state, from, to) {
  const st = state.settings || {}, out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const off = !(st.onDays || []).includes(d) && ((st.offDays || []).includes(d) || (st.weeklyOff || []).includes(weekdayOf(d)));
    if (!off && !(st.simDates || []).includes(d)) out.push(d);
  }
  return out;
}

const cardsOf = (state) => state.cards || {};
export const unseenWords = (state) => HARD_ORDER.filter((w) => !cardsOf(state)[w.id]);
// מוינה כ"לא ידעתי" ועוד לא נלמדה
export const isPending = (c) => !!c && c.sort === 'u' && !c.intro;
const easyKnown = (w, c) => w.tier === 'A' && !!c && !c.sort && !(c.lapses > 0) && (c.box || 0) >= 2;

// ---- סבב המיון ----
export function sortInfo(state, day) {
  if (day < SORT_FROM) return null;
  const cards = cardsOf(state);
  const unseen = unseenWords(state);
  const done = Object.values(cards).filter((c) => c.sortAt === day).length;
  const total = unseen.length + done;
  if (!total) return null;
  const left = studyDays(state, day, SORT_TO).length || 1; // אחרי 28.12: כל מה שנשאר, עד 170 ביום
  const quota = Math.min(SORT_MAX, Math.ceil(total / left), total);
  const remaining = Math.min(unseen.length, Math.max(0, quota - done));
  return { quota, done, remaining, unseen: unseen.length, words: unseen.slice(0, remaining).map((w) => w.id), minutes: Math.max(1, Math.round((remaining * SEC_SORT) / 60)) };
}
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) >>> 0; return h; };
export function sortedCard(state, wordId, knew, day) {
  if (!knew) return { box: 1, seen: 1, lapses: 0, last: day, due: addDays(day, 1), sort: 'u', sortAt: day };
  // חזרת האישור מתפזרת על ימי הלימוד עד 17.1, כדי שלא יגיעו מאות מילים ביום אחד
  const min = addDays(day, 4), from = min < '2026-12-29' ? '2026-12-29' : min;
  const days = studyDays(state, from, CONFIRM_BY);
  return { box: 3, seen: 1, lapses: 0, last: day, due: days.length ? days[hash(wordId) % days.length] : addDays(day, 2), sort: 'k', sortAt: day };
}

// ---- מכסת המילים החדשות ----
export function newQuota(state, day) {
  const cards = Object.values(cardsOf(state));
  const pending = cards.filter(isPending).length;
  const introToday = cards.filter((c) => c.intro === day).length;
  if (day < NEW_FROM) return { pending, introToday, total: 0, left: 0, carried: 0 };
  const used = cards.filter((c) => c.intro && c.intro >= NEW_FROM && c.intro < day).length;
  const granted = NEW_BASE * studyDays(state, NEW_FROM, day).length;
  const need = Math.ceil((pending + introToday) / Math.max(1, studyDays(state, day, SEEN_BY).length));
  const total = Math.min(NEW_MAX, Math.max(granted - used, need, 0));
  return { pending, introToday, total, left: Math.min(pending, Math.max(0, total - introToday)), carried: Math.max(0, Math.min(total, pending + introToday) - NEW_BASE) };
}

// ---- החבילה היומית ----
export function planDeck(state, day) {
  const cards = cardsOf(state);
  const due = HARD_ORDER.filter((w) => isDue(cards[w.id], day) && !isPending(cards[w.id]));
  const order = (a, b) => (cards[a.id].due < cards[b.id].due ? -1 : cards[a.id].due > cards[b.id].due ? 1 : (cards[a.id].box - cards[b.id].box));
  const easy = due.filter((w) => easyKnown(w, cards[w.id])).sort(order).slice(0, EASY_PER_DAY);
  const main = due.filter((w) => !easyKnown(w, cards[w.id])).sort(order);
  const fresh = HARD_ORDER.filter((w) => isPending(cards[w.id]) && cards[w.id].sortAt < day).slice(0, newQuota(state, day).left);
  return [...main, ...fresh, ...easy];
}
// זמן משוער: מילה חדשה 20 שניות, מילה בלימוד 10, מילה מוכרת (קופסה 3+) 5
export function deckMinutes(state, day, deck) {
  if (!deck.length) return 0;
  if (day < SORT_FROM) return Math.max(3, Math.round(deck.length * 0.35));
  const sec = deck.reduce((a, w) => { const c = cardsOf(state)[w.id]; return a + (!c || isPending(c) ? 20 : c.box >= 3 ? 5 : 10); }, 0);
  return Math.max(2, Math.round(sec / 60));
}
