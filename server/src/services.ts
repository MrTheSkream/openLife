import type { Db } from './db.ts'
import { seal, unseal } from './vault.ts'

/** One row per person and service: what is secret is sealed, the rest is a small state the pages show. */
export class Services {
  db: Db
  constructor(db: Db) { this.db = db }
  secret<T>(user: string, name: string): T | null { const r = this.db.prepare('SELECT secret FROM services WHERE user_id=? AND name=?').get(user, name) as { secret: string } | undefined; return r ? unseal<T>(`${user}/${name}`, r.secret) : null }
  state<T>(user: string, name: string): T | null { const r = this.db.prepare('SELECT state FROM services WHERE user_id=? AND name=?').get(user, name) as { state: string } | undefined; return r ? JSON.parse(r.state) : null }
  keep(user: string, name: string, secret: unknown) { this.db.prepare('INSERT INTO services(user_id,name,secret) VALUES(?,?,?) ON CONFLICT(user_id,name) DO UPDATE SET secret=excluded.secret').run(user, name, seal(`${user}/${name}`, secret)) }
  note(user: string, name: string, state: object, next?: number | null) {
    const s = { ...this.state<object>(user, name), ...state }
    if (next === undefined) this.db.prepare('UPDATE services SET state=? WHERE user_id=? AND name=?').run(JSON.stringify(s), user, name)
    else this.db.prepare('UPDATE services SET state=?,next=? WHERE user_id=? AND name=?').run(JSON.stringify(s), next, user, name)
  }
  drop(user: string, name: string) { this.db.prepare('DELETE FROM services WHERE user_id=? AND name=?').run(user, name) }
  due(name: string, now: number) { return (this.db.prepare('SELECT user_id FROM services WHERE name=? AND next<=?').all(name, now) as { user_id: string }[]).map(r => r.user_id) }
}
