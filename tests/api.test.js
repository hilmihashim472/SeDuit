// Runs against a real Postgres, in a schema of its own that is dropped afterwards.
// TEST_DATABASE_URL=postgres://seduit:seduit@localhost:5432/seduit npm test
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
process.env.TZ = 'UTC';
const { connect, migrate } = await import('../server/db.js');
const { createApp } = await import('../server/app.js');

const url = process.env.TEST_DATABASE_URL, skip = url ? false : 'Set TEST_DATABASE_URL to run these';
const schema = 'test_' + Date.now(), servers = [];
let admin, db;

async function serve(options) {
  const server = createApp(db, { openSignup: true, tries: 1000, ...options }).listen(0);
  await new Promise(r => server.once('listening', r));
  servers.push(server);
  return `http://localhost:${server.address().port}`;
}
/** A browser with its own cookie. */
function person(base) {
  let cookie = '';
  return async (method, path, body, headers = {}) => {
    const res = await fetch(base + '/api' + path, { method, headers: { cookie, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, body: await res.json(), set, cookie, headers: res.headers };
  };
}
const rec = (o = {}) => ({ id: 'rabcdefgh', type: 'out', amount: 1250, category: 'food', kind: 'cash', party: 'Kedai', note: '', at: '2026-12-22T13:05', made: 1, ...o });
const plan = (o = {}) => ({ id: 'cabcdefgh', name: 'Car loan', amount: 65000, day: 31, start: '2026-12', end: '2028-11-30', category: 'transport', kind: 'online', note: '', made: 2, ...o });

before(async () => {
  if (skip) return;
  admin = connect(url);
  await admin.query(`create schema ${schema}`);
  const own = new URL(url);
  own.searchParams.set('options', `-c search_path=${schema}`);
  db = connect(own.href);
  await Promise.all([migrate(db), migrate(db)]); // two copies starting together
});
after(async () => {
  if (skip) return;
  for (const s of servers) { s.close(); s.closeAllConnections(); }
  await db.end();
  await admin.query(`drop schema ${schema} cascade`);
  await admin.end();
});

test('the first person signs up, then sign-up closes', { skip }, async () => {
  const base = await serve({ openSignup: false }), a = person(base);
  assert.deepEqual((await a('GET', '/data')).body, { error: 'Please sign in.', signup: 'first' });
  assert.equal((await a('POST', '/signup', { username: 'x', password: 'longenough' })).status, 400);
  assert.equal((await a('POST', '/signup', { username: 'aina', password: 'short' })).status, 400);
  const both = await Promise.all(['aina', 'badrul'].map(username => person(base)('POST', '/signup', { username, password: 'longenough' })));
  assert.deepEqual(both.map(r => r.status).sort(), [201, 403]);
  assert.equal((await a('GET', '/data')).body.signup, '');
  await db.query('delete from users');
});

test('signing in and out', { skip }, async () => {
  const base = await serve(), a = person(base);
  const made = await a('POST', '/signup', { username: ' Siti ', password: 'kata laluan' });
  assert.equal(made.body.user, 'siti');
  assert.match(made.set, /HttpOnly/); assert.match(made.set, /SameSite=Lax/); assert.doesNotMatch(made.set, /Secure/);
  assert.match((await person(base)('POST', '/login', { username: 'siti', password: 'kata laluan' }, { 'X-Forwarded-Proto': 'https' })).set, /Secure/);
  assert.equal((await person(base)('POST', '/signup', { username: 'SITI', password: 'another one' })).status, 409);
  const wrong = [await person(base)('POST', '/login', { username: 'siti', password: 'nope nope' }), await person(base)('POST', '/login', { username: 'nobody\0', password: 'nope nope' })];
  assert.deepEqual(wrong.map(r => r.status), [400, 400]);
  assert.equal(wrong[0].body.error, wrong[1].body.error);
  const { rows } = await db.query('select password_hash from users');
  assert.doesNotMatch(rows[0].password_hash, /kata/);
  const old = made.cookie;
  await a('POST', '/logout', {});
  assert.equal((await person(base)('GET', '/data', undefined, { cookie: old })).status, 401);
});

test('changing the password signs out other devices', { skip }, async () => {
  const base = await serve(), a = person(base), b = person(base);
  await a('POST', '/signup', { username: 'changer', password: 'first one' });
  await b('POST', '/login', { username: 'changer', password: 'first one' });
  assert.equal((await a('POST', '/password', { now: 'wrong one', next: 'second one' })).status, 400);
  assert.equal((await a('POST', '/password', { now: 'first one', next: 'second one' })).status, 200);
  assert.equal((await a('GET', '/data')).status, 200);
  assert.equal((await b('GET', '/data')).status, 401);
  assert.equal((await b('POST', '/login', { username: 'changer', password: 'second one' })).status, 200);
});

test('too many wrong passwords are stopped, right ones are not counted', { skip }, async () => {
  const base = await serve({ tries: 3 }), a = person(base);
  await a('POST', '/signup', { username: 'limit', password: 'longenough' });
  for (let i = 0; i < 5; i++) assert.equal((await a('POST', '/login', { username: 'limit', password: 'longenough' })).status, 200);
  for (let i = 0; i < 3; i++) assert.equal((await a('POST', '/login', { username: 'limit', password: 'guess ' + i })).status, 400);
  const r = await a('POST', '/login', { username: 'limit', password: 'longenough' });
  assert.equal(r.status, 429); assert.match(r.body.error, /Wait 15 minutes/);
});

test('records and commitments come back exactly as saved', { skip }, async () => {
  const a = person(await serve());
  await a('POST', '/signup', { username: 'keeper', password: 'longenough' });
  assert.equal((await a('PUT', '/records/rabcdefgh', rec())).status, 200);
  await a('PUT', '/records/rabcdefgh', rec({ amount: 9_999_999_999, party: "Mak's <b> \u{1F600} \\ \"stall\"" }));
  await a('PUT', '/commitments/cabcdefgh', plan());
  await a('PUT', '/commitments/cnoendnow', plan({ id: 'cnoendnow', end: '', made: 3 }));
  await a('PUT', '/settings', { currency: 'S$', limit: 150000, start: 20000 });
  const { body } = await a('GET', '/data');
  assert.deepEqual(body, { user: 'keeper', records: [rec({ amount: 9_999_999_999, party: "Mak's <b> \u{1F600} \\ \"stall\"" })],
    commitments: [plan(), plan({ id: 'cnoendnow', end: '', made: 3 })], settings: { currency: 'S$', limit: 150000, start: 20000 } });
  await a('DELETE', '/records/rabcdefgh'); await a('DELETE', '/commitments/cabcdefgh');
  const left = (await a('GET', '/data')).body;
  assert.equal(left.records.length, 0); assert.equal(left.commitments.length, 1);
});

test('bad input is refused, not stored', { skip }, async () => {
  const base = await serve(), a = person(base);
  await a('POST', '/signup', { username: 'strict', password: 'longenough' });
  for (const bad of [{ amount: 0 }, { amount: 1.5 }, { amount: '5' }, { type: 'x' }, { at: '2026-02-30T10:00' }, { at: 'now' }]) assert.equal((await a('PUT', '/records/rabcdefgh', rec(bad))).status, 400, JSON.stringify(bad));
  assert.equal((await a('PUT', '/records/x', rec())).status, 400);
  assert.equal((await a('PUT', '/commitments/cabcdefgh', plan({ end: '2026-12-01' }))).status, 400);
  assert.equal((await a('PUT', '/records/rabcdefgh', rec({ note: 'x'.repeat(30_000) }))).status, 413);
  assert.equal((await a('PUT', '/records/rabcdefgh')).status, 400);
  assert.equal((await a('PUT', '/records/rabcdefgh', rec({ party: 'a\0b', made: 1e300 }))).status, 200);
  const [r] = (await a('GET', '/data')).body.records;
  assert.equal(r.party, 'ab'); assert.ok(Number.isSafeInteger(r.made));
  assert.equal((await a('GET', '/nothing')).status, 404);
});

test('nobody can see or change what belongs to someone else', { skip }, async () => {
  const base = await serve(), a = person(base), b = person(base);
  await a('POST', '/signup', { username: 'one', password: 'longenough' });
  await b('POST', '/signup', { username: 'two', password: 'longenough' });
  await a('PUT', '/records/rabcdefgh', rec());
  assert.equal((await b('GET', '/data')).body.records.length, 0);
  await b('PUT', '/records/rabcdefgh', rec({ amount: 5 })); // same id, own copy
  await b('DELETE', '/data');
  assert.deepEqual((await a('GET', '/data')).body.records, [rec()]);
  for (const [m, p, body] of [['GET', '/data'], ['PUT', '/records/rabcdefgh', rec()], ['DELETE', '/data'], ['POST', '/import', { records: [rec()] }], ['PUT', '/settings', {}], ['POST', '/password', {}]])
    assert.equal((await person(base)(m, p, body)).status, 401, p);
});

test('another website cannot act for a signed-in person', { skip }, async () => {
  const a = person(await serve());
  await a('POST', '/signup', { username: 'cross', password: 'longenough' });
  for (const site of ['cross-site', 'same-site']) assert.equal((await a('DELETE', '/data', undefined, { 'Sec-Fetch-Site': site })).status, 403);
  assert.equal((await a('PUT', '/settings', { currency: 'RM' }, { 'Sec-Fetch-Site': 'same-origin' })).status, 200);
});

test('a backup restores once however often it is sent, and thousands fit', { skip }, async () => {
  const a = person(await serve());
  await a('POST', '/signup', { username: 'mover', password: 'longenough' });
  const records = Array.from({ length: 5000 }, (_, i) => rec({ id: 'r' + String(i).padStart(8, '0'), note: 'n'.repeat(100) }));
  const backup = { records: [...records, records[0], { nonsense: true }], commitments: [plan()], settings: { currency: 'RM', limit: 5000 } };
  for (let i = 0; i < 2; i++) assert.deepEqual((await a('POST', '/import', backup)).body, { records: 5001, commitments: 1 });
  const d = (await a('GET', '/data')).body;
  assert.equal(d.records.length, 5000); assert.equal(d.commitments.length, 1); assert.equal(d.settings.limit, 5000);
  await a('DELETE', '/data');
  assert.equal((await a('GET', '/data')).body.records.length, 0);
});

test('health check and safety headers', { skip }, async () => {
  const r = await person(await serve())('GET', '/health');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy'), /script-src 'self'/);
  assert.doesNotMatch(r.headers.get('content-security-policy'), /upgrade-insecure|unsafe-inline/);
  assert.equal(r.headers.get('cache-control'), 'no-store');
});
