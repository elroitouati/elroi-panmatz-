// בדיקות לעולם המבחן: מחוללים, מנוע חזרות ומוח. מריץ: node scripts/test-exam.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-'));
function copy(dir, rel = '') {
  for (const f of fs.readdirSync(path.join(dir, rel))) {
    const p = path.join(rel, f);
    const full = path.join(dir, p);
    if (fs.statSync(full).isDirectory()) { fs.mkdirSync(path.join(tmp, p), { recursive: true }); copy(dir, p); continue; }
    if (!f.endsWith('.js')) continue;
    // רק קבצי לוגיקה (בלי React)
    const src = fs.readFileSync(full, 'utf8');
    if (/from 'react|from 'react-native|from 'expo/.test(src)) continue;
    fs.writeFileSync(path.join(tmp, p), src.replace(/from '(\.{1,2}\/[^']+?)(\.js)?'/g, "from '$1.js'"));
  }
}
copy(path.join(root, 'src/exam'));
const imp = (p) => import(pathToFileURL(path.join(tmp, p)).href);

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('✗', msg); } };

const { makeQuestion } = await imp('gen/index.js');
const { TOPICS } = await imp('topics.js');
const { WORDS } = await imp('data/words.js');
const { ANALOGIES } = await imp('data/analogies.js');
const { LESSONS } = await imp('data/lessons.js');

// ---- כל מחולל, כל תת־נושא, 400 זרעים ----
for (const t of TOPICS) {
  for (const [sub] of [...t.subs, [null]]) {
    let bad = 0, sample;
    for (let s = 1; s <= 400; s++) {
      const q = makeQuestion({ topic: t.id, sub, seed: s * 7919 });
      const opts = q.options.map((o) => JSON.stringify(o));
      const valid = q.options.length === 4 && new Set(opts).size === 4 && q.answer >= 0 && q.answer < 4 && q.prompt && q.explain
        && !opts.some((o) => o.includes('NaN') || o.includes('undefined') || o.includes('Infinity'));
      if (!valid) { bad++; sample = sample || q; }
      if (t.id === 'series') {
        // גרסה 2: התשובה היא זוג ("x, y") והוא חייב להתאים ל־answerPair
        const all = [...q.seq, ...q.answerPair];
        if (all.some((n) => !Number.isFinite(Number(n))) || q.options[q.answer] !== q.answerPair.join(', ') || q.blanks !== 2) { bad++; sample = q; }
      }
    }
    ok(bad === 0, `${t.id}/${sub}: ${bad} שאלות פגומות ${sample ? JSON.stringify(sample).slice(0, 300) : ''}`);
  }
}
// שחזור: שאלה שנוצרה בלי תת-נושא/פריט נבנית מחדש זהה כשמעבירים את מה שנבחר בפועל
for (const t of TOPICS) {
  for (const [sub] of [[null], ...t.subs]) {
    let diff = 0;
    for (let s = 1; s <= 150; s++) {
      const a = makeQuestion({ topic: t.id, sub, seed: s * 131 });
      const b = makeQuestion({ topic: t.id, sub: a.sub, seed: s * 131, ref: a.ref });
      if (JSON.stringify(a) !== JSON.stringify(b)) diff++;
    }
    ok(diff === 0, `שחזור ${t.id}/${sub}: ${diff} שונות`);
  }
}
// דטרמיניזם: אותו זרע = אותה שאלה
ok(JSON.stringify(makeQuestion({ topic: 'logic', sub: 'order', seed: 42 })) === JSON.stringify(makeQuestion({ topic: 'logic', sub: 'order', seed: 42 })), 'same seed same question');
ok(makeQuestion({ topic: 'vocab', sub: null, seed: 5, ref: WORDS[10].id }).wordId === WORDS[10].id, 'vocab ref respected');

// ---- גרסה 1 (שאלות ישנות שנשמרו) ממשיכה להיבנות בדיוק כמו קודם ----
ok(makeQuestion({ topic: 'series', sub: 'add', seed: 5, qid: 'series:add:5:' }).v === 1, 'qid ישן → מחולל v1');
ok(makeQuestion({ topic: 'series', sub: 'add', seed: 5, qid: 'series:add:5::v2' }).v === 2, 'qid חדש → מחולל v2');
ok(makeQuestion({ topic: 'series', sub: 'add', seed: 5 }).v === 4, 'שאלה חדשה → v4');
ok(makeQuestion({ topic: 'series', sub: 'add', seed: 5 }).lv === 1, 'ברירת מחדל: רמת המבחן');
ok(makeQuestion({ topic: 'series', sub: 'add', seed: 5, qid: 'series:add:5::v4:L3' }).lv === 3, 'רמה נקראת מה־qid');
ok(makeQuestion({ topic: 'logic', sub: 'order', seed: 5, qid: 'logic:order:5::v2' }).v === 2, 'qid v2 → היגיון v2 (שאלה קשה ישנה נשמרת כמו שהייתה)');
ok(makeQuestion({ topic: 'logic', sub: 'order', seed: 5, v: 2 }).prompt.startsWith('6 חברים'), 'היגיון v2 = 6 אנשים');
ok(makeQuestion({ topic: 'series', sub: 'add', seed: 5, v: 1 }).id === 'series:add:5:', 'מזהה v1 לא השתנה');
ok(/:v4:L1$/.test(makeQuestion({ topic: 'logic', sub: 'order', seed: 5 }).id), 'מזהה v4 עם רמה');
ok(/:v4:L2$/.test(makeQuestion({ topic: 'logic', sub: 'order', seed: 5, lv: 2 }).id), 'מזהה רמה 2');
ok(makeQuestion({ topic: 'logic', sub: 'order', seed: 5, lv: 3 }).prompt.startsWith('6 חברים'), 'רמה 3 = היגיון קשה');
ok(makeQuestion({ topic: 'logic', sub: 'order', seed: 5, lv: 2 }).prompt.includes('5 '), 'רמה 2 = 5 פריטים');
// היגיון v3 ברמת המבחן: 4–5 פריטים ולכל היותר 5 רמזים
{
  let big = 0;
  for (let s = 1; s < 300; s++) {
    const q = makeQuestion({ topic: 'logic', sub: 'order', seed: s });
    const clues = (q.prompt.match(/•/g) || []).length;
    if (!/^(4|5) /.test(q.prompt.replace('במרכז מסחרי יש ', '')) || clues > 5 || clues < 2) big++;
  }
  ok(big === 0, `היגיון ברמת המבחן (${big})`);
}
for (const t of TOPICS) {
  let bad = 0;
  for (let s = 1; s <= 60; s++) {
    const a = makeQuestion({ topic: t.id, seed: s * 17, v: 1 });
    const b = makeQuestion({ topic: t.id, sub: a.sub, seed: s * 17, ref: a.ref, qid: a.id });
    if (JSON.stringify(a) !== JSON.stringify(b) || a.options.length !== 4) bad++;
  }
  ok(bad === 0, `v1 ${t.id} נבנית מחדש מה־qid (${bad})`);
}

// סדרות v1: התשובה באמת ממשיכה את החוק (בדיקה ידנית לתת־נושא add)
for (let s = 1; s < 200; s++) {
  const q = makeQuestion({ topic: 'series', sub: 'add', seed: s, v: 1 });
  const d = q.seq[1] - q.seq[0];
  ok(Number(q.options[q.answer]) === q.seq[q.seq.length - 1] + d, `series add ${s}`);
}
// צורות v1: חיבור = איחוד
for (let s = 1; s < 200; s++) {
  const q = makeQuestion({ topic: 'figures', sub: 'union', seed: s, v: 1 });
  const a = q.matrix[6].s, b = q.matrix[7].s, c = q.options[q.answer].s;
  ok(JSON.stringify([...new Set([...a, ...b])].sort((x, y) => x - y)) === JSON.stringify(c), `figures union ${s}`);
}
// צורות v2: חיבור לפי שורה או לפי טור; ביטול; התא החסר הוא האחרון (למטה מימין)
const U = (a, b) => JSON.stringify([...new Set([...a, ...b])].sort((x, y) => x - y));
const X = (a, b) => JSON.stringify([...a, ...b].filter((x) => !(a.includes(x) && b.includes(x))).sort((x, y) => x - y));
for (let s = 1; s < 200; s++) {
  const q = makeQuestion({ topic: 'figures', sub: 'union', seed: s, lv: 3 });
  const m = q.matrix, c = JSON.stringify(q.options[q.answer].s);
  const row = U(m[6].s, m[7].s) === c && U(m[0].s, m[1].s) === JSON.stringify(m[2].s);
  const col = U(m[2].s, m[5].s) === c && U(m[0].s, m[3].s) === JSON.stringify(m[6].s);
  ok(q.ltr && (row || col), `figures v2 union ${s}`);
  const z = makeQuestion({ topic: 'figures', sub: 'xor', seed: s, lv: 3 });
  const n = z.matrix, d = JSON.stringify(z.options[z.answer].s);
  ok((X(n[6].s, n[7].s) === d && X(n[0].s, n[1].s) === JSON.stringify(n[2].s)) || (X(n[2].s, n[5].s) === d && X(n[0].s, n[3].s) === JSON.stringify(n[6].s)), `figures v2 xor ${s}`);
}
// סדרות v2: הזוג הנכון מופיע פעם אחת, ותמיד יש מסיח שהמספר הראשון בו נכון
for (let s = 1; s < 300; s++) {
  const q = makeQuestion({ topic: 'series', seed: s });
  const firsts = q.options.map((o) => o.split(', ')[0]);
  ok(q.options.filter((o) => o === q.answerPair.join(', ')).length === 1 && firsts.filter((f) => f === String(q.answerPair[0])).length >= 2, `series v2 pair ${s}`);
}
// היגיון v2: "אין פתרון" מופיע גם כמסיח וגם כתשובה נכונה
{
  let asAns = 0, asWrong = 0;
  for (let s = 1; s < 400; s++) {
    const q = makeQuestion({ topic: 'logic', sub: 'order', seed: s });
    const i = q.options.indexOf('אין פתרון');
    if (i === q.answer) asAns++; else if (i >= 0) asWrong++;
  }
  ok(asAns > 10 && asWrong > 50, `אין פתרון: נכון ${asAns}, מסיח ${asWrong}`);
}

// ---- תוכן ----
ok(WORDS.length >= 480, `מאגר מילים: ${WORDS.length}`);
ok(WORDS.filter((w) => w.tier !== 'E').every((w) => w.m && w.s && w.m.split(' ').length <= 6) && WORDS.filter((w) => w.tier === 'E').every((w) => w.w && w.m && w.s), 'כל מילה עם פירוש קצר ומשפט');
ok(new Set(WORDS.map((w) => w.id)).size === WORDS.length, 'מזהי מילים ייחודיים');
ok(ANALOGIES.length >= 60 && ANALOGIES.every((a) => a.wrong.length === 3 && a.pair.includes(':') && a.correct.includes(':')), `אנלוגיות: ${ANALOGIES.length}`);
for (const t of TOPICS) {
  const L = LESSONS[t.id];
  ok(L && L.length >= 5, `שיעור ל-${t.id}`);
  const check = L.find((s) => s.check);
  ok(check && check.check.options.length === 4, `בדיקה בשיעור ${t.id}`);
}

// ---- חזרה מרווחת ----
const srs = await imp('engine/srs.js');
let c = srs.review(null, true, '2026-11-23');
ok(c.box === 1 && c.due === '2026-11-24', 'srs first know');
c = srs.review(c, true, '2026-11-24');
ok(c.box === 2 && c.due === '2026-11-26', 'srs box2');
c = srs.review(c, false, '2026-11-26');
ok(c.box === 1 && c.lapses === 1 && c.due === '2026-11-27', 'srs lapse');
const deck = srs.todaysDeck(WORDS, {}, '2026-11-23');
ok(deck.length === 10, 'new words per day = 10');
const deck2 = srs.todaysDeck(WORDS, {}, '2026-11-23', { newIntroducedToday: 10 });
ok(deck2.length === 0, 'no more new words after 10');

// ---- המוח ----
const brain = await imp('engine/brain.js');
const base = {
  createdAt: '2026-11-23', attempts: [], cards: {}, lessons: {}, errors: {}, daily: {}, diagnosticDone: false,
  settings: { examDate: '2027-01-28', dailyMinutes: 30, simDates: ['2026-12-18', '2027-01-08', '2027-01-22'], offDays: [] },
};
let plan = brain.planForDay(base, '2026-11-23');
ok(plan.tasks[0].id === 'diagnostic', 'first day = diagnostic');
const st = { ...base, diagnosticDone: true };
plan = brain.planForDay(st, '2026-11-24');
ok(plan.tasks.some((t) => t.id === 'practice') && plan.tasks.some((t) => t.id === 'words'), 'regular day has practice + words');
ok(plan.tasks.reduce((s, t) => s + t.minutes, 0) <= 36, `regular day ≈30 min (${plan.tasks.reduce((s, t) => s + t.minutes, 0)})`);
ok(brain.planForDay(st, '2026-11-27').tasks[0].id === 'weekly', 'friday = weekly check');
ok(brain.planForDay(st, '2026-12-18').tasks[0].id === 'sim', 'sim day');
ok(brain.planForDay({ ...st, settings: { ...st.settings, offDays: ['2026-11-25'] } }, '2026-11-25').off, 'off day');
const daily = brain.buildDaily(st, '2026-11-24', 18);
ok(daily.length === 18, `daily count ${daily.length}`);
let adj = 0; for (let i = 1; i < daily.length; i++) if (daily[i].topic === daily[i - 1].topic) adj++;
ok(adj <= 2, `interleaving (${adj} רצופים)`);
ok(new Set(daily.map((d) => d.topic)).size >= 4, 'daily mixes ≥4 topics');
// חולשה מקבלת יותר שאלות
const weakAttempts = [];
for (let i = 0; i < 30; i++) {
  weakAttempts.push({ topic: 'figures', sub: 'xor', ok: i % 4 === 0, ms: 50000, d: '2026-11-24' });
  weakAttempts.push({ topic: 'vocab', sub: 'tierA', ok: true, ms: 15000, d: '2026-11-24' });
}
const st2 = { ...st, attempts: weakAttempts };
const d2 = brain.buildDaily(st2, '2026-11-25', 18);
ok(d2.filter((x) => x.topic === 'figures').length > d2.filter((x) => x.topic === 'vocab').length, 'weak topic gets more questions');
ok(brain.statsFor(weakAttempts, 'vocab').mastery > 0.8, 'mastery high for all-correct');
ok(brain.statsFor(weakAttempts, 'figures').mastery < 0.4, 'mastery low for weak');
const r = brain.readiness(weakAttempts);
ok(r > 0 && r < 1, `readiness ${r.toFixed(2)}`);
const p = brain.pace(st2, '2026-12-20');
ok(['ahead', 'on', 'behind'].includes(p.status) && p.daysLeft === 39, `pace ${p.status} ${p.daysLeft}`);
const dec = brain.decisions(st2, '2026-11-25');
ok(dec.length >= 2 && dec.some((d) => d.text.includes('צורות')), 'decisions mention weak topic');
ok(brain.buildDiagnostic().length === 24, 'diagnostic 24');
ok(brain.buildWeekly('2026-11-27').length === 32, 'weekly 32');
// פזיזות
const rushed = Array.from({ length: 12 }, () => ({ topic: 'logic', sub: 'order', ok: false, ms: 8000, d: '2026-11-24' }));
ok(brain.statsFor(rushed, 'logic').fastWrong >= 3, 'detects rushing');

