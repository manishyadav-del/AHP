// Path: lib/db.ts
import mysql from 'mysql2/promise';

let internalPool: any = null;

function parseDbUrl(url: string) {
  try {
    const parsed = new URL(url.replace(/^["']|["']$/g, ''));
    return {
      host: parsed.hostname || '127.0.0.1',
      port: parsed.port ? parseInt(parsed.port, 10) : 3306,
      user: decodeURIComponent(parsed.username || 'root'),
      password: decodeURIComponent(parsed.password || ''),
      database: (parsed.pathname || '/').replace(/^\//, ''),
    };
  } catch {
    return null;
  }
}

function getPool() {
  if (!internalPool) {
    // Prefer individual env vars; fall back to parsing DATABASE_URL
    const dbConfig = (process.env.DB_HOST)
      ? {
          host: process.env.DB_HOST,
          port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME,
        }
      : parseDbUrl(process.env.DATABASE_URL || '') || {
          host: '127.0.0.1',
          port: 3306,
          user: 'root',
          password: '',
          database: 'authentication_db',
        };

    internalPool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return internalPool;
}

// Use a Proxy to lazy-load the mysql pool.
// This prevents connection handles from being opened during next build imports,
// avoiding Node/libuv crashes on worker thread exit.
const pool = new Proxy({} as any, {
  get(target, prop) {
    const p = getPool();
    const value = p[prop];
    if (typeof value === 'function') {
      return value.bind(p);
    }
    return value;
  }
});

export default pool;

