// חיבור הווידג'ט: כתיבת תמונת המצב מהאפליקציה, קבלת סימונים, וטיפול באירועים (גם כשהאפליקציה סגורה).
import React from 'react';
import { Appearance, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerWidgetTaskHandler, requestWidgetUpdate } from 'react-native-android-widget';
import { PanmatzWidget } from './PanmatzWidget';
import { SNAP_KEY, TICKS_KEY, DAYS_AHEAD, buildSnapshot, withTicks, addTick, withRemote, viewFor } from './model';
import { todayKey, keyToDate, formatHebDate, HEB_WEEKDAYS_FULL } from '../utils/date';
import { addDays, rowsForRange, applyRemoteDone } from '../utils/syncRows';
import { examApi } from '../exam/bridge';
import { claudeTasksFor, onClaudeTasks } from '../sync/panmatzSync';
import { supabase, supabaseConfigured, currentUser } from '../sync/supabase';

const NAME = 'Panmatz';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const read = async (k, empty) => { try { return JSON.parse(await AsyncStorage.getItem(k)) || empty; } catch { return empty; } };
const write = (k, v) => AsyncStorage.setItem(k, JSON.stringify(v));

// כל קריאה־ושינוי של הקבצים רצה בתור, אחת אחרי השנייה, כדי ששתי לחיצות מהירות לא ידרסו זו את זו
let chain = Promise.resolve();
const locked = (fn) => { const p = chain.then(fn, fn); chain = p.catch(() => {}); return p; };

const props = (snap, extra) => {
  const date = todayKey(), dark = snap?.theme === 'dark' || (snap?.theme === 'system' && Appearance.getColorScheme() === 'dark');
  return { view: viewFor(snap, date, addDays), date, dark, dateLine: `יום ${HEB_WEEKDAYS_FULL[keyToDate(date).getDay()]} · ${formatHebDate(date)}`, ...extra };
};

// ---------------------------------------------------------------- צד האפליקציה
let host = null, timer = null;
const applied = new Set(); // סימונים שכבר הוחלו בהרצה הזו
const loaded = () => host?.getState() && examApi()?.getState();

async function pushDone(t) { // עדכון השורה בטבלה המשותפת, כשהאפליקציה עצמה לא פתוחה
  if (!supabaseConfigured) return false;
  const user = await currentUser();
  if (!user) return false;
  const { error } = await supabase.from('panmatz_daily').update({ done: t.done, updated_at: new Date(t.at).toISOString() }).eq('user_id', user.id).eq('date', t.date).eq('goal_id', t.id);
  return !error;
}
// מחילים את הסימונים על מצב האפליקציה, ומוחקים אותם מהתור רק אחרי שהמצב נשמר
async function drain() {
  if (!loaded()) return;
  const fresh = (await read(TICKS_KEY, [])).filter((t) => !applied.has(t.at));
  if (!fresh.length) return;
  const done = [];
  for (const t of fresh) {
    if (t.id.startsWith('claude:')) { if (t.pushed || (await pushDone(t).catch(() => false))) done.push(t.at); continue; }
    applied.add(t.at); done.push(t.at);
    if (t.id.startsWith('exam:')) examApi().setTaskDone(t.id.slice(5), t.date, t.done);
    else host.update((s) => applyRemoteDone(s, t.date, t.id, t.done));
  }
  setTimeout(() => locked(async () => { await write(TICKS_KEY, (await read(TICKS_KEY, [])).filter((t) => !done.includes(t.at))); }).then(notifyWidget).catch(() => {}), 1500);
}
async function refresh() {
  if (!loaded()) return; // עד שהכול נטען משאירים את תמונת המצב הקודמת
  await drain();
  const api = examApi(), today = todayKey(), to = addDays(today, DAYS_AHEAD), exam = api?.getState();
  if (!host || !exam) return;
  const rows = Object.values(rowsForRange(host.getState(), today, to, { exam, planFor: api.planFor, adjust: api.adjust, today }));
  const claude = Array.from({ length: DAYS_AHEAD + 1 }, (_, i) => claudeTasksFor(addDays(today, i))).flat();
  const snap = buildSnapshot({ rows, claude, from: today, addDays, theme: exam.settings?.theme, now: Date.now() });
  const shown = await locked(async () => { await write(SNAP_KEY, snap); return withTicks(snap, await read(TICKS_KEY, [])); });
  await requestWidgetUpdate({ widgetName: NAME, renderWidget: () => <PanmatzWidget {...props(shown)} /> });
}
export function notifyWidget() {
  if (!host) return;
  clearTimeout(timer);
  timer = setTimeout(() => refresh().catch(() => {}), 900); // הווידג'ט לעולם לא מפיל את האפליקציה
}
export function attachWidget(h) {
  host = h;
  const off = onClaudeTasks(notifyWidget);
  notifyWidget();
  return () => { off(); host = null; };
}

// ---------------------------------------------------------------- צד הווידג'ט
async function remoteRows(date) { // מה שסומן במחשב / ב-My Day. בלי רשת — ממשיכים בלי
  if (!supabaseConfigured) return [];
  const get = async () => { const u = await currentUser(); if (!u) return []; const { data } = await supabase.from('panmatz_daily').select('goal_id, done, deleted').eq('user_id', u.id).eq('date', date); return data || []; };
  return Promise.race([get().catch(() => []), wait(5000).then(() => [])]);
}
async function handler({ widgetAction, clickAction, clickActionData, renderWidget }) {
  if (widgetAction === 'WIDGET_DELETED') return;
  const draw = (snap, extra) => renderWidget(<PanmatzWidget {...props(snap, extra)} />);
  if (widgetAction === 'WIDGET_CLICK') {
    if (clickAction !== 'TOGGLE' || !clickActionData?.id) return;
    const t = { id: String(clickActionData.id), date: clickActionData.date, done: !clickActionData.done, at: Date.now() };
    const snap = await locked(async () => { const ticks = addTick(await read(TICKS_KEY, []), t); await write(TICKS_KEY, ticks); return withTicks(await read(SNAP_KEY, null), ticks); });
    try { Vibration.vibrate(t.done ? 24 : 14); } catch { /* בלי רטט */ }
    draw(snap, { pop: t.id });
    await wait(260);
    draw(snap);
    if (loaded()) { await drain(); await wait(2600); return; } // האפליקציה פתוחה — היא מחילה, שומרת ומסנכרנת
    const ok = await Promise.race([pushDone(t).catch(() => false), wait(8000).then(() => false)]);
    if (ok) await locked(async () => write(TICKS_KEY, (await read(TICKS_KEY, [])).map((x) => (x.at === t.at ? { ...x, pushed: true } : x))));
    return;
  }
  const load = () => locked(async () => withTicks(await read(SNAP_KEY, null), await read(TICKS_KEY, [])));
  draw(await load());
  if (loaded()) return;
  const day = todayKey(), rows = await remoteRows(day);
  if (!rows.length) return;
  const snap = await locked(async () => { const s = withRemote(await read(SNAP_KEY, null), day, rows); if (s) await write(SNAP_KEY, s); return withTicks(s, await read(TICKS_KEY, [])); });
  draw(snap);
}
export function registerWidget() { registerWidgetTaskHandler(handler); }
