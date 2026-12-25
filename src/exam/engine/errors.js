// ============================================================================
//  מחברת הטעויות: במקום אותה שאלה בדיוק (שאפשר לזכור את התשובה שלה) חוזרת שאלה חדשה
//  מאותו סוג, וטעות נסגרת רק אחרי תשובות נכונות בשני ימים שונים.
//  שדות: errOf = הטעות המקורית שהשאלה החדשה "משלמת" עליה; okDays = ימים שבהם ענה נכון.
// ============================================================================
import { seedFrom } from '../gen/rng';

// תשובות נכונות על טעות בימים שונים. רשומות ישנות: streak 1 = ענה נכון ביום at
export const okDaysOf = (e) => (e.okDays?.length ? e.okDays : e.streak >= 1 && e.at ? [e.at] : []);
export const ERROR_DAYS = 2;
// שאלה חדשה במקום הטעות: אותו נושא, אותו סוג ואותה רמה, מספרים אחרים. במילה, בעיקרון טכני ובאנגלית —
// אותו פריט (זה מה שצריך לזכור), אבל בסדר אחר ועם מסיחים אחרים.
export function errorVariant(e, day) {
  const m = /:L(\d)$/.exec(e.qid || ''), lv = m ? Number(m[1]) : /:v2/.test(e.qid || '') ? 2 : 1;
  const keep = e.topic === 'vocab' || (e.topic === 'technical' && /^tc/.test(e.ref || '')) ? { ref: String(e.ref || '').replace(/~$/, '') } : {};
  return { topic: e.topic, sub: e.sub, seed: seedFrom('err', e.qid, day, okDaysOf(e).length), lv, ...keep, errOf: e.qid, retry: true };
}
// תוצאה של תשובה על טעות: נכון ביום חדש — מתקדמים; נכון שוב באותו יום — לא משנה; טעות — מתחילים מחדש.
// null = יוצאת מהמחברת
export function errorAfter(e, ok, day, now) {
  if (!ok) return { ...e, okDays: [], streak: 0, at: day, ts: now };
  const days = [...new Set([...okDaysOf(e), day])].sort();
  if (days.length >= ERROR_DAYS) return null;
  return { ...e, okDays: days, streak: days.length, at: day, ts: now };
}