// ---- מיזוג בין מכשירים ----
const { mergeExam, fingerprint } = await imp('engine/merge.js');
const A = { ...base, diagnosticDone: true, settingsAt: 5, settings: { ...base.settings, dailyMinutes: 40 },
  attempts: [{ t: 1, topic: 'vocab', seed: 1, sid: 's1', ok: true }, { t: 3, topic: 'logic', seed: 2, sid: 's1', ok: false }],
  sessions: [{ id: 's1', t: 3 }], cards: { w1: { box: 2, seen: 2, last: '2026-11-24' } },
  errors: { q1: { topic: 'logic', ts: 10 } }, errorsGone: {}, lessons: { series: { done: true, step: 8, at: '2026-11-24' } },
  daily: { '2026-11-24': { plan: { tasks: [] }, done: { words: true } } }, newToday: { d: '2026-11-24', n: 4 } };
const B = { ...base, settingsAt: 9, settings: { ...base.settings, dailyMinutes: 30 },
  attempts: [{ t: 2, topic: 'series', seed: 5, sid: 's2', ok: true }, { t: 1, topic: 'vocab', seed: 1, sid: 's1', ok: true }],
  sessions: [{ id: 's2', t: 2 }], cards: { w1: { box: 3, seen: 3, last: '2026-11-25' }, w2: { box: 1, seen: 1, last: '2026-11-25' } },
  errors: {}, errorsGone: { q1: 20 }, lessons: { series: { step: 3 }, figures: { step: 2 } },
  daily: { '2026-11-24': { done: { practice: true } } }, newToday: { d: '2026-11-24', n: 7 } };
const M = mergeExam(A, B);
ok(M.attempts.length === 3 && M.attempts.map((x) => x.t).join() === '1,2,3', 'attempts union sorted, no dupes');
ok(M.sessions.length === 2, 'sessions union');
ok(M.cards.w1.box === 3 && M.cards.w2, 'newer card wins');
ok(!M.errors.q1, 'error resolved on other device stays resolved');
ok(M.settings.dailyMinutes === 30, 'latest settings win');
ok(M.lessons.series.done && M.lessons.series.step === 8 && M.lessons.figures.step === 2, 'lessons merged');
ok(M.daily['2026-11-24'].done.words && M.daily['2026-11-24'].done.practice && M.daily['2026-11-24'].plan, 'daily done merged');
ok(M.newToday.n === 7 && M.diagnosticDone, 'newToday max, diagnostic OR');
ok(fingerprint(mergeExam(A, B)) === fingerprint(mergeExam(B, A)), 'merge symmetric');
{
  const X = { ...A, postpone: { 'weekly|2026-12-11': { task: 'weekly', from: '2026-12-11', to: '2026-12-15', at: 1 } } };
  const Y = { ...B, postpone: { 'weekly|2026-12-11': { task: 'weekly', from: '2026-12-11', to: null, at: 2 }, 'practice|2026-12-14': { task: 'practice', from: '2026-12-14', to: '2026-12-16', at: 1 } } };
  const m1 = mergeExam(X, Y), m2 = mergeExam(Y, X);
  ok(m1.postpone['weekly|2026-12-11'].to === null && m1.postpone['practice|2026-12-14'].to === '2026-12-16', 'merge postpone: newest wins, union');
  ok(JSON.stringify(m1.postpone) === JSON.stringify(m2.postpone), 'merge postpone symmetric');
  ok(fingerprint(X) !== fingerprint(A), 'fingerprint sees postpone (server-side write is picked up)');
}
ok(fingerprint(mergeExam(M, M)) === fingerprint(M), 'merge idempotent');
ok(fingerprint(mergeExam(M, A)) === fingerprint(M), 'merge absorbs older copy');
const R = { ...base, resetAt: 100, attempts: [] };
ok(mergeExam(M, R).attempts.length === 0 && mergeExam(R, M).attempts.length === 0, 'reset wins over older data');
const E2 = mergeExam({ ...A, errors: { q1: { topic: 'logic', ts: 30 } } }, B);
ok(!!E2.errors.q1, 'error made again after resolve comes back');

// ---- דקדוק בשאלות היגיון ----
let gram = 0;
for (let sd = 1; sd < 400; sd++) {
  const q = makeQuestion({ topic: 'logic', sub: 'order', seed: sd });
  if (/(בתיה|דנה|הדר|ורד) (עומד (?!אדם)|ראשון|אחרון)/.test(q.prompt) || /(אבי|גיל|זיו) (עומדת|ראשונה|אחרונה)/.test(q.prompt)) gram++;
}
ok(gram === 0, `logic grammar (${gram})`);

