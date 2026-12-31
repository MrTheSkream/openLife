import { createHmac } from 'node:crypto'
import { daysBetween, isoIn } from '@openlife/shared/dates.ts'
import { exerciseById } from '@openlife/shared/exercises.ts'
import { newId, type Profile, type Weight, type Workout } from '@openlife/shared/schema.ts'
import { counts, records, sessionsOf, setsOf, volumeOf } from '@openlife/shared/training.ts'
import { secret } from './auth.ts'
import type { Db } from './db.ts'
import { checkAddress, send, whyNot } from './fetch.ts'
import type { Job, Outbox } from './outbox.ts'
import { bodied } from './body.ts'
import type { Store, Written } from './store.ts'
import { seal, unseal } from './vault.ts'

export const EVENTS = ['workout', 'record', 'weighin', 'workoutChanged', 'workoutDeleted'] as const
/** Merging two exercises or restoring a copy rewrites many workouts at once: beyond this, nobody corrected them one by one. */
const BULK = 20
export type Event = typeof EVENTS[number]
/** A workout without what the app writes by itself. */
const plain = (w: Workout) => JSON.stringify({ ...w, seenAt: undefined, asked: undefined, left: undefined, heart: undefined, kcal: undefined, exercises: w.exercises.map(e => ({ ...e, bodyKg: undefined, sets: e.sets.map(s => ({ ...s, hr: undefined })) })) })
/** What just happened, worked out from the writes. Imports and old days say nothing. */
export function happenings(store: Store, user: string, list: Written[], now = new Date()): { event: Event, ref: string, data: Record<string, unknown> }[] {
  if (!list.some(w => w.kind === 'workout' || (w.now && w.kind === 'weight'))) return []
  const p = store.get(user, 'profile', 'me') as Profile | undefined, today = isoIn(now, p?.timeZone ?? 'UTC'), fresh = (d: string) => Math.abs(daysBetween(d, today)) <= 2, out: ReturnType<typeof happenings> = []
  const name = (id: string, n: string) => exerciseById.get(id)?.en ?? n, bulk = list.filter(w => w.kind === 'workout' && w.was).length > BULK, kg = bodied(store, user)
  const about = (id: string, d: Workout) => ({ id, name: d.name, date: d.date, ...(d.routineId ? { routineId: d.routineId, routine: store.get(user, 'routine', d.routineId)?.name } : {}), ...(d.start ? { start: d.start } : {}), ...(d.end ? { end: d.end } : {}), ...(d.durationSec ? { durationSec: Math.round(d.durationSec) } : {}), sets: setsOf(d), volumeKg: volumeOf(kg(d)) })
  const detail = (d: Workout) => d.exercises.map(e => ({ exerciseId: e.exerciseId, name: name(e.exerciseId, e.name), sets: e.sets.filter(s => s.done).map(({ done: _, at: __, ...s }) => s) }))
  for (const w of list) {
    if (w.kind === 'workout' && w.was && !bulk) {
      const was = JSON.parse(w.was) as Workout, d = w.now ? JSON.parse(w.now) as Workout : null
      // Only what was finished before: ending a workout says "workout", and one thrown away while it runs was never one.
      if (!was.active && !d) out.push({ event: 'workoutDeleted', ref: w.id, data: { id: w.id, name: was.name, date: was.date } })
      // The pulse the phone adds afterwards is no change made by the person.
      else if (!was.active && d && !d.active && plain(was) !== plain(d)) out.push({ event: 'workoutChanged', ref: w.id, data: { ...about(w.id, d), exercises: detail(d) } })
    }
    if (!w.now || w.id.startsWith('imp-')) continue
    if (w.kind === 'weight' && !w.was) { const d = JSON.parse(w.now) as Weight; if (fresh(d.date)) out.push({ event: 'weighin', ref: w.id, data: { id: w.id, date: d.date, kg: d.kg, ...(d.time ? { time: d.time } : {}), ...(d.source ? { source: d.source } : {}) } }) }
    if (w.kind !== 'workout') continue
    const d = JSON.parse(w.now) as Workout, was = w.was ? JSON.parse(w.was) as Workout : null
    if (d.active || d.importId || (was && !was.active) || !fresh(d.date) || !d.exercises.some(e => e.sets.some(counts))) continue
    const all = store.list(user, 'workout', { from: p?.recordsFrom }).filter(x => x.id !== w.id && !x.data.active).map(x => x.data).filter(x => x.date < d.date || (x.date === d.date && (x.start ?? '') <= (d.start ?? '~')))
    const beaten = [...new Set(d.exercises.map(e => e.exerciseId))].flatMap(id => { const sets = d.exercises.filter(e => e.exerciseId === id).flatMap(e => e.sets); return records(sets, sessionsOf(id, all), p?.oneRm).filter(r => r.what !== 'volume').map(r => ({ exerciseId: id, exercise: name(id, d.exercises.find(e => e.exerciseId === id)!.name), what: r.what, value: r.value, before: r.was })) })
    out.push({ event: 'workout', ref: w.id, data: { ...about(w.id, d), records: beaten.length, exercises: detail(d) } })
    for (const r of beaten) out.push({ event: 'record', ref: `${w.id}:${r.exerciseId}:${r.what}`, data: { workoutId: w.id, date: d.date, ...r } })
  }
  return out
}

