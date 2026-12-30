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
`, `
ALTER TABLE users ADD COLUMN coach INTEGER NOT NULL DEFAULT 0;
CREATE TABLE api_tokens(hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, label TEXT NOT NULL, grants TEXT NOT NULL, created INTEGER NOT NULL, used INTEGER, expires INTEGER) STRICT;
CREATE TABLE services(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, name TEXT NOT NULL, secret TEXT NOT NULL, state TEXT NOT NULL DEFAULT '{}', next INTEGER, PRIMARY KEY(user_id, name)) STRICT;
CREATE TABLE hooks(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, label TEXT NOT NULL, secret TEXT NOT NULL, events TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, ok_at INTEGER, error TEXT, error_at INTEGER) STRICT;
CREATE TABLE jobs(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, target TEXT NOT NULL, event TEXT NOT NULL, ref TEXT NOT NULL, body TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, due INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'waiting', error TEXT, created INTEGER NOT NULL, done INTEGER, UNIQUE(kind, target, event, ref)) STRICT;
CREATE INDEX jobs_due ON jobs(state, due);
CREATE TABLE feeds(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, hash TEXT NOT NULL UNIQUE, created INTEGER NOT NULL, seen INTEGER) STRICT;
CREATE TABLE oidc_ids(issuer TEXT NOT NULL, sub TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created INTEGER NOT NULL, PRIMARY KEY(issuer, sub)) STRICT;
CREATE TABLE audit(id INTEGER PRIMARY KEY, at INTEGER NOT NULL, user_id TEXT, name TEXT, action TEXT NOT NULL, note TEXT, ip TEXT) STRICT;
CREATE TABLE clubs(id TEXT PRIMARY KEY, name TEXT NOT NULL, created INTEGER NOT NULL) STRICT;
CREATE TABLE club_staff(club_id TEXT NOT NULL REFERENCES clubs(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, PRIMARY KEY(club_id, user_id)) STRICT;
CREATE TABLE links(id TEXT PRIMARY KEY, member_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, coach_id TEXT REFERENCES users(id) ON DELETE CASCADE, club_id TEXT REFERENCES clubs(id) ON DELETE CASCADE, grants TEXT NOT NULL, created INTEGER NOT NULL, CHECK((coach_id IS NULL) <> (club_id IS NULL)), UNIQUE(member_id, coach_id), UNIQUE(member_id, club_id)) STRICT;
`, `
CREATE TABLE food_tables(id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, source TEXT NOT NULL, count INTEGER NOT NULL, created INTEGER NOT NULL, by_name TEXT NOT NULL) STRICT;
CREATE TABLE table_foods(table_id TEXT NOT NULL REFERENCES food_tables(id) ON DELETE CASCADE, key TEXT NOT NULL, barcode TEXT, data TEXT NOT NULL, PRIMARY KEY(table_id, key)) STRICT, WITHOUT ROWID;
CREATE INDEX table_foods_barcode ON table_foods(barcode) WHERE barcode IS NOT NULL;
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