// ---- מכשיר חדש לא דורס הגדרות; הקצב נמדד מיום האבחון ----
{
  const real = { ...base, diagnosticDone: true, createdAt: '2026-11-23', attempts: [{ t: 1, d: '2026-11-24', topic: 'series', sub: 'add', seed: 1, ok: true, ms: 20000 }],
    sessions: [{ id: 'd0', mode: 'diagnostic', complete: true, d: '2026-11-24', t: 1 }],
    settings: { ...base.settings, startDate: '2026-11-24', offDays: ['2026-12-11'], examDate: '2027-01-19' }, settingsAt: 100 };
  const blankDev = { ...base, createdAt: '2026-12-15', settings: { ...base.settings, startDate: '2026-12-16', offDays: [] }, settingsAt: 999999 };
  ok(mergeExam(blankDev, real).settings.startDate === '2026-11-24' && mergeExam(real, blankDev).settings.offDays.length === 1, 'מכשיר ריק לא דורס הגדרות');
  ok(brain.startOf({ ...real, settings: { ...real.settings, startDate: '2026-12-16' } }) === '2026-11-24', 'startDate אחרי האבחון — ההתחלה נשארת ביום האבחון');
  const p1 = brain.pace(real, '2026-12-15'), p2 = brain.pace({ ...real, settings: { ...real.settings, startDate: '2026-12-14' } }, '2026-12-15');
  ok(Math.abs(p1.expected - p2.expected) < 1e-9 && p1.progress > 0.3, `הקצב לא תלוי ב-startDate (${p1.expected.toFixed(3)} / ${p2.expected.toFixed(3)})`);
}
// ---- אנגלית ----
{
  const E = await imp('engine/english.js');
  const EB = await imp('data/english.js');
  ok(EB.EN_GRAMMAR.length >= 200 && EB.EN_PASSAGES.length >= 35 && EB.EN_CARDS.length >= 53, `בנק אנגלית: ${EB.EN_GRAMMAR.length} דקדוק, ${EB.EN_PASSAGES.length} קטעים`);
  ok(EB.EN_GRAMMAR.every((g) => g.s.includes('___') && new Set(g.o).size === 4 && g.lv >= 1 && g.lv <= 4), 'כל שאלת דקדוק: רווח, 4 תשובות שונות, רמה 1–4');
  ok(E.EN_SUBS.filter((x) => x.startsWith('g')).every((sub) => EB.EN_GRAMMAR.filter((g) => g.sub === sub).length >= 10), 'לפחות 10 שאלות לכל נושא דקדוק');
  // כל פריט נבנה, והתשובה הנכונה היא האפשרות הראשונה בבנק
  let badQ = 0;
  for (const g of EB.EN_GRAMMAR) { const q = makeQuestion({ topic: 'english', sub: g.sub, seed: 7, ref: g.id, lv: g.lv }); if (q.options[q.answer] !== g.o[0] || q.sentence !== g.s) badQ++; }
  for (const p of EB.EN_PASSAGES) p.q.forEach((x, i) => { const q = makeQuestion({ topic: 'english', sub: x.type, seed: 9, ref: `${p.id}.${i}`, lv: p.lv }); if (q.options[q.answer] !== x.o[0] || q.passage.p !== p.p) badQ++; });
  ok(badQ === 0, `שאלות אנגלית נבנות נכון (${badQ} שגויות)`);
  const d = E.buildEnDiagnostic();
  const cnt = (f) => d.filter(f).length;
  ok(d.length === 24 && cnt((x) => x.sub.startsWith('g')) === 12 && new Set(d.filter((x) => x.sub.startsWith('g')).map((x) => x.sub)).size === 12
    && cnt((x) => x.sub.startsWith('r')) === 8 && cnt((x) => x.sub === 'ctx') === 4, 'אבחון: 12 דקדוק (אחד מכל נושא), 8 קריאה, 4 מילים בהקשר');
  // שחזור לפי המזהה (מחברת טעויות) נותן בדיוק אותה שאלה
  const q1 = makeQuestion(d[3]); const q2 = makeQuestion({ topic: 'english', sub: q1.sub, seed: d[3].seed, ref: q1.ref, qid: q1.id });
  ok(q1.id === q2.id && JSON.stringify(q1.options) === JSON.stringify(q2.options), 'שחזור שאלת אנגלית זהה');
  const S = { ...base, diagnosticDone: true, createdAt: '2026-11-24',
    settings: { ...base.settings, startDate: '2026-11-24', examDate: '2027-01-19', simDates: ['2026-12-18', '2027-01-01', '2027-01-15'], offDays: [], weeklyOff: [6] },
    sessions: [{ id: 'd0', mode: 'diagnostic', complete: true, d: '2026-11-24', t: 1 }, { id: 's1', mode: 'sim', complete: true, d: '2026-12-18', t: 2 }, { id: 'w1', mode: 'weekly', complete: true, d: '2026-12-18', t: 3 }] };
  const ids = (st, day) => brain.planForDay(st, day).tasks.map((x) => x.id);
  ok(!ids(S, '2026-12-24').some((x) => /^en/.test(x)), 'לפני 25.12 — אין אנגלית');
  const p25 = brain.planForDay(S, '2026-12-25');
  ok(p25.tasks[0].id === 'weekly' && p25.tasks[0].count === 40 && p25.tasks.some((x) => x.id === 'endiag'), 'שישי 25.12: בדיקה שבועית (40 עם אנגלית) ואחריה אבחון אנגלית');
  const done = { ...S, sessions: [...S.sessions, { id: 'e1', mode: 'endiag', complete: true, d: '2026-12-25', t: 4, items: d.map((x, k) => ({ ...x, ok: k % 4 !== 0, ms: 12000 })) }, { id: 'w2', mode: 'weekly', complete: true, d: '2026-12-25', t: 5 }] };
  ok(brain.planForDay(done, '2026-12-26').off && !ids(done, '2026-12-26').length, 'שבת 26.12 — בלי אנגלית');
  const p27 = brain.planForDay(done, '2026-12-27');
  const practice = p27.tasks.find((x) => x.id === 'practice'), plain = brain.planForDay({ ...done, sessions: done.sessions.filter((x) => x.mode !== 'endiag') }, '2026-12-27').tasks.find((x) => x.id === 'practice');
  ok(p27.tasks.some((x) => x.id === 'english') && p27.tasks.some((x) => x.id === 'encards'), 'מ־27.12: אנגלית 10 דק׳ + כרטיסיות');
  ok(practice.minutes === plain.minutes && practice.count === plain.count, 'האנגלית לא מורידה זמן או שאלות מהתרגול המעורב');
  const daily = E.buildEnDaily(done, '2026-12-27');
  ok(daily.filter((x) => x.sub.startsWith('g')).length === 6 && daily.filter((x) => x.sub.startsWith('r')).length === 8, 'יומי (תוכנית מלאה): 6 השלמות, 2 קטעים קצרצרים ושני קטעים עם 3 שאלות');
  { // התוכנית המלאה באנגלית (אבחון מתחת ל־80%)
    const st = (r, more = []) => ({ ...S, sessions: [...S.sessions, { id: 'e1', mode: 'endiag', complete: true, d: '2026-12-25', t: 4, n: 24, items: d.map((x, k) => ({ ...x, ok: k / d.length < r, ms: 12000 })) }, { id: 'w2', mode: 'weekly', complete: true, d: '2026-12-25', t: 5 }, ...more] });
    const low = st(0.45), T = (s, day) => brain.planForDay(s, day).tasks, ids2 = (s, day) => T(s, day).map((x) => x.id);
    ok(E.enPush(low) && !E.enPush(st(0.9)), 'תוכנית מלאה רק כשהאבחון מתחת ל־80%');
    const en = T(low, '2026-12-27').filter((x) => ['english', 'entest', 'encards'].includes(x.id));
    ok(en.length === 3 && en.reduce((a, x) => a + x.minutes, 0) >= 20 && en.reduce((a, x) => a + x.minutes, 0) <= 24, `כ־20 דק׳ אנגלית ביום (${en.map((x) => x.minutes).join('+')})`);
    ok(ids2(low, '2026-12-27').includes('lesson-enread') && ids2({ ...low, lessons: { enread: { done: true } } }, '2026-12-28').includes('lesson-enverbs'), 'שני השיעורים, אחד ביום');
    const w8 = ids2(st(0.45, [{ id: 'sm', mode: 'sim', complete: true, d: '2027-01-01', t: 6 }]), '2027-01-08');
    ok(!w8.includes('entest') && w8.includes('weekly') && w8.includes('english'), 'ביום בדיקה שבועית אין גם מבחן קצר');
    const daily = E.buildEnDaily(low, '2026-12-27'), test = E.buildEnTest(low, '2026-12-27');
    ok(daily.length === 14 && daily.filter((x) => /^p/.test(x.ref)).length === 6 && test.length === 8 && new Set(test.map((x) => x.ref)).size === 8, 'לימוד: 14 שאלות עם שני קטעים. מבחן קצר: 8');
    ok(E.buildEnTest(low, '2027-01-14').length === 10 && E.buildEnTest(low, '2027-01-14').every((x) => x.lv <= 3), 'בשבוע האחרון שני קטעים, סביב רמת המבחן');
    const ses = (...a) => st(0.45, a.map((c, i) => ({ id: `t${i}`, mode: 'entest', complete: true, d: '2026-12-28', t: 10 + i, n: 8, correct: c, items: [] })));
    const tl = (x, d = '2026-12-29') => [E.enTestLevel(x, d), E.enTestMinutes(x, d)].join('/');
    ok(tl(low) === '1/0' && tl(ses(6)) === '2/8' && tl(ses(6, 5)) === '2/8' && tl(ses(6, 6)) === '3/6.5' && tl(ses(6, 6, 3)) === '2/8' && tl(ses(3, 3)) === '1/0' && tl(ses(8, 8, 8, 8, 8)) === '4/5', 'השעון לפי הרמה: רמה 1 בלי שעון, עולים מ־75% ויורדים מתחת ל־50%');
    ok(tl(low, '2027-01-14') === '2/11' && test.every((x) => x.lv <= 2) && test.filter((x) => x.lv === 1).length >= 4 && E.buildEnTest(ses(6), '2026-12-29').every((x) => x.lv >= 1 && x.lv <= 3), 'בשבוע האחרון תמיד יש שעון; ברמה 1 שאלות בסיס');
    // כל הימים עד המבחן: כמה חוזר
    let s2 = low, rep = 0, n = 0; const refs = new Set(), pass = [];
    for (let day = '2026-12-27'; day < '2027-01-19'; day = brain.addDays(day, 1)) for (const t of ids2(s2, day).filter((x) => ['english', 'entest', 'sim', 'weekly'].includes(x))) {
      const l = t === 'english' ? E.buildEnDaily(s2, day) : t === 'entest' ? E.buildEnTest(s2, day) : E.buildEnBlock(`${t}-${day}`, s2);
      new Set(l.filter((x) => /^p/.test(x.ref)).map((x) => x.ref.split('.')[0])).forEach((x) => pass.push(x));
      l.forEach((x) => { n++; if (refs.has(x.ref)) rep++; refs.add(x.ref); });
      s2 = { ...s2, sessions: [...s2.sessions, { id: t + day, mode: t, complete: true, d: day, t: 9, n: l.length, correct: Math.round(l.length * 0.7), items: [] }], attempts: [...s2.attempts, ...l.map((x, i) => ({ t: n + i, d: day, mode: t, topic: 'english', sub: x.sub, ref: x.ref, lv: x.lv, ok: i % 10 < 7, ms: 15000 }))] };
    }
    ok(new Set(pass).size === pass.length && rep <= 8, `התוכנית המלאה עד המבחן: ${n} שאלות, ${pass.length} קטעים ארוכים שונים, ${rep} חזרות`);
    const GE = await imp('gen/english.js'), nw = EB.EN_PASSAGES.filter((p) => p.til && Number(p.id.slice(1)) >= 615), pf = nw.flatMap((p) => p.q.map((q) => GE.proofOf(p.p, q.e)));
    ok(nw.length === 20 && pf.filter(Boolean).length === pf.length, `משפט מוכיח לכל שאלה בקטעים החדשים (${pf.filter(Boolean).length}/${pf.length})`);
    const LS = await imp('data/lessons.js');
    ok(LS.lessonFor({ topic: 'english', sub: 'rDetail', kind: 'enread' }) === 'enread' && LS.lessonFor({ topic: 'english', sub: 'gPast', kind: 'en' }) === 'enverbs' && LS.LESSONS.enread.length === 8, 'כל שאלה באנגלית פותחת את השיעור שמתאים לה');
  }
  { // בנק בסגנון תיל: תקינות, והתשובה הנכונה לא בולטת באורך שלה
    const qs = [...EB.EN_PASSAGES, ...EB.EN_MINI].filter((p) => !EB.EN_RETIRED.has(p.id)).flatMap((p) => p.q);
    ok(EB.EN_MINI.length >= 70 && EB.EN_MINI.every((p) => p.q.length === 1 && p.p.split(/\s+/).length <= 50 && new Set(p.q[0].o).size === 4 && p.q[0].e), `${EB.EN_MINI.length} קטעים קצרצרים`);
    const clear = qs.filter((x) => x.o[0].length >= 1.15 * Math.max(...x.o.slice(1).map((o) => o.length))).length;
    ok(clear / qs.length < 0.2, `התשובה הנכונה הכי ארוכה בבירור רק ב־${clear} מתוך ${qs.length}`);
    const bl = brain.buildWeekly('2027-01-08', done).slice(-8), bt = brain.buildTopic(done, 'english', null, 10, 'x', '2026-12-28');
    ok(bl.filter((x) => x.sub.startsWith('r')).length === 5 && bl.every((x) => x.lv <= 3), 'בלוק הבדיקה: 5 מתוך 8 קריאה, סביב רמת המבחן');
    ok(bt.length === 10 && bt.filter((x) => x.sub.startsWith('r')).length >= 6 && new Set(bt.map((x) => x.ref)).size === 10, 'תרגול חופשי באנגלית: רוב השאלות קריאה, בלי כפולות');
    const top = { ...done, attempts: E.EN_SUBS.flatMap((sub) => Array.from({ length: 16 }, (_, i) => ({ t: i, d: '2026-12-27', mode: 'english', topic: 'english', sub, ref: 'x', lv: 1 + (i >> 2), ok: true, ms: 9000 }))) };
    ok(E.enLevel(top, 'rInfer') === 4 && E.buildEnDaily(top, '2027-01-14').every((x) => x.lv <= 3) && E.buildEnDaily(top, '2027-01-04').some((x) => x.lv >= 3), 'בשבוע האחרון האנגלית ברמת המבחן, גם למי שברמה 4');
    const re = makeQuestion({ topic: 'english', sub: 'rDetail', seed: 5, ref: 't102.0' }), rErr = { ...done, errors: { [re.id]: { topic: 'english', sub: 'rDetail', seed: 5, ref: 't102.0', at: '2026-12-27', ts: 1 } } };
    const back = E.buildEnDaily(rErr, '2026-12-28')[0];
    ok(back.retry && back.sub === 'rDetail' && back.ref !== 't102.0' && /^t/.test(back.ref), 'טעות בקריאה חוזרת עם קטע קצרצר אחר');
  }
  // טעויות אנגלית מאתמול — באנגלית, לא בחזרה על טעויות של הפסיכוטכני
  const errQ = makeQuestion(daily[0]);
  const withErr = { ...done, errors: { [errQ.id]: { topic: 'english', sub: errQ.sub, seed: daily[0].seed, ref: errQ.ref, at: '2026-12-27', ts: 1 } } };
  ok(brain.openErrors(withErr).length === 0 && brain.openErrors(withErr, { all: true }).length === 1, 'טעויות אנגלית לא בחזרה על טעויות של הפסיכוטכני');
  ok(E.buildEnDaily(withErr, '2026-12-28')[0].retry, 'טעות אנגלית מאתמול פותחת את התרגול היומי');
  ok(brain.buildWeekly('2026-12-25', done).length === 40 && brain.buildWeekly('2026-12-18', done).length === 32, 'בלוק 8 שאלות אנגלית בבדיקה השבועית מ־25.12');
  // מוכנות הפסיכוטכני לא מושפעת מאנגלית
  const enAtt = d.map((x, k) => ({ t: 10 + k, d: '2026-12-25', mode: 'endiag', topic: 'english', sub: x.sub, ref: x.ref, ok: false, ms: 9000 }));
  ok(brain.readiness([...enAtt]) === brain.readiness([]), 'מוכנות הפסיכוטכני לא מדוללת באנגלית');
  ok(E.enReadiness({ ...done, attempts: enAtt }).n === 24, 'מוכנות נפרדת לאנגלית');
  const lv = E.enStartLevel({ gPres: { acc: 1, slow: false }, gPast: { acc: 1, slow: true }, gArt: { acc: 0, slow: false } }, 'gPres');
  ok(lv === 3 && E.enStartLevel({ gPast: { acc: 1, slow: true } }, 'gPast') === 2 && E.enStartLevel({ gArt: { acc: 0 } }, 'gArt') === 1, 'רמת פתיחה: מדויק ומהיר 3, איטי 2, טעות 1');
}
// ---- ארבעת הנושאים הנוספים (אחרי מבחן הדוגמה של 25.12) ----
{
  const { X_TOPICS, X_FROM, simSections, simSize } = await imp('topics.js'), g = await imp('gen/index.js'), X = await imp('engine/extra.js'), { HE_POOL } = await imp('gen/extra/hebrew.js'), { LESSONS } = await imp('data/lessons.js'), { expandFor } = await imp('data/expand.js');
  const S = { ...base, diagnosticDone: true, createdAt: '2026-11-24', settings: { ...base.settings, startDate: '2026-11-24', examDate: '2027-01-19', simDates: ['2027-01-01', '2027-01-15'], offDays: [], weeklyOff: [6] },
    sessions: [{ id: 'd0', mode: 'diagnostic', complete: true, d: '2026-11-24', t: 1 }, { id: 'e', mode: 'endiag', complete: true, d: '2026-12-25', t: 2, items: [] }, { id: 'w', mode: 'weekly', complete: true, d: '2026-12-25', t: 3 }] };
  const plan = brain.planForDay(S, '2026-12-27'), task = plan.tasks.find((x) => x.id === 'extra');
  ok(!task && ['2026-12-27', '2026-12-28', '2027-01-05', '2027-01-08'].every((d) => !brain.planForDay(S, d).tasks.some((x) => /^(extra|lesson-(hebrew|speed|spatial|instr))$/.test(x.id))), 'ארבעת הנושאים הנוספים לא בתוכנית היומית');
  { // תוכנית שנשמרה לפני השינוי: המשימה יורדת, והשאר נשאר. אם כבר נעשתה — נשארת מסומנת
    const old = { minutes: 60, tasks: [{ id: 'practice', kind: 'quiz', minutes: 40 }, { id: 'extra', kind: 'quiz', minutes: 10 }, { id: 'lesson-speed', kind: 'lesson', minutes: 6 }, { id: 'english', kind: 'quiz', minutes: 4 }] };
    const at = (done) => brain.applyPostpone({ ...S, daily: { '2026-12-27': { plan: old, done } } }, '2026-12-27', old);
    ok(at({}).tasks.map((x) => x.id).join() === 'practice,english' && at({}).minutes === 44 && at({ extra: true }).tasks.some((x) => x.id === 'extra') && old.tasks.length === 4, 'תוכנית שמורה: רק ארבעת הנושאים יורדים');
  }
  const cnt = (l, t) => l.filter((x) => x.topic === t).length, d1 = brain.buildExtra(S, '2026-12-27');
  ok(d1.length === 13 && cnt(d1, 'hebrew') === 4 && cnt(d1, 'speed') === 4 && cnt(d1, 'spatial') === 3 && cnt(d1, 'instr') === 2, 'חלוקה: 4 עברית, 4 זריזות, 3 מרחבית, 2 הוראות');
  // שחזור לפי המזהה, כמו ממחברת הטעויות
  const hist = g.historyOf([]), its = d1.map((x) => { const it = g.freshItem(x, hist); return { it, q: makeQuestion(it) }; });
  ok(its.every(({ it, q }) => { const re = makeQuestion({ topic: q.topic, sub: q.sub, seed: it.seed, ref: q.ref, qid: q.id }); return re.id === q.id && JSON.stringify(re.options) === JSON.stringify(q.options) && re.answer === q.answer; }), 'שאלה מנושא חדש נבנית מחדש זהה');
  ok(its.every(({ q }) => { const e = expandFor(q); return e?.rule && e.method; }), 'לכל שאלה חדשה יש הסבר מורחב');
  ok(X_TOPICS.every((t) => LESSONS[t.id]?.length >= 7 && t.subs.length >= 4), 'שיעור לכל נושא חדש');
  // המוכנות של שמונת הנושאים לא זזה, והרמה נעצרת ב־3
  const at = (topic, n, okf) => Array.from({ length: n }, (_, i) => ({ t: i, d: '2026-12-27', mode: 'extra', topic, sub: X_TOPICS.find((x) => x.id === topic).subs[i % 4][0], seed: i, lv: Math.min(3, 1 + (i >> 2)), ok: okf(i), ms: 9000 }));
  const all = X_TOPICS.flatMap((t) => at(t.id, 24, () => true));
  ok(brain.readiness(all) === brain.readiness([]) && brain.readinessConfidence(all).n === 0, 'הנושאים הנוספים לא משנים את מוכנות שמונת הנושאים');
  ok(X_TOPICS.every((t) => brain.levelFor(all, t.id).level === 3), 'בנושאים הנוספים הרמה הגבוהה היא 3');
  ok(brain.extraReadiness({ ...S, attempts: all }).value > 0.5 && brain.extraReadiness(S).n === 0, 'מוכנות נפרדת לנושאים הנוספים');
  const mixd = Array.from({ length: 20 }, (_, i) => brain.buildExtra({ ...S, attempts: all }, brain.addDays('2026-12-27', i))).map((l) => l.filter((x) => x.topic !== 'hebrew' && x.lv === 1).length / 9);
  ok(mixd.slice(0, 14).some((x) => x > 0.1 && x < 0.9) && mixd.slice(17).reduce((a, x) => a + x, 0) / 3 > 0.55, 'גם ברמה 3 יש שאלות ברמת המבחן, ובשבוע האחרון רובן');
  // נושא חלש מקבל יותר
  const weak = brain.buildExtra({ ...S, attempts: [...at('instr', 12, () => false), ...at('speed', 12, () => true)] }, '2026-12-28');
  ok(cnt(weak, 'instr') === 3 && cnt(weak, 'speed') === 3 && weak.length === 13, 'הנושא החלש מקבל שאלה מהחזק');
  { // מ־27.12 עד המבחן: אין קטע ארוך שחוזר, ומעט חזרות בכלל
    let st = S, rep = 0, n = 0; const refs = new Set(), longs = [];
    for (let d = '2026-12-27'; d < '2027-01-19'; d = brain.addDays(d, 1)) { const wd = new Date(`${d}T12:00:00Z`).getUTCDay(); if (wd === 6) continue;
      const l = ['2027-01-01', '2027-01-15'].includes(d) ? X.buildHebrewSection(st, d, 10) : wd === 5 ? [] : brain.buildExtra(st, d).filter((x) => x.topic === 'hebrew');
      const p = l.find((x) => /^hl/.test(x.ref)); if (p) longs.push(p.ref.split('.')[0]);
      l.forEach((x) => { n++; if (refs.has(x.ref)) rep++; refs.add(x.ref); });
      st = { ...st, attempts: [...st.attempts, ...l.map((x, i) => ({ t: i, d, mode: 'extra', topic: 'hebrew', sub: x.sub, ref: x.ref, lv: x.lv, ok: i % 3 !== 0, ms: 9000 }))] }; }
    ok(new Set(longs).size >= longs.length - 1 && rep <= 4, `עברית עד המבחן: ${n} שאלות, ${longs.length} קטעים ארוכים, ${rep} חזרות`);
  }
  const xs = new Set(X_TOPICS.map((t) => t.id)), w8 = brain.buildWeekly('2027-01-08', S);
  ok(w8.length === 40 && brain.weeklySize('2027-01-08') === 40 && brain.weeklyMinutes('2027-01-08') === 36 && !w8.some((x) => xs.has(x.topic)), 'בדיקה שבועית: 40 שאלות, בלי ארבעת הנושאים');
  const sec = simSections('2027-01-01');
  ok(sec.length === 9 && !sec.some((x) => xs.has(x.topic)) && sec.reduce((a, x) => a + x.minutes, 0) === 186 && simSize('2027-01-01') === 188 && simSize('2027-01-15') === 188 && simSections('2026-12-18').length === 8, 'סימולציה: 8 הפרקים של 18.12 ואנגלית, 188 שאלות');
  // מסיחים: התשובה הנכונה בעברית לא בולטת באורכה
  const HB = await imp('data/hebrew.js'), qs = [...HB.HE_LONG, ...HB.HE_SHORT].flatMap((p) => p.q).concat(HB.HE_SAME), clear = qs.filter((x) => x.o[0].length >= 1.15 * Math.max(...x.o.slice(1).map((o) => o.length))).length;
  ok(clear / qs.length < 0.2 && Object.values(HE_POOL).reduce((a, x) => a + x.length, 0) >= 120, `עברית: התשובה הנכונה בולטת באורכה רק ב־${clear} מתוך ${qs.length}`);
  // טעות נכנסת למחברת הרגילה וחוזרת כשאלה אחרת מאותו סוג
  const e = its[5], er = { ...S, errors: { [e.q.id]: { topic: e.q.topic, sub: e.q.sub, seed: e.it.seed, ref: e.q.ref, at: '2026-12-27', ts: 1 } } }, back = brain.buildErrors(er, 5, '2026-12-28')[0];
  ok(back && back.topic === e.q.topic && back.sub === e.q.sub && makeQuestion(g.freshItem(back, g.historyOf([]))).id !== e.q.id, 'טעות בנושא חדש חוזרת כשאלה אחרת מאותו סוג');
  const { SHOWN_TOPICS } = await imp('topics.js');
  ok(!/נושאים נוספים/.test(brain.statusReport({ ...S, attempts: all }, '2026-12-28')) && SHOWN_TOPICS.length === 9 && !SHOWN_TOPICS.some((t) => xs.has(t.id)), 'ארבעת הנושאים לא מופיעים במסך התרגול ובדוח המצב');
}
// ---- הערכת ציון 0–100 ----
{
  const F = await imp('engine/forecast.js'), { ALL_TOPICS } = await imp('topics.js'), { makeRng } = await imp('gen/rng.js');
  const ids = ALL_TOPICS.map((t) => t.id), r = makeRng(77);
  const mk = (p, n, topics = ids, d0 = '2026-12-01') => Array.from({ length: n }, (_, i) => ({ t: i, d: brain.addDays(d0, Math.floor((i / n) * 20)), mode: 'daily', topic: topics[i % topics.length], sub: 'x', lv: 1, ok: r.next() < p, ms: 9000 }));
  ok(F.forecast(mk(0.8, 20)) === null, 'פחות מ־40 שאלות — אין הערכת ציון');
  // לומד מדומה עם יכולת קבועה: הציון קרוב לסיכוי האמיתי שלו בשאלת מבחן, והטווח מכסה אותו
  const HARD = [0, 0, 0.4, 0.7, 1, 1.3], pOf = (x) => 0.25 + 0.75 / (1 + Math.exp(-x));
  const learner = (skill, n, lvAt, mode = 'weekly') => Array.from({ length: n }, (_, i) => { const lv = lvAt(i); return { t: i, seed: i, d: brain.addDays('2026-12-01', Math.floor((i / n) * 20)), mode, topic: ids[i % ids.length], sub: 'x', lv, ok: r.next() < pOf(skill - (ids[i % ids.length] === 'english' ? [0, -0.4, 0, 0.4, 0.7][Math.min(lv, 4)] : HARD[lv]) + (mode === 'weekly' ? 0 : 0.3)), ms: 9000 }; });
  let inside = 0, off = 0; const runs = 60;
  for (let k = 0; k < runs; k++) { const sk = -0.5 + (k % 5) * 0.7, p = pOf(sk), f = F.forecast(learner(sk, 780, () => 1)); off += f.score - p; if (f.lo <= p && p <= f.hi) inside++; }
  ok(Math.abs(off / runs) < 0.03 && inside / runs > 0.85, `הערכת הציון קרובה לאמת (סטייה ${(100 * off / runs).toFixed(1)}, בתוך הטווח ${inside}/${runs})`);
  // עליית רמה לבדה לא מורידה את הציון: אותה יכולת, אבל השאלות נעשות קשות יותר ואחוז ההצלחה יורד
  let gapLv = 0, gapAcc = 0;
  for (let k = 0; k < 40; k++) { const flat = learner(1.2, 780, () => 1, 'daily'), up = learner(1.2, 780, (i) => 1 + Math.min(4, Math.floor(i / 156)), 'daily'); gapLv += F.forecast(up).score - F.forecast(flat).score; const acc = (l) => l.slice(-156).filter((a) => a.ok).length / 156; gapAcc += acc(up) - acc(flat); }
  ok(Math.abs(gapLv / 40) < 0.025 && gapAcc / 40 < -0.1, `עליית רמה לא מורידה את הציון (הצלחה ${(100 * gapAcc / 40).toFixed(0)}, ציון ${(100 * gapLv / 40).toFixed(1)})`);
  { // נכון בשאלה קשה מעלה יותר, וטעות בה מורידה פחות
    const b0 = learner(0.9, 400, () => 1), s0 = F.forecast(b0).score, add = (lv, good) => F.forecast([...b0, ...Array.from({ length: 5 }, (_, i) => ({ t: 1e4 + i, seed: 1e4 + i, d: '2026-12-21', mode: 'daily', topic: 'arithmetic', sub: 'x', lv, ok: good }))]).score - s0;
    ok(add(5, true) > add(1, true) && add(1, true) > 0 && add(1, false) < add(5, false) && add(5, false) < 0, 'קשה ונכון מעלה יותר; קל ולא נכון מוריד יותר');
    const again = b0.map((a) => ({ ...a, t: a.t + 5e4, ok: true }));
    ok(F.forecast([...b0, ...again]).score === s0, 'חזרה על אותה שאלה לא משנה את הציון');
    ok(F.cleanAttempts([{ topic: 'figures', sub: 'xor', seed: 5, ref: null, mode: 'daily' }, { topic: 'figures', sub: 'xor', seed: 5, ref: 'g6', mode: 'daily' }, { topic: 'figures', sub: 'rotate', seed: 5, ref: null, mode: 'daily' }]).length === 2, 'שאלות ביטול מהמחולל הישן לא נכנסות לחישוב');
    const X4 = ['hebrew', 'speed', 'spatial', 'instr'], bad = Array.from({ length: 80 }, (_, i) => ({ t: 2e4 + i, seed: 2e4 + i, d: '2026-12-21', mode: 'topic', topic: X4[i % 4], sub: 'x', lv: 1, ok: false }));
    ok(F.forecast([...b0, ...bad]).score === s0 && !F.forecast(b0).topics.some((x) => X4.includes(x.id)), 'ארבעת הנושאים הנוספים לא משפיעים על הציון המשוער');
    const none = F.forecast(b0.filter((a) => a.topic !== 'english')), sp = none.topics.find((x) => x.id === 'english');
    ok(sp.n === 0 && sp.p > 0.5 && sp.p < none.score, 'נושא בלי תשובות נמצא בחישוב, בזהירות');
  }
  const good = mk(0.9, 600), f1 = F.forecast(good), f2 = F.forecast(good, [{ mode: 'sim', complete: true, n: 100, answered: 80, correct: 70 }]);
  ok(Math.abs(f2.score / f1.score - 0.8) < 1e-9, 'שאלות ריקות במבחנים מורידות את הציון');
  ok(f1.score >= 0 && f1.hi <= 1 && f1.lo < f1.score && Math.abs(f1.topics.reduce((a, t) => a + t.share, 0) - 1) < 1e-9, 'בין 0 ל־100, והמשקלים מסתכמים ל־1');
  // רצף טעויות בנושא אחד בסוף לא מפיל את כל הציון
  const eight = ids.filter((x) => TOPICS.some((t) => t.id === x)), a0 = mk(0.85, 400, eight), a1 = [...a0, ...Array.from({ length: 24 }, (_, i) => ({ t: 999 + i, d: '2026-12-21', mode: 'endiag', topic: 'english', sub: 'gPres', lv: 1, ok: i < 8, ms: 9000 }))];
  const g0 = F.forecast(a0), g1 = F.forecast(a1);
  ok(g0.score - g1.score > 0 && g0.score - g1.score < 0.05, `נושא חלש אחד מוריד לפי משקלו (${(100 * (g0.score - g1.score)).toFixed(1)} נקודות)`);
  // הציון הקשוח: תמיד מתחת להערכה, עולה כשמצליחים, ומי שעונה הכול נכון באמת מתקרב ל־100
  const st5 = [0.5, 0.7, 0.85, 1].map((p) => F.forecast(mk(p, 780).map((a) => ({ ...a, mode: 'weekly' }))));
  ok(st5.every((f, i) => f.strict <= f.score && f.strict >= f.lo && (!i || f.strict > st5[i - 1].strict)) && st5[3].score > 0.94, `ציון קשוח: ${st5.map((f) => `${Math.round(f.score * 100)}→${Math.round(f.strict * 100)}`).join(', ')}`);
  const st = { attempts: a1, sessions: [] }, h = F.forecastHistory(st, '2026-12-01', '2026-12-21'), e = F.projectScore(h, 25);
  ok(h.length > 5 && h[h.length - 1].score === g1.score && e.score >= g1.score && e.strict >= g1.strict && e.strict <= e.score && e.score <= 0.95 && e.hi - e.lo > g1.hi - g1.lo, 'תחזית ליום המבחן: לא יורדת, עד 95, ופחות ודאית מהיום');
}
// ---- שורות המעקב נפתחות כתרגול ----
{
  const D = await imp('engine/drill.js'), g = await imp('gen/index.js'), row = (id, title, target) => ({ goal_id: `claude:${id}`, title, target, date: '2026-12-28' });
  const S = { ...base, diagnosticDone: true, settings: { ...base.settings, examDate: '2027-01-19' }, sessions: [], attempts: Array.from({ length: 40 }, (_, i) => ({ t: i, d: '2026-12-20', mode: 'daily', topic: 'series', sub: 'add', seed: i, lv: 1 + Math.floor(i / 5), ok: true, ms: 9000 })) };
  const cases = [
    ['ratio', 'יחס ופרופורציה', '10 דק׳ שאלות יחס. בחיזוק היום 2/6, בנושא 8/10', 'arithmetic', 'ratio'],
    ['xor', 'צורות XOR', '10 דק׳ תרגול נושא צורות, XOR (17/31 נכונות מאז 14.12)', 'figures', 'xor'],
    ['logic-must', 'לוגיקה: "חייב להיות נכון"', '10 דק׳ שאלות "חייב/יכול". מאז 19.12: 20/43 נכונות, היום 11/20', 'logic', 'must'],
    ['technical', 'טכני: גלגלי שיניים וגלגלות', '10 דק׳ נושא טכני. מאז 19.12: גלגלי שיניים 8/17, גלגלות 4/10', 'technical', 'gears,pulleys'],
    ['series-mixed', 'סדרות מעורבות', '10 דק׳ סדרות עם שני חוקים. היום 0/2, מאז 19.12: 2/4', 'series', 'mixed'],
    ['en-detail', 'קריאה באנגלית: פרטים והסקה', '10 דק׳ קטע + שאלות פרט והסקה. מאז 19.12: פרט 6/12, הסקה 5/10', 'english', 'rDetail,rInfer'],
    ['en-grammar', 'דקדוק באנגלית', '10 דק׳ סט מדף האנגלית: עבר מתמשך והווה מושלם (1/3 בכל אחד מאז 19.12). לא נעשה היום', 'english', 'gPastCont,gPerf'],
    ['en-grammar', 'דקדוק באנגלית', '10 דק׳ סט מדף האנגלית: הווה פשוט ועבר מתמשך (0/6 עד עכשיו). לא נעשה היום', 'english', 'gPastCont,gPres'],
    ['en-grammar', 'דקדוק באנגלית', '10 דק׳ סט מדף האנגלית: זמנים (הווה, עבר מתמשך) ויחסות. היום 4/18 בדקדוק', 'english', 'gPastCont,gPrep,gPres'],
  ];
  for (const [id, title, target, topic, subs] of cases) {
    const d = D.drillFor(row(id, title, target)), l = d ? brain.buildDrill(S, d, '2026-12-28', 'a') : [], hist = g.historyOf(S.attempts), qs = l.map((x) => makeQuestion(g.freshItem(x, hist)));
    const want = new Set(subs.split(',')), on = qs.filter((q) => q.topic === topic && want.has(q.sub)).length;
    ok(d?.topic === topic && [...d.subs].sort().join() === subs && l.length === d.count && d.count >= 5 && d.minutes === 10 && new Set(qs.map((q) => q.id)).size === qs.length && on >= qs.length - (id === 'en-detail' ? 2 : 0), `שורה "${title}" נפתחת כתרגול (${d?.sub}; ${on}/${qs.length} מהסוג)`);
  }
  ok(D.drillFor(row('makeup', 'השלמת מסע', 'מילים, טעויות, תרגול מעורב')) === null && D.drillFor(row('sample-test', 'מבחן דוגמה עץ הדעת', '33 שאלות ברצף')) === null && D.drillFor(row('zzz', 'לישון מוקדם', '')) === null, 'מה שאי אפשר לתרגל נשאר לסימון');
  ok(D.drillFor(row('charts', 'תרשימים', '8 שאלות')).count === 8 && D.drillFor(row('percent', 'אחוזים', '')).topic === 'arithmetic' && D.drillFor(row('en-reading', 'אנגלית: קריאה', '15 דק׳')).subs.length === 4, 'שורות עתידיות: מספר שאלות מפורש, בלי יעד, וקריאה כללית');
}
// ---- מילים קשות יותר בחבילה היומית ----
{
  const S0 = { ...base, diagnosticDone: true, cards: {}, newToday: { d: '2026-12-21', n: 0 } };
  const d0 = brain.wordDeck(S0, '2026-12-21');
  ok(d0.length === 10 && d0.every((w) => w.tier !== 'A') && d0.some((w) => w.tier === 'C'), `מילים חדשות: קשות ונדירות קודם (${d0.map((w) => w.tier).join('')})`);
  const easy = WORDS.find((w) => w.tier === 'A'), weak = WORDS.filter((w) => w.tier === 'A')[1];
  const cards = { [easy.id]: { box: 3, seen: 3, lapses: 0, last: '2026-12-10', due: '2026-12-14' }, [weak.id]: { box: 2, seen: 4, lapses: 2, last: '2026-12-10', due: '2026-12-12' } };
  const d1 = brain.wordDeck({ ...S0, cards }, '2026-12-21');
  ok(!d1.some((w) => w.id === easy.id) && d1.some((w) => w.id === weak.id), 'מילה נפוצה שתמיד ידעת לא חוזרת; מילה שטעית בה כן');
  ok(WORDS.filter((w) => w.tier === 'C').every((c) => WORDS.filter((w) => w.w === c.w).length === 1), 'מילים קשות לא כפולות במאגר');
}
// ---- דחה לתאריך ----
{
  const ski = ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'];
  const S = { ...base, diagnosticDone: true, createdAt: '2026-11-24',
    settings: { ...base.settings, startDate: '2026-11-24', examDate: '2027-01-19', simDates: ['2026-12-18'], offDays: ski, weeklyOff: [6] },
    sessions: [{ id: 'd0', mode: 'diagnostic', complete: true, d: '2026-11-24', t: 1 }] };
  // בלי דחייה: 11.12 יום חופש — אין השלמה
  ok(!brain.catchUp(S, '2026-12-13').weeklyDue, 'שישי של חופש — אין בדיקה בהשלמה');
  const P = { ...S, postpone: { 'weekly|2026-12-11': { task: 'weekly', from: '2026-12-11', to: '2026-12-15', at: 5 } } };
  ok(!brain.planForDay(P, '2026-12-14').tasks.some((t) => t.mode === 'weekly'), 'לפני התאריך — אין בדיקה');
  const p15 = brain.planForDay(P, '2026-12-15');
  ok(p15.tasks[0].id === 'weekly' && p15.tasks[0].makeup === '2026-12-11' && p15.weekly, `ביום שנקבע — בדיקה שבועית (${p15.tasks.map((t) => t.id)})`);
  ok(brain.planForDay(P, '2026-12-16').tasks[0].id === 'weekly', 'לא נעשתה — ממשיכה למחרת');
  const doneW = { ...P, sessions: [...P.sessions, { id: 'w1', mode: 'weekly', complete: true, d: '2026-12-15', t: 2 }] };
  ok(!brain.planForDay(doneW, '2026-12-16').tasks.some((t) => t.mode === 'weekly'), 'נעשתה — לא חוזרת');
  // תוכנית שמורה של היום (13.12) עם הבדיקה — הדחייה מוציאה אותה ומחזירה תרגול
  const savedPlan = { tasks: [{ id: 'weekly', kind: 'quiz', mode: 'weekly', title: 'בדיקה שבועית (השלמה)', minutes: 30, count: 32, makeup: '2026-12-11', displaced: 18 }, { id: 'words', kind: 'cards', minutes: 4 }], weekly: true, minutes: 34 };
  const P13 = { ...P, daily: { '2026-12-13': { plan: savedPlan, done: {} } } };
  const t13 = brain.planOf(P13, '2026-12-13', '2026-12-13');
  ok(!t13.weekly && !t13.tasks.some((t) => t.mode === 'weekly') && t13.tasks.find((t) => t.id === 'practice')?.minutes === 18, `היום: בלי בדיקה, עם תרגול (${t13.tasks.map((t) => t.id)})`);
  ok(brain.examDay(P13, '2026-12-13', '2026-12-13').kind !== 'weekly', 'בלוח: היום כבר לא יום בדיקה');
  // משימה רגילה: תרגול 14.12 → 16.12
  const G = { ...S, postpone: { 'practice|2026-12-14': { task: 'practice', from: '2026-12-14', to: '2026-12-16', at: 1 } } };
  ok(!brain.planOf(G, '2026-12-14', '2026-12-14').tasks.some((t) => t.id === 'practice'), 'תרגול נדחה — לא ביום המקורי');
  const g16 = brain.planOf(G, '2026-12-16', '2026-12-14');
  ok(g16.tasks.some((t) => t.id === 'practice~2026-12-14' && t.postponedFrom === '2026-12-14') && g16.tasks.some((t) => t.id === 'practice'), 'ביום החדש — גם התרגול שלו וגם זה שנדחה');
  const d14 = { '2026-12-14': { plan: brain.planForDay(G, '2026-12-14', { noCatch: true }), done: {} } };
  const dG = brain.catchUp({ ...G, daily: d14 }, '2026-12-15').debt, dS = brain.catchUp({ ...S, daily: d14 }, '2026-12-15').debt;
  ok(dG < dS, `תרגול שנדחה לא נחשב חוב (${dG} < ${dS})`);
  // דחייה של משימה שכבר נדחתה מעדכנת את אותה רשומה
  const copy = g16.tasks.find((t) => t.id === 'practice~2026-12-14');
  ok(brain.postponeTaskKey(copy) === 'practice' && brain.postponeFrom(copy, '2026-12-16') === '2026-12-14', 'דחייה חוזרת — אותו מפתח');
  ok(brain.postponeFrom(savedPlan.tasks[0], '2026-12-13') === '2026-12-11', 'בדיקה בהשלמה — מפתח לפי יום שישי המקורי');
  // סימולציה
  const SM = { ...S, settings: { ...S.settings, offDays: [] }, postpone: { 'sim|2026-12-18': { task: 'sim', from: '2026-12-18', to: '2026-12-20', at: 1 } } };
  ok(!brain.planOf(SM, '2026-12-18', '2026-12-18').sim && brain.planOf(SM, '2026-12-18', '2026-12-18').tasks.some((t) => t.id === 'practice'), 'סימולציה נדחתה — ביום שלה תרגול');
  ok(!brain.planForDay(SM, '2026-12-19').sim, 'לפני התאריך — לא בהשלמה');
  ok(brain.planForDay(SM, '2026-12-20').sim, 'ביום שנקבע — סימולציה');
  // ביטול (to: null)
  ok(brain.planForDay({ ...P, postpone: { 'weekly|2026-12-11': { task: 'weekly', from: '2026-12-11', to: null, at: 9 } } }, '2026-12-15').tasks[0].id !== 'weekly', 'בוטלה — חוזר להתנהגות הרגילה');
}
{ // תאריך מבחן יחיד: 19.1
  const plain = (x) => x.replace(/[\u2066-\u2069]/g, '');
  const D = { settings: { examDate: '2027-01-19', examDateLast: '2027-01-19' } };
  ok(plain(brain.examCountdown(D, '2026-12-13')) === 'עוד 37 ימים למבחן (19 בינואר)', `countdown: ${brain.examCountdown(D, '2026-12-13')}`);
  ok(brain.examCountdown(D, '2027-01-19') === 'המבחן היום' && brain.examCountdown(D, '2027-01-20') === 'המבחן עבר', 'יום המבחן / אחריו');
}
// ---- חלון המבחן (18–31 בינואר) ----
{
  const W = { settings: { examDate: '2027-01-18', examDateLast: '2027-01-31' } };
  const plain = (x) => x.replace(/[\u2066-\u2069]/g, '');
  ok(plain(brain.fmtWindow(W)) === '18–31 בינואר' && brain.fmtWindow(W).startsWith('\u2066'), `fmtWindow: ${brain.fmtWindow(W)}`);
  ok(plain(brain.examCountdown(W, '2026-11-25')) === 'עוד 54 ימים לחלון המבחן (18–31 בינואר)', `countdown: ${brain.examCountdown(W, '2026-11-25')}`);
  ok(brain.examCountdown(W, '2027-01-23') === 'חלון המבחן פתוח · עד 31 בינואר', 'בתוך החלון');
  ok(brain.examCountdown(W, '2027-02-02') === 'חלון המבחן הסתיים', 'אחרי החלון');
  ok(brain.fmtWindow({ settings: { examDate: '2027-01-23' } }) === '23 בינואר', 'תאריך יחיד');
}

