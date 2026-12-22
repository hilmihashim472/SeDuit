// Pure functions: no DOM, no storage. Amounts are whole sen (cents), so sums never drift.

export const CATS = {
  out: { food: 'Food', grocery: 'Groceries', transport: 'Transport', shopping: 'Shopping', bills: 'Bills', home: 'Home', health: 'Health', fun: 'Fun', study: 'Study', family: 'Family', savings: 'Savings', other: 'Other' },
  in: { salary: 'Salary', business: 'Side income', family: 'Family', gift: 'Gift', refund: 'Refund', study: 'Study aid', savings: 'Savings', other: 'Other' }
};
export const KINDS = { cash: 'Cash', online: 'Online', debit: 'Debit card', credit: 'Credit card' };
export const CURRENCIES = { RM: 'Ringgit', 'S$': 'Singapore dollar', Rp: 'Rupiah', '$': 'US dollar', '£': 'Pound', '€': 'Euro' };
export const DEFAULTS = { currency: 'RM', limit: 0 };
const MAX = 9_999_999_999;

export const catName = r => CATS[r.type][r.category] || 'Other';
export const title = r => r.party || catName(r);

/** "1,234.50" -> 123450. Returns null when it is not a usable amount above zero. */
export function parseAmount(text) {
  let s = String(text ?? '').replace(/\s/g, '');
  if (!s.includes('.') && /^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.'); // phones with a comma keypad
  else if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
  const m = /^(\d*)(?:\.(\d{0,2}))?$/.exec(s);
  if (!m || (!m[1] && !m[2])) return null;
  const sen = Number(m[1] || 0) * 100 + Number((m[2] || '').padEnd(2, '0'));
  return sen > 0 && sen <= MAX ? sen : null;
}

export const plainAmount = sen => (sen / 100).toFixed(2);
export const money = (sen, cur = 'RM') =>
  `${sen < 0 ? '-' : ''}${cur}\u00a0${(Math.abs(sen) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** Short form for chart axes: 1.5K, 20K, 3M. */
export const short = sen => {
  const v = sen / 100;
  return v >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? +(v / 1e3).toFixed(1) + 'K' : (+v.toFixed(2)).toLocaleString('en-US');
};

const two = n => String(n).padStart(2, '0');
/** Local date and time as YYYY-MM-DDTHH:mm. Records keep the clock time the person saw. */
export const stamp = (d = new Date()) =>
  `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
export const dayOf = at => at.slice(0, 10);
export const monthOf = at => at.slice(0, 7);
const toDate = at => { const [y, m, d = 1] = at.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };

export const shiftMonth = (key, by) => { const d = toDate(key); d.setMonth(d.getMonth() + by); return monthOf(stamp(d)); };
export const monthName = (key, now = new Date()) =>
  toDate(key).toLocaleDateString('en-GB', key.slice(0, 4) === String(now.getFullYear()) ? { month: 'long' } : { month: 'long', year: 'numeric' });
export const monthShort = key => toDate(key).toLocaleDateString('en-GB', { month: 'short' });
export function dayName(day, now = new Date()) {
  const diff = Math.round((toDate(stamp(now)) - toDate(day)) / 864e5);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  const o = { weekday: 'short', day: 'numeric', month: 'short' };
  if (day.slice(0, 4) !== String(now.getFullYear())) o.year = 'numeric';
  return toDate(day).toLocaleDateString('en-GB', o);
}
export function clock(at) {
  const [h, m] = at.slice(11, 16).split(':').map(Number);
  return `${h % 12 || 12}:${two(m)} ${h < 12 ? 'am' : 'pm'}`;
}

export const newestFirst = list => [...list].sort((a, b) => b.at.localeCompare(a.at) || b.made - a.made);
export function totals(list) {
  const t = { in: 0, out: 0, left: 0 };
  for (const r of list) t[r.type] += r.amount;
  t.left = t.in - t.out;
  return t;
}
export const inMonth = (list, key) => list.filter(r => monthOf(r.at) === key);

/** Sum by a key, largest first: [{ key, sum, count, share }] */
export function rank(list, keyOf) {
  const m = new Map();
  let all = 0;
  for (const r of list) {
    const k = keyOf(r);
    if (!k) continue;
    const e = m.get(k) || { key: k, sum: 0, count: 0 };
    e.sum += r.amount; e.count++; all += r.amount;
    m.set(k, e);
  }
  return [...m.values()].sort((a, b) => b.sum - a.sum).map(e => ({ ...e, share: e.sum / all }));
}

export function byDay(list) {
  const days = [];
  for (const r of newestFirst(list)) {
    const d = dayOf(r.at);
    if (days.at(-1)?.day !== d) days.push({ day: d, items: [] });
    days.at(-1).items.push(r);
  }
  return days;
}

export function search(list, { q = '', type = 'all', kind = 'all', cur = 'RM' } = {}) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter(r => {
    if (type !== 'all' && r.type !== type) return false;
    if (kind !== 'all' && r.kind !== kind) return false;
    const hay = `${r.party} ${r.note} ${catName(r)} ${KINDS[r.kind]} ${plainAmount(r.amount)} ${money(r.amount, cur)}`.toLowerCase();
    return words.every(w => hay.includes(w));
  });
}

