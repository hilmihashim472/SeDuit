import './env.js';
import { connect, migrate } from './db.js';
import { createApp } from './app.js';

let db;
try {
  db = connect();
  // On a fresh deploy the database may still be starting.
  for (let left = 15; ; left--) {
    try { await db.query('select 1'); break; }
    catch (e) {
      if (!left) throw e;
      console.log(`Waiting for the database (${e.code || e.message})`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  await migrate(db);
} catch (e) {
  console.error('SeDuit could not start.', e.message || e.code);
  process.exit(1);
}

const port = Number(process.env.PORT) || 3000;
const server = createApp(db).listen(port, e => {
  if (e) { console.error('SeDuit could not start.', e.message); process.exit(1); }
  console.log(`SeDuit is running on port ${port}`);
});
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => {
  setTimeout(() => process.exit(0), 8000).unref();
  server.close(() => db.end().finally(() => process.exit(0)));
  server.closeIdleConnections();
});
