import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import type BetterSqlite3 from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

type DB = BetterSQLite3Database<typeof schema>;

// Open SQLite lazily: importing better-sqlite3 eagerly loads a native addon,
// which crashes Next.js build workers during "Collecting page data". Deferring
// the require until the first query keeps `next build` from segfaulting.
const globalForDb = globalThis as unknown as { __db?: DB };

function createDb(): DB {
  const require = createRequire(import.meta.url);
  const Database = require('better-sqlite3') as new (path: string) => BetterSqlite3.Database;
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'cms.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const conn = new Database(dbPath);
  conn.pragma('journal_mode = WAL');
  conn.pragma('foreign_keys = ON');
  return drizzle(conn, { schema });
}

function getDb(): DB {
  if (!globalForDb.__db) globalForDb.__db = createDb();
  return globalForDb.__db;
}

// Proxy so existing `db.select()` call sites work unchanged against the lazy connection.
export const db = new Proxy({} as DB, {
  get(_target, prop) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === 'function'
      ? (value as (...args: unknown[]) => unknown).bind(real)
      : value;
  },
});

export { schema };

