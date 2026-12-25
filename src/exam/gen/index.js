// נקודת כניסה אחת: makeQuestion({ topic, sub, seed, ref, v }) → שאלה שלמה.
// אותו seed = אותה שאלה בדיוק (חזרה ממחברת הטעויות, סימולציה שנשמרה).
//
// גרסאות: v2 = המחוללים הקשים בפורמט של תיל (ברירת המחדל לכל שאלה חדשה).
// v1 = המחוללים הקודמים — רק כדי ששאלה ישנה (טעות שנשמרה, מבחן קודם) תיבנה
// מחדש בדיוק כמו שהייתה. שאלה ישנה מזוהה לפי המזהה שלה (בלי ‎":v2"‎ בסוף).
import { seriesQuestion } from './series';
import { arithmeticQuestion } from './arithmetic';
import { chartsQuestion } from './charts';
import { figuresQuestion } from './figures';
import { logicQuestion } from './logic';
import { logicQuestion as logic2 } from './v2/logic';
import { technicalQuestion } from './technical';
import { seriesQuestion as series1 } from './v1/series';
import { arithmeticQuestion as arithmetic1 } from './v1/arithmetic';
import { chartsQuestion as charts1 } from './v1/charts';
import { figuresQuestion as figures1 } from './v1/figures';
import { logicQuestion as logic1 } from './v1/logic';
import { technicalQuestion as technical1 } from './v1/technical';
import { vocabQuestion, vocabTwin } from './vocab';
import { analogiesQuestion } from './analogies';
import { englishQuestion, EN_POOL } from './english';
import { hebrewQuestion, HE_POOL } from './extra/hebrew';
import { speedQuestion } from './extra/speed';
import { spatialQuestion } from './extra/spatial';
import { instrQuestion } from './extra/instr';
import { series5 } from './g5/series';
import { figures5 } from './g5/figures';
import { arithmetic5 } from './g5/arithmetic';
import { technical5 } from './g5/technical';
import { analogies5 } from './g5/analogies';
import { must5 } from './g5/must';
import { series6 } from './g6/series';
import { figures6 } from './g6/figures';
import { concepts6 } from './g6/concepts';
import { charts6 } from './g6/charts';
import { arithmetic6 } from './g6/arithmetic';
import { match6 } from './g6/match';
import { technical6 } from './g6/technical';
import { analogies6 } from './g6/analogies';
import { must6 } from './g6/must';
import { vocab6, vocabId } from './g6/vocab';
import { series7 } from './g7/series';
import { figures7 } from './g7/figures';
import { arithmetic7 } from './g7/arithmetic';
import { technical7 } from './g7/technical';
import { charts7 } from './g7/charts';
import { logic7 } from './g7/logic';
import { vocab7, analogies7 } from './g7/words';
import { MUST_ALL } from './v2/logic';
import { makeRng, seedFrom, withDistractors } from './rng';
import { WORDS } from '../data/words';
import { ANALOGIES } from '../data/analogies';
import { TECH_CONCEPTS } from '../data/technical';

export const GEN_VERSION = 4;

const GEN = {
  3: null, // = גרסה 2, חוץ מהיגיון ברמת המבחן (למטה)
  2: {
    vocab: (s, sub, ref) => vocabQuestion(s, sub, ref, true),
    analogies: (s, sub, ref) => analogiesQuestion(s, sub, ref),
    series: (s, sub) => seriesQuestion(s, sub),
    arithmetic: (s, sub) => arithmeticQuestion(s, sub),
    figures: (s, sub) => figuresQuestion(s, sub),
    logic: (s, sub) => logic2(s, sub),
    technical: (s, sub, ref) => technicalQuestion(s, sub, ref),
    charts: (s, sub) => chartsQuestion(s, sub),
  },
  1: {
    vocab: (s, sub, ref) => vocabQuestion(s, sub, ref),
    analogies: (s, sub, ref) => analogiesQuestion(s, sub, ref),
    series: (s, sub) => series1(s, sub),
    arithmetic: (s, sub) => arithmetic1(s, sub),
    figures: (s, sub) => figures1(s, sub),
    logic: (s, sub) => logic1(s, sub),
    technical: (s, sub, ref) => technical1(s, sub, ref),
    charts: (s, sub) => charts1(s, sub),
  },
};
// גרסה 3: שאלות ההיגיון ירדו לרמת המבחן של תיל (4–5 פריטים, 2–4 רמזים). שאר הנושאים — כמו גרסה 2.
GEN[3] = { ...GEN[2], logic: (s, sub) => logicQuestion(s, sub) };

