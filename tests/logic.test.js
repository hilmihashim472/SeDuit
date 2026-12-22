import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logic.js';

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
