// Where records live.
// - Opened as a normal website: in this browser (localStorage).
// - Opened as a Claude artifact: in the viewer's private store there, so phone and laptop match.
import { DEFAULTS, cleanRecord } from './logic.js';

const KEY = 'seduit.v1';
export const hosted = typeof window.claude?.use === 'function';
export const state = { records: [], settings: { ...DEFAULTS }, status: 'loading', where: hosted ? 'cloud' : 'device' };

let changed = () => {};
let cloud = null; // the viewer's private collection, when hosted

const settingsFrom = s => ({
  currency: typeof s?.currency === 'string' ? s.currency.slice(0, 4) : DEFAULTS.currency,
  limit: Number.isSafeInteger(s?.limit) && s.limit > 0 ? s.limit : 0
});

function readDevice() {
  const raw = localStorage.getItem(KEY);
  const d = raw ? JSON.parse(raw) : {};
  state.records = (d.records || []).map(cleanRecord).filter(Boolean);
  state.settings = settingsFrom(d.settings);
}
function writeDevice(records, settings) {
  localStorage.setItem(KEY, JSON.stringify({ app: 'SeDuit', records, settings })); // throws when full or blocked
  state.records = records; state.settings = settings;
  changed();
}

function startDevice() {
  state.where = 'device';
  try { readDevice(); state.status = 'ready'; }
  catch { state.status = 'blocked'; }
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) { try { readDevice(); changed(); } catch { /* keep what is on screen */ } } });
  changed();
}

async function startCloud() {
  const slow = setTimeout(() => { state.status = 'slow'; changed(); }, 10_000);
  const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
  const id = db && user ? await user.id() : null;
  if (!id) { clearTimeout(slow); return startDevice(); }
  cloud = db.collection('data/users/' + id);
  cloud.onSnapshot(snap => {
    state.records = [];
    for (const d of snap.docs) {
      if (d.id === 'settings') state.settings = settingsFrom(d.data());
      else { const r = cleanRecord({ ...d.data(), id: d.id }); if (r) state.records.push(r); }
    }
    // An unconfirmed empty copy does not mean there is nothing saved.
    if (!snap.metadata.fromCache) { clearTimeout(slow); state.status = 'ready'; }
    else if (state.records.length && state.status === 'loading') state.status = 'ready';
    changed();
  }, () => { clearTimeout(slow); state.status = 'lost'; changed(); });
}

export function start(onChange) {
  changed = onChange;
  if (hosted) startCloud().catch(startDevice); else startDevice();
}

export async function save(rec) {
  if (cloud) { const { id, ...body } = rec; return cloud.doc(id).set(body); }
  writeDevice([...state.records.filter(r => r.id !== rec.id), rec], state.settings);
  navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear us
}
export async function remove(id) {
  if (cloud) return cloud.doc(id).delete();
  writeDevice(state.records.filter(r => r.id !== id), state.settings);
}
export async function saveSettings(patch) {
  const next = { ...state.settings, ...patch };
  if (cloud) return cloud.doc('settings').set(next);
  writeDevice(state.records, next);
}
/** Add records from a backup. One with the same id replaces the old copy, so a repeat restore adds no doubles. */
export async function addMany(list) {
  if (cloud) { for (const r of list) await save(r); return; }
  writeDevice([...new Map([...state.records, ...list].map(r => [r.id, r])).values()], state.settings);
}
export async function eraseAll() {
  if (cloud) { for (const r of [...state.records]) await cloud.doc(r.id).delete(); return; }
  writeDevice([], state.settings);
}
