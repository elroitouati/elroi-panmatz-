// בדיקות לווידג'ט: node scripts/test-widget.mjs
// מריצים את הקוד האמיתי (src/widget) עם תחליפים לטלפון ולשרת, ובודקים שסימון לא הולך לאיבוד ולא דורס כלום.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const require = createRequire(import.meta.url), babel = require('@babel/core'), root = process.cwd();
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗', m); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const store = {}, server = { user: null, rows: [], updates: [], online: true }, drawn = []; let handler = null;
const flat = (el) => { if (!el || typeof el !== 'object') return []; if (Array.isArray(el)) return el.flatMap(flat); if (typeof el.type === 'function') return flat(el.type(el.props)); return [el, ...flat(el.props?.children)]; };
const query = (kind, val) => { const f = {}; const q = { eq: (k, v) => { f[k] = v; return q; }, then: (res) => { if (!server.online) return res({ error: 'offline' }); const hit = server.rows.filter((r) => Object.entries(f).every(([k, v]) => k === 'user_id' || r[k] === v)); if (kind === 'update') { server.updates.push({ ...f, ...val }); hit.forEach((r) => Object.assign(r, val)); return res({ error: null }); } return res({ data: hit.map((r) => ({ ...r })), error: null }); } }; return q; };
const mocks = {
  react: require('react'),
  'react-native': { Appearance: { getColorScheme: () => 'light' }, Vibration: { vibrate() {} } },
  '@react-native-async-storage/async-storage': { __esModule: true, default: { getItem: async (k) => store[k] ?? null, setItem: async (k, v) => { await wait(1); store[k] = v; } } },
  'react-native-android-widget': { FlexWidget: 'Flex', TextWidget: 'Text', ListWidget: 'List', SvgWidget: 'Svg', registerWidgetTaskHandler: (h) => { handler = h; }, requestWidgetUpdate: async ({ renderWidget }) => { drawn.push(renderWidget({})); } },
  [path.join(root, 'src/sync/supabase.js')]: { supabaseConfigured: true, currentUser: async () => server.user, supabase: { from: () => ({ update: (v) => query('update', v), select: () => query('select') }) } },
  [path.join(root, 'src/sync/panmatzSync.js')]: { claudeTasksFor: (d) => server.rows.filter((r) => r.date === d && r.goal_id.startsWith('claude:')), onClaudeTasks: () => () => {} },
};
const cache = {};
function load(file) {
  if (mocks[file]) return mocks[file];
  if (cache[file]) return cache[file].exports;
  const m = (cache[file] = { exports: {} }), { code } = babel.transformSync(fs.readFileSync(file, 'utf8'), { filename: file, babelrc: false, configFile: false, presets: [[require.resolve('@babel/preset-react')]], plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')] });
  const req = (id) => { if (mocks[id]) return mocks[id]; const p = path.resolve(path.dirname(file), id); return load(fs.existsSync(p + '.js') ? p + '.js' : path.join(p, 'index.js')); };
  new Function('require', 'module', 'exports', code)(req, m, m.exports); return m.exports;
}
const W = load(path.join(root, 'src/widget/index.android.js')), M = load(path.join(root, 'src/widget/model.js')), B = load(path.join(root, 'src/exam/bridge.js')), D = load(path.join(root, 'src/utils/date.js')), S = load(path.join(root, 'src/utils/syncRows.js'));
W.registerWidget();
const today = D.todayKey(), wd = D.keyToDate(today).getDay(), tomorrow = S.addDays(today, 1);
const snap = () => JSON.parse(store[M.SNAP_KEY]), ticks = () => JSON.parse(store[M.TICKS_KEY] || '[]');
const texts = (el) => flat(el).filter((x) => x.type === 'Text').map((x) => x.props.text);
const event = async (o) => { const out = []; await handler({ widgetInfo: {}, renderWidget: (x) => out.push(x), ...o }); return out; };
const tap = (id, done, date = today) => event({ widgetAction: 'WIDGET_CLICK', clickAction: 'TOGGLE', clickActionData: { id, date, done } });

// ---- הווידג'ט לפני שהאפליקציה נפתחה אי־פעם ----
{ const o = await event({ widgetAction: 'WIDGET_ADDED' }); ok(texts(o[0]).includes('צריך לעדכן את הרשימה'), 'בלי נתונים: הודעה ברורה, בלי קריסה'); }

// ---- האפליקציה פתוחה ----
const goal = (id, name, days) => ({ id, name, tracking: 'check', enabled: true, trainingDays: days, history: [] });
let app = { goals: [goal('goal-1789505229651', 'אימון כוח', [wd]), goal('goal-1790576628354', 'ריצה', [(wd + 1) % 7])], logs: { '2026-12-01': { trained: true, goals: { x: { done: true } } } }, stages: [{ id: 's', name: 'שלב', date: today }], tasks: [] };
const plan = { tasks: [{ id: 'words', title: 'כרטיסיות מילים', sub: '20 מילים' }, { id: 'practice', title: 'תרגול מעורב', sub: '24 שאלות' }] };
let exam = { settings: { theme: 'light' }, daily: { [today]: { plan, done: { words: true } } } };
const before = JSON.stringify(app.logs['2026-12-01']);
server.rows.push({ date: today, goal_id: 'claude:ratio', title: 'יחס', target: '15 דק׳', done: false, deleted: false });
B.setExamApi({ getState: () => exam, planFor: () => plan, adjust: (d, p) => p, setTaskDone: (id, d, done) => { const x = { ...(exam.daily[d]?.done || {}) }; if (done) x[id] = true; else delete x[id]; exam = { ...exam, daily: { ...exam.daily, [d]: { ...exam.daily[d], done: x } } }; W.notifyWidget(); } });
let detach = W.attachWidget({ getState: () => app, update: (f) => { app = f(app); W.notifyWidget(); } });
await wait(1100);
ok(snap().days[today].map((x) => x.id).join() === 'exam:words,exam:practice,claude:ratio,goal-1789505229651', `משימות היום: פסיכוטכני ואז אימון, בלי שלבי קבלה (${snap().days[today].map((x) => x.id)})`);
ok(snap().days[tomorrow].some((x) => x.id === 'goal-1790576628354') && Object.keys(snap().days).length === 8, 'שבוע קדימה, עם האימון של כל יום');
{ const t = texts(drawn.at(-1)); ok(t.includes('1/4') && t.indexOf('תרגול מעורב') < t.indexOf('כרטיסיות מילים'), 'מונה 1/4, והפתוחות קודם'); }
await tap('exam:practice', false); await wait(200);
ok(exam.daily[today].done.practice === true && server.updates.length === 0, 'אפליקציה פתוחה: הסימון מוחל עליה ישירות');
await wait(1200); ok(ticks().length === 0 && snap().days[today].find((x) => x.id === 'exam:practice').done, 'התור התרוקן והתמונה מעודכנת');

// ---- האפליקציה סגורה ----
detach(); B.setExamApi(null); detach = null; server.user = { id: 'u' };
server.rows.push({ date: today, goal_id: 'goal-1789505229651', done: false, deleted: false });
const saved = JSON.stringify([app, exam]);
{ const o = await tap('goal-1789505229651', false); ok(o.length === 2 && texts(o[1]).includes('3/4'), 'סגורה: ה־V מופיע מיד'); }
ok(server.rows.at(-1).done === true && ticks()[0].pushed && JSON.stringify([app, exam]) === saved, 'סגורה: נשלח לשרת, ומצב האפליקציה לא נגעו בו');
server.online = false; await tap('claude:ratio', false); server.online = true;
ok(ticks().length === 2 && !ticks()[1].pushed, 'בלי רשת: הסימון נשמר בתור');
{ const o = await event({ widgetAction: 'WIDGET_UPDATE' }); ok(texts(o[0]).includes('הכול הושלם להיום') && texts(o[0]).some((x) => /^מחר: 2 משימות · ריצה$/.test(x)), `הכול הושלם + מה יש מחר (${texts(o[0])})`); }
{ const n = ticks().length; await Promise.all([tap('exam:words', true), tap('exam:practice', true)]); ok(ticks().length === n + 2, 'שתי לחיצות מהירות — שתיהן נשמרות'); await tap('exam:words', false); ok(ticks().length === n + 2, 'לחיצה חוזרת מחליפה, לא מכפילה'); }

// ---- האפליקציה נפתחת שוב ----
B.setExamApi({ getState: () => exam, planFor: () => plan, adjust: (d, p) => p, setTaskDone: (id, d, done) => { const x = { ...(exam.daily[d]?.done || {}) }; if (done) x[id] = true; else delete x[id]; exam = { ...exam, daily: { ...exam.daily, [d]: { ...exam.daily[d], done: x } } }; W.notifyWidget(); } });
let ready = false; W.attachWidget({ getState: () => (ready ? app : null), update: (f) => { app = f(app); W.notifyWidget(); } });
await wait(1100); ok(ticks().length === 4 && !app.logs[today], 'עד שהמצב נטען לא נוגעים בכלום');
ready = true; W.notifyWidget(); await wait(3800);
ok(app.logs[today]?.goals['goal-1789505229651']?.done === true, 'האימון שסומן נרשם ביומן');
ok(exam.daily[today].done.words === true && !exam.daily[today].done.practice, 'סימון וביטול של פסיכוטכני הוחלו');
ok(server.rows.find((r) => r.goal_id === 'claude:ratio').done === true && ticks().length === 0, 'מה שנשמר בלי רשת נשלח, והתור ריק');
ok(JSON.stringify(app.logs['2026-12-01']) === before && app.goals.length === 2, 'נתונים ישנים לא השתנו');

// ---- סימון שהגיע מהמחשב, ושבוע בלי פתיחה ----
B.setExamApi(null); server.rows.push({ date: today, goal_id: 'exam:practice', done: true, deleted: false });
W.attachWidget({ getState: () => null, update() {} });
{ const o = await event({ widgetAction: 'WIDGET_UPDATE' }); ok(o.length === 2 && snap().days[today].find((x) => x.id === 'exam:practice').done, 'סימון במחשב מופיע בווידג\'ט'); }
ok(M.viewFor(snap(), S.addDays(today, 9), S.addDays).mode === 'stale', 'שבוע בלי פתיחה: מבקש לעדכן, ולא מציג יום ישן');
ok(M.viewFor({ days: { [today]: [] } }, today, S.addDays).mode === 'empty', 'יום חופש: "אין משימות היום"');
console.log(`\nווידג'ט: ${pass} עברו, ${fail} נכשלו`); process.exit(fail ? 1 : 0);
