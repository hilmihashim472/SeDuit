import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';

pg.types.setTypeParser(pg.types.builtins.INT8, Number); // every bigint here fits a JS number

export function connect(url = process.env.DATABASE_URL) {
  if (!url) throw new Error('DATABASE_URL is not set. It looks like postgres://user:password@host:5432/database');
  const pool = new pg.Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 5000 });
  pool.on('error', e => console.error('Lost an idle database connection:', e.message));
  return pool;
}

export async function transaction(pool, work) {
  const client = await pool.connect();
  let broken;
  try {
    await client.query('begin');
    const result = await work(client);
    await client.query('commit');
    return result;
  } catch (e) {
    await client.query('rollback').catch(x => { broken = x; });
    throw e;
  } finally {
    client.release(broken);
  }
}

/** Run the .sql files that have not run yet, in order. Safe when two copies of the app start together. */
export async function migrate(pool) {
  const dir = new URL('./migrations/', import.meta.url);
  await transaction(pool, async db => {
    await db.query('select pg_advisory_xact_lock(7338481)');
    await db.query('create table if not exists migrations (name text primary key, ran_at timestamptz not null default now())');
    const done = new Set((await db.query('select name from migrations')).rows.map(r => r.name));
    for (const name of (await readdir(dir)).filter(f => f.endsWith('.sql')).sort()) {
      if (done.has(name)) continue;
      await db.query(await readFile(new URL(name, dir), 'utf8'));
      await db.query('insert into migrations (name) values ($1)', [name]);
      console.log('Database updated:', name);
    }
  });
}
