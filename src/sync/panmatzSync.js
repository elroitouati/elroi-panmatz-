// סנכרון דו-כיווני עם My Day דרך הטבלה panmatz_daily ב-Supabase.
//
//  • כל שינוי ביעדי היום או בסימון נכתב לטבלה (upsert).
//  • מאזינים ל-Realtime: סימון שנעשה ב-My Day מעדכן את המצב המקומי.
//  • אופליין: השינויים נשמרים בתור מקומי ונשלחים כשחוזר החיבור.
//    "האחרון קובע" לפי updated_at (נאכף גם בשרת), ובלי כפילויות.
//  • בלי מפתחות / בלי התחברות — כלום לא רץ, והאפליקציה עובדת כמו קודם.
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, supabaseConfigured, currentUser } from './supabase';
import { todayKey } from '../utils/date';
import {
  SYNC_BACK_DAYS,
  SYNC_FORWARD_DAYS,
  addDays,
  rowKey,
  rowsForRange,
  diffRows,
  ownsRow,
  enqueue,
  applyRemoteDone,
  EXAM,
} from '../utils/syncRows';

const TABLE = 'panmatz_daily';
const META_KEY = 'elroi-panmatz-sync-v1'; // נפרד לגמרי ממפתח הנתונים של האפליקציה
const ts = (v) => (v ? new Date(v).getTime() : 0);

let meta = null; // { pushed: { key: row }, queue: [row+updated_at] }
let host = null; // { getState, update, getExamState, examPlanFor, examAdjust, onExamDone }
let channel = null;
let debounce = null;
const listeners = new Set();
let status = { user: null, lastSync: null, error: null };

