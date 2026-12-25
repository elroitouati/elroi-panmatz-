// הנוסחה הקודמת של הציון (ממוצע תשובות, הקצה התחתון). משמשת רק להסבר החד־פעמי "קודם / עכשיו".
import { TOPIC, X_TOPICS, simSections, X_FROM } from '../topics';

const DECAY = 0.96, TEST_W = 1.5, K = 6, MODEL_SD = 0.04, Z80 = 1.28;
const TEST_MODES = new Set(['sim', 'weekly', 'diagnostic', 'endiag', 'entest']);
const WRONG_W = [1, 1, 0.75, 0.5, 0.35, 0.25];
const NEW = new Set(X_TOPICS.map((t) => t.id));
const strictOf = (score, half) => Math.max(0, score - half, 1 - 1.5 * (1 - score));
const FORECAST_MIN = 40; // פחות מזה — אין הערכה

function mean(list, prior, k) {
  let w = 0, c = 0, g = 1;
  for (let i = list.length - 1; i >= 0 && g > 1e-4; i--, g *= DECAY) {
    const a = list[i], x = g * (TEST_MODES.has(a.mode) ? TEST_W : 1) * (a.ok ? 1 : WRONG_W[a.lv || 1]);
    w += x; if (a.ok) c += x;
  }
  return { p: (c + prior * k) / (w + k), w };
}
// כמה מהשאלות נענו במבחנים האחרונים (ריקה נחשבת טעות)
function answeredShare(sessions) {
  const t = sessions.filter((s) => (s.mode === 'sim' || s.mode === 'weekly') && s.complete && s.n && s.answered != null).slice(-3);
  const n = t.reduce((a, s) => a + s.n, 0);
  return n ? t.reduce((a, s) => a + s.answered, 0) / n : 1;
}
export function oldScore(attempts, sessions = []) {
  const real = attempts.filter((a) => a.mode !== 'lesson' && TOPIC[a.topic]);
  if (real.length < FORECAST_MIN) return null;
  const sec = simSections(X_FROM), total = sec.reduce((a, s) => a + s.count, 0), done = answeredShare(sessions);
  const by = Object.fromEntries(sec.map((s) => [s.topic, real.filter((a) => a.topic === s.topic)]));
  // הממוצע הכללי: ממוצע הנושאים שתורגלו, לפי משקלם. לא לפי סדר התשובות — אחרת התרגול האחרון קובע הכול
  const known = sec.filter((s) => by[s.topic].length >= 3), kw = known.reduce((a, s) => a + s.count, 0);
  const all = kw ? known.reduce((a, s) => a + s.count * mean(by[s.topic], 0.65, K).p, 0) / kw : 0.65;
  let score = 0, v = MODEL_SD ** 2;
  sec.forEach(({ topic, count }) => {
    const list = by[topic], share = count / total;
    // נושא חדש שעוד לא תורגל: מעט מתחת לממוצע
    const { p, w } = mean(list, NEW.has(topic) ? Math.max(0.25, all - 0.08) : all, K);
    score += share * p; v += share ** 2 * ((p * (1 - p)) / (w + K)) + (share * p * (1 - p)) / total;
  });
  return strictOf(score * done, Z80 * Math.sqrt(v));
}