// ---- מדד מוכנות: לא קופץ מכמה שאלות בודדות ----
{
  const r0 = brain.readiness([]);
  ok(Math.abs(r0 - 0.25) < 1e-9, `בלי נתונים = ניחוש (${r0})`);
  const few = Array.from({ length: 3 }, (_, i) => ({ topic: 'vocab', sub: 'tierB', ok: true, ms: 9000, mode: 'daily', d: '2026-11-25' }));
  const sFew = brain.statsFor(few, 'vocab', 'tierB').mastery;
  ok(sFew < 0.45, `3 תשובות נכונות לא נותנות יותר מ־45% (${sFew.toFixed(2)})`);
  const st = brain.strengthOf(few, 'vocab');
  ok(st.covered === 0 && st.strength < 0.35, `נושא עם סוג אחד שתורגל מעט — חוזק נמוך (${st.strength.toFixed(2)})`);
  const many = TOPICS.flatMap((t) => t.subs.flatMap(([sub]) => Array.from({ length: 40 }, () => ({ topic: t.id, sub, ok: true, ms: 5000, mode: 'daily', d: '2026-12-01' }))));
  ok(brain.readiness(many) > 0.85, `הכול נכון בכל הסוגים → מוכנות גבוהה (${brain.readiness(many).toFixed(2)})`);
  ok(brain.readinessConfidence(few).solid === false && brain.readinessConfidence(many).solid === true, 'ביטחון במדד');
}

