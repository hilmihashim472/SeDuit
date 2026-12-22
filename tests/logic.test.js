import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../shared/logic.js';

const rec = (o = {}) => ({ id: 'rabcdefgh', type: 'out', amount: 1250, category: 'food', kind: 'cash', party: 'Mak Cik stall', note: '', at: '2026-12-22T13:05', made: 1, ...o });
const now = new Date(2026, 11, 22, 18, 0);

test('amounts parse to whole sen', () => {
  for (const [s, v] of [['12.5', 1250], ['1,234.50', 123450], ['12,50', 1250], ['1,234', 123400], ['.5', 50], ['19.99', 1999], ['1.', 100]]) assert.equal(L.parseAmount(s), v, s);
  for (const s of ['', '.', '0', '0.00', '-5', '1.234', 'abc', '1e5', '12,34,5', '999999999999']) assert.equal(L.parseAmount(s), null, s);
});
test('money is shown with sign and separators', () => {
  assert.equal(L.money(123450), 'RM\u00a01,234.50');
  assert.equal(L.money(-50, '$'), '-$\u00a00.50');
});
test('totals do not drift', () => {
  const t = L.totals([...Array(10).fill(rec({ amount: 10 })), rec({ type: 'in', amount: 30 })]);
  assert.deepEqual(t, { in: 30, out: 100, left: -70 });
});
test('months and days', () => {
  assert.equal(L.shiftMonth('2026-01', -1), '2025-12');
  assert.equal(L.shiftMonth('2026-12', 1), '2027-01');
  assert.equal(L.dayName('2026-12-22', now), 'Today');
  assert.equal(L.dayName('2026-12-21', now), 'Yesterday');
  assert.equal(L.clock('2026-12-22T00:05'), '12:05 am');
  assert.equal(L.clock('2026-12-22T12:00'), '12:00 pm');
});
test('ranking and shares', () => {
  const r = L.rank([rec({ amount: 300 }), rec({ amount: 100, category: 'fun' })], x => x.category);
  assert.deepEqual(r.map(x => [x.key, x.share]), [['food', .75], ['fun', .25]]);
});
test('search matches name, kind, category and amount', () => {
  const l = [rec(), rec({ party: 'Grab', category: 'transport', kind: 'online', amount: 800 })];
  assert.equal(L.search(l, { q: 'grab online' }).length, 1);
  assert.equal(L.search(l, { q: '12.50' }).length, 1);
  assert.equal(L.search(l, { kind: 'cash' })[0].party, 'Mak Cik stall');
});
test('axis top is at or above the value', () => { for (const v of [1, 99, 100, 101, 45000, 990001]) assert.ok(L.niceMax(v) >= v); });
test('Pundi reacts to the limit and to today', () => {
  const s = { currency: 'RM', limit: 1000 };
  assert.equal(L.pundiSays([], s, now)[0], 'happy');
  assert.equal(L.pundiSays([rec()], s, now)[0], 'worried');
  assert.equal(L.pundiSays([rec({ type: 'in', category: 'salary' })], s, now)[0], 'joy');
  assert.equal(L.pundiSays([rec({ at: '2026-12-01T10:00' })], { ...s, limit: 0 }, now)[0], 'sleepy');
});
test('backup records are checked', () => {
  assert.deepEqual(L.cleanRecord(rec()), rec());
  assert.equal(L.cleanRecord(rec({ amount: 1.5 })), null);
  assert.equal(L.cleanRecord(rec({ at: '2026-02-31T10:00' })), null);
  assert.equal(L.cleanRecord(rec({ type: 'constructor' })), null);
  assert.equal(L.cleanRecord(rec({ category: 'toString' })).category, 'other');
  assert.match(L.cleanRecord(rec({ id: '"><img>' })).id, /^r\w+$/);
});
test('CSV quotes text and blocks formulas', () => {
  const csv = L.toCSV([rec({ party: '=SUM(A1)', note: 'a "b", c' })]);
  assert.ok(csv.includes("'=SUM(A1)") && csv.includes('"a ""b"", c"'));
});

