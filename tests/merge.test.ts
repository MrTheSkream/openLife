import { expect, test } from 'vitest'
import { lateMerges, mergeExercise, mergedBest } from '../shared/src/merge.ts'
import { KINDS, type Kind, type Rec } from '../shared/src/schema.ts'
import { nextTarget, sessionsOf } from '../shared/src/training.ts'

/** A small store that saves and undoes the way the app does. */
const world = (l: [Kind, string, object][]) => {
  const m = new Map(l.map(([kind, id, data]) => [`${kind}/${id}`, { kind, id, updatedAt: 1, data: KINDS[kind].parse(data) } as Rec])), list = <K extends Kind>(k: K) => [...m.values()].filter(r => r.kind === k) as unknown as Rec<K>[]
  const save = (e: { kind: Kind, id: string, data?: unknown }[]) => e.map(x => { const k = `${x.kind}/${x.id}`, was = m.get(k)?.data; if (x.data === undefined) m.delete(k); else m.set(k, { kind: x.kind, id: x.id, updatedAt: 2, data: KINDS[x.kind].parse(x.data) } as Rec); return { kind: x.kind, id: x.id, data: was } })
  return { list, save, get: <K extends Kind>(k: K, id: string) => list(k).find(r => r.id === id)?.data, all: () => JSON.stringify([...m.values()].map(r => [r.kind, r.id, r.data]).sort()) }
}
const set = (kg: number, reps = 5) => ({ reps, kg }), wo = (date: string, ...ex: [string, ...object[]][]) => ({ date, name: 'A', exercises: ex.map(([exerciseId, ...sets]) => ({ exerciseId, name: exerciseId === 'my-1' ? 'Mon couché' : exerciseId, sets })) }), to = { id: 'bench-press', name: 'Développé couché' }
const full = () => world([
  ['exercise', 'my-1', { name: 'Mon couché', primary: ['chest'], equipment: ['barbell'], measure: 'weightReps', notes: 'Banc du fond', mediaId: 'm9' }],
  ['workout', 'a', wo('2026-01-01', ['my-1', set(60), set(62.5), { reps: 10, kg: 20, type: 'warmup' }], ['squat', set(100)])], ['workout', 'b', wo('2026-01-08', ['bench-press', set(70)])], ['workout', 'c', { ...wo('2026-01-09', ['bench-press', set(65)]), exercises: [{ exerciseId: 'bench-press', name: 'x', planned: 'my-1', sets: [set(65)] }] }], ['workout', 'd', wo('2026-01-10', ['squat', set(100)])],
  ['routine', 'r', { name: 'Push', items: [{ exerciseId: 'my-1', sets: [{ reps: 5 }], backupId: 'dip', progression: { rule: 'linear', stepKg: 2.5 } }, { exerciseId: 'bench-press', backupId: 'my-1', sets: [{ reps: 5 }] }] }], ['routine', 'q', { name: 'Legs', items: [{ exerciseId: 'squat', sets: [{ reps: 5 }] }] }],
  ['gym', 'g', { name: 'G', exercises: { 'my-1': { own: true, note: 'Rack 2' }, 'bench-press': { note: 'Rack 1' } } }], ['profile', 'me', { pins: ['squat', 'my-1'] }], ['exercisePref', 'my-1', { favorite: true, note: 'Coudes serrés', unit: 'lb' }],
])
test('everything follows the one kept, and the duplicate goes', () => {
  const w = full(), m = mergeExercise('my-1', to, w.list); expect(m).toMatchObject({ workouts: 1, sets: 2, routines: ['Push'], gyms: 1, favorite: true, media: true, mediaLeft: false, note: true, pinned: true, settings: true, gone: true, differs: false })
  w.save(m.edits); expect(w.get('exercise', 'my-1')).toBeUndefined(); expect(w.get('exercisePref', 'my-1')).toBeUndefined(); expect(w.all()).not.toContain('"exerciseId":"my-1"'); expect(w.all()).not.toContain('Mon couché')
  expect(sessionsOf('bench-press', w.list('workout').map(x => x.data)).map(s => s.date)).toEqual(['2026-01-01', '2026-01-08', '2026-01-09']); expect(w.get('workout', 'a')!.exercises[0]).toMatchObject({ exerciseId: 'bench-press', name: 'Développé couché' }); expect(w.get('workout', 'c')!.exercises[0]!.planned).toBeUndefined()
  const r = w.get('routine', 'r')!; expect(r.items.map(i => [i.exerciseId, i.backupId])).toEqual([['bench-press', 'dip'], ['bench-press', undefined]]); expect(nextTarget(r.items[0]!, sessionsOf('bench-press', w.list('workout').map(x => x.data))).sets[0]!.kg).toBe(67.5)
  expect(w.get('gym', 'g')!.exercises).toEqual({ 'bench-press': { own: true, note: 'Rack 1\nRack 2' } }); expect(w.get('profile', 'me')!.pins).toEqual(['squat', 'bench-press'])
  expect(w.get('exercisePref', 'bench-press')).toEqual({ favorite: true, mediaId: 'm9', note: 'Banc du fond\nCoudes serrés', unit: 'lb', merged: ['my-1'] })
})
test('undone right after, nothing is left of it', () => { const w = full(), was = w.all(), undo = w.save(mergeExercise('my-1', to, w.list).edits); expect(w.all()).not.toBe(was); w.save(undo); expect(w.all()).toBe(was); expect(lateMerges(w.list, () => 'x')).toEqual([]) })
test('only what changes is written', () => { const e = mergeExercise('my-1', to, full().list).edits.map(x => `${x.kind}/${x.id}`); expect(e.sort()).toEqual(['exercise/my-1', 'exercisePref/bench-press', 'exercisePref/my-1', 'gym/g', 'profile/me', 'routine/r', 'workout/a', 'workout/c']) })
test('a workout sent late by another phone joins the others, once', () => {
  const w = full(); w.save(mergeExercise('my-1', to, w.list).edits); expect(lateMerges(w.list, () => 'x')).toEqual([])
  w.save([{ kind: 'workout', id: 'late', data: wo('2026-01-12', ['my-1', set(80)]) }]); const l = lateMerges(w.list, () => 'Couché'); expect(l.map(x => x.id)).toEqual(['late']); w.save(l); expect(w.get('workout', 'late')!.exercises[0]).toMatchObject({ exerciseId: 'bench-press', name: 'Couché' }); expect(lateMerges(w.list, () => 'x')).toEqual([])
  // The duplicate came back on purpose, from a backup: its workouts are its own again.
  w.save([{ kind: 'exercise', id: 'my-1', data: { name: 'Mon couché', primary: [], equipment: ['other'], measure: 'weightReps' } }, { kind: 'workout', id: 'again', data: wo('2026-01-13', ['my-1', set(80)]) }]); expect(lateMerges(w.list, () => 'x')).toEqual([])
})
test('merged twice in a row, the first name still leads home', () => {
  const w = full(); w.save([{ kind: 'exercise', id: 'my-2', data: { name: 'Autre', primary: [], equipment: ['other'], measure: 'weightReps' } }]); w.save(mergeExercise('my-1', { id: 'my-2', name: 'Autre' }, w.list).edits); w.save(mergeExercise('my-2', to, w.list).edits)
  expect(w.get('exercisePref', 'bench-press')!.merged).toEqual(['my-1', 'my-2']); w.save([{ kind: 'workout', id: 'late', data: wo('2026-01-12', ['my-1', set(80)]) }]); expect(lateMerges(w.list, () => 'x')).toHaveLength(1)
})
test('one of the catalogue stays there, without the history; a different kind of count is said', () => {
  const w = full(), m = mergeExercise('squat', { id: 'my-1', name: 'Mon couché', ex: w.get('exercise', 'my-1')! }, w.list, { name: 'Squat', primary: ['quads'], secondary: [], equipment: ['barbell'], measure: 'time' }); expect(m.gone).toBe(false); expect(m.differs).toBe(true); w.save(m.edits); expect(w.get('exercisePref', 'my-1')!.merged).toBeUndefined(); expect(w.get('exercisePref', 'my-1')!.favorite).toBe(true)
  expect(sessionsOf('squat', w.list('workout').map(x => x.data))).toEqual([]); expect(w.get('workout', 'a')!.exercises.map(e => e.exerciseId)).toEqual(['my-1', 'my-1'])
})
test('the pictures: the one kept wins, and it is said', () => { const w = full(); w.save([{ kind: 'exercisePref', id: 'bench-press', data: { mediaId: 'mine', mediaType: 'image/jpeg' } }]); const m = mergeExercise('my-1', to, w.list); expect([m.media, m.mediaLeft]).toEqual([false, true]); w.save(m.edits); expect(w.get('exercisePref', 'bench-press')).toMatchObject({ mediaId: 'mine', mediaType: 'image/jpeg' }) })
test('the preview counts both', () => { const w = full(); expect(mergedBest(['my-1', 'bench-press'], w.list('workout').map(x => x.data))).toMatchObject({ sessions: 3, first: '2026-01-01', best: { kg: 70 } }) })