// ---- רמה מסתגלת ----
{
  const mk = (n, ok, lv, topic = 'series') => Array.from({ length: n }, () => ({ topic, sub: 'add', ok, lv, mode: 'daily', ms: 20000, d: '2026-11-28' }));
  ok(brain.levelFor([], 'series').level === 1, 'מתחילים ברמת המבחן');
  ok(brain.levelFor(mk(8, true, 1), 'series').level === 2, '8 נכונות ברמה 1 → רמה 2');
  ok(brain.levelFor([...mk(8, true, 1), ...mk(8, true, 2)], 'series').level === 3, 'שוב 8 נכונות → רמה 3');
  ok(brain.levelFor([1, 2, 3, 4].flatMap((l) => mk(4, true, l)), 'series').level === 5, '4 נכונות בכל רמה → רמה 5');
  ok(brain.levelFor([1, 2, 3, 4, 5].flatMap((l) => mk(8, true, l)), 'series').level === 5, 'לא מעל 5');
  ok(brain.levelFor([...[1, 2, 3, 4].flatMap((l) => mk(4, true, l)), ...mk(3, false, 5)], 'series').level === 4, 'מרמה 5 יורדים רמה אחת בלבד');
  ok(brain.LEVEL_NAMES.length === 6 && new Set(brain.LEVEL_NAMES).size === 6, 'שם לכל רמה');
  ok(brain.levelFor([...mk(8, true, 1), ...mk(3, false, 2)], 'series').level === 1, '3 טעויות ברצף → יורדים רמה');
  ok(brain.levelFor(mk(20, false, 1), 'series').level === 1, 'לא מתחת לרמת המבחן');
  ok(brain.levelFor(mk(20, true, null), 'series').level === 1, 'שאלות ישנות בלי רמה לא משפיעות');
  ok(brain.levelFor(mk(8, true, 1, 'logic'), 'series').level === 1, 'כל נושא בנפרד');
  const S = { ...base, attempts: mk(8, true, 1) };
  ok(brain.buildDaily(S, '2026-11-29', 18).filter((x) => x.topic === 'series').every((x) => x.lv === 2), 'תרגול יומי בונה שאלות ברמה של הנושא');
  ok(brain.buildWeekly('2026-11-29').every((x) => !x.lv), 'בדיקה שבועית — רמת המבחן');
  const mkT = (n, ok, lv, ms) => Array.from({ length: n }, (_, i) => ({ topic: 'series', sub: 'add', ok, lv, ms, mode: 'daily', d: '2026-12-04', t: i }));
  ok(brain.levelFor(mkT(4, true, 1, 20000), 'series').level === 2 && brain.levelFor(mkT(3, true, 1, 20000), 'series').level === 1, '4 נכונות ברצף → עולים');
  ok(brain.levelFor(mkT(4, true, 1, 90000), 'series').level === 2, '4 נכונות איטיות — עולים, המהירות לא מעכבת');
  const slow = brain.levelFor(mkT(8, true, 1, 80000), 'series');
  ok(slow.level === 2 && slow.slow, 'מדויק אבל איטי מאוד — עולים, עם אזהרת מהירות');
  ok(brain.levelFor(mkT(8, true, 1, 55000), 'series').level === 2, 'מדויק ובזמן סביר (עד פי 1.5) → עולים');
  const back = brain.levelFor([...mkT(5, true, 1, 20000), ...mkT(3, false, 2, 30000), ...mkT(5, true, 1, 20000)], 'series');
  ok(back.level === 2 && back.events.length === 3 && back.events[1].to === 1, 'עולים, נכשלים ויורדים, ומשתפרים וחוזרים למעלה');
  ok(back.events[0].why && back.last.to === 2, 'נשמרת היסטוריית שינויי רמה');
  const nearL = brain.levelFor([...mkT(3, true, 1, 60000), ...mkT(1, false, 1, 30000), ...mkT(1, true, 1, 60000)], 'series');
  ok(nearL.near, 'קרוב לרמה הבאה');
  const hardMiss = brain.statsFor(mk(10, false, 3), 'series').mastery, examMiss = brain.statsFor(mk(10, false, 1), 'series').mastery;
  ok(hardMiss > examMiss, 'טעות ברמה גבוהה שוקלת פחות');
}

// ---- השלמת ימים קודמים ----
{
  const S = { ...base, diagnosticDone: true, settings: { ...base.settings, startDate: '2026-11-24', weeklyOff: [6], offDays: [], onDays: [], excusedDays: [] },
    sessions: [{ mode: 'diagnostic', complete: true, d: '2026-11-24', items: [] }], attempts: [{ topic: 'vocab', sub: 'tierA', ok: true, d: '2026-11-24', mode: 'diagnostic', ms: 5000 }], daily: {} };
  const thu = '2026-11-26';
  S.daily[thu] = { plan: brain.planForDay(S, thu, { noCatch: true }), done: {} };
  const list = brain.makeupDays(S, '2026-11-28');
  const th = list.find((m) => m.day === thu);
  ok(!!th && th.left.some((t) => t.id === 'practice'), 'יום חמישי שלא הושלם מופיע להשלמה');
  ok(!list.some((m) => m.day === '2026-11-28'), 'היום עצמו לא ברשימה');
  ok(!list.some((m) => m.day === '2026-11-24'), 'יום האבחון לא ברשימה');
  ok(list.every((m) => m.left.every((t) => t.kind !== 'sim' && t.mode !== 'weekly')), 'בלי בדיקה שבועית/סימולציה (יש להן השלמה משלהן)');
  const debtBefore = brain.catchUp(S, '2026-11-28').debt;
  const S2 = { ...S, daily: { ...S.daily, [thu]: { ...S.daily[thu], done: Object.fromEntries(th.left.map((t) => [t.id, true])) } } };
  ok(!brain.makeupDays(S2, '2026-11-28').some((m) => m.day === thu), 'אחרי ההשלמה — היום יורד מהרשימה');
  ok(brain.catchUp(S2, '2026-11-28').debt < debtBefore, `החוב יורד (${debtBefore} → ${brain.catchUp(S2, '2026-11-28').debt})`);
  ok(!brain.makeupDays(S, '2026-12-10').some((m) => m.day === thu), 'רק שבוע אחורה');
}

// ---- דוח מצב ----
{
  const S0 = { ...base, attempts: [{ topic: 'logic', sub: 'order', ok: false, ms: 90000, mode: 'weekly', d: '2026-11-26' }, { topic: 'vocab', sub: 'tierB', ok: true, ms: 8000, mode: 'daily', d: '2026-11-26' }],
    sessions: [{ mode: 'weekly', complete: true, d: '2026-11-26', n: 2, correct: 1, durationMs: 600000, items: [{ topic: 'logic', ok: false }, { topic: 'vocab', ok: true }] }],
    errors: { q1: { topic: 'logic', reason: 'time' } } };
  const rep = brain.statusReport(S0, '2026-11-27');
  ok(/דוח מצב/.test(rep) && /שאלות היגיון/.test(rep) && /בדיקה שבועית: 1\/2/.test(rep) && /לחץ זמן 1/.test(rep) && !/NaN|undefined/.test(rep), 'דוח מצב תקין');
}

