import { z } from 'zod'
import { exerciseById, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { Cannot, ask } from '@openlife/shared/live-edit.ts'
import { stepsOf } from '@openlife/shared/live.ts'
import * as S from '@openlife/shared/schema.ts'
import { elapsedSec, finished, joining, sessionFrom, sessionsAt, standIn } from '@openlife/shared/session.ts'
import { counts, sessionsOf, volumeOf } from '@openlife/shared/training.ts'
import { Invalid, type Store } from './store.ts'

type Tool = <T extends z.ZodRawShape>(name: string, description: string, shape: T, kind: 'read' | 'write' | 'delete', f: (a: z.infer<z.ZodObject<T>>) => unknown) => void
type Ex = Workout['exercises'][number]
type Workout = S.Workout
type Told = Omit<S.LiveAct, 'name'>
/** The workout running on the phone, followed and changed from a conversation. The phone picks changes up within seconds while it is open. */
export function liveTools(o: { tool: Tool, store: Store, user: string, exOf: (id: string) => CatalogExercise | (S.Exercise & { id: string }), gyms: () => S.Rec<'gym'>[], light: () => boolean, today: () => string, heavy: (w: Workout) => Workout, dryRun: z.ZodOptional<z.ZodBoolean> }) {
  const { tool, store, user, exOf } = o, past = () => store.list(user, 'workout').map(w => w.data).filter(w => !w.active)
  const running = () => store.list(user, 'workout').find(w => w.data.active)
  const setView = ({ done, at: _, color: _c, ...s }: S.DoneSet, i: number) => ({ set: i + 1, ...s, done })
  const view = (w: Workout) => {
    const all = past(), next = stepsOf(w, { title: e => e.name, sub: () => '' })[0], place = next?.k.split(':').map(Number)
    return {
      name: w.name, startedAt: w.start, minutes: w.start ? Math.max(0, Math.round(elapsedSec(w, new Date()) / 60)) : null, ...(w.routineId ? { routineId: w.routineId } : {}), ...(w.light ? { light: true } : {}), ...(w.timer ? { timed: w.timer.mode, note: 'A timed session runs on the phone\'s clock: it can be read here, not changed' } : {}), ...(w.notes ? { notes: w.notes } : {}), ...(w.pausedAt ? { pausedSince: w.pausedAt } : {}),
      setsDone: w.exercises.reduce((n, e) => n + e.sets.filter(s => s.done).length, 0), setsPlanned: w.exercises.reduce((n, e) => n + e.sets.length, 0), volumeKg: volumeOf(o.heavy(w)),
      next: next && place ? { ex: place[0]! + 1, exercise: next.title, set: place[1]! + 1, of: w.exercises[place[0]!]!.sets.length } : null,
      exercises: w.exercises.map((e, i) => { const last = sessionsOf(e.exerciseId, all).at(-1); return { ex: i + 1, exerciseId: e.exerciseId, name: e.name, ...(e.group ? { group: e.group } : {}), ...(e.note ? { note: e.note } : {}), restSec: e.restSec ?? 90, sets: e.sets.map(setView), ...(last ? { lastTime: { date: last.date, sets: last.sets.filter(counts).map(({ done: _, at: _a, hr: _h, type: _t, ...s }) => s) } } : {}) } }),
    }
  }
  const need = () => { const r = running(); if (!r) throw new Invalid('No workout is running. Start one with start_live_workout, or save a finished one with log_workout'); return r }

  tool('get_live_workout', 'The workout running now, if there is one: every exercise with its place (ex) and its sets (set), what is ticked, what comes next, and what was done last time.', {}, 'read', () => { const r = running(); return r ? { running: true, id: r.id, ...view(r.data) } : { running: false } })

  tool('start_live_workout', 'Start a workout now, from a routine with its targets of the day, or free. It opens on the phone and the watch.', { routineId: z.string().optional(), name: z.string().min(1).max(120).optional().describe('For a free workout') }, 'write', a => {
    if (running()) throw new Invalid('A workout is already running: see get_live_workout')
    const r = a.routineId ? store.get(user, 'routine', a.routineId) : undefined; if (a.routineId && !r) throw new Invalid('Routine not found')
    if (r?.timed) throw new Invalid('A timed session is started on the phone, where its clock runs')
    const gyms = o.gyms(), gymId = gyms.find(g => g.data.current)?.id, light = !!r && o.light(), id = S.newId()
    const exercises = r ? sessionFrom(r, { workouts: past(), gyms, ...(gymId ? { gymId } : {}), light, exerciseOf: x => store.get(user, 'exercise', x) ?? exerciseById.get(x) }) : []
    const w = store.put(user, 'workout', id, { date: o.today(), start: new Date().toISOString(), name: a.name ?? r?.name ?? (store.get(user, 'profile', 'me')?.lang === 'en' ? 'Free workout' : 'Séance libre'), active: true, exercises, ...(a.routineId ? { routineId: a.routineId } : {}), ...(gymId ? { gymId } : {}), ...(light ? { light } : {}) })
    return { running: true, id, ...view(w) }
  })

  /** Fills in what only the server knows: the name of an exercise that joins, and its sets. */
  const ready = (w: Workout, a: S.LiveAct): S.LiveAct => {
    if (a.type !== 'replace' && a.type !== 'add') return a
    const id = a.type === 'add' ? a.exerciseId : a.by, e = exOf(id), history = sessionsAt(id, past(), o.gyms(), w.gymId, e), todo = (l: S.DoneSet[]) => l.map(s => ({ ...s, done: false }))
    let like: S.RoutineItem | undefined
    if (a.type === 'replace') {
      const was: Ex | undefined = w.exercises[(a.ex ?? 0) - 1] ?? w.exercises.find(x => x.exerciseId === a.exerciseId); const left = was && { ...was, sets: was.sets.filter(s => !s.done) }
      const item = was && w.routineId ? store.get(user, 'routine', w.routineId)?.items.find(i => i.exerciseId === was.exerciseId) : undefined
      like = item && was!.sets.every(s => !s.done) ? item : left?.sets.length ? standIn(left) : undefined
    }
    return { ...a, name: e.name, sets: todo(a.sets ?? joining(e, history, like).sets) }
  }
  tool('change_live_workout', `Change the workout running now, one or several things at once, in order: {type: "done", ex: 1, set: 2, reps: 8, kg: 60, rir: 2} ticks a set with what was really done; "set" changes sets not done yet; "addSet", "removeSet"; "replace" puts another exercise instead (by: its id), with its own loads from last time; "add", "remove", "move"; "note"; "rest"; {type: "pause", on: true} stops the clock, false goes on. ex and set are the numbers of get_live_workout: read it just before. Give exerciseId with ex, so that a list moved meanwhile is no problem. All or nothing: one that cannot be done stops them all.`, { actions: z.array(S.liveAct).min(1).max(40), dryRun: o.dryRun }, 'write', a => {
    const r = need(); if (r.data.timer) throw new Invalid('A timed session runs on the phone\'s clock and cannot be changed from here')
    let w = r.data
    try { for (const x of a.actions) w = ask(w, [{ id: S.newId(), at: new Date().toISOString(), do: ready(w, x as Told as S.LiveAct) }]) } catch (e) { if (e instanceof Cannot) throw new Invalid(`${e.message}. Nothing was changed`); throw e }
    if (a.dryRun) return { saved: false, dryRun: true, id: r.id, ...view(w) }
    return { saved: true, id: r.id, ...view(store.put(user, 'workout', r.id, w)) }
  })

  tool('finish_live_workout', 'End the workout running now. Sets that are not ticked are dropped, so check with the person first when some are left. With discard, nothing of it is kept.', { discard: z.boolean().optional() }, 'write', a => {
    const r = need(), left = r.data.exercises.reduce((n, e) => n + e.sets.filter(s => !s.done).length, 0)
    if (a.discard) { store.remove(user, 'workout', r.id); return { discarded: true } }
    if (r.data.timer) throw new Invalid('A timed session is ended on the phone')
    const w = finished(r.data, new Date()); if (!w) throw new Invalid('No set is ticked: there is nothing to keep. Use discard to throw it away')
    const kept = store.put(user, 'workout', r.id, o.heavy(w)); return { saved: true, id: r.id, name: kept.name, minutes: Math.round((kept.durationSec ?? 0) / 60), volumeKg: volumeOf(kept), droppedSets: left }
  })
}