const com = (o = {}) => ({ id: 'cabcdefgh', name: 'Car loan', amount: 50000, day: 31, start: '2026-11', end: '2027-01-31', category: 'transport', kind: 'online', note: '', made: 1, ...o });
test('commitments run from the first month to the end date', () => {
  assert.deepEqual(['2026-10', '2026-11', '2027-01', '2027-02'].map(m => L.turn(com(), m)), [0, 1, 3, 0]);
  assert.equal(L.turn(com({ end: '' }), '2040-01'), 159);
});
test('end date counts payments', () => {
  assert.equal(L.turns(com()), 3);
  assert.equal(L.turns(com({ end: '2027-01-30' })), 2); // ends before the last due day
  assert.equal(L.turns(com({ end: '' })), 0);
  assert.equal(L.endAfter(com(), 4), '2027-02-28');
  for (const n of [1, 6, 12, 60]) assert.equal(L.turns(com({ end: L.endAfter(com(), n) })), n);
});
test('due day fits short months', () => {
  assert.equal(L.dueDay(com(), '2027-02'), '2027-02-28');
  assert.equal(L.dueDay(com(), '2028-02'), '2028-02-29');
});
test('paying writes one record and marks that month only', () => {
  const c = com({ day: 5, end: '' }), pay = L.payment(c, '2026-12', now);
  assert.deepEqual(L.cleanRecord(pay), pay);
  assert.equal(L.payment(c, '2026-12', now).id, pay.id);
  const p = L.plan([c, com({ id: 'czzzzzzzz', name: 'Rent', day: 25 })], [{ ...pay, amount: 51000 }], '2026-12', now);
  assert.deepEqual([p.all, p.done, p.toPay], [101000, 51000, 50000]);
  assert.deepEqual(p.items.map(i => [i.c.name, !!i.paid, i.days]), [['Rent', false, 3], ['Car loan', true, -17]]);
  assert.equal(L.plan([c], [pay], '2027-01', now).toPay, 50000);
  assert.equal(L.payment(c, '2026-11', now).at, '2026-11-05T12:00');
});
test('Pundi mentions what is due', () => {
  const s = { currency: 'RM', limit: 0 };
  assert.match(L.pundiSays([], s, now, [com({ day: 23 })])[1], /due tomorrow/);
  assert.equal(L.pundiSays([rec()], s, now, [com({ day: 2 })])[0], 'worried');
});
test('commitments from a backup are checked', () => {
  assert.deepEqual(L.cleanCommitment(com()), com());
  for (const bad of [{ name: ' ' }, { day: 0 }, { day: 32 }, { amount: 1.5 }, { start: '2026-13' }, { end: '2026-11-30x' }, { end: '2027-02-31' }, { end: '2026-11-01' }]) assert.equal(L.cleanCommitment(com(bad)), null);
  assert.match(L.newId('c'), /^c[\w-]{6,24}$/);
});

test('regulars are what comes up more than once, newest amount', () => {
  const list = [rec({ id: 'r1', amount: 650 }), rec({ id: 'r2', amount: 600, at: '2026-12-20T08:00' }), rec({ id: 'r3', party: 'Once' }),
    rec({ id: 'r4', party: 'Old', at: '2026-05-01T08:00' }), rec({ id: 'r5', party: 'Old', at: '2026-05-02T08:00' }),
    rec({ id: 'rpay-cabc-2026-12', party: 'Rent' }), rec({ id: 'rpay-cabc-2026-11', party: 'Rent' })];
  assert.deepEqual(L.regulars(list, now).map(r => [r.party, r.amount]), [['Mak Cik stall', 650]]);
});
test('a running month is compared with the same days of the last one', () => {
  const list = [rec({ amount: 1000 }), rec({ at: '2026-11-22T10:00', amount: 1500 }), rec({ at: '2026-11-25T10:00', amount: 9000 }), rec({ at: '2026-10-31T10:00', amount: 500 })];
  assert.deepEqual(L.versus(list, '2026-12', now), { before: '2026-11', running: true, more: -500 });
  assert.deepEqual(L.versus(list, '2026-11', now), { before: '2026-10', running: false, more: 10000 });
  assert.equal(L.versus(list, '2026-10', now), null);
});
test('the daily allowance sets commitments aside', () => {
  const c = L.cleanCommitment({ id: 'cabcdefgh', name: 'Rent', amount: 50000, day: 28, start: '2026-12' });
  const a = L.allowance([rec({ amount: 10000 })], [c], 100000, now); // 400.00 free over 10 days, today included
  assert.deepEqual([a.free, a.days, a.perDay, a.until], [40000, 10, 4000, '2026-12-31']);
  assert.equal(L.allowance([rec({ amount: 60000 })], [c], 100000, now).perDay, 0);
  const paid = L.payment(c, '2026-12', now);
  assert.equal(L.allowance([rec({ amount: 10000 }), paid], [c], 100000, now).perDay, 4000); // paying it changes nothing
});
test('starting money counts, and names are suggested while typing', () => {
  assert.equal(L.moneyLeft([rec()], L.cleanSettings({ start: 10000 })), 8750);
  assert.equal(L.cleanSettings({ start: -5 }).start, 0);
  const list = [rec(), rec({ party: 'Mydin' })];
  assert.deepEqual(L.recentParties(list, 'out', 'my').map(r => r.party), ['Mydin']);
  assert.deepEqual(L.recentParties(list, 'out', 'mydin'), []);
  assert.equal(L.search(list, { cat: 'food', party: 'Mydin' }).length, 1);
});