function setStatus(patch) {
  status = { ...status, ...patch };
  listeners.forEach((fn) => fn(status));
}
export const getSyncStatus = () => status;
export function onSyncStatus(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

async function loadMeta() {
  if (meta) return meta;
  try {
    const raw = await AsyncStorage.getItem(META_KEY);
    meta = raw ? JSON.parse(raw) : null;
  } catch {
    meta = null;
  }
  if (!meta || typeof meta !== 'object') meta = { pushed: {}, queue: [] };
  meta.pushed = meta.pushed || {};
  meta.queue = meta.queue || [];
  return meta;
}

async function saveMeta() {
  try {
    // שומרים רק חלון של ~חודש אחורה כדי שהקובץ לא יגדל
    const cutoff = addDays(todayKey(), -35);
    Object.keys(meta.pushed).forEach((k) => {
      if (k.split('|')[0] < cutoff) delete meta.pushed[k];
    });
    await AsyncStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // לא קריטי — ננסה שוב בשינוי הבא
  }
}

// ---------------------------------------------------------------------------
//  שליחה
// ---------------------------------------------------------------------------
async function queueChanges(state) {
  const user = await currentUser();
  if (!user || !state) return;
  await loadMeta();
  const today = todayKey();
  const from = addDays(today, -SYNC_BACK_DAYS);
  const to = addDays(today, SYNC_FORWARD_DAYS);
  // משימות הלימוד מגיעות ממצב עולם המבחן (מפתח נפרד). עד שהוא נטען — לא
  // שולחים שורות exam וגם לא מוחקים את אלה שכבר נשלחו.
  const exam = host?.getExamState?.() || null;
  const current = rowsForRange(state, from, to, { exam, planFor: host?.examPlanFor, adjust: host?.examAdjust, today });
  const pushed = exam ? meta.pushed : Object.fromEntries(Object.entries(meta.pushed).filter(([, r]) => !String(r.goal_id).startsWith(EXAM)));
  const changed = diffRows(current, pushed, today, from, to);
  if (!changed.length) return;
  const updated_at = new Date().toISOString();
  changed.forEach((r) => {
    meta.queue = enqueue(meta.queue, { ...r, updated_at });
    meta.pushed[rowKey(r)] = r;
  });
  await saveMeta();
}

let flushing = null;
export function flush() {
  if (!flushing) {
    flushing = (async () => {
      try {
        const user = await currentUser();
        if (!user) return;
        await loadMeta();
        if (!meta.queue.length) return;
        const batch = meta.queue.slice(0, 200);
        const { error } = await supabase
          .from(TABLE)
          .upsert(batch.map((r) => ({ ...r, user_id: user.id })), { onConflict: 'user_id,date,goal_id' });
        if (error) throw error;
        const sent = new Set(batch.map((r) => `${rowKey(r)}|${r.updated_at}`));
        meta.queue = meta.queue.filter((r) => !sent.has(`${rowKey(r)}|${r.updated_at}`));
        await saveMeta();
        setStatus({ lastSync: new Date().toISOString(), error: null });
      } catch (e) {
        setStatus({ error: e }); // נשאר בתור — יישלח כשיחזור החיבור
      } finally {
        flushing = null;
      }
    })();
  }
  return flushing;
}

// נקרא אחרי כל שינוי מצב (עם השהיה קטנה, כדי לאחד שינויים רצופים)
export function notifyStateChanged() {
  if (!supabaseConfigured || !host) return;
  clearTimeout(debounce);
  debounce = setTimeout(async () => {
    try {
      await queueChanges(host.getState());
      await flush();
    } catch {
      // הסנכרון לעולם לא מפיל את האפליקציה
    }
  }, 700);
}

// ---------------------------------------------------------------------------
//  קבלה
// ---------------------------------------------------------------------------
async function applyRemoteRows(rows) {
  await loadMeta();
  let touched = false;
  const updates = [];
  rows.forEach((r) => {
    if (!r || !r.date || !r.goal_id || !ownsRow(r.goal_id)) return; // לא של פנמ"צ (למשל claude:) — לא נוגעים
    const key = rowKey(r);
    const mine = meta.queue.find((q) => rowKey(q) === key);
    if (mine && ts(mine.updated_at) >= ts(r.updated_at)) return; // השינוי המקומי חדש יותר
    if (mine) meta.queue = meta.queue.filter((q) => q !== mine); // השרת חדש יותר
    if (r.deleted) return;
    // מעדכנים את "מה שנשלח" לפני שמשנים את המצב, כדי שלא יישלח חזרה (הד)
    const prev = meta.pushed[key] || { date: r.date, goal_id: r.goal_id, title: r.title, target: r.target, deleted: false };
    meta.pushed[key] = { ...prev, done: !!r.done };
    updates.push(r);
    touched = true;
  });
  if (!touched) return;
  await saveMeta();
  // ניתוב לפי קידומת: exam: → עולם המבחן, stage: → שלב קבלה, אחרת → יעד אימון
  const examMarks = updates.filter((r) => String(r.goal_id).startsWith(EXAM));
  const others = updates.filter((r) => !String(r.goal_id).startsWith(EXAM));
  if (others.length) host?.update((s) => others.reduce((acc, r) => applyRemoteDone(acc, r.date, r.goal_id, !!r.done), s));
  examMarks.forEach((r) => host?.onExamDone?.(r.goal_id.slice(EXAM.length), r.date, !!r.done));
}

// ---------------------------------------------------------------------------
//  משימות מהמעקב (שורות claude:) — לא של פנמ"צ: מציגים אותן כמשימה יומית,
//  ואפשר לסמן / לבטל done. לא יוצרים, לא מוחקים ולא משנים שום שדה אחר.
// ---------------------------------------------------------------------------
const CLAUDE = 'claude:';
const claudeRows = {};
const claudeListeners = new Set();
function noteClaude(rows) {
  let changed = false;
  (rows || []).forEach((r) => {
    if (!r || !r.date || !String(r.goal_id || '').startsWith(CLAUDE)) return;
    const k = rowKey(r);
    const prev = claudeRows[k];
    if (prev && ts(prev.updated_at) > ts(r.updated_at)) return;
    if (r.deleted) { if (prev) { delete claudeRows[k]; changed = true; } return; }
    claudeRows[k] = r; changed = true;
  });
  if (changed) claudeListeners.forEach((fn) => fn());
}
export function claudeTasksFor(day) {
  return Object.values(claudeRows).filter((r) => r.date === day).sort((a, b) => (a.goal_id < b.goal_id ? -1 : 1));
}
export function onClaudeTasks(fn) { claudeListeners.add(fn); return () => claudeListeners.delete(fn); }
export async function fetchClaudeTasks(day) {
  if (!supabaseConfigured) return;
  try {
    const user = await currentUser();
    if (!user) return;
    for (const [k, r] of Object.entries(claudePending)) if (await setClaudeTaskDone(r, true)) delete claudePending[k];
    const { data } = await supabase.from(TABLE).select('date, goal_id, title, target, done, deleted, updated_at')
      .eq('user_id', user.id).eq('date', day).like('goal_id', `${CLAUDE}%`);
    noteClaude(data || []);
  } catch {
    // בלי רשת — נשאר מה שיש
  }
}
// סיום תרגול של שורה. בלי רשת — השורה נשארת מסומנת כאן, והסימון נשלח בפעם הבאה שמושכים
const claudePending = {};
export async function finishClaudeTask(row) {
  if (!row) return;
  const k = rowKey(row);
  claudePending[k] = row;
  const sent = await setClaudeTaskDone(row, true).catch(() => false);
  if (sent) { delete claudePending[k]; return; }
  claudeRows[k] = { ...row, done: true, updated_at: new Date().toISOString() };
  claudeListeners.forEach((fn) => fn());
}
export async function setClaudeTaskDone(row, done) {
  if (!supabaseConfigured || !row) return false;
  const user = await currentUser();
  if (!user) return false;
  const updated_at = new Date().toISOString();
  const k = rowKey(row);
  const prev = claudeRows[k];
  claudeRows[k] = { ...row, done: !!done, updated_at };
  claudeListeners.forEach((fn) => fn());
  const { error } = await supabase.from(TABLE).update({ done: !!done, updated_at })
    .eq('user_id', user.id).eq('date', row.date).eq('goal_id', row.goal_id);
  if (error) { if (prev) claudeRows[k] = prev; claudeListeners.forEach((fn) => fn()); return false; }
  return true;
}

async function pull() {
  const user = await currentUser();
  if (!user) return;
  const today = todayKey();
  const { data, error } = await supabase
    .from(TABLE)
    .select('date, goal_id, title, target, done, deleted, updated_at')
    .eq('user_id', user.id)
    .gte('date', addDays(today, -SYNC_BACK_DAYS))
    .lte('date', addDays(today, SYNC_FORWARD_DAYS));
  if (error) throw error;
  noteClaude(data || []);
  await applyRemoteRows(data || []);
}

export async function syncNow() {
  if (!supabaseConfigured || !host) return;
  try {
    await flush();
    await pull();
    await queueChanges(host.getState());
    await flush();
    setStatus({ lastSync: new Date().toISOString(), error: null });
  } catch (e) {
    setStatus({ error: e });
  }
}

function subscribe(user) {
  unsubscribe();
  channel = supabase
    .channel(`panmatz-${user.id}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: TABLE, filter: `user_id=eq.${user.id}` },
      (payload) => {
        noteClaude([payload.new]);
        applyRemoteRows([payload.new]).catch(() => {});
      }
    )
    .subscribe((s) => {
      if (s === 'SUBSCRIBED') syncNow(); // חיבור או חיבור מחדש — משלימים פערים
    });
}

function unsubscribe() {
  if (channel) {
    supabase.removeChannel(channel);
    channel = null;
  }
}

// ---------------------------------------------------------------------------
//  חיבור לאפליקציה (נקרא פעם אחת מ-AppContext)
// ---------------------------------------------------------------------------
export function attachSync({ getState, update, getExamState, examPlanFor, examAdjust, onExamDone }) {
  if (!supabaseConfigured) return () => {};
  host = { getState, update, getExamState, examPlanFor, examAdjust, onExamDone };
  const start = (user) => {
    setStatus({ user });
    if (user) subscribe(user);
    else unsubscribe();
  };
  currentUser().then(start);
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'INITIAL_SESSION') start(session?.user ?? null);
  });
  const appSub = AppState.addEventListener('change', (s) => {
    if (s === 'active') {
      supabase.auth.startAutoRefresh();
      syncNow();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
  return () => {
    data.subscription.unsubscribe();
    appSub.remove();
    unsubscribe();
    host = null;
  };
}

// ---------------------------------------------------------------------------
//  התחברות
// ---------------------------------------------------------------------------
export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) throw error;
  return !!data.session; // false = צריך לאשר אימייל
}

export async function signOut() {
  unsubscribe();
  await supabase.auth.signOut();
  meta = { pushed: {}, queue: [] };
  await AsyncStorage.removeItem(META_KEY).catch(() => {});
  setStatus({ user: null, lastSync: null, error: null });
}

// ---------------------------------------------------------------------------
//  גיבוי מלא לענן / שחזור
// ---------------------------------------------------------------------------
export async function backupToCloud(state) {
  const user = await currentUser();
  if (!user) throw new Error('צריך להתחבר קודם');
  const updated_at = new Date().toISOString();
  const { error } = await supabase.from('panmatz_backup').upsert({ user_id: user.id, state, updated_at });
  if (error) throw error;
  return updated_at;
}

export async function lastBackupTime() {
  const user = await currentUser();
  if (!user) return null;
  const { data } = await supabase.from('panmatz_backup').select('updated_at').eq('user_id', user.id).maybeSingle();
  return data?.updated_at ?? null;
}

export async function fetchBackup() {
  const user = await currentUser();
  if (!user) throw new Error('צריך להתחבר קודם');
  const { data, error } = await supabase.from('panmatz_backup').select('state, updated_at').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  return data; // null אם אין גיבוי
}