// במחולל הראשון חלק מהמסיחים יצאו עם הרבה ספרות אחרי הנקודה (13.3333…) — מעגלים לספרה אחת
function tidy(q) {
  const options = q.options.map((o) => (typeof o === 'string' ? o.replace(/\d+\.\d{2,}/g, (m) => String(Math.round(Number(m) * 10) / 10)) : o));
  return new Set(options).size === options.length ? { ...q, options } : q;
}

// גרסה 4: רמה מסתגלת לכל נושא (lv). 1 = רמת המבחן, 2 = קצת מעל, 3 = מאתגר.
// אף פעם לא מתחת לרמת המבחן. רמה 1 בנויה ברובה על המחוללים הראשונים (שתואמים לדוגמאות של תיל).
GEN[4] = {
  vocab: (s, sub, ref, lv) => vocabQuestion(s, sub, ref, lv >= 2),
  analogies: (s, sub, ref) => analogiesQuestion(s, sub, ref),
  series: (s, sub, ref, lv) => seriesQuestion(s, sub, lv),
  arithmetic: (s, sub, ref, lv) => (lv === 1 ? arithmetic1(s, sub) : arithmeticQuestion(s, sub, lv)),
  figures: (s, sub, ref, lv) => {
    if (lv === 3) return figuresQuestion(s, sub);
    // רמה 2: חיבור/ביטול — בגרסה הקשה (שורה או טור); שאר החוקים — כמו במבחן.
    // תת־הנושא נקבע קודם (גם כשלא נבחר מראש), כדי שהשחזור ייתן בדיוק אותה שאלה.
    const q1 = figures1(s, sub);
    return lv === 2 && (q1.sub === 'union' || q1.sub === 'xor') ? figuresQuestion(s, q1.sub) : q1;
  },
  logic: (s, sub, ref, lv) => logicQuestion(s, sub, lv),
  technical: (s, sub, ref, lv) => (lv === 1 ? tidy(technical1(s, sub, ref)) : technicalQuestion(s, sub, ref)),
  charts: (s, sub, ref, lv) => (lv === 1 ? charts1(s, sub) : chartsQuestion(s, sub)),
  // אנגלית: פריטים מהבנק (רמות 1–4)
  english: (s, sub, ref, lv) => englishQuestion(s, sub, ref, lv),
  // ארבעת הנושאים החדשים (רמות 1–3). עברית מהבנק, והשאר ממחוללים
  hebrew: (s, sub, ref, lv) => hebrewQuestion(s, sub, ref, lv),
  speed: (s, sub, ref, lv) => speedQuestion(s, sub, lv),
  spatial: (s, sub, ref, lv) => spatialQuestion(s, sub, lv),
  instr: (s, sub, ref, lv) => instrQuestion(s, sub, lv),
};

// מהדורה 5 — מחוללים מורחבים. לא "גרסה 5" אלא סימון ב־ref (‎'g5'‎) בתוך גרסה 4: כך כל שאלה ישנה נבנית
// בדיוק כמו שהייתה, וגם מכשיר עם גרסה ישנה של האפליקציה לא נתקע על מזהה שהוא לא מכיר.
// ‎'m12'‎ = קטע "בהכרח נכון" מספר 12 מהמאגר הקבוע.
export const G5 = 'g5';
const EDITION5 = {
  series: series5, figures: figures5, arithmetic: arithmetic5, technical: technical5, analogies: analogies5,
  logic: (seed, sub, lv) => must5(seed, lv),
};
// מהדורה 6 (ref 'g6') — מה שכל שאלה חדשה משתמשת בו. מהדורה 5 נשארת כמו שהיא, בשביל שאלות שכבר נשמרו.
export const G6 = 'g6';
const EDITION6 = {
  series: series6, figures: figures6, arithmetic: arithmetic6, analogies: analogies6,
  technical: (seed, sub, lv) => (sub === 'concepts' ? concepts6(seed, lv) : technical6(seed, sub, lv)),
  charts: (seed, sub) => charts6(seed, sub), // רק ברמה 3; רמות 1–2 מהמחוללים הקיימים
  logic: (seed, sub, lv) => (sub === 'match' ? match6(seed) : must6(seed, lv)), // התאמה — רק ברמה 2
};
// מהדורה 7 (ref 'g7') — רמות 4 ו־5 בלבד. רמות 1–3 נשארות במהדורה 6.
export const G7 = 'g7', MAX_LEVEL = 5;
const EDITION7 = { series: series7, figures: figures7, arithmetic: arithmetic7, technical: technical7, charts: charts7, logic: (s, sub, lv) => puzzle(s, sub, lv), analogies: analogies7 };
const EDITIONS = { [G5]: EDITION5, [G6]: EDITION6, [G7]: EDITION7 };
function fixedMust(seed, ref) {
  const m = MUST_ALL[Number(ref.slice(1))] || MUST_ALL[0];
  const r = makeRng(seed);
  const { options, answer } = withDistractors(r, m.c, r.shuffle(m.o), String);
  return { topic: 'logic', sub: 'must', seed, kind: 'text', prompt: `${m.p.join('\n')}\n${m.not ? 'איזו טענה איננה נכונה?' : 'איזו טענה בהכרח נכונה?'}`, options, answer, explain: m.ex };
}
export const LEVELS = [null, 'רמת המבחן', 'מעל המבחן', 'מאתגר', 'קשה מאוד', 'אלוף'];

