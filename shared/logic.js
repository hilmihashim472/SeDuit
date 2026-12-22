// Pure functions, used by both the screens and the server. No DOM, no database. Amounts are whole sen (cents), so sums never drift.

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

/* ---------- Monthly commitments ---------- */
// A commitment is set up once and is due every month. Paying it writes an ordinary record whose id
// names the commitment and month, so "paid" is never stored twice and two phones cannot pay it twice.

export const payId = (c, month) => `rpay-${c.id}-${month}`;
const monthIndex = key => { const [y, m] = key.split('-').map(Number); return y * 12 + m; };
/** 1 for the first month, 2 for the next. 0 when the commitment is not running that month. */
export function turn(c, month) {
  const n = monthIndex(month) - monthIndex(c.start) + 1;
  return n >= 1 && (!c.end || dueDay(c, month) <= c.end) ? n : 0;
}
/** The last month with a payment, for a commitment that has an end date. */
export const lastMonth = c => dueDay(c, monthOf(c.end)) <= c.end ? monthOf(c.end) : shiftMonth(c.end, -1);
/** How many payments there are from start to end. 0 when it has no end date. */
export const turns = c => c.end ? Math.max(monthIndex(lastMonth(c)) - monthIndex(c.start) + 1, 0) : 0;
/** The end date that gives this many payments. */
export const endAfter = (c, n) => dueDay(c, shiftMonth(c.start, n - 1));
const realDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && dayOf(stamp(toDate(v))) === v;
/** The due day, moved back to the last day in a shorter month. */
export function dueDay(c, month) {
  const [y, m] = month.split('-').map(Number);
  return `${month}-${two(Math.min(c.day, new Date(y, m, 0).getDate()))}`;
}
export const dayLong = day => toDate(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const dayShort = day => toDate(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/** Everything due in a month: unpaid first, by due day, with the totals. */
export function plan(commitments, records, month, now = new Date()) {
  const byId = new Map(records.map(r => [r.id, r])), today = toDate(stamp(now));
  const items = commitments.flatMap(c => {
    const nth = turn(c, month);
    if (!nth) return [];
    const paid = byId.get(payId(c, month)) || null, due = dueDay(c, month);
    return [{ c, nth, paid, due, amount: paid ? paid.amount : c.amount, days: Math.round((toDate(due) - today) / 864e5) }];
  }).sort((a, b) => !!a.paid - !!b.paid || a.due.localeCompare(b.due) || a.c.made - b.c.made);
  const sum = list => list.reduce((n, i) => n + i.amount, 0);
  const all = sum(items), done = sum(items.filter(i => i.paid));
  return { items, all, done, toPay: all - done };
}

export function payment(c, month, now = new Date()) {
  const past = month < monthOf(stamp(now)); // catching up on an old month: use the day it was due
  return { id: payId(c, month), type: 'out', amount: c.amount, category: c.category, kind: c.kind, party: c.name, note: c.note, at: past ? dueDay(c, month) + 'T12:00' : stamp(now), made: now.getTime() };
}

const text = (v, n) => typeof v === 'string' ? v.replace(/\0/g, '').trim().slice(0, n) : ''; // Postgres cannot store \0
const made = v => Number.isSafeInteger(v) && v >= 0 ? v : Date.now();

export function cleanCommitment(x) {
  if (!x || typeof x !== 'object') return null;
  const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const name = text(x.name, 60);
  if (!name || !whole(x.amount, 1, MAX) || !whole(x.day, 1, 31) || typeof x.start !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(x.start)) return null;
  if (x.end && !(realDay(x.end) && turns(x) > 0)) return null; // must end after the first payment
  return {
    id: typeof x.id === 'string' && /^c[\w-]{6,24}$/.test(x.id) ? x.id : newId('c'),
    name, amount: x.amount, day: x.day, start: x.start, end: x.end || '',
    category: Object.hasOwn(CATS.out, x.category) ? x.category : 'bills',
    kind: Object.hasOwn(KINDS, x.kind) ? x.kind : 'online',
    note: text(x.note, 200), made: made(x.made)
  };
}

/** What Pundi feels and says on the home screen. */
export function pundiSays(records, { currency: cur, limit }, now = new Date(), commitments = []) {
  const next = plan(commitments, records, monthOf(stamp(now)), now).items.find(i => !i.paid && i.days <= 3);
  if (!records.length && !next) return ['happy', "Hi, I'm Pundi. Feed me your first record."];
  const today = dayOf(stamp(now));
  const month = totals(inMonth(records, monthOf(today)));
  if (limit && month.out > limit) return ['worried', `${money(month.out - limit, cur)} over your limit this month.`];
  if (next) return next.days < 0 ? ['worried', `${next.c.name} was due ${dayShort(next.due)}.`]
    : ['happy', `${next.c.name} is due ${next.days === 0 ? 'today' : next.days === 1 ? 'tomorrow' : 'on ' + dayShort(next.due)}.`];
  if (limit && month.out > limit * .85) return ['worried', `Only ${money(limit - month.out, cur)} left before your limit.`];
  const t = totals(records.filter(r => dayOf(r.at) === today));
  if (t.in && t.in >= t.out) return ['joy', `${money(t.in, cur)} came in today.`];
  if (t.out) return ['happy', `${money(t.out, cur)} went out today.`];
  return ['sleepy', 'Nothing written down today.'];
}

/** Accept only well-formed records, from a form, a backup file or the network. Returns null for anything else. */
export function cleanRecord(x) {
  if (!x || typeof x !== 'object' || !Object.hasOwn(CATS, x.type)) return null;
  if (!Number.isSafeInteger(x.amount) || x.amount <= 0 || x.amount > MAX) return null;
  if (typeof x.at !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.at) || stamp(new Date(x.at)) !== x.at) return null;
  return {
    id: typeof x.id === 'string' && /^r[\w-]{6,40}$/.test(x.id) ? x.id : newId(),
    type: x.type, amount: x.amount,
    category: Object.hasOwn(CATS[x.type], x.category) ? x.category : 'other',
    kind: Object.hasOwn(KINDS, x.kind) ? x.kind : 'cash',
    party: text(x.party, 60), note: text(x.note, 200), at: x.at,
    made: made(x.made)
  };
}
export const cleanSettings = s => ({
  currency: Object.hasOwn(CURRENCIES, s?.currency) ? s.currency : DEFAULTS.currency,
  limit: Number.isSafeInteger(s?.limit) && s.limit > 0 && s.limit <= MAX ? s.limit : 0
});
export const newId = (kind = 'r') => kind + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export function toCSV(list) {
  // A leading = + - @ would run as a formula in a spreadsheet, so quote it as text.
  const cell = v => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = newestFirst(list).map(r => [dayOf(r.at), r.at.slice(11), r.type === 'in' ? 'Money in' : 'Money out', plainAmount(r.amount), r.party, catName(r), KINDS[r.kind], r.note]);
  return '\ufeff' + [['Date', 'Time', 'In or out', 'Amount', 'From or to', 'Category', 'Kind of money', 'Note'], ...rows].map(r => r.map(cell).join(',')).join('\r\n');
}