// ---- סימולציה של 70 ימי שימוש ----
const { makeRng } = await imp('gen/rng.js');
const time = await imp('engine/time.js');
{
  const rng = makeRng(99);
  let S = { ...base, attempts: [], diagnosticDone: false };
  let day = '2026-11-23';
  let bad = 0;
  for (let k = 0; k < 70; k++) {
    const plan = brain.planForDay(S, day);
    const mins = plan.tasks.reduce((a, t) => a + (t.minutes || 0), 0);
    if (!plan.off && (mins < 5 || mins > 200 || plan.tasks.some((t) => !t.title || !Number.isFinite(t.minutes)))) bad++;
    let items = [];
    for (const t of plan.tasks) {
      if (t.kind !== 'quiz') continue;
      items = t.mode === 'daily' ? brain.buildDaily(S, day, t.count) : t.mode === 'diagnostic' ? brain.buildDiagnostic() : t.mode === 'weekly' ? brain.buildWeekly(day) : brain.buildErrors(S, t.count);
      const skill = Math.min(0.92, 0.3 + k * 0.01);
      for (const it of items) {
        const q = makeQuestion(it);
        S.attempts.push({ t: Date.now() + k * 1000, d: day, topic: it.topic, sub: q.sub, seed: it.seed, ok: rng.next() < skill, ms: 20000 + rng.int(0, 60000), mode: t.mode });
      }
      if (t.mode === 'diagnostic') { S.diagnosticDone = true; S.startReadiness = brain.readiness(S.attempts); }
    }
    const r = brain.readiness(S.attempts);
    const p = brain.pace(S, day);
    const txt = brain.decisions(S, day).map((d) => d.text).join(' ');
    if (!(r >= 0 && r <= 1) || !Number.isFinite(p.expected) || /NaN|undefined|Infinity/.test(txt + JSON.stringify(plan))) bad++;
    day = time.addDays(day, 1);
  }
  ok(bad === 0, `70 ימי שימוש בלי ערכים שבורים (${bad})`);
  ok(brain.readiness(S.attempts) > 0.5, `המוכנות עולה עם שיפור (${brain.readiness(S.attempts).toFixed(2)})`);
}
ok(brain.dailyMinutes({ ...base, attempts: [{ topic: 'vocab', ok: false, ms: 1, d: '2026-11-23' }], startReadiness: 0.6 }, '2026-11-25') === 30, 'שבוע ראשון בלי תוספת זמן');

// ---- תאריך התחלה ----
ok(brain.planForDay({ ...base, settings: { ...base.settings, startDate: '2026-11-24' } }, '2026-11-23').notStarted, 'לפני תאריך ההתחלה — אין משימות');
ok(!brain.planForDay({ ...base, settings: { ...base.settings, startDate: '2026-11-24' } }, '2026-11-24').notStarted, 'ביום ההתחלה — יש משימות');

// ---- השלמות ----
{
  const S0 = { ...base, diagnosticDone: true, settings: { ...base.settings, startDate: '2026-11-24' },
    sessions: [{ id: 'd', mode: 'diagnostic', complete: true, d: '2026-11-24', t: 1 }], attempts: [{ topic: 'vocab', sub: 'tierA', ok: true, ms: 9000, d: '2026-11-24' }] };
  // 25.11 נפתח ותורגל; 26.11 נפתח ולא תורגל; 29.11 (ראשון) — לא נפתח בכלל
  const mk = (d, done, extra = 0) => ({ plan: { tasks: [{ id: 'practice', minutes: 18 + extra, ...(extra ? { extra } : {}) }] }, done: done ? { practice: true } : {} });
  const S1 = { ...S0, daily: { '2026-11-25': mk('2026-11-25', true), '2026-11-26': mk('2026-11-26', false) } };
  const c1 = brain.catchUp(S1, '2026-11-27');
  ok(c1.debt === 18, `חוב אחרי יום שפוספס (${c1.debt})`);
  const S1w = { ...S1, sessions: [...S1.sessions, { id: 'w0', mode: 'weekly', complete: true, d: '2026-11-27', t: 2 }] };
  const p2 = brain.planForDay(S1w, '2026-11-28');
  const pr = p2.tasks.find((t) => t.id === 'practice');
  ok(pr && pr.extra === 15 && /השלמה/.test(pr.sub), `השלמה נכנסת לתרגול (${pr && pr.extra})`);
  ok(p2.minutes <= 45, `תקרת יום (${p2.minutes})`);
  // אחרי שעשה את התרגול עם התוספת — החוב יורד
  const S2 = { ...S1w, daily: { ...S1.daily, '2026-11-28': mk('2026-11-28', true, 15) } };
  ok(brain.catchUp(S2, '2026-11-29').debt === 3, `החוב יורד אחרי השלמה (${brain.catchUp(S2, '2026-11-29').debt})`);
  // בדיקה שבועית שפוספסה ביום שישי 27.11 → נכנסת ב-28.11
  const pw = brain.planForDay(S1, '2026-11-28');
  ok(pw.tasks[0].id === 'weekly' && pw.tasks[0].makeup === '2026-11-27', 'בדיקה שבועית שפוספסה עוברת ליום הבא');
  const S3 = { ...S1, sessions: [...S1.sessions, { id: 'w', mode: 'weekly', complete: true, d: '2026-11-27', t: 2 }] };
  ok(brain.planForDay(S3, '2026-11-28').tasks[0].id !== 'weekly', 'בדיקה שנעשתה לא חוזרת');
  // הבדיקה שעברה לשבת תפסה את התרגול — הדקות נכנסות לחוב מיום ראשון
  const pw2 = brain.planForDay(S1, '2026-11-28');
  ok(pw2.tasks[0].displaced >= 10, `דקות התרגול שנדחקו נרשמות (${pw2.tasks[0].displaced})`);
  const S6 = { ...S1, daily: { ...S1.daily, '2026-11-28': { plan: pw2, done: { weekly: true } } },
    sessions: [...S1.sessions, { id: 'w1', mode: 'weekly', complete: true, d: '2026-11-28', t: 3 }] };
  const c6 = brain.catchUp(S6, '2026-11-29');
  ok(c6.debt === 18 + pw2.tasks[0].displaced, `החוב כולל את התרגול שנדחק (${c6.debt})`);
  ok(!c6.weeklyDue, 'הבדיקה לא חוזרת אחרי שנעשתה');
  const p29 = brain.planForDay(S6, '2026-11-29').tasks.find((t) => t.id === 'practice');
  ok(p29 && p29.extra > 0, `ביום ראשון יש השלמה (${p29 && p29.extra})`);
  // סימולציה שפוספסה ב-18.12 (שישי) → שבת 19.12
  const S4 = { ...S0, daily: {} };
  ok(brain.planForDay(S4, '2026-12-19').tasks[0].makeup === '2026-12-18', 'סימולציה שפוספסה עוברת לשבת');
  // יום חופש לא נחשב כפספוס
  const S5 = { ...S1, settings: { ...S1.settings, offDays: ['2026-11-26'] } };
  ok(brain.catchUp(S5, '2026-11-27').debt === 0, 'יום חופש לא יוצר חוב');
  ok(brain.decisions(S1, '2026-11-27').some((d) => /פוספסו/.test(d.text)), 'ההחלטות מסבירות את ההשלמה');
}

// ---- יום חופש קבוע (שבת) ----
{
  const W = { ...base, diagnosticDone: true, settings: { ...base.settings, startDate: '2026-11-24', weeklyOff: [6], onDays: [] },
    sessions: [{ id: 'd', mode: 'diagnostic', complete: true, d: '2026-11-24', t: 1 }], attempts: [{ topic: 'vocab', ok: true, ms: 9000, d: '2026-11-24' }] };
  ok(brain.planForDay(W, '2026-11-28').off, 'שבת = חופש');
  ok(!brain.planForDay({ ...W, settings: { ...W.settings, onDays: ['2026-11-28'] } }, '2026-11-28').off, 'בכל זאת להתאמן בשבת');
  ok(brain.catchUp(W, '2026-11-30').debt === brain.catchUp({ ...W, daily: {} }, '2026-11-30').debt, 'ok');
  const c = brain.catchUp(W, '2026-11-29');
  ok(!c.weeklyDue || c.weeklyDue === '2026-11-27', 'בדיקה שבועית שפוספסה בשישי לא נופלת על שבת');
  ok(brain.planForDay(W, '2026-11-28').tasks.length === 0, 'אין משימות בשבת');
  ok(brain.planForDay(W, '2026-11-29').tasks[0].id === 'weekly', 'בדיקה שפוספסה בשישי עוברת לראשון (שבת חופש)');
  // סטטוס יום ללוח
  const D = { ...W, daily: { '2026-11-25': { plan: { tasks: [{ id: 'a', minutes: 5 }, { id: 'b', minutes: 20 }] }, done: { a: true, b: true } },
    '2026-11-26': { plan: { tasks: [{ id: 'a', minutes: 5 }, { id: 'b', minutes: 20 }] }, done: { a: true } } } };
  ok(brain.examDay(D, '2026-11-25', '2026-11-30').status === 'done', 'לוח: יום שהושלם');
  ok(brain.examDay(D, '2026-11-26', '2026-11-30').status === 'partial', 'לוח: יום חלקי');
  ok(brain.examDay(D, '2026-11-27', '2026-11-30').status === 'missed', 'לוח: יום שלא נפתח');
  ok(brain.examDay(D, '2026-11-28', '2026-11-30').status === 'off', 'לוח: שבת חופש');
  ok(brain.examDay(D, '2026-11-23', '2026-11-30').status === 'none', 'לוח: לפני ההתחלה');
  ok(brain.examDay(D, '2026-12-18', '2026-11-30').kind === 'sim', 'לוח: יום סימולציה עתידי');
  const ms = brain.examMonthStats(D, ['2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'], '2026-11-30');
  ok(ms.due === 5 && ms.done === 1, `סיכום חודשי ${ms.done}/${ms.due}`);
}

// ---- יום מוצדק: לא פספוס בלוח, אבל החומר מתפזר ----
{
  const E = { ...base, diagnosticDone: true, settings: { ...base.settings, startDate: '2026-11-24', weeklyOff: [6], excusedDays: ['2026-11-26'] },
    sessions: [{ id: 'd', mode: 'diagnostic', complete: true, d: '2026-11-24', t: 1 }], attempts: [{ topic: 'vocab', ok: true, ms: 9000, d: '2026-11-24' }],
    daily: { '2026-11-26': { plan: { tasks: [{ id: 'practice', minutes: 18 }] }, done: {} } } };
  ok(brain.examDay(E, '2026-11-26', '2026-11-27').status === 'excused', 'לוח: יום מוצדק');
  const noEx = { ...E, settings: { ...E.settings, excusedDays: [] } };
  ok(brain.catchUp(E, '2026-11-27').debt === brain.catchUp(noEx, '2026-11-27').debt && brain.catchUp(E, '2026-11-27').debt >= 18, `יום מוצדק עדיין מתפזר (${brain.catchUp(E, '2026-11-27').debt})`);
  const ms = brain.examMonthStats(E, ['2026-11-25', '2026-11-26'], '2026-11-27');
  ok(ms.due === 1, `יום מוצדק לא נספר בסיכום (${ms.due})`);
  ok(!brain.planForDay(E, '2026-11-26').off, 'יום מוצדק הוא לא יום חופש — המשימות נשארות');
}

// ---- תרשימים: בכל שאלה חדשה כל ערך יושב על קו ממוספר; שאלות שמורות לא משתנות ----
{
  const { freshItem, readableChart } = await imp('gen/index.js');
  let bad = 0, moved = 0, subs = 0, wrong = 0, n = 0;
  for (const lv of [undefined, 1, 2, 3]) for (const sub of [null, 'read', 'compare', 'change']) for (let s = 1; s <= 600; s++) {
    const raw = { topic: 'charts', sub, seed: Math.imul(s, 104729) >>> 0, lv };
    const it = freshItem(raw), q = makeQuestion(it), before = makeQuestion(raw); n++;
    if (it.seed !== raw.seed) moved++;
    if (!readableChart(q.chart)) bad++;
    if (q.sub !== before.sub) subs++;
    if (makeQuestion({ ...it, sub: q.sub, qid: q.id }).id !== q.id || new Set(q.options).size !== 4) wrong++;
    if (q.sub === 'change' && (lv || 1) === 1) {
      const v = q.chart.values, L = q.chart.labels;
      const i = L.findIndex((l, k) => k < L.length - 1 && q.prompt.includes(`מ־${l} ל־${L[k + 1]}?`));
      if (i < 0 || Number(q.options[q.answer].replace('%', '')) !== ((v[i + 1] - v[i]) / v[i]) * 100) wrong++;
    }
  }
  ok(bad === 0, `תרשים חדש עם ערך שאי אפשר לקרוא: ${bad}/${n}`);
  ok(moved > 0, 'הסינון באמת פועל');
  ok(subs === 0, `תת־הנושא השתנה: ${subs}`);
  ok(wrong === 0, `תשובה שגויה או שחזור שונה: ${wrong}`);
  // ארבע השאלות השבורות שנמצאו ב־18.12: נשארות כמו שהיו במחברת, אבל לא נבחרות שוב
  for (const seed of [109555984, 143111222, 310887412, 61342695]) {
    const old = { topic: 'charts', sub: 'change', seed, qid: `charts:change:${seed}::v4:L1` };
    ok(freshItem(old) === old && !readableChart(makeQuestion(old).chart), `שאלה שמורה ${seed} לא משתנה`);
    ok(freshItem({ topic: 'charts', sub: 'change', seed }).seed !== seed, `שאלה ${seed} לא נבחרת שוב`);
  }
}


