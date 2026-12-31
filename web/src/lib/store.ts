import { openDB, type IDBPDatabase } from 'idb'
import { useCallback, useSyncExternalStore } from 'react'
import { KINDS, kindNames, newId, type Change, type DataOf, type Kind, type Rec } from '@openlife/shared/schema.ts'
import { ApiError, api, getSession, isLocal, setSession } from './api.ts'

// Everything lives in memory and in IndexedDB; the server only ever exchanges differences with it.
type Row = { key: string, kind: Kind, id: string, updatedAt: number, data?: unknown, deleted?: boolean, dirty?: 1 }
let db: IDBPDatabase | null = null
const mem = new Map<Kind, Map<string, Rec>>(kindNames.map(k => [k, new Map()]))
const lists = new Map<Kind, Rec[]>(), subs = new Set<() => void>()
const bump = (kinds: Iterable<Kind>) => { for (const k of kinds) lists.delete(k); subs.forEach(f => f()) }
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }

export type SyncState = { state: 'local' | 'ok' | 'busy' | 'offline' | 'signedOut', at?: number, pending: number }
let sync: SyncState = { state: 'local', pending: 0 }
const setSync = (s: Partial<SyncState>) => { sync = { ...sync, ...s }; subs.forEach(f => f()) }
/** Everything this account holds is on this device. */
export const settled = () => sync.state === 'ok' || sync.state === 'local'
export const useSync = () => useSyncExternalStore(subscribe, () => sync)

export const dbName = () => { const s = getSession(); return `openlife-${s && 'user' in s ? s.user.id : 'local'}` }
const open = (name: string) => openDB(name, 1, { upgrade(d) { d.createObjectStore('records', { keyPath: 'key' }).createIndex('dirty', 'dirty'); d.createObjectStore('meta') } })
export async function start() {
  db?.close(); for (const m of mem.values()) m.clear()
  db = await open(dbName())
  const left = readJournal()
  if (left.length) { const t = db.transaction('records', 'readwrite'); for (const r of left) { const cur = await t.store.get(r.key) as Row | undefined; if (!cur || cur.updatedAt <= r.updatedAt) void t.store.put(r) } await t.done; writeJournal([]) }
  for (const r of await db.getAll('records') as Row[]) if (!r.deleted) mem.get(r.kind)?.set(r.id, { kind: r.kind, id: r.id, updatedAt: r.updatedAt, data: r.data } as Rec)
  bump(kindNames); setSync({ state: isLocal() ? 'local' : 'busy', pending: await db.countFromIndex('records', 'dirty') })
  navigator.storage?.persist?.().catch(() => {})
}
export function list<K extends Kind>(kind: K): Rec<K>[] {
  let l = lists.get(kind)
  if (!l) lists.set(kind, l = [...mem.get(kind)!.values()].sort((a, b) => a.id < b.id ? -1 : 1))
  return l as unknown as Rec<K>[]
}
export const all = <K extends Kind>(kind: K) => [...mem.get(kind)!.values()] as Rec<K>[]
export const get = <K extends Kind>(kind: K, id: string) => mem.get(kind)!.get(id)?.data as DataOf<K> | undefined
export const useList = <K extends Kind>(kind: K) => useSyncExternalStore(subscribe, () => list(kind))
export const useRec = <K extends Kind>(kind: K, id: string | undefined) => useSyncExternalStore(subscribe, useCallback(() => id ? get(kind, id) : undefined, [kind, id]))

export type Edit = { kind: Kind, id: string, data?: unknown }
/** Saves locally at once. `data` left out deletes. Answers what was there before, for Undo. */
export function save(edits: Edit[]): Edit[] {
  const before: Edit[] = [], rows: Row[] = [], now = Date.now()
  for (const e of edits) {
    const m = mem.get(e.kind)!, old = m.get(e.id), updatedAt = Math.max(now, (old?.updatedAt ?? 0) + 1)
    before.push({ kind: e.kind, id: e.id, data: old?.data })
    if (e.data === undefined) { m.delete(e.id); rows.push({ key: `${e.kind}/${e.id}`, kind: e.kind, id: e.id, updatedAt, deleted: true, dirty: 1 }) }
    else { const data = KINDS[e.kind].parse(e.data); m.set(e.id, { kind: e.kind, id: e.id, updatedAt, data } as Rec); rows.push({ key: `${e.kind}/${e.id}`, kind: e.kind, id: e.id, updatedAt, data, dirty: 1 }) }
  }
  bump(new Set(edits.map(e => e.kind)))
  void write(rows).then(() => { if (!isLocal()) soon() })
  return before
}
// The database saves a moment after the tap. Until it has, the edit also sits in localStorage, which is
// written at once: closing the app right after a tap loses nothing.
const journal = () => `ol.journal.${dbName()}`
const readJournal = (): Row[] => { try { return JSON.parse(localStorage.getItem(journal()) ?? '[]') } catch { return [] } }
const writeJournal = (l: Row[]) => { try { if (l.length) localStorage.setItem(journal(), JSON.stringify(l)); else localStorage.removeItem(journal()) } catch { /* full: the database still has it */ } }
async function write(rows: Row[]) { if (!db) return; if (rows.length <= 200) writeJournal([...readJournal(), ...rows]); const t = db.transaction('records', 'readwrite'); for (const r of rows) void t.store.put(r); await t.done; const done = new Set(rows.map(r => `${r.key}@${r.updatedAt}`)); writeJournal(readJournal().filter(r => !done.has(`${r.key}@${r.updatedAt}`))); setSync({ pending: await db.countFromIndex('records', 'dirty') }) }
export const put = <K extends Kind>(kind: K, id: string, data: DataOf<K>) => save([{ kind, id, data }])
export const add = <K extends Kind>(kind: K, data: DataOf<K>) => { const id = newId(); save([{ kind, id, data }]); return id }
export const remove = (kind: Kind, id: string) => save([{ kind, id }])

