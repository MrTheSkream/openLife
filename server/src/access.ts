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
    const ok = changes.filter(c => canWrite(this.grants, c.kind)), r = this.base.apply(user, ok, now)
    return { ...r, kept: r.kept.map(c => c.data ? { ...c, data: this.bare(c.kind, c.data) } : c), invalid: [...r.invalid, ...changes.filter(c => !canWrite(this.grants, c.kind)).map(c => ({ kind: c.kind, id: c.id, error: `not allowed to change ${c.kind}` }))] }
  }
  /** A workout knows how much of the body was lifted. Without the right to the weight, that part is not given. */
  private bare<T>(kind: Kind, data: T): T { return kind !== 'workout' || !data || canRead(this.grants, 'weight') ? data : { ...data, exercises: (data as unknown as Workout).exercises.map(({ bodyKg: _, ...e }) => e) } }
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
