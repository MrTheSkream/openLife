import { newId } from '@openlife/shared/schema.ts'
import type { Db } from './db.ts'
import { whyNot } from './fetch.ts'

const MIN = 60000
/** Waits between tries: about a day and a half in all. */
export const WAITS = [MIN, 5 * MIN, 30 * MIN, 2 * 60 * MIN, 6 * 60 * MIN, 12 * 60 * MIN, 12 * 60 * MIN]
export type Job = { id: string, user_id: string, kind: string, target: string, event: string, ref: string, body: string, tries: number, created: number }
/** Trying again would not help. */
export class Hopeless extends Error {}
/** Messages to other services: kept in the database until they are delivered, and never sent twice for the same event. */
export class Outbox {
  db: Db; hands: Record<string, (j: Job) => Promise<void>> = {}; busy: Promise<void> | null = null; live = false
  constructor(db: Db) { this.db = db }
  add(user: string, kind: string, target: string, event: string, ref: string, body: unknown): string | null {
    const id = newId(), now = Date.now()
    const r = this.db.prepare('INSERT INTO jobs(id,user_id,kind,target,event,ref,body,due,created) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING').run(id, user, kind, target, event, ref, JSON.stringify(body), now, now)
    if (this.live) setImmediate(() => void this.run())
    return r.changes ? id : null
  }
  /** Sends everything that is due. Calls made meanwhile wait for the same round. */
  run(now = Date.now()): Promise<void> { return this.busy ??= this.round(now).finally(() => { this.busy = null }) }
  async round(now: number) {
    this.db.prepare("DELETE FROM jobs WHERE state<>'waiting' AND done<?").run(now - 30 * 86400000)
    for (;;) {
      const l = this.db.prepare("SELECT id,user_id,kind,target,event,ref,body,tries,created FROM jobs WHERE state='waiting' AND due<=? ORDER BY due LIMIT 8").all(now) as Job[]
      if (!l.length) return
      await Promise.all(l.map(j => this.one(j, now)))
    }
  }
  async one(j: Job, now: number) {
    try {
      const h = this.hands[j.kind]; if (!h) throw new Hopeless('unknown')
      await h(j)
      this.db.prepare("UPDATE jobs SET state='ok',tries=tries+1,error=NULL,done=? WHERE id=?").run(now, j.id)
    } catch (e) {
      const wait = e instanceof Hopeless ? undefined : WAITS[j.tries]
      this.db.prepare('UPDATE jobs SET state=?,tries=tries+1,error=?,due=?,done=? WHERE id=?').run(wait ? 'waiting' : 'failed', e instanceof Hopeless ? e.message : whyNot(e), now + (wait ?? 0), wait ? null : now, j.id)
    }
  }
  recent(user: string, kind: string, target: string, n = 8) { return this.db.prepare('SELECT id,event,state,tries,error,created,due FROM jobs WHERE user_id=? AND kind=? AND target=? ORDER BY created DESC, id DESC LIMIT ?').all(user, kind, target, n) as { id: string, event: string, state: string, tries: number, error: string | null, created: number, due: number }[] }
  retry(user: string, kind: string, target: string) { this.db.prepare("UPDATE jobs SET state='waiting',tries=0,due=?,done=NULL WHERE user_id=? AND kind=? AND target=? AND state='failed'").run(Date.now(), user, kind, target) }
}
