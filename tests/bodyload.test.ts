import { expect, test } from 'vitest'
import { bodyShare, withBody } from '../shared/src/bodyload.ts'
import { instantIn } from '../shared/src/dates.ts'
import { exerciseById } from '../shared/src/exercises.ts'
import { goalState } from '../shared/src/goals.ts'
import { plan as planSchema, type DoneSet, type Plan, type Workout } from '../shared/src/schema.ts'
import { changePlan, withoutRoutine } from '../shared/src/session.ts'
import { plannedFor, volumeOf } from '../shared/src/training.ts'

const of = (id: string) => exerciseById.get(id), trend = [{ date: '2026-06-01', kg: 90 }], work = (id: string, ...sets: Partial<DoneSet>[]): Workout => ({ date: '2026-06-02', name: 'x', exercises: [{ exerciseId: id, name: id, sets: sets.map(s => ({ type: 'work' as const, done: true, ...s })) }] }), vol = (w: Workout) => volumeOf(withBody(w, trend, of))
test('the body counts where it is what goes up', () => {
  expect(vol(work('pull-up', { reps: 10 }))).toBe(900); expect(vol(work('pull-up-weighted', { reps: 5, kg: 10 }))).toBe(500); expect(vol(work('push-up', { reps: 10 }))).toBe(576); expect(vol(work('dip', { reps: 8 }))).toBe(720)
  // Help is taken off, never added; unknown help counts nothing.
  expect(vol(work('assisted-pull-up', { reps: 10, kg: 30, assisted: true }))).toBe(600); expect(vol(work('pull-up-band', { reps: 10, assisted: true }))).toBe(0); expect(vol(work('assisted-pull-up', { reps: 10, kg: 30 }))).toBe(300)
  for (const id of ['bench-press', 'squat', 'bodyweight-squat', 'plank', 'scapular-pull-up', 'dip-machine', 'side-plank-dip', 'push-up-row', 'crunch']) expect(bodyShare(id, of(id)), id).toBe(0)
  expect(bodyShare('my-1', { baseId: 'pull-up', measure: 'weightReps' })).toBe(1)
  // The weight of that day stays with the workout, and without any weigh-in nothing is made up.
  const kept = withBody(work('pull-up', { reps: 10 }), trend, of); expect(volumeOf(withBody(kept, [{ date: '2026-06-01', kg: 70 }], of))).toBe(900); expect(volumeOf(withBody(work('pull-up', { reps: 10 }), [], of))).toBe(0)
})
test('weeks that differ follow each other, and the past keeps its own', () => {
  const base = planSchema.parse({ mode: 'week', week: { 1: ['a'] } }), p = changePlan(base, { weeks: [{ 1: ['b'] }, {}], weeksFrom: '2026-06-03' }, '2026-06-03'), on = (q: Plan, d: string) => plannedFor(q, d, []).ids
  expect(p.weeksFrom).toBe('2026-06-01'); expect(['2026-06-08', '2026-06-15', '2026-06-22', '2026-06-29'].map(d => on(p, d))).toEqual([['b'], [], ['a'], ['b']])
  const q = changePlan(p, { week: { 1: ['c'] }, weeks: [] }, '2026-07-01'); expect(q.weeks).toBeUndefined(); expect(on(q, '2026-06-08')).toEqual(['b']); expect(on(q, '2026-06-29')).toEqual(['b']); expect(on(q, '2026-07-06')).toEqual(['c'])
  expect(withoutRoutine(p, id => id === 'b', '2026-06-03')!.weeks).toEqual([{ 1: [] }, {}]); expect(withoutRoutine(p, id => id === 'z', '2026-06-03')).toBeNull(); expect(withoutRoutine(undefined, () => true, '2026-06-03')).toBeNull()
})
test('a goal says how close it is and when it was reached', () => {
  const w = [work('bench-press', { reps: 5, kg: 80 }), { ...work('bench-press', { reps: 3, kg: 90 }), date: '2026-06-20' }]
  const s = goalState({ kg: 100, reps: 1 }, 'bench-press', w); expect(s).toMatchObject({ best: 90, share: 0.9, reached: null }); expect(s.likely).toBeGreaterThan(97)
  expect(goalState({ kg: 80, reps: 5 }, 'bench-press', w)).toMatchObject({ best: 80, share: 1, reached: '2026-06-02' }); expect(goalState({ kg: 90, reps: 5 }, 'bench-press', w)).toMatchObject({ best: 80, reached: null })
  expect(goalState({ reps: 15 }, 'pull-up', [work('pull-up', { reps: 9 }, { reps: 20, assisted: true })])).toMatchObject({ best: 9, share: 0.6 }); expect(goalState({ sec: 60 }, 'plank', [])).toMatchObject({ best: null, share: 0 })
})
test('a clock time lands on the right instant, across clock changes', () => {
  expect(instantIn('2026-07-01', '18:30', 'Europe/Paris')).toBe('2026-07-01T16:30:00.000Z'); expect(instantIn('2026-12-31', '7h05', 'Europe/Paris')).toBe('2026-12-31T06:05:00.000Z'); expect(instantIn('2026-10-25', '12:00', 'Europe/Paris')).toBe('2026-10-25T11:00:00.000Z'); expect(instantIn('2026-03-29', '12:00', 'Europe/Paris')).toBe('2026-03-29T10:00:00.000Z'); expect(instantIn('2026-07-01', '18:30', 'America/New_York')).toBe('2026-07-01T22:30:00.000Z')
  for (const x of ['25:00', 'noon', '18', '']) expect(instantIn('2026-07-01', x, 'UTC')).toBeNull()
})