// גרסת השאלה: מפורשת (v), או לפי המזהה השמור (‎:vN‎ בסוף; בלי סיומת = גרסה 1), או החדשה
export function versionOf(it) {
  if (it.v) return it.v;
  if (it.qid) { const m = /:v(\d+)(?::L\d)?$/.exec(it.qid); return m ? Number(m[1]) : 1; }
  return GEN_VERSION;
}

// ref = מזהה פריט קבוע (מילה / אנלוגיה / שאלה טכנית) כשרוצים בדיוק אותו פריט
// רמת השאלה (גרסה 4): מפורשת (lv) או מהמזהה השמור (‎:L2‎ בסוף)
export function levelOf(it) {
  if (it.lv) return it.lv;
  const m = it.qid && /:L(\d)$/.exec(it.qid);
  return m ? Number(m[1]) : 1;
}

// תרשים קריא: כל ערך יושב על קו רשת, ויש מקום למספר ליד כל קו.
export const MAX_GRID_ROWS = 13;
export function readableChart(chart) {
  const all = chart.values.flat();
  return all.every((v) => v % chart.step === 0) && Math.max(...all) / chart.step + 1 <= MAX_GRID_ROWS;
}

// ---------------------------------------------------------------------------
//  היסטוריה: אילו שאלות כבר הופיעו — כדי לא להציג שוב את אותה שאלה.
//  שאלה ממאגר (מילה, אנלוגיה, עיקרון) מזוהה לפי ref; שאלה ממחולל — לפי התוכן שלה.
// ---------------------------------------------------------------------------
export const signature = (q) => JSON.stringify([q.prompt, q.word, q.pair, q.seq, q.matrix, q.chart, q.diagram, ...(q.table ? [q.table] : []), q.whole ? [...q.options].sort() : q.options[q.answer]]);
const isBankRef = (ref) => !!ref && !EDITIONS[ref];
export function historyOf(attempts = []) {
  const refs = new Map(), sigs = new Map();
  attempts.forEach((a, i) => { if (isBankRef(a.ref)) refs.set(`${a.topic}|${vocabId(a.ref)}`, i + 1); });
  return {
    refs,
    // החתימות מחושבות רק לסוג השאלה שצריך, ופעם אחת
    sigs(topic, sub) {
      const all = topic === 'analogies'; // אותו צמד יכול להופיע בשני סוגים, וגם במאגר וגם במחולל
      const k = all ? topic : `${topic}|${sub}`;
      if (!sigs.has(k)) {
        const set = new Set();
        for (const a of attempts) {
          if (a.topic !== topic || (!all && (a.sub !== sub || isBankRef(a.ref))) || !a.lv || (topic === 'logic' && a.lv > 3)) continue;
          try { set.add(signature(makeQuestion({ topic, sub: a.sub, seed: a.seed, ref: a.ref || undefined, lv: a.lv }))); } catch (e) { /* ניסיון ישן שאי אפשר לשחזר */ }
        }
        sigs.set(k, set);
      }
      return sigs.get(k);
    },
  };
}