let tries = 0, timer = 0, running: Promise<void> | null = null, again = false
const soon = () => { clearTimeout(timer); timer = window.setTimeout(() => void syncNow(), 700) }
export function syncNow(): Promise<void> {
  if (isLocal() || !db) return Promise.resolve()
  if (running) { again = true; return running }
  running = run().finally(() => { running = null; if (again) { again = false; soon() } })
  return running
}
async function run() {
  const d = db!
  setSync({ state: 'busy' })
  try {
    for (;;) {
      const dirty = (await d.getAllFromIndex('records', 'dirty')).slice(0, 1000) as Row[], since = (await d.get('meta', 'rev') as number) ?? 0
      const r = await api<{ rev: number, more: boolean, changes: Change[], invalid: { kind: string, id: string }[] }>('/api/sync', { since, changes: dirty.map(({ kind, id, updatedAt, deleted, data }) => ({ kind, id, updatedAt, ...(deleted ? { deleted } : { data }) })) })
      if (d !== db) return
      const t = d.transaction(['records', 'meta'], 'readwrite'), s = t.objectStore('records'), touched = new Set<Kind>()
      for (const x of dirty) { const cur = await s.get(x.key) as Row | undefined; if (cur && cur.updatedAt === x.updatedAt) { delete cur.dirty; await s.put(cur) } }
      for (const c of r.changes) {
        const key = `${c.kind}/${c.id}`, cur = await s.get(key) as Row | undefined
        if (cur?.dirty && cur.updatedAt > c.updatedAt) continue
        await s.put({ key, kind: c.kind, id: c.id, updatedAt: c.updatedAt, ...(c.deleted ? { deleted: true } : { data: c.data }) })
        const m = mem.get(c.kind); if (!m) continue
        if (c.deleted) m.delete(c.id); else m.set(c.id, { kind: c.kind, id: c.id, updatedAt: c.updatedAt, data: c.data } as Rec)
        touched.add(c.kind)
      }
      await t.objectStore('meta').put(r.rev, 'rev'); await t.done
      if (touched.size) bump(touched)
      if (!r.more && dirty.length < 1000) break
    }
    tries = 0; setSync({ state: 'ok', at: Date.now(), pending: await d.countFromIndex('records', 'dirty') })
  } catch (e) {
    const out = e instanceof ApiError && e.status === 401
    setSync({ state: out ? 'signedOut' : 'offline' })
    // The first request often fails just as the network comes back: try again soon, then less often.
    if (!out && navigator.onLine && tries < 6) { clearTimeout(timer); timer = window.setTimeout(() => void syncNow(), 2000 * 2 ** tries++) }
  }
}
addEventListener('online', () => { tries = 0; void syncNow() })
document.addEventListener('visibilitychange', () => { if (!document.hidden) void syncNow() })
setInterval(() => { if (!document.hidden) void syncNow() }, 60000)
// While a workout runs, an assistant can change it too: listen more often.
setInterval(() => { if (!document.hidden && navigator.onLine && sync.state !== 'offline' && all('workout').some(w => w.data.active)) void syncNow() }, 5000)

/** What was written without an account joins the account. */
export async function localRecords(): Promise<Edit[]> {
  const all = await indexedDB.databases?.() ?? []
  if (!all.some(d => d.name === 'openlife-local')) return []
  const d = await open('openlife-local'), rows = await d.getAll('records') as Row[]; d.close()
  return rows.filter(r => !r.deleted).map(r => ({ kind: r.kind, id: r.id, data: r.data }))
}
export const dropLocal = () => new Promise<void>(r => { const q = indexedDB.deleteDatabase('openlife-local'); q.onsuccess = q.onerror = q.onblocked = () => r() })
export async function signOut() {
  if (!isLocal()) { await syncNow().catch(() => {}); await api('/api/auth/logout', {}).catch(() => {}) }
  const name = dbName(), keep = isLocal() || sync.pending > 0
  db?.close(); db = null
  if (!keep) await new Promise<void>(r => { const q = indexedDB.deleteDatabase(name); q.onsuccess = q.onerror = q.onblocked = () => r() })
  setSession(null)
}
