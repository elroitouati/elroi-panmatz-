// לוגיקה טהורה לווידג'ט של מסך הבית: מה מוצג בכל יום, ואיך סימון נרשם.
// הווידג'ט רץ גם כשהאפליקציה סגורה, ולכן הוא לא נוגע במצב של האפליקציה. יש לו שני קבצים קטנים משלו:
//  • תמונת מצב — המשימות של היום ושל 7 הימים הבאים. האפליקציה כותבת אותה אחרי כל שינוי.
//  • תור סימונים — מה שסומן בווידג'ט. האפליקציה מחילה אותו באותה דרך כמו סימון שמגיע מ-My Day.
import { drillFor } from '../exam/engine/drill';

export const SNAP_KEY = 'elroi-panmatz-widget-v1';
export const TICKS_KEY = 'elroi-panmatz-widget-ticks-v1';
export const DAYS_AHEAD = 7;

const kindOf = (id) => (id.startsWith('exam:') ? 'exam' : id.startsWith('claude:') ? 'claude' : id.includes(':') ? null : 'fit');

// שורה של היום → פריט בווידג'ט. שלבי קבלה ומשימות אחרות לא נכנסים — רק פסיכוטכני ואימון
export function toItem(r) {
  const kind = kindOf(String(r.goal_id || ''));
  if (!kind || r.deleted) return null;
  const what = kind === 'fit' ? 'אימון' : 'פסיכוטכני';
  return { id: r.goal_id, title: r.title || '', sub: r.target ? (kind === 'claude' ? drillFor(r)?.sub || r.target : `${r.target} · ${what}`) : kind === 'fit' ? 'אימון היום' : what, kind, done: !!r.done };
}
const ORDER = { exam: 0, claude: 1, fit: 2 };
export function buildSnapshot({ rows, claude = [], from, addDays, theme, now }) {
  const days = {};
  for (let i = 0, d = from; i <= DAYS_AHEAD; i++, d = addDays(d, 1)) days[d] = [];
  for (const r of [...rows, ...claude]) { const it = days[r.date] && toItem(r); if (it) days[r.date].push(it); }
  for (const d of Object.keys(days)) days[d] = days[d].map((x, i) => [x, i]).sort((a, b) => ORDER[a[0].kind] - ORDER[b[0].kind] || a[1] - b[1]).map((x) => x[0]);
  return { v: 1, at: now, theme: theme || 'light', days };
}

// סימונים שעוד לא הוחלו באפליקציה תמיד מנצחים את תמונת המצב
export function withTicks(snap, ticks) {
  if (!snap || !ticks?.length) return snap;
  const last = {};
  for (const t of ticks) last[`${t.date}|${t.id}`] = t.done;
  const days = {};
  for (const [d, list] of Object.entries(snap.days)) days[d] = list.map((x) => (`${d}|${x.id}` in last ? { ...x, done: last[`${d}|${x.id}`] } : x));
  return { ...snap, days };
}
// סימון חדש מחליף סימון קודם של אותה משימה
export const addTick = (ticks, t) => [...(ticks || []).filter((x) => !(x.date === t.date && x.id === t.id)), t];

// סימון שנעשה במחשב או ב-My Day (רק לתצוגה; האפליקציה מסתנכרנת בעצמה כשהיא נפתחת)
export function withRemote(snap, date, rows) {
  if (!snap?.days?.[date] || !rows?.length) return snap;
  const by = Object.fromEntries(rows.filter((r) => !r.deleted).map((r) => [r.goal_id, !!r.done]));
  return { ...snap, days: { ...snap.days, [date]: snap.days[date].map((x) => (x.id in by ? { ...x, done: by[x.id] } : x)) } };
}

// מה מציירים היום: הפתוחות קודם, ומה שסומן יורד לסוף
export function viewFor(snap, today, addDays) {
  const list = snap?.days?.[today];
  if (!list) return { mode: 'stale', items: [], done: 0, total: 0 };
  const items = [...list.filter((x) => !x.done), ...list.filter((x) => x.done)], done = list.filter((x) => x.done).length, total = list.length;
  const next = snap.days[addDays(today, 1)];
  let tomorrow = null;
  if (next) {
    const tasks = next.filter((x) => x.kind !== 'fit').length, fit = next.filter((x) => x.kind === 'fit').map((x) => x.title);
    const parts = [tasks === 1 ? 'משימה אחת' : tasks ? `${tasks} משימות` : null, ...fit].filter(Boolean);
    tomorrow = parts.length ? `מחר: ${parts.join(' · ')}` : 'מחר יום חופש';
  }
  return { mode: !total ? 'empty' : done === total ? 'done' : 'list', items, done, total, tomorrow };
}