const NO_EDITION = new Set(['speed', 'spatial', 'instr']); // מחולל אחד, בלי מהדורות
const SUB_OF_TIER = { tierA: 'A', tierB: 'B', phrases: 'P', tierC: 'C' };
const nextSeed = (s) => (s + 0x9e3779b1) >>> 0;
// פריט מהמאגר: קודם מה שעוד לא הופיע (הכי קרוב לרמה), ואחר כך מה שהופיע הכי מזמן
function pickBank(r, topic, ids, hist, gap = null) {
  const unseen = ids.filter((id) => !hist.refs.has(`${topic}|${id}`));
  if (unseen.length && gap) { const best = Math.min(...unseen.map(gap)); return r.pick(unseen.filter((id) => gap(id) === best)); }
  if (unseen.length) return r.pick(unseen);
  return [...ids].sort((a, b) => hist.refs.get(`${topic}|${a}`) - hist.refs.get(`${topic}|${b}`))[0];
}

// לכל שאלה חדשה לפני שמציגים אותה: בוחרים פריט או מחולל, מדלגים על שאלה שכבר הופיעה, ובתרשימים —
// על תרשים שאי אפשר לקרוא (ערך שלא יושב על קו רשת). שאלה שמורה (עם qid) לא משתנה.
const EMPTY = historyOf([]);
export function freshItem(it, hist = null) {
  if (it.qid) return it;
  const h = hist || EMPTY;
  const r = makeRng(seedFrom('fresh', it.seed, it.topic, it.sub || ''));
  const lv = levelOf(it);
  const seen = (out) => { if (hist) { if (isBankRef(out.ref)) hist.refs.set(`${out.topic}|${vocabId(out.ref)}`, 1e9 + hist.refs.size); } return out; };
  let sub = it.sub || makeQuestion(it).sub;

  if (it.topic === 'english') {
    if (it.ref) return seen(it);
    const pool = EN_POOL[sub], lvOf = Object.fromEntries(pool.map((x) => [x.ref, x.lv]));
    // שאלת קריאה בודדת: קודם קטעים קצרצרים. הקטעים הארוכים נשמרים לתרגול היומי, שם יש עליהם 3 שאלות
    const long = new Set(pool.filter((x) => x.pid).map((x) => x.ref));
    const ref = pickBank(r, 'english', pool.map((x) => x.ref), h, (id) => Math.abs(lvOf[id] - lv) + (long.has(id) ? 1.5 : 0));
    return seen({ ...it, sub, ref, lv: lvOf[ref] });
  }
  if (it.topic === 'hebrew') {
    if (it.ref) return seen(it);
    // שאלה בודדת: קודם מה שלא דורש לקרוא קטע ארוך. הקטעים הארוכים נשמרים לתרגול היומי
    const pool = HE_POOL[sub], by = Object.fromEntries(pool.map((x) => [x.ref, x]));
    const ref = pickBank(r, 'hebrew', pool.map((x) => x.ref), h, (id) => Math.abs(by[id].lv - lv) + (by[id].pid ? 1.5 : 0));
    return seen({ ...it, sub, ref, lv: by[ref].lv });
  }
  if (it.topic === 'vocab') {
    const hard = (ref) => (lv >= 2 ? `${vocabId(ref)}~` : vocabId(ref));
    // מסיחים שמשמעותם כמו התשובה — מדלגים לזרע הבא
    const clean = (x) => { let y = x; for (let k = 0; k < 60 && vocabTwin(makeQuestion(y)); k++) y = { ...y, seed: nextSeed(y.seed >>> 0) }; return seen(y); };
    if (it.ref) return clean({ ...it, ref: hard(it.ref) });
    // מילים קשות (שכבה ג) נכנסות גם לתרגול ולסימולציה, לא רק לכרטיסיות
    if (!it.sub && r.chance(lv >= 2 ? 0.2 : 0.1)) sub = 'tierC';
    const ids = WORDS.filter((w) => w.tier === SUB_OF_TIER[sub]).map((w) => w.id);
    return clean({ ...it, sub, ref: hard(pickBank(r, 'vocab', ids, h)) });
  }
  if (it.ref) return seen(it);
  if (it.topic === 'analogies' && lv < 4) {
    const ids = ANALOGIES.filter((a) => a.sub === sub).map((a) => a.id).filter((id) => !h.refs.has(`analogies|${id}`));
    if (ids.length && r.chance(0.3)) {
      const out = { ...it, sub, ref: r.pick(ids) }, sg = signature(makeQuestion(out)), k = hist ? hist.sigs('analogies', sub) : null;
      if (!k || !k.has(sg)) { if (k) k.add(sg); return seen(out); }
    }
  }
  if (it.topic === 'technical' && sub === 'concepts') {
    const open = TECH_CONCEPTS.filter((c) => c.lv === lv && !h.refs.has(`technical|${c.id}`));
    if (open.length && r.chance(0.4)) return seen({ ...it, sub, ref: r.pick(open).id });
  }
  if (it.topic === 'logic' && sub === 'must' && lv < 4) {
    const ids = MUST_ALL.map((_, i) => `m${i}`).filter((id) => !h.refs.has(`logic|${id}`));
    if (ids.length && r.chance(0.3)) return seen({ ...it, sub, ref: r.pick(ids) });
  }
  // שאלה ממחולל: מדלגים לזרע הבא עד שמקבלים שאלה שעוד לא הופיעה (ותרשים קריא)
  const ref = NO_EDITION.has(it.topic) ? undefined : lv > 3 ? G7 : (it.topic === 'charts' && lv < 3) || (it.topic === 'logic' && sub !== 'must' && !(sub === 'match' && lv === 2)) ? undefined : G6;
  // בהיגיון ברמות 4–5 יש כמעט אינסוף שאלות, ובנייה מחדש של כל ההיסטוריה איטית — לא צריך להשוות
  const known = hist && !(it.topic === 'logic' && lv > 3) ? hist.sigs(it.topic, sub) : null;
  let seed = it.seed >>> 0, q, best = null;
  for (let k = 0; k < 300; k++, seed = nextSeed(seed)) {
    q = makeQuestion({ ...it, sub, seed, ref });
    if (q.chart && !readableChart(q.chart)) continue;
    if (best == null) best = seed;
    if (!known || !known.has(signature(q))) { best = seed; break; }
    if (k > 120) break; // הסוג הזה מוצה — חוזרים על שאלה קיימת
  }
  const out = { ...it, sub, seed: best ?? it.seed, ...(ref ? { ref } : {}) };
  if (known) known.add(signature(makeQuestion(out)));
  return out;
}

