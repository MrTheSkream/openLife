import { canRead, canWrite, type Grants } from '@openlife/shared/access.ts'
import type { Change, DataOf, Kind, Profile, Rec, Workout } from '@openlife/shared/schema.ts'
import { Store } from './store.ts'

/** Settings that say nothing about the person but without which days and units come out wrong. */
const HARMLESS = ['timeZone', 'dayStartH', 'lang', 'units', 'energyUnit', 'weightUnit', 'lengthUnit', 'distanceUnit', 'volumeUnit', 'weekStart', 'oneRm', 'effort', 'meals'] as const
/** The same records seen through what was allowed. Everything read or written on behalf of a coach or a limited token goes through here. */
export class View extends Store {
  grants: Grants; base: Store
  constructor(base: Store, grants: Grants) { super(base.db); this.base = base; this.grants = grants }
  override apply(user: string, changes: Change[], now = Date.now()) {
    const ok = changes.filter(c => canWrite(this.grants, c.kind)).map(c => this.whole(user, c)), r = this.base.apply(user, ok, now)
    return { ...r, kept: r.kept.map(c => c.data ? { ...c, data: this.bare(c.kind, c.data) } : c), invalid: [...r.invalid, ...changes.filter(c => !canWrite(this.grants, c.kind)).map(c => ({ kind: c.kind, id: c.id, error: `not allowed to change ${c.kind}` }))] }
  }
  /** A workout holds a little of the other drawers: the body weight lifted, and the pulse. Each is given with its own right only. */
  private bare<T>(kind: Kind, data: T): T {
    if (kind !== 'workout' || !data) return data
    const weight = canRead(this.grants, 'weight'), pulse = canRead(this.grants, 'health'); if (weight && pulse) return data
    const { heart, kcal, ...w } = data as unknown as Workout
    return { ...w, ...(pulse && heart ? { heart } : {}), ...(pulse && kcal != null ? { kcal } : {}), exercises: w.exercises.map(({ bodyKg, ...e }) => ({ ...e, ...(weight && bodyKg != null ? { bodyKg } : {}), sets: pulse ? e.sets : e.sets.map(({ hr: _, ...s }) => s) })) } as T
  }
  /** What was kept from the program is put back when it saves the workout, or it would erase what it never saw. */
  private whole(user: string, c: Change): Change {
    if (c.kind !== 'workout' || c.deleted || !c.data || canRead(this.grants, 'health')) return c
    const old = super.get(user, 'workout', c.id), w = c.data as Workout; if (!old || !Array.isArray(w.exercises)) return c
    const hr = new Map(old.exercises.flatMap(e => e.sets.flatMap(s => s.at && s.hr ? [[s.at, s.hr] as const] : [])))
    return { ...c, data: { ...w, ...(old.heart ? { heart: old.heart } : {}), ...(old.kcal != null ? { kcal: old.kcal } : {}), exercises: w.exercises.map(e => ({ ...e, sets: (e.sets ?? []).map(s => s.at && hr.has(s.at) ? { ...s, hr: hr.get(s.at) } : s) })) } }
  }
  override since(user: string, rev: number, limit = 2000) { const r = super.since(user, rev, limit); return { ...r, changes: r.changes.filter(c => canRead(this.grants, c.kind)).map(c => c.data ? { ...c, data: this.bare(c.kind, c.data) } : c) } }
  override get<K extends Kind>(user: string, kind: K, id: string): DataOf<K> | undefined {
    if (canRead(this.grants, kind)) return this.bare(kind, super.get(user, kind, id))
    if (kind !== 'profile') return undefined
    const p = super.get(user, 'profile', id) as Profile | undefined
    return p && Object.fromEntries(HARMLESS.flatMap(k => p[k] === undefined ? [] : [[k, p[k]]])) as DataOf<K>
  }
  override list<K extends Kind>(user: string, kind: K, o: { from?: string | undefined, to?: string | undefined } = {}): Rec<K>[] { return canRead(this.grants, kind) ? super.list(user, kind, o).map(r => ({ ...r, data: this.bare(kind, r.data) })) : [] }
}
/** The few doors open to a limited token. Anything else needs a real sign-in. */
const DOORS = [/^GET \/api\/me$/, /^POST \/api\/sync$/, /^GET \/api\/export$/, /^POST \/api\/health\/ingest$/, /^GET \/api\/foods\/(search|shared|tables|barcode\/\d+)$/, /^(GET|POST) \/api\/records\/[A-Za-z]+$/, /^(GET|PUT|DELETE) \/api\/records\/[A-Za-z]+\/[^/]+$/]
export const doorOpen = (method: string, path: string, g: Grants) => DOORS.some(r => r.test(`${method} ${path}`)) && (!path.startsWith('/api/foods/') || !!g.food)