/** Names used before, most recent first, for one direction of money. */
export function recentParties(list, type, n = 6) {
  const seen = new Map();
  for (const r of newestFirst(list)) if (r.type === type && r.party && !seen.has(r.party.toLowerCase())) seen.set(r.party.toLowerCase(), r);
  return [...seen.values()].slice(0, n);
}

/** A round axis top at or above the largest value. */
export function niceMax(v) {
  if (v <= 0) return 100;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 4, 5, 10].map(k => k * p).find(k => k >= v);
}

/** What Pundi feels and says on the home screen. */
export function pundiSays(records, { currency: cur, limit }, now = new Date()) {
  if (!records.length) return ['happy', "Hi, I'm Pundi. Feed me your first record."];
  const today = dayOf(stamp(now));
  const month = totals(inMonth(records, monthOf(today)));
  if (limit && month.out > limit) return ['worried', `${money(month.out - limit, cur)} over your limit this month.`];
  if (limit && month.out > limit * .85) return ['worried', `Only ${money(limit - month.out, cur)} left before your limit.`];
  const t = totals(records.filter(r => dayOf(r.at) === today));
  if (t.in && t.in >= t.out) return ['joy', `${money(t.in, cur)} came in today.`];
  if (t.out) return ['happy', `${money(t.out, cur)} went out today.`];
  return ['sleepy', 'Nothing written down today.'];
}

/** Accept only well-formed records from a backup file. Returns null for anything else. */
export function cleanRecord(x) {
  if (!x || typeof x !== 'object' || !Object.hasOwn(CATS, x.type)) return null;
  if (!Number.isSafeInteger(x.amount) || x.amount <= 0 || x.amount > MAX) return null;
  if (typeof x.at !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.at) || stamp(new Date(x.at)) !== x.at) return null;
  const text = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  return {
    id: typeof x.id === 'string' && /^r[\w-]{6,40}$/.test(x.id) ? x.id : newId(),
    type: x.type, amount: x.amount,
    category: Object.hasOwn(CATS[x.type], x.category) ? x.category : 'other',
    kind: Object.hasOwn(KINDS, x.kind) ? x.kind : 'cash',
    party: text(x.party, 60), note: text(x.note, 200), at: x.at,
    made: Number.isFinite(x.made) ? x.made : Date.now()
  };
}
export const newId = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export function toCSV(list) {
  // A leading = + - @ would run as a formula in a spreadsheet, so quote it as text.
  const cell = v => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = newestFirst(list).map(r => [dayOf(r.at), r.at.slice(11), r.type === 'in' ? 'Money in' : 'Money out', plainAmount(r.amount), r.party, catName(r), KINDS[r.kind], r.note]);
  return '\ufeff' + [['Date', 'Time', 'In or out', 'Amount', 'From or to', 'Category', 'Kind of money', 'Note'], ...rows].map(r => r.map(cell).join(',')).join('\r\n');
}