// החידות של רמות 4–5 בהיגיון יקרות לחישוב — בונים כל אחת פעם אחת בלבד
const puzzleCache = new Map();
function puzzle(seed, sub, lv) {
  const k = `${sub}|${seed}|${lv}`;
  if (!puzzleCache.has(k)) { if (puzzleCache.size > 300) puzzleCache.clear(); puzzleCache.set(k, logic7(seed, sub, lv)); }
  return { ...puzzleCache.get(k) };
}
export function makeQuestion(it) {
  const { topic, sub, seed, ref } = it;
  const v = versionOf(it);
  const en = topic === 'english';
  let lv = v >= 4 ? Math.min(en ? 4 : MAX_LEVEL, Math.max(1, levelOf(it))) : null;
  // רמות 4–5 קיימות רק במהדורה 7 ובמילים; שאלה מהדורה אחרת לא עוברת את 3
  if (lv > 3 && !en && ref !== G7 && !(topic === 'vocab' && /~$/.test(ref || ''))) lv = 3;
  if (ref === G7 && lv < 4) lv = 4;
  const q = v >= 4 && EDITIONS[ref]?.[topic] ? EDITIONS[ref][topic](seed >>> 0, sub, lv)
    : v >= 4 && topic === 'vocab' && /~$/.test(ref || '') ? (lv > 3 ? vocab7(seed >>> 0, vocabId(ref), lv) : vocab6(seed >>> 0, ref, lv))
    : v >= 4 && topic === 'logic' && /^m\d+$/.test(ref || '') ? fixedMust(seed >>> 0, ref)
      : (en ? GEN[4] : GEN[v])[topic](seed >>> 0, sub, ref, lv);
  q.ref = ref || (en || topic === 'hebrew' ? q.ref : null) || q.wordId || q.itemId || null;
  q.v = v;
  // המזהה נבנה מהערכים שנבחרו בפועל — זהה בין יצירה ראשונה לשחזור
  q.lv = lv;
  q.id = `${topic}:${q.sub}:${seed >>> 0}:${q.ref || ''}${v >= 2 ? `:v${v}` : ''}${lv ? `:L${lv}` : ''}`;
  return q;
}
