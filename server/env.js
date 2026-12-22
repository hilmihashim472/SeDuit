// Import this first.
try { process.loadEnvFile(); } catch { /* no .env file: on a server the settings come from outside */ }
process.env.TZ = 'UTC'; // records carry the person's own clock time, so the server must not shift it
