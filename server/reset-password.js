// Forgot a password? Run this on the server: npm run reset-password -- <username>
import './env.js';
import { randomBytes } from 'node:crypto';
import { connect } from './db.js';
import { hashPassword } from './auth.js';

const db = connect(), username = (process.argv[2] || '').toLowerCase();
const password = randomBytes(9).toString('base64url');
const { rows: [user] } = await db.query('update users set password_hash = $2 where username = $1 returning id', [username, await hashPassword(password)]);
if (user) {
  await db.query('delete from sessions where user_id = $1', [user.id]);
  console.log(`New password for ${username}: ${password}\nSign in with it, then change it under Me.`);
} else {
  const { rows } = await db.query('select username from users order by username');
  console.log(`Usage: npm run reset-password -- <username>\nAccounts: ${rows.map(r => r.username).join(', ') || 'none yet'}`);
  process.exitCode = 1;
}
await db.end();