// ============================================================================
//  9 התיקונים (25.12) ובדיקת הבנק
// ============================================================================
{
  const { goldenHash, goldenG5, goldenG6 } = await import('./lib/golden.mjs');
  const W5 = await imp('engine/words.js'), srs5 = await imp('engine/srs.js'), en5 = await imp('engine/english.js'), er = await imp('engine/errors.js'), g5 = await imp('gen/index.js');
  const { mergeExam: mg } = await imp('engine/merge.js');
  const { SPECIAL, lessonFor } = await imp('data/lessons.js');
  const { expandFor } = await imp('data/expand.js');

  // ---- שאלות שמורות: כל הגרסאות הקודמות נבנות בדיוק כמו לפני ההרחבה ----
  const gold = { vocab: 'd48f678e3d34a3b6', analogies: 'd8ba3fcdbe2e10a3', series: '77d66d5cd274e0ff', arithmetic: '1eb0bd239c4d7511', figures: '0444dbf95d42d9ce', logic: '61ac8db4a1d28b42', technical: '35098b72a3168147', charts: '5e428ec5bf719d1d' };
  const now5 = goldenHash(makeQuestion, TOPICS);
  for (const k of Object.keys(gold)) ok(now5[k] === gold[k], `שאלות ישנות ב־${k} לא השתנו`);

  ok(goldenG6(makeQuestion, TOPICS, WORDS.filter((w) => w.tier !== 'E').map((w) => w.id)) === '80a7e8f11c77bb61', 'שאלות ממהדורה 6 (ה־APK הקודם) לא השתנו');
  ok(goldenG5(makeQuestion, TOPICS) === '69bafbc5fa6d4d9a', 'שאלות ממהדורה 5 (ה־APK הקודם) לא השתנו');

  // ---- שאלה חדשה: נבנית מחדש זהה, ולא חוזרת ----
  for (const t of TOPICS) {
    const hist = g5.historyOf([]), seen = new Set(); let diff = 0, rep = 0;
    for (let k = 1; k <= 120; k++) {
      const it = g5.freshItem({ topic: t.id, sub: null, seed: k * 7777, lv: 1 + (k % 3) }, hist), q = makeQuestion(it);
      const b = makeQuestion({ topic: t.id, sub: q.sub, seed: it.seed, ref: q.ref, qid: q.id });
      if (JSON.stringify(b) !== JSON.stringify(q)) diff++;
      const sg = g5.signature(q); if (seen.has(sg)) rep++; seen.add(sg);
    }
    ok(diff === 0, `שאלה חדשה ב־${t.id} נבנית מחדש זהה (${diff})`);
    ok(rep === 0, `120 שאלות ב־${t.id} בלי אף חזרה (${rep})`);
  }
  ok(g5.freshItem({ topic: 'figures', sub: 'xor', seed: 5, qid: 'figures:xor:5::v4:L1' }).ref === undefined, 'שאלה שמורה (qid) לא משתנה');
  {
    // ביטול/חיבור: אין שתי אפשרויות זהות ואין שתי תשובות נכונות
    let bad = 0;
    for (const sub of ['xor', 'union']) for (const lv of [1, 2, 3]) for (let k = 1; k <= 300; k++) {
      const q = makeQuestion(g5.freshItem({ topic: 'figures', sub, seed: k * 991, lv }));
      if (new Set(q.options.map((o) => JSON.stringify(o.s))).size !== 4 || q.options.some((o) => 'a' in o)) bad++;
    }
    ok(bad === 0, `צורות בלי אפשרויות "תאומות" (${bad})`);
  }

  // ---- 1. מילים ----
  const S0 = { settings: { weeklyOff: [6], offDays: [], onDays: [], simDates: ['2027-01-01', '2027-01-15'], examDate: '2027-01-19', startDate: '2026-11-24' }, createdAt: '2026-11-24', diagnosticDone: true,
    sessions: [{ id: 'd', mode: 'diagnostic', d: '2026-11-24', complete: true, t: 1, items: [] }], attempts: [{ t: 1, d: '2026-11-24', topic: 'vocab', sub: 'tierA', seed: 1, ok: true, ms: 1 }], cards: {}, lessons: {}, errors: {}, errorsGone: {}, daily: {} };
  const he = WORDS.filter((w) => w.tier !== 'E');
  let S = { ...S0, cards: Object.fromEntries(he.slice(0, 115).map((w, i) => [w.id, { box: 1 + (i % 5), seen: 3, lapses: 0, last: '2026-12-20', due: '2026-12-26' }])) };
  const before = JSON.stringify(S.cards);
  const total = he.length - 115;
  ok(W5.sortInfo(S, '2026-12-24') === null, 'אין מיון לפני 25.12');
  const q25 = W5.sortInfo(S, '2026-12-25').quota;
  ok(q25 === Math.ceil(total / 3), `מיון: כשליש ביום בשלושת ימי הלימוד (${q25})`);
  for (const day of ['2026-12-25', '2026-12-27', '2026-12-28']) {
    const info = W5.sortInfo(S, day);
    info.words.forEach((id, i) => { S = { ...S, cards: { ...S.cards, [id]: W5.sortedCard(S, id, i % 3 !== 0, day) } }; });
    ok(W5.sortInfo(S, day).remaining === 0, `המיון של ${day} נסגר אחרי המכסה`);
  }
  ok(W5.unseenWords(S).length === 0, 'אחרי 28.12 כל מילה נראתה');
  ok(JSON.stringify(Object.fromEntries(Object.keys(JSON.parse(before)).map((k) => [k, S.cards[k]]))) === before, 'המיון לא נגע באף כרטיס קיים');
  const K = Object.values(S.cards).find((c) => c.sort === 'k'), Un = Object.values(S.cards).find((c) => c.sort === 'u');
  ok(K.box === 3 && K.due >= '2026-12-29' && K.due <= '2027-01-17', 'ידע ← קופסה 3, אישור לפני המבחן');
  ok(Un.box === 1 && W5.isPending(Un), 'לא ידע ← קופסה 1, ממתין ללימוד');
  ok(srs5.review(K, true, '2027-01-05').due > '2027-01-19', 'אישור אחד מספיק');
  ok(srs5.review(K, false, '2027-01-05').box === 1, 'נכשל באישור — חוזר ללימוד');
  ok(srs5.review(Un, true, '2026-12-29').intro === '2026-12-29' && srs5.review(Un, true, '2026-12-29').sort === 'u', 'לימוד ראשון נרשם, ושדות קיימים נשמרים');
  const n29 = W5.newQuota(S, '2026-12-29');
  ok(n29.total >= 18 && n29.left >= 18, `15–20 חדשות ביום ומעלה כשיש צבירה (${n29.total})`);
  const nMiss = W5.newQuota(S, '2026-12-30').total;
  ok(nMiss >= n29.total + 15 || nMiss === 45, `מכסה שלא נוצלה עוברת הלאה (${n29.total} → ${nMiss})`);
  ok(W5.planDeck(S, '2026-12-29').length > 30, `אין תקרת 30 (${W5.planDeck(S, '2026-12-29').length})`);
  ok(new Set(W5.planDeck(S, '2027-01-05').map((w) => w.id)).size === W5.planDeck(S, '2027-01-05').length, 'אין מילה כפולה בחבילה');
  ok(brain.wordDeck({ ...S0, newToday: null }, '2026-12-01').length === 10, 'לפני 25.12 החבילה כמו שהייתה');

  // ---- 2. כרטיסיות של ימים קודמים ----
  const wt = { id: 'words', kind: 'cards', minutes: 8 }, pr = { id: 'practice', kind: 'quiz', minutes: 20 };
  const D = { ...S0, daily: { '2026-12-28': { plan: { tasks: [wt, pr] }, done: { practice: true } }, '2026-12-29': { plan: { tasks: [wt, pr] }, done: {} }, '2026-12-30': { plan: { tasks: [wt] }, done: {} } } };
  ok(brain.openOldPacks(D, '2026-12-30') === 2, 'שני ימים מחכים לחבילה');
  ok(!brain.makeupDays(D, '2026-12-30').some((m) => m.left.some((t) => t.id === 'words')), 'אין השלמת כרטיסיות נפרדת');
  const D2 = brain.closeOldPacks(D, 'words', '2026-12-30');
  ok(D2.daily['2026-12-28'].done.words && D2.daily['2026-12-29'].done.words && D2.daily['2026-12-28'].done.practice && !D2.daily['2026-12-29'].done.practice, 'החבילה של היום סוגרת רק כרטיסיות');
  ok(brain.closeOldPacks(D, 'practice', '2026-12-30') === D, 'משימה אחרת לא סוגרת כלום');

  // ---- 3. מונים ----
  const st5 = srs5.wordStats(he, S.cards, '2026-12-29');
  ok(st5.known + st5.learning + st5.fresh === st5.total && st5.fresh === 0, 'יודע + בלימוד + לא נראו = הכול');

  // ---- 4. חוב ----
  const missedDays = Object.fromEntries(['2026-12-02', '2026-12-03', '2026-12-20', '2026-12-21', '2026-12-22'].map((d) => [d, { plan: { tasks: [{ id: 'practice', minutes: 20 }] }, done: {} }]));
  const all = {}; for (let d = '2026-11-25'; d < '2026-12-27'; d = brain.addDays(d, 1)) all[d] = missedDays[d] || { plan: { tasks: [{ id: 'practice', minutes: 20 }] }, done: { practice: true } };
  const H = { ...S0, daily: all, sessions: [...S0.sessions, { id: 'w', mode: 'weekly', d: '2026-12-25', complete: true, t: 3, items: [] }] };
  ok(brain.catchUp(H, '2026-12-27').debt === 100, `חוב ישן לא נמחק אחרי 14 יום (${brain.catchUp(H, '2026-12-27').debt})`);
  const p27 = brain.planForDay(H, '2026-12-27'), pr27 = p27.tasks.find((t) => t.id === 'practice');
  ok(pr27.extra === 25 && p27.tasks[0].id === 'practice', `25 דקות השלמה ביום, והתרגול ראשון (${pr27.extra})`);
  const di = brain.debtInfo({ ...H, daily: { ...H.daily, '2026-12-27': { plan: p27, done: {} } } }, '2026-12-27');
  ok(di.debt === 100 && di.today === 25 && di.days === 4, `החוב מוצג (${JSON.stringify(di)})`);
  ok(brain.debtInfo({ ...H, daily: { ...H.daily, '2026-12-27': { plan: p27, done: { practice: true } } } }, '2026-12-27').debt === 75, 'החוב יורד אחרי התרגול');
  ok(p27.minutes === p27.tasks.reduce((a, t) => a + t.minutes, 0), 'סך הדקות = סכום המשימות');

  // ---- 5. יחס וביטול ----
  const bt = p27.tasks.find((t) => t.id === 'boost');
  ok(bt && bt.count === 10 && p27.tasks.some((t) => t.id === 'lesson-ratio'), 'חיזוק: 6 יחס + 4 ביטול, ושיעור יחס');
  const bi = brain.buildBoost(H, '2026-12-27');
  ok(bi.filter((x) => x.sub === 'ratio').length === 6 && bi.filter((x) => x.sub === 'xor').length === 4 && bi.every((x) => x.lv === 1), 'הרכב החיזוק, ברמת המבחן');
  const att = (sub, topic, n, okN, d, mode = 'boost') => Array.from({ length: n }, (_, i) => ({ t: i + 5, d, mode, topic, sub, seed: i, lv: 1, ok: i < okN, ms: 1 }));
  const B2 = { ...H, attempts: [...H.attempts, ...att('ratio', 'arithmetic', 12, 9, '2026-12-28')] };
  ok(brain.boostTask(B2, '2026-12-29').count === 4, 'אחרי 70% ביחס נשאר רק ביטול');
  ok(brain.boostTask({ ...B2, attempts: [...B2.attempts, ...att('xor', 'figures', 14, 10, '2026-12-28')] }, '2026-12-29') === null, 'אחרי 70% בשניהם אין חיזוק');
  ok(brain.boostTask({ ...H, attempts: [...H.attempts, ...att('ratio', 'arithmetic', 20, 20, '2026-12-28', 'errors')] }, '2026-12-29').count === 10, 'חזרה על טעויות לא נחשבת');
  ok(LESSONS.ratio.length >= 8 && LESSONS.ratio.every((x) => x.title && (x.body || x.steps || x.check)) && SPECIAL.ratio.sub === 'ratio' && lessonFor({ topic: 'arithmetic', sub: 'ratio' }) === 'ratio', 'שיעור יחס שלם');
  for (let k = 1; k <= 80; k++) { const e = expandFor(makeQuestion(g5.freshItem({ topic: 'arithmetic', sub: 'ratio', seed: k * 31, lv: 1 + (k % 2) }))); if (!e?.rule || !e.method) { ok(false, 'הסבר מורחב ליחס'); break; } }

  // ---- 6. טעויות ----
  const E0 = { topic: 'arithmetic', sub: 'ratio', seed: 5, ref: null, chosen: 1, at: '2026-12-20', reason: 'rule', streak: 0, ts: 1 };
  const qid0 = 'arithmetic:ratio:5::v4:L2';
  const v1 = brain.buildErrors({ errors: { [qid0]: E0 } }, 8, '2026-12-27')[0], v2 = brain.buildErrors({ errors: { [qid0]: E0 } }, 8, '2026-12-28')[0];
  ok(v1.sub === 'ratio' && v1.lv === 2 && v1.seed !== 5 && v1.seed !== v2.seed && !v1.qid && v1.errOf === qid0, 'שאלה חדשה מאותו סוג ואותה רמה');
  const e1 = er.errorAfter(E0, true, '2026-12-27', 2);
  ok(e1.okDays.length === 1 && e1.reason === 'rule', 'נכון פעם אחת — נשארת');
  ok(er.errorAfter(e1, true, '2026-12-27', 3)?.okDays.length === 1, 'נכון שוב באותו יום — לא נסגרת');
  ok(er.errorAfter(e1, true, '2026-12-28', 4) === null, 'נכון ביום אחר — נסגרת');
  ok(er.errorAfter(e1, false, '2026-12-28', 4).okDays.length === 0, 'טעות מאפסת');
  ok(er.errorAfter({ ...E0, streak: 1, at: '2026-12-25' }, true, '2026-12-27', 5) === null, 'טעות ישנה עם תשובה נכונה אחת שומרת עליה');
  ok(brain.buildErrors({ errors: { [qid0]: e1 } }, 8, '2026-12-27').length === 0, 'מה שענית נכון היום לא חוזר היום');
  const wid = he[3].id;
  ok(brain.buildErrors({ errors: { x: { topic: 'vocab', sub: 'tierA', seed: 9, ref: wid, at: '2026-12-20' } } }, 8, '2026-12-27')[0].ref === wid, 'במילה חוזרים על אותה מילה');
  ok(brain.buildErrors({ errors: { x: { topic: 'vocab', sub: 'tierA', seed: 9, ref: `${wid}~`, at: '2026-12-20' } } }, 8, '2026-12-27')[0].ref === wid, 'גם כשהטעות הייתה ברמה גבוהה');
  const m5 = mg({ ...S0, errors: { [qid0]: e1 }, cards: { a: K } }, { ...S0, errors: { [qid0]: E0 }, cards: { a: Un } });
  ok(m5.errors[qid0].okDays.length === 1 && m5.cards.a.sort, 'השדות החדשים שורדים סנכרון');

  // ---- 8. אנגלית ----
  ok(en5.englishTasks(S0, '2026-12-25')[0].id === 'endiag', 'אבחון אנגלית ב־25.12');
  const dg = en5.buildEnDiagnostic();
  const diagWith = (r) => ({ ...S0, sessions: [...S0.sessions, { id: 'e', mode: 'endiag', d: '2026-12-25', t: 2, complete: true, items: dg.map((x, i) => ({ sub: x.sub, ok: i / dg.length < r, ms: 9000 })) }] });
  ok(dg.length === 24 && dg.every((x) => makeQuestion(x).options.length === 4), 'האבחון: 24 שאלות תקינות');
  const hi = en5.englishTasks(diagWith(0.9), '2026-12-27'), lo = en5.englishTasks(diagWith(0.3), '2026-12-27');
  ok(hi[0].minutes + hi[1].minutes === 10 && lo.reduce((a, x) => a + x.minutes, 0) >= 20 && lo.length === 3, '10 דקות ביום, ומעל 20 בתוכנית המלאה');
  ok(en5.buildEnDaily(diagWith(0.9), '2026-12-27').length === 9 && en5.buildEnDaily(diagWith(0.3), '2026-12-27').length === 14, '9 / 14 שאלות');
  { // 23 ימים עד המבחן בלי לחזור על קטע קריאה
    let st = diagWith(0.3); const pids = []; let rep = 0; const refs = new Set();
    for (let d = '2026-12-27'; d < '2027-01-19'; d = brain.addDays(d, 1)) { const list = en5.buildEnDaily(st, d); const p = list.find((x) => /^p/.test(x.ref)).ref.split('.')[0]; pids.push(p); list.forEach((x) => { if (refs.has(x.ref)) rep++; refs.add(x.ref); });
      st = { ...st, attempts: [...st.attempts, ...list.map((x, i) => ({ t: i, d, mode: 'english', topic: 'english', sub: x.sub, ref: x.ref, lv: x.lv, ok: i % 3 !== 0, ms: 9000 }))] }; }
    ok(new Set(pids).size === pids.length, `כל יום קטע קריאה חדש (${pids.length} ימים)`);
    ok(rep <= 6, `23 ימי אנגלית בקצב גבוה, כמעט בלי חזרות (${rep} מתוך ${refs.size + rep})`);
  }

  // ---- 9. מילים קשות בשאלות ----
  const cNow = Array.from({ length: 400 }, (_, i) => makeQuestion(g5.freshItem({ topic: 'vocab', sub: null, seed: i * 37 + 1, lv: 2 })).sub).filter((x) => x === 'tierC').length;
  ok(cNow > 40 && cNow < 140, `מילים קשות מופיעות בתרגול (${cNow}/400)`);
  ok(Math.abs(brain.strengthOf(S0.attempts, 'vocab').subsTotal - 3) < 1e-9, 'סוג חדש לא מוריד את המוכנות');

  // ---- משימת המיון ----
  const Sx = { ...S0, cards: JSON.parse(before) }, base = { tasks: [{ id: 'weekly', minutes: 36 }, { id: 'words', minutes: 9 }, { id: 'endiag', minutes: 15 }], minutes: 60, weekly: true };
  const w1 = brain.withSort(Sx, '2026-12-25', base, '2026-12-25');
  ok(w1.tasks[1].id === 'wsort' && w1.minutes > 60 && base.tasks.length === 3, 'המיון נוסף גם לתוכנית שכבר נשמרה היום, בלי לשנות אותה');
  ok(brain.withSort(Sx, '2026-12-25', base, '2026-12-27') === base, 'יום קודם בלי מיון לא נחשב כפספוס');
  ok(brain.withSort(Sx, '2027-01-01', { tasks: [{ id: 'sim' }], sim: true }, '2027-01-01').tasks.length === 1, 'ביום סימולציה אין מיון');
}


