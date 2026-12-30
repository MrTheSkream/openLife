import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const MIGRATIONS = [`
CREATE TABLE users(id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, pass TEXT, admin INTEGER NOT NULL DEFAULT 0, rev INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL) STRICT;
CREATE TABLE sessions(hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, label TEXT NOT NULL, client_id TEXT, created INTEGER NOT NULL, used INTEGER NOT NULL, expires INTEGER NOT NULL) STRICT;
CREATE TABLE passkeys(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, key BLOB NOT NULL, counter INTEGER NOT NULL, transports TEXT, label TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
CREATE TABLE codes(hash TEXT PRIMARY KEY, kind TEXT NOT NULL, user_id TEXT REFERENCES users(id) ON DELETE CASCADE, data TEXT, expires INTEGER NOT NULL) STRICT;
CREATE TABLE oauth_clients(id TEXT PRIMARY KEY, name TEXT NOT NULL, redirects TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
CREATE TABLE records(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, id TEXT NOT NULL, rev INTEGER NOT NULL, updated INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, data TEXT, PRIMARY KEY(user_id, kind, id)) STRICT, WITHOUT ROWID;
CREATE INDEX records_rev ON records(user_id, rev);
CREATE TABLE media(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, type TEXT NOT NULL, size INTEGER NOT NULL, created INTEGER NOT NULL) STRICT;
CREATE TABLE push(endpoint TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, keys TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
`, `
CREATE TABLE shares(hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, label TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER) STRICT;
`]
export type Db = DatabaseSync
export function openDb(dir: string): Db {
  if (dir !== ':memory:') mkdirSync(join(dir, 'media'), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(dir === ':memory:' ? dir : join(dir, 'openlife.db'))
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA synchronous=NORMAL;')
  const { user_version: v } = db.prepare('PRAGMA user_version').get() as { user_version: number }
  for (let i = v; i < MIGRATIONS.length; i++) tx(db, () => { db.exec(MIGRATIONS[i]!); db.exec(`PRAGMA user_version=${i + 1}`) })
  return db
}
export function tx<T>(db: Db, f: () => T): T {
  db.exec('BEGIN IMMEDIATE')
  try { const r = f(); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e }
}
