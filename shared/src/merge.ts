import type { DataOf, Exercise, ExercisePref, Kind, Rec } from './schema.ts'
import { bestOf, counts, sessionsOf } from './training.ts'

// Two exercises that are really one: everything about `from` goes over to `to`. It is one list of edits, so it is saved,
// synced and undone as a whole.
type List = <K extends Kind>(kind: K) => Rec<K>[]
type Edit = { kind: Kind, id: string, data?: unknown }
export type Merge = {
  edits: Edit[], workouts: number, sets: number, routines: string[], /** gyms with a pinned note or numbers of their own */ gyms: number, favorite: boolean, media: boolean, /** both have a picture: this one will no longer show */ mediaLeft: boolean, settings: boolean, note: boolean, pinned: boolean, band: number,
  /** The one merged goes away; one of the catalogue only loses what was the person's. */ gone: boolean, /** They do not count the same thing: reps against seconds. */ differs: boolean,
}
const joined = (...l: (string | undefined)[]) => { const x = [...new Set(l.map(t => t?.trim()).filter((t): t is string => !!t))].join('\n'); return x ? x.slice(0, 3000) : undefined }
const tidy = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T
/** Puts `to` where `from` was in a workout or a routine. The same object comes back when there was nothing to change. */
function inWorkout(w: DataOf<'workout'>, from: ReadonlySet<string>, to: string, name: string): DataOf<'workout'> {
  if (!w.exercises.some(e => from.has(e.exerciseId) || (e.planned && from.has(e.planned)))) return w
  return { ...w, exercises: w.exercises.map(e => { const { planned, ...x } = e, id = from.has(e.exerciseId) ? to : e.exerciseId, p = planned && from.has(planned) ? to : planned; if (id !== e.exerciseId) delete x.bodyKg; return { ...x, exerciseId: id, name: id === e.exerciseId ? e.name : name, ...(p && p !== id ? { planned: p } : {}) } }) }
}
function inRoutine(r: DataOf<'routine'>, from: ReadonlySet<string>, to: string): DataOf<'routine'> {
  if (!r.items.some(i => from.has(i.exerciseId) || (i.backupId && from.has(i.backupId)))) return r
  return { ...r, items: r.items.map(i => { const { backupId, ...x } = i, id = from.has(i.exerciseId) ? to : i.exerciseId, b = backupId && from.has(backupId) ? to : backupId; return { ...x, exerciseId: id, ...(b && b !== id ? { backupId: b } : {}) } }) }
}
export function mergeExercise(from: string, to: { id: string, name: string, ex?: Exercise | undefined }, list: List, fromEx?: Exercise): Merge {
  const old = new Set([from]), edits: Edit[] = [], own = list('exercise').find(x => x.id === from)?.data, gone = !!own, prefs = list('exercisePref'), a = prefs.find(x => x.id === from)?.data, b = prefs.find(x => x.id === to.id)?.data
  const out: Merge = { edits, workouts: 0, sets: 0, routines: [], gyms: 0, favorite: !!a?.favorite, media: false, mediaLeft: !!(a?.mediaId ?? own?.mediaId) && !!(b?.mediaId ?? to.ex?.mediaId), settings: (!!a?.unit && !b?.unit) || (!!a?.stackKg && !b?.stackKg), note: false, pinned: false, band: 0, gone, differs: !!to.ex && !!(fromEx ?? own) && to.ex.measure !== (fromEx ?? own)!.measure }
  for (const w of list('workout')) {
    const n = inWorkout(w.data, old, to.id, to.name); if (n === w.data) continue
    const sets = w.data.exercises.filter(e => e.exerciseId === from).flatMap(e => e.sets.filter(counts))
    if (w.data.exercises.some(e => e.exerciseId === from)) out.workouts++; out.sets += sets.length; out.band += sets.filter(s => s.band).length; edits.push({ kind: 'workout', id: w.id, data: n })
  }
  for (const r of list('routine')) { const n = inRoutine(r.data, old, to.id); if (n !== r.data) { out.routines.push(r.data.name); edits.push({ kind: 'routine', id: r.id, data: n }) } }
  for (const g of list('gym')) {
    const x = g.data.exercises?.[from]; if (!x) continue
    const { [from]: _, ...rest } = g.data.exercises!, y = rest[to.id]; out.gyms++
    edits.push({ kind: 'gym', id: g.id, data: { ...g.data, exercises: { ...rest, [to.id]: tidy({ own: y?.own ?? x.own, note: joined(y?.note, x.note)?.slice(0, 500) }) } } })
  }
  const me = list('profile').find(x => x.id === 'me')?.data
  if (me?.pins?.includes(from)) { out.pinned = true; edits.push({ kind: 'profile', id: 'me', data: { ...me, pins: [...new Set(me.pins.map(p => p === from ? to.id : p))] } }) }
  // The picture of the one kept wins; the other comes along only when there was none.
  const media = b?.mediaId ?? to.ex?.mediaId ? undefined : a?.mediaId ?? own?.mediaId, note = joined(b?.note, own?.notes, a?.note)
  out.media = !!media; out.note = note !== joined(b?.note)
  const pref: ExercisePref = tidy({ ...b, favorite: b?.favorite || a?.favorite || undefined, ...(media ? { mediaId: media, mediaType: a?.mediaId ? a.mediaType : undefined } : {}), note, unit: b?.unit ?? a?.unit, stackKg: b?.stackKg ?? a?.stackKg, merged: gone || a?.merged ? [...new Set([...b?.merged ?? [], ...a?.merged ?? [], ...(gone ? [from] : [])])].filter(x => x !== to.id).slice(-100) : b?.merged })
  if (JSON.stringify(pref) !== JSON.stringify(b ?? {})) edits.push({ kind: 'exercisePref', id: to.id, data: pref })
  if (a) edits.push({ kind: 'exercisePref', id: from })
  if (own) edits.push({ kind: 'exercise', id: from })
  return out
}
/** Records under an id merged away since: a phone that was offline sends them late, and they join the others then. */
export function lateMerges(list: List, nameOf: (id: string) => string): Edit[] {
  const edits: Edit[] = [], mine = new Set(list('exercise').map(x => x.id))
  for (const p of list('exercisePref')) {
    // An exercise that came back, by an undo elsewhere or an import, keeps its own records.
    const from = new Set((p.data.merged ?? []).filter(x => x !== p.id && !mine.has(x))); if (!from.size) continue
    for (const w of list('workout')) { const n = inWorkout(w.data, from, p.id, nameOf(p.id)); if (n !== w.data) edits.push({ kind: 'workout', id: w.id, data: n }) }
    for (const r of list('routine')) { const n = inRoutine(r.data, from, p.id); if (n !== r.data) edits.push({ kind: 'routine', id: r.id, data: n }) }
  }
  return edits
}
/** What the kept exercise will show once merged, for the preview. */
export function mergedBest(ids: string[], workouts: DataOf<'workout'>[], f?: Parameters<typeof bestOf>[1]) { const s = ids.flatMap(id => sessionsOf(id, workouts)); return { sessions: s.length, best: bestOf(s.flatMap(x => x.sets), f), first: s.map(x => x.date).sort()[0] } }
