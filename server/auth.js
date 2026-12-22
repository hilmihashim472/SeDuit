// Passwords and sign-in sessions.
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const COOKIE = 'seduit', DAY = 864e5, KEEP = 90 * DAY;
const N = 2 ** 15, r = 8, p = 3;
const derive = (password, salt, o) => promisify(scrypt)(password.normalize('NFKC'), salt, 32, { ...o, maxmem: 64 * 1024 * 1024 });

export async function hashPassword(password) {
  const salt = randomBytes(16);
  return ['scrypt', N, r, p, salt.toString('base64'), (await derive(password, salt, { N, r, p })).toString('base64')].join('$');
}
const NOBODY = await hashPassword(randomBytes(16).toString('hex'));
/** Takes just as long for a username that does not exist, so timing does not reveal who has an account. */
export async function passwordFits(password, stored) {
  const [, n, rr, pp, salt, key] = (stored || NOBODY).split('$');
  const same = timingSafeEqual(await derive(password, Buffer.from(salt, 'base64'), { N: +n, r: +rr, p: +pp }), Buffer.from(key, 'base64'));
  return same && !!stored;
}

const hashToken = token => createHash('sha256').update(token).digest();
const readCookie = req => (req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
const cookieOptions = req => ({ httpOnly: true, sameSite: 'lax', secure: req.secure, path: '/' });
const setCookie = (req, res, token) => res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: KEEP });

export async function startSession(db, req, res, userId) {
  const token = randomBytes(32).toString('base64url');
  await db.query('delete from sessions where expires_at < now()');
  await db.query('insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)', [hashToken(token), userId, new Date(Date.now() + KEEP)]);
  setCookie(req, res, token);
}
export async function endSession(db, req, res) {
  const token = readCookie(req);
  if (token) await db.query('delete from sessions where token_hash = $1', [hashToken(token)]);
  res.clearCookie(COOKIE, cookieOptions(req));
}
/** The signed-in user, or null. Someone who keeps using SeDuit stays signed in. */
export async function whoIs(db, req, res) {
  const token = readCookie(req);
  if (!token) return null;
  const { rows: [s] } = await db.query(`select u.id, u.username, u.password_hash, u.currency, u.month_limit, u.start_money, s.expires_at
    from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()`, [hashToken(token)]);
  if (!s) return null;
  if (s.expires_at - Date.now() < KEEP - 7 * DAY) {
    await db.query('update sessions set expires_at = $2 where token_hash = $1', [hashToken(token), new Date(Date.now() + KEEP)]);
    setCookie(req, res, token);
  }
  return s;
}
export const endOtherSessions = (db, req, userId) =>
  db.query('delete from sessions where user_id = $1 and token_hash <> $2', [userId, hashToken(readCookie(req) || '')]);
