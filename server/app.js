import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { cleanRecord, cleanCommitment, cleanSettings } from '../shared/logic.js';
import { transaction } from './db.js';
import { endOtherSessions, endSession, hashPassword, passwordFits, startSession, whoIs } from './auth.js';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));

/** An answer meant for the person, as { error } with a status. */
class Refusal extends Error { constructor(status, message) { super(message); this.status = status; } }

export function createApp(db, { openSignup = process.env.ALLOW_SIGNUP === 'true', tries = 10 } = {}) {
  const app = express();
  app.set('trust proxy', 1); // Coolify's proxy says who is calling and whether it was https
  app.use(helmet({
    contentSecurityPolicy: { directives: { 'script-src': ["'self'"], 'style-src': ["'self'"], 'font-src': ["'self'"], 'upgrade-insecure-requests': null } },
    strictTransportSecurity: { includeSubDomains: false }
  }));

  const api = express.Router();
  app.use('/api', api);
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const from = req.get('Sec-Fetch-Site'); // set by the browser: another website cannot act for a signed-in person
    if (req.method !== 'GET' && from && from !== 'same-origin') throw new Refusal(403, 'Not allowed from another website.');
    next();
  });
  api.get('/health', async (req, res) => {
    try { await db.query('select 1'); res.json({ ok: true }); } catch { res.status(503).json({ ok: false }); }
  });

  const small = express.json({ limit: '20kb' }), backup = express.json({ limit: '10mb' }); // a backup can hold years of records
  api.use((req, res, next) => req.path === '/import' ? next() : small(req, res, next));

  /* ---------- Accounts ---------- */

  /** 'first' when nobody has an account yet, 'open' when others may join, otherwise ''. */
  const canSignUp = async (q = db) => !(await q.query('select 1 from users limit 1')).rows.length ? 'first' : openSignup ? 'open' : '';
  // Only wrong answers count towards the limit.
  const careful = rateLimit({ windowMs: 15 * 60_000, limit: tries, skipSuccessfulRequests: true, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many tries. Wait 15 minutes and try again.' } });
  const word = v => typeof v === 'string' ? v : '';
  const goodPassword = v => {
    if (word(v).length < 8) throw new Refusal(400, 'Use a password of 8 characters or more.');
    if (v.length > 200) throw new Refusal(400, 'That password is too long.');
    return v;
  };

  api.post('/signup', careful, async (req, res) => {
    const username = word(req.body?.username).trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) throw new Refusal(400, 'Use 3 to 30 letters or numbers for the username, with no spaces.');
    const password = goodPassword(req.body.password);
    if (!await canSignUp()) throw new Refusal(403, 'Sign-up is closed on this SeDuit.');
    const hash = await hashPassword(password);
    const user = await transaction(db, async q => {
      await q.query('select pg_advisory_xact_lock(7338482)'); // two people cannot both be first
      if (!await canSignUp(q)) throw new Refusal(403, 'Sign-up is closed on this SeDuit.');
      const { rows } = await q.query('insert into users (username, password_hash) values ($1, $2) on conflict do nothing returning *', [username, hash]);
      if (!rows[0]) throw new Refusal(409, 'That username is taken.');
      return rows[0];
    });
    await startSession(db, req, res, user.id);
    res.status(201).json(await everything(user));
  });
  api.post('/login', careful, async (req, res) => {
    const { rows: [user] } = await db.query('select * from users where username = $1', [word(req.body?.username).replace(/\0/g, '').trim().toLowerCase()]);
    if (!await passwordFits(word(req.body?.password).slice(0, 200), user?.password_hash)) throw new Refusal(400, 'The username or password is not right.');
    await endSession(db, req, res);
    await startSession(db, req, res, user.id);
    res.json(await everything(user));
  });
  api.post('/logout', async (req, res) => { await endSession(db, req, res); res.json({ ok: true }); });

  /* ---------- Everything below needs a signed-in person ---------- */

  api.use(async (req, res, next) => {
    req.user = await whoIs(db, req, res);
    if (!req.user) return res.status(401).json({ error: 'Please sign in.', signup: await canSignUp() });
    next();
  });
  api.post('/password', careful, async (req, res) => {
    if (!await passwordFits(word(req.body?.now).slice(0, 200), req.user.password_hash)) throw new Refusal(400, 'Your current password is not right.');
    await db.query('update users set password_hash = $2 where id = $1', [req.user.id, await hashPassword(goodPassword(req.body.next))]);
    await endOtherSessions(db, req, req.user.id);
    res.json({ ok: true });
  });

  async function everything(user) {
    const [records, commitments] = await Promise.all([
      db.query(`select id, type, amount, category, kind, party, note, to_char(at, 'YYYY-MM-DD"T"HH24:MI') as at, made from records where user_id = $1 order by at desc`, [user.id]),
      db.query(`select id, name, amount, day, start, coalesce(to_char("end", 'YYYY-MM-DD'), '') as "end", category, kind, note, made from commitments where user_id = $1 order by made`, [user.id])
    ]);
    return { user: user.username, records: records.rows, commitments: commitments.rows, settings: { currency: user.currency, limit: user.month_limit, start: user.start_money } };
  }
  api.get('/data', async (req, res) => res.json(await everything(req.user)));

  const unique = list => JSON.stringify([...new Map(list.map(x => [x.id, x])).values()]);
  // Saving the same id again replaces it, so a retry or a repeat restore adds no doubles.
  const putRecords = (q, user, list) => q.query(`insert into records (user_id, id, type, amount, category, kind, party, note, at, made)
    select $1, id, type, amount, category, kind, party, note, at, made
    from jsonb_to_recordset($2::jsonb) as x(id text, type text, amount bigint, category text, kind text, party text, note text, at timestamp, made bigint)
    on conflict (user_id, id) do update set type = excluded.type, amount = excluded.amount, category = excluded.category, kind = excluded.kind,
      party = excluded.party, note = excluded.note, at = excluded.at, made = excluded.made`, [user.id, unique(list)]);
  const putCommitments = (q, user, list) => q.query(`insert into commitments (user_id, id, name, amount, day, start, "end", category, kind, note, made)
    select $1, id, name, amount, day, start, nullif("end", '')::date, category, kind, note, made
    from jsonb_to_recordset($2::jsonb) as x(id text, name text, amount bigint, day smallint, start text, "end" text, category text, kind text, note text, made bigint)
    on conflict (user_id, id) do update set name = excluded.name, amount = excluded.amount, day = excluded.day, start = excluded.start, "end" = excluded."end",
      category = excluded.category, kind = excluded.kind, note = excluded.note, made = excluded.made`, [user.id, unique(list)]);

  for (const [path, table, clean, put] of [['/records', 'records', cleanRecord, putRecords], ['/commitments', 'commitments', cleanCommitment, putCommitments]]) {
    api.put(path + '/:id', async (req, res) => {
      const item = clean({ ...req.body, id: req.params.id });
      if (item?.id !== req.params.id) throw new Refusal(400, 'Some of the details are not right.');
      await put(db, req.user, [item]);
      res.json(item);
    });
    api.delete(path + '/:id', async (req, res) => {
      await db.query(`delete from ${table} where user_id = $1 and id = $2`, [req.user.id, req.params.id.replace(/\0/g, '')]);
      res.json({ ok: true });
    });
  }
  const saveSettings = async (q, user, s) => {
    const next = cleanSettings(s);
    await q.query('update users set currency = $2, month_limit = $3, start_money = $4 where id = $1', [user.id, next.currency, next.limit, next.start]);
    return next;
  };
  api.put('/settings', async (req, res) => res.json(await saveSettings(db, req.user, req.body)));
  /** All of a backup, or none of it. */
  api.post('/import', backup, async (req, res) => {
    const list = (v, clean) => Array.isArray(v) ? v.map(clean).filter(Boolean) : [];
    const records = list(req.body?.records, cleanRecord), commitments = list(req.body?.commitments, cleanCommitment);
    await transaction(db, async q => {
      await putRecords(q, req.user, records);
      await putCommitments(q, req.user, commitments);
      if (req.body?.settings) await saveSettings(q, req.user, req.body.settings);
    });
    res.json({ records: records.length, commitments: commitments.length });
  });
  api.delete('/data', async (req, res) => {
    await transaction(db, async q => {
      await q.query('delete from records where user_id = $1', [req.user.id]);
      await q.query('delete from commitments where user_id = $1', [req.user.id]);
    });
    res.json({ ok: true });
  });
  api.use((req, res) => res.status(404).json({ error: 'Not found.' }));

  /* ---------- The React app, once built ---------- */

  app.use('/assets', express.static(DIST + '/assets', { immutable: true, maxAge: '1y' })); // names change with the content
  app.use(express.static(DIST, { setHeaders: res => res.set('Cache-Control', 'no-cache') }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(req.method, req.path, err);
    res.status(status).json({ error: err instanceof Refusal ? err.message : status === 413 ? 'That is too big.' : status < 500 ? 'That could not be read.' : 'Something went wrong on the server.' });
  });
  return app;
}