// ============================================================================
//  מהדורה 6: כמות, רמות, ובלי חזרות
// ============================================================================
{
  const g6 = await imp('gen/index.js'), { PAIR_GROUPS_6 } = await imp('data/analogyPairs.js'), { EN_POOL } = await imp('gen/english.js'), { ANALOGIES: AN } = await imp('data/analogies.js'), { TECH_CONCEPTS: TC } = await imp('data/technical.js');
  // ---- לפחות 150 שאלות שונות לכל סוג בכל רמה ----
  for (const t of TOPICS) for (const [sub] of t.subs) for (const lv of [1, 2, 3, 4, 5]) {
    const S = new Set(); for (let i = 1; i <= 6000 && S.size < 150; i++) S.add(g6.signature(makeQuestion(g6.freshItem({ topic: t.id, sub, seed: (i * 2654435761 + lv) >>> 0, lv }))));
    ok(S.size >= 150, `${t.id}/${sub} רמה ${lv}: ${S.size} שאלות שונות`);
  }
  const stems = {}; Object.values(PAIR_GROUPS_6).forEach((x) => { stems[x.sub] = (stems[x.sub] || 0) + x.pairs.length; }); AN.forEach((a) => { stems[a.sub]++; });
  ok(Object.values(stems).every((n) => n >= 40) && Object.values(stems).reduce((a, b) => a + b, 0) >= 400, `אנלוגיות: לפחות 40 זוגות לכל סוג, 400 בסך הכול (${JSON.stringify(stems)})`);
  const enN = Object.values(EN_POOL).reduce((a, x) => a + x.length, 0); ok(enN >= 500, `אנגלית: ${enN} שאלות`);
  { let bad = 0; Object.values(PAIR_GROUPS_6).forEach((x) => { const s = new Set(x.pairs.map((p) => p.join(':'))); if (s.size !== x.pairs.length || x.pairs.some((p) => p.length !== 2 || !p[0] || !p[1])) { bad++; console.log(x.id, x.pairs.map((p) => p.join(':')).filter((p, i, a) => a.indexOf(p) !== i)); } }); ok(bad === 0, 'אין זוג כפול או שבור'); }

  // ---- פריט מאגר לא חוזר לפני שכל המאגר של הסוג נוצל ----
  const bankRun = (topic, sub, lv, pool) => { const h = g6.historyOf([]), seen = new Set(); let early = 0; for (let i = 1; i <= pool * 3; i++) { const ref = g6.freshItem({ topic, sub, seed: i * 101, lv }, h).ref.replace(/~$/, ''); if (/^g\d$/.test(ref)) continue; if (seen.has(ref) && seen.size < pool) early++; seen.add(ref); } return [early, seen.size]; };
  for (const [sub, tier] of [['tierA', 'A'], ['tierB', 'B'], ['phrases', 'P'], ['tierC', 'C']]) for (const lv of [1, 3]) { const n = WORDS.filter((w) => w.tier === tier).length, [e, s] = bankRun('vocab', sub, lv, n); ok(e === 0 && s === n, `${sub} רמה ${lv}: כל ${n} המילים לפני חזרה (${e})`); }
  for (const sub of ['gPres', 'gModal', 'rInfer', 'ctx']) for (const lv of [1, 3]) { const [e, s] = bankRun('english', sub, lv, EN_POOL[sub].length); ok(e === 0 && s === EN_POOL[sub].length, `אנגלית ${sub}: כל המאגר לפני חזרה (${e})`); }
  { const h = g6.historyOf(AN.map((a) => ({ topic: 'analogies', sub: a.sub, ref: a.id }))); let again = 0; for (let i = 0; i < 400; i++) if (/^an/.test(g6.freshItem({ topic: 'analogies', sub: null, seed: i * 13, lv: 1 }, h).ref)) again++; ok(again === 0, 'אנלוגיה מהמאגר שכבר נענתה לא חוזרת'); }

  // ---- הרמות באמת שונות ----
  const avg = (f) => { let a = 0; for (let i = 1; i <= 300; i++) a += f(i); return a / 300; };
  const mk = (topic, sub, lv, i) => makeQuestion(g6.freshItem({ topic, sub, lv, seed: i * 7919 }));
  ok(avg((i) => mk('logic', 'must', 3, i).prompt.split('\n').length) > avg((i) => mk('logic', 'must', 1, i).prompt.split('\n').length) + 0.8, 'בהכרח נכון: רמה 3 עם יותר נתונים');
  const shares = (lv) => avg((i) => { const q = mk('analogies', 'function', lv, i), w = new Set(q.pair.split(' : ')); const ok1 = q.options[q.answer].split(' : '); ok1.forEach((x) => w.add(x)); return q.options.some((o, k) => k !== q.answer && o.split(' : ').some((x) => w.has(x))) ? 1 : 0; });
  ok(shares(3) > shares(1) + 0.08, `אנלוגיות: יותר מלכודות ברמה 3 (${shares(1).toFixed(2)} → ${shares(3).toFixed(2)})`);
  ok([1, 2, 3].every((lv) => TC.filter((c) => c.lv === lv).length >= 15), 'לכל עיקרון טכני יש רמה');
  { const { form } = await imp('gen/g6/vocab.js'); const he = WORDS.filter((w) => w.tier !== 'E'); let mixed = 0; for (const lv of [2, 3]) for (const sub of ['tierA', 'tierB', 'tierC', 'phrases']) for (let i = 1; i <= 300; i++) { const q = mk('vocab', sub, lv, i); const f = new Set(q.options.map((o) => { const ws = he.filter((w) => (q.kind === 'word' ? w.m === o : w.w === o)).map(form); return [...new Set(ws)]; }));const fs = [...f]; if (!['inf', 'word', 'phrase'].some((k) => fs.every((x) => x.includes(k)))) mixed++; } ok(mixed === 0, `אוצר מילים רמות 2–3: כל התשובות באותה צורה (${mixed})`); }

  // ---- הרמה המסתגלת: מדויק ומהיר ← עולים עד 5, והשאלות שמוגשות באמת ברמה 5 ----
  const { TIME_BUDGET } = await imp('topics.js'), en6 = await imp('engine/english.js');
  const ST = (attempts) => ({ settings: { weeklyOff: [6], simDates: [], examDate: '2027-01-19', startDate: '2026-11-24' }, attempts, sessions: [], errors: {}, cards: {}, lessons: {}, daily: {}, diagnosticDone: true });
  for (const t of TOPICS) {
    let A = []; const path = [];
    for (let d = 0; d < 7; d++) {
      const items = brain.buildTopic(ST(A), t.id, null, 10, `x${d}`), h = g6.historyOf(A);
      path.push(brain.levelFor(A, t.id).level);
      A = [...A, ...items.map((x, i) => { const q = makeQuestion(g6.freshItem(x, h)); return { t: d * 100 + i, d: '2026-12-27', mode: 'topic', topic: t.id, sub: q.sub, seed: q.seed, ref: q.ref, lv: q.lv, ok: true, ms: TIME_BUDGET[t.id] * 700 }; })];
    }
    ok(path[0] === 1 && path.join().startsWith('1,2,3,4,5') && brain.levelFor(A, t.id).level === 5, `${t.id}: עולה 1 → 5 (${path.join(',')})`);
    const daily = brain.buildDaily(ST(A), '2026-12-28', 40).filter((x) => x.topic === t.id), h = g6.historyOf(A);
    ok(daily.every((x) => [1, 2, 5].includes(x.lv) && makeQuestion(g6.freshItem(x, h)).id.endsWith(`:L${x.lv}`)), `${t.id}: בתרגול המעורב מוגשות רמה 5 ורמות 1–2 (${daily.length})`);
    ok(brain.buildTopic(ST(A), t.id, null, 10, 'z', '2026-12-28').filter((x) => /:L5$/.test(makeQuestion(g6.freshItem(x, h)).id)).length === 7, `${t.id}: בתרגול נושא 7 מתוך 10 ברמה 5`);
    const slow = A.map((a) => ({ ...a, lv: 1, ms: TIME_BUDGET[t.id] * 1800 })); ok(brain.levelFor(slow, t.id).level === 2 && brain.levelFor(slow, t.id).slow, `${t.id}: מדויק אבל איטי — עולים, עם אזהרה`);
    const down = [...A, ...[1, 2, 3].map((i) => ({ ...A[0], t: 9000 + i, lv: 5, ok: false }))]; ok(brain.levelFor(down, t.id).level === 4, `${t.id}: 3 טעויות ברצף — יורדים רמה`);
  }
  { // שמירה על רמות 1–2 גם כשהרמה גבוהה
    const hi = (lv) => TOPICS.flatMap((t) => Array.from({ length: lv - 1 }, (_, l) => l + 1).flatMap((l) => [0, 1, 2, 3].map((i) => ({ t: l * 10 + i, d: '2026-12-20', mode: 'topic', topic: t.id, sub: t.subs[0][0], seed: i, lv: l, ok: true, ms: 9000 }))));
    const S4 = ST(hi(4)), count = (days, f) => { const c = {}; let mixed = 0; for (const d of days) { const x = f(d).map((q) => q.lv); x.forEach((l) => { c[l] = (c[l] || 0) + 1; }); if (x[0] !== 4 || x.slice(1).some((l) => l === 4)) mixed++; } const n = Object.values(c).reduce((a, b) => a + b, 0); return { low: ((c[1] || 0) + (c[2] || 0)) / n, c, mixed }; };
    ok(TOPICS.every((t) => brain.levelFor(S4.attempts, t.id).level === 4), 'מצב בדיקה: כל הנושאים ברמה 4');
    const early = Array.from({ length: 16 }, (_, i) => `2026-12-${String(i + 16).padStart(2, '0')}`), last = Array.from({ length: 7 }, (_, i) => `2027-01-${12 + i}`);
    const a = count(early, (d) => brain.buildDaily(S4, d, 24)), z = count(last, (d) => brain.buildDaily(S4, d, 24)), tp = count(early, (d) => brain.buildTopic(S4, 'logic', null, 10, d, d));
    ok(a.low > 0.5 && a.low < 0.7 && Math.abs(a.c[1] - a.c[2]) < 30 && Object.keys(a.c).join() === '1,2,4', `תרגול מעורב ברמה 4: כ־60% ברמות 1–2 (${JSON.stringify(a.c)})`);
    ok(z.low > 0.82 && z.low < 0.98, `השבוע שלפני המבחן: כ־90% (${JSON.stringify(z.c)})`); ok(Math.abs(tp.low - 0.3) < 0.01 && tp.mixed === 16, `תרגול נושא: 30%, מפוזרות (${JSON.stringify(tp.c)})`);
    ok(brain.lowShare(4, 'daily', '2027-01-11', '2027-01-19') === 0.6 && brain.lowShare(4, 'daily', '2027-01-12', '2027-01-19') === 0.9, 'המעבר ב־12.1');
    ok(brain.buildDaily(ST([]), '2026-12-28', 24).every((x) => x.lv === 1), 'ברמה 1 אין שינוי'); ok(brain.buildDaily(ST(hi(2)), '2026-12-28', 40).every((x) => x.lv <= 2), 'ברמה 2: רק 1–2');
    const miss = [...S4.attempts, ...[1, 1, 2, 2].map((lv, i) => ({ t: 900 + i, d: '2026-12-27', mode: 'daily', topic: 'logic', sub: 'must', seed: i, lv, ok: false, ms: 9000 }))]; ok(brain.levelFor(miss, 'logic').level === 4, 'טעות בשאלת שימור לא מורידה רמה');
  }
  for (const t of TOPICS) for (const [sub] of t.subs) for (const [a, b] of [[1, 2], [2, 3], [3, 4], [4, 5]]) { // רמה גבוהה = שאלות אחרות, לא אותן שאלות
    const S = new Set(), N = 400; for (let i = 1; i <= N; i++) S.add(g6.signature(mk(t.id, sub, a, i))); let same = 0; for (let i = 1; i <= N; i++) { const q = mk(t.id, sub, b, i), p = /^(an|tc|m\d)/.test(q.ref || '') ? null : makeQuestion({ topic: t.id, sub, seed: q.seed, ref: t.id === 'vocab' ? (a === 1 ? q.ref.replace('~', '') : q.ref) : a === 3 && b === 4 ? (sub === 'order' || sub === 'match' ? null : 'g6') : a < 3 && (t.id === 'charts' || (sub === 'match' && a === 1)) ? null : q.ref, lv: a }); if (p && JSON.stringify([p.prompt, p.matrix, p.seq, p.chart, p.options]) === JSON.stringify([q.prompt, q.matrix, q.seq, q.chart, q.options])) same++; }
    ok(same < N * 0.35, `${t.id}/${sub}: רמה ${b} שונה באמת מרמה ${a} (${same}/${N} זהות)`);
  }
  { let A = []; for (let i = 0; i < 40; i++) { const lv = en6.enLevel(ST(A), 'gPres'); A.push({ t: i, d: '2026-12-27', mode: 'english', topic: 'english', sub: 'gPres', lv, ok: true, ms: 8000 }); } ok(en6.enLevel(ST(A), 'gPres') === 4, 'אנגלית: עולה עד רמה 4'); }
}

console.log(`\n${pass} עברו, ${fail} נכשלו`);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
