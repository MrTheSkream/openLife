import { KINDS, type DataOf, type HealthDay, type ImportLog, type Kind, type Rec } from './schema.ts'
import type { Imported } from './import.ts'
import { newId } from './schema.ts'

type Get = <K extends Kind>(kind: K, id: string) => DataOf<K> | undefined
type List = <K extends Kind>(kind: K) => Rec<K>[]
export type Write = { kind: Kind, id: string, data?: unknown }
/** The day a record belongs to; null for things without a date, such as an exercise. */
export const dateOf = (r: { kind: Kind, id: string, data: unknown }): string | null => r.kind === 'health' ? r.id : (r.data as { date?: string } | null)?.date ?? null
/** Records already in the diary, under the same id or as the same thing typed or imported another way. */
export function known(records: Imported[], get: Get, list: List): Set<string> {
  const out = new Set<string>(), w = new Set(list('workout').map(x => `${x.data.date}|${x.data.name.toLowerCase()}`)), d = new Set(list('diary').map(x => `${x.data.date}|${x.data.name.toLowerCase()}|${Math.round(x.data.nutrients.energy ?? 0)}`)), kg = new Map<string, number[]>()
  for (const x of list('weight')) kg.set(x.data.date, [...kg.get(x.data.date) ?? [], x.data.kg])
  for (const r of records) {
    const v = r.data as any
    if (r.kind === 'health') { const old = get('health', r.id); if (old && Object.keys(v).every(k => old[k as keyof HealthDay] != null)) out.add(`${r.kind}/${r.id}`) }
    else if (get(r.kind, r.id) || (r.kind === 'workout' && w.has(`${v.date}|${v.name.toLowerCase()}`)) || (r.kind === 'diary' && d.has(`${v.date}|${v.name.toLowerCase()}|${Math.round(v.nutrients.energy ?? 0)}`)) || (r.kind === 'weight' && kg.get(v.date)?.some(k => Math.abs(k - v.kg) < 0.051))) out.add(`${r.kind}/${r.id}`)
  }
  return out
}
/**
 * Writes to make, and the logs that can take them back. A day of health data only receives what it did not have.
 * `replace` is for a person's own backup: the version in the file wins. What it replaces is not in the log, only in the undo right after.
 */
export function importWrites(records: Imported[], from: string, get: Get, now = new Date().toISOString(), replace = false): { writes: Write[], bad: number, written: number } {
  const writes: Write[] = [], ids: string[] = [], filled: Record<string, string[]> = {}, counts: Record<string, number> = {}, batch = newId(); let bad = 0
  for (const r of records) {
    let data = r.data
    if (replace && get(r.kind, r.id)) { if (!KINDS[r.kind].safeParse(data).success) { bad++; continue } }
    else if (r.kind === 'health') { const old = get('health', r.id), add = Object.entries(r.data as HealthDay).filter(([k, v]) => v != null && old?.[k as keyof HealthDay] == null); if (!add.length) continue; data = { ...old, ...Object.fromEntries(add) }; if (!KINDS.health.safeParse(data).success) { bad++; continue } filled[r.id] = add.map(([k]) => k) }
    else { if (get(r.kind, r.id)) continue; if (!KINDS[r.kind].safeParse(data).success) { bad++; continue } ids.push(`${r.kind}/${r.id}`) }
    writes.push({ kind: r.kind, id: r.id, data }); counts[r.kind] = (counts[r.kind] ?? 0) + 1
  }
  const written = writes.length, days = Object.entries(filled), size = 4000
  for (let i = 0; written && i < Math.max(1, Math.ceil(ids.length / size), Math.ceil(days.length / size)); i++) writes.push({ kind: 'importLog', id: `log-${batch}-${i}`, data: { at: now, from: from.slice(0, 40), batch, counts: i ? {} : counts, ids: ids.slice(i * size, (i + 1) * size), ...(days.length ? { filled: Object.fromEntries(days.slice(i * size, (i + 1) * size)) } : {}) } satisfies ImportLog })
  return { writes, bad, written }
}
/** Takes one import back, even weeks later: what it created goes, what it completed is emptied again. */
export function undoImport(logs: Rec<'importLog'>[], batch: string, get: Get): Write[] {
  const out: Write[] = []
  for (const l of logs.filter(x => x.data.batch === batch)) {
    for (const key of l.data.ids) { const at = key.indexOf('/'), kind = key.slice(0, at) as Kind, id = key.slice(at + 1); if (KINDS[kind] && get(kind, id)) out.push({ kind, id }) }
    for (const [date, keys] of Object.entries(l.data.filled ?? {})) { const old = get('health', date); if (!old) continue; const left = Object.fromEntries(Object.entries(old).filter(([k]) => !keys.includes(k))); out.push(Object.keys(left).length ? { kind: 'health', id: date, data: left } : { kind: 'health', id: date }) }
    out.push({ kind: 'importLog', id: l.id })
  }
  return out
}
