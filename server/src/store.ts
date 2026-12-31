import { KINDS, type Change, type DataOf, type Kind, type Rec } from '@openlife/shared/schema.ts'
import { mergeLive } from '@openlife/shared/live-edit.ts'
import { tx, type Db } from './db.ts'

type Row = { kind: Kind, id: string, rev: number, updated: number, deleted: number, data: string | null }
const out = (r: Row): Change => ({ kind: r.kind, id: r.id, updatedAt: r.updated, ...(r.deleted ? { deleted: true } : { data: JSON.parse(r.data!) }) })

/** What one write did, as stored: `was` and `now` are JSON, null when there is nothing. */
export type Written = { kind: Kind, id: string, was: string | null, now: string | null }
export class Store {
  db: Db
  /** Called once the write is safe on disk. */
  onChange?: (user: string, list: Written[]) => void
  constructor(db: Db) { this.db = db }

  /** Newest edit wins, record by record. Answers what was refused so the sender can take the kept version. */
  apply(user: string, changes: Change[], now = Date.now()): { rev: number, kept: Change[], invalid: { kind: string, id: string, error: string }[] } {
    const written: Written[] = []
    const r = tx(this.db, () => {
      const kept: Change[] = [], invalid: { kind: string, id: string, error: string }[] = []
      const get = this.db.prepare('SELECT kind,id,rev,updated,deleted,data FROM records WHERE user_id=? AND kind=? AND id=?')
      const put = this.db.prepare('INSERT INTO records(user_id,kind,id,rev,updated,deleted,data) VALUES(?,?,?,?,?,?,?) ON CONFLICT(user_id,kind,id) DO UPDATE SET rev=excluded.rev,updated=excluded.updated,deleted=excluded.deleted,data=excluded.data')
      const start = this.rev(user)
      let rev = start
      for (const c of changes) {
        let data: string | null = null
        if (!c.deleted) {
          const p = KINDS[c.kind].safeParse(c.data)
          if (!p.success) { invalid.push({ kind: c.kind, id: c.id, error: p.error.issues.slice(0, 3).map(i => `${i.path.join('.')}: ${i.message}`).join('; ') }); continue }
          data = JSON.stringify(p.data)
        }
        // A phone with a clock in the future must not win every later conflict.
        let updated = Math.min(c.updatedAt, now + 60000)
        const old = get.get(user, c.kind, c.id) as Row | undefined
        // A running workout changed on both sides at once, by a phone and by an assistant: nothing of either is lost.
        if (c.kind === 'workout' && old?.data && data && !old.deleted && old.data !== data) {
          const both = mergeLive(JSON.parse(old.data), JSON.parse(data), updated >= old.updated)
          if (both) { data = JSON.stringify(KINDS.workout.parse(both)); updated = Math.max(updated, old.updated) + 1; kept.push({ kind: c.kind, id: c.id, updatedAt: updated, data: JSON.parse(data) }) }
        }
        if (old && old.updated > updated) { kept.push(out(old)); continue }
        if (old && old.data === data && !!old.deleted === !!c.deleted) continue
        put.run(user, c.kind, c.id, ++rev, updated, c.deleted ? 1 : 0, data)
        written.push({ kind: c.kind, id: c.id, was: old && !old.deleted ? old.data : null, now: data })
      }
      if (rev !== start) this.db.prepare('UPDATE users SET rev=? WHERE id=?').run(rev, user)
      return { rev, kept, invalid }
    })
    if (written.length) try { this.onChange?.(user, written) } catch (e) { console.error('after a write', e) }
    return r
  }
  rev(user: string) { return (this.db.prepare('SELECT rev FROM users WHERE id=?').get(user) as { rev: number } | undefined)?.rev ?? 0 }
  since(user: string, rev: number, limit = 2000): { changes: Change[], rev: number, more: boolean } {
    const rows = this.db.prepare('SELECT kind,id,rev,updated,deleted,data FROM records WHERE user_id=? AND rev>? ORDER BY rev LIMIT ?').all(user, rev, limit + 1) as Row[]
    const more = rows.length > limit, page = rows.slice(0, limit)
    return { changes: page.map(out), rev: more ? page.at(-1)!.rev : Math.max(rev, this.rev(user)), more }
  }
  get<K extends Kind>(user: string, kind: K, id: string): DataOf<K> | undefined {
    const r = this.db.prepare('SELECT data FROM records WHERE user_id=? AND kind=? AND id=? AND deleted=0').get(user, kind, id) as { data: string } | undefined
    return r && JSON.parse(r.data)
  }
  /** Records of one kind; dates compare on the record's own date, or its id for one-per-day kinds. */
  list<K extends Kind>(user: string, kind: K, o: { from?: string | undefined, to?: string | undefined } = {}): Rec<K>[] {
    const rows = this.db.prepare(`SELECT kind,id,updated,data FROM records WHERE user_id=? AND kind=? AND deleted=0
      AND (? IS NULL OR coalesce(json_extract(data,'$.date'),id)>=?) AND (? IS NULL OR coalesce(json_extract(data,'$.date'),id)<=?)
      ORDER BY coalesce(json_extract(data,'$.date'),id), id`).all(user, kind, o.from ?? null, o.from ?? null, o.to ?? null, o.to ?? null) as { kind: K, id: string, updated: number, data: string }[]
    return rows.map(r => ({ kind: r.kind, id: r.id, updatedAt: r.updated, data: JSON.parse(r.data) }))
  }
  put<K extends Kind>(user: string, kind: K, id: string, data: unknown): DataOf<K> {
    const old = this.db.prepare('SELECT updated FROM records WHERE user_id=? AND kind=? AND id=?').get(user, kind, id) as { updated: number } | undefined
    const r = this.apply(user, [{ kind, id, data, updatedAt: Math.max(Date.now(), old?.updated ?? 0) }])
    if (r.invalid.length) throw new Invalid(r.invalid[0]!.error)
    return this.get(user, kind, id)!
  }
  remove(user: string, kind: Kind, id: string): boolean {
    if (!this.get(user, kind, id)) return false
    const r = this.apply(user, [{ kind, id, deleted: true, updatedAt: Date.now() }])
    if (r.invalid.length) throw new Invalid(r.invalid[0]!.error)
    return true
  }
}
export class Invalid extends Error {}