type Sealed = { url: string, key: string }
export class Hooks {
  db: Db; out: Outbox
  constructor(db: Db, out: Outbox) { this.db = db; this.out = out; out.hands.hook = j => this.deliver(j) }
  private open(id: string, sealed: string) { return unseal<Sealed>(`hook/${id}`, sealed) }
  /** Addresses of some services are secrets by themselves, so only the host is ever shown again. */
  list(user: string) {
    return (this.db.prepare('SELECT * FROM hooks WHERE user_id=? ORDER BY created').all(user) as any[]).map(h => { const s = this.open(h.id, h.secret); return { id: h.id as string, label: h.label as string, host: s ? new URL(s.url).host : null, events: JSON.parse(h.events) as Event[], enabled: !!h.enabled, okAt: h.ok_at as number | null, error: s ? h.error as string | null : 'sealed', errorAt: h.error_at as number | null, recent: this.out.recent(user, 'hook', h.id) } })
  }
  count(user: string) { return (this.db.prepare('SELECT count(*) n FROM hooks WHERE user_id=?').get(user) as { n: number }).n }
  add(user: string, url: string, label: string, events: Event[]) {
    const u = checkAddress(url), id = newId(), key = `whsec_${secret(24)}`
    this.db.prepare('INSERT INTO hooks(id,user_id,label,secret,events,created) VALUES(?,?,?,?,?,?)').run(id, user, label || u.host, seal(`hook/${id}`, { url: u.href, key }), JSON.stringify(events), Date.now())
    return { id, key }
  }
  change(user: string, id: string, c: { label?: string | undefined, events?: Event[] | undefined, enabled?: boolean | undefined }) {
    const h = this.db.prepare('SELECT * FROM hooks WHERE id=? AND user_id=?').get(id, user) as any; if (!h) return false
    this.db.prepare('UPDATE hooks SET label=?,events=?,enabled=? WHERE id=?').run(c.label ?? h.label, c.events ? JSON.stringify(c.events) : h.events, c.enabled == null ? h.enabled : +c.enabled, id); return true
  }
  remove(user: string, id: string) { if (this.db.prepare('DELETE FROM hooks WHERE id=? AND user_id=?').run(id, user).changes) this.db.prepare("DELETE FROM jobs WHERE kind='hook' AND target=? AND user_id=?").run(id, user) }
  fire(user: string, l: ReturnType<typeof happenings>) {
    if (!l.length) return
    for (const h of this.db.prepare('SELECT id,events FROM hooks WHERE user_id=? AND enabled=1').all(user) as { id: string, events: string }[]) { const want = JSON.parse(h.events) as Event[]; for (const x of l) if (want.includes(x.event)) this.out.add(user, 'hook', h.id, x.event, x.ref, x.data) }
  }
  private async post(h: { id: string, secret: string }, id: string, event: string, at: number, data: unknown) {
    const s = this.open(h.id, h.secret); if (!s) throw new Error('sealed')
    const body = JSON.stringify({ id, event, at: new Date(at).toISOString(), data }), t = Math.floor(Date.now() / 1000)
    const r = await send(s.url, { method: 'POST', body, max: 65536, headers: { 'content-type': 'application/json', 'x-openlife-event': event, 'x-openlife-delivery': id, 'x-openlife-signature': `t=${t},v1=${sign(s.key, t, body)}` } })
    if (r.status < 200 || r.status > 299) throw new Error(`http ${r.status}`)
  }
  private result(id: string, e: unknown) { if (e === null) this.db.prepare('UPDATE hooks SET ok_at=?,error=NULL,error_at=NULL WHERE id=?').run(Date.now(), id); else this.db.prepare('UPDATE hooks SET error=?,error_at=? WHERE id=?').run(whyNot(e), Date.now(), id) }
  private async deliver(j: Job) {
    const h = this.db.prepare('SELECT id,secret FROM hooks WHERE id=? AND user_id=?').get(j.target, j.user_id) as { id: string, secret: string } | undefined; if (!h) return
    try { await this.post(h, j.id, j.event, j.created, JSON.parse(j.body)); this.result(h.id, null) } catch (e) { this.result(h.id, e); throw e }
  }
  /** The test button: one try, at once, and the answer. */
  async test(user: string, id: string): Promise<{ ok: boolean, error?: string }> {
    const h = this.db.prepare('SELECT id,secret FROM hooks WHERE id=? AND user_id=?').get(id, user) as { id: string, secret: string } | undefined; if (!h) return { ok: false, error: 'missing' }
    try { await this.post(h, newId(), 'test', Date.now(), { message: 'openLife' }); this.result(id, null); return { ok: true } } catch (e) { this.result(id, e); return { ok: false, error: whyNot(e) } }
  }
}
export const sign = (key: string, t: number, body: string) => createHmac('sha256', key).update(`${t}.${body}`).digest('hex')
