import { expect, test } from 'vitest'
import { doneSet, plan, routineItem, workout, type Exercise } from '@openlife/shared/schema.ts'
import { isDeloadWeek, muscleSets, nextTarget, oneRm, plannedFor, plates, records, recovery, sessionsOf, volumeOf, warmups, weekStreak } from '@openlife/shared/training.ts'

const set = (reps: number, kg?: number, more = {}) => doneSet.parse({ reps, ...(kg ? { kg } : {}), ...more })
const sess = (date: string, ...sets: ReturnType<typeof set>[]) => ({ date, sets })
const item = (rule: string, sets: object[], more = {}) => routineItem.parse({ exerciseId: 'x', sets, progression: { rule, stepKg: 1, ...more } })
const w = (date: string, sets: object[], more = {}) => workout.parse({ date, name: 'A', exercises: [{ exerciseId: 'x', name: 'X', sets }], ...more })

test('one-rep max', () => {
  expect(oneRm(100, 1)).toBe(100); expect(oneRm(100, 10)).toBe(133.3); expect(oneRm(100, 20)).toBeNull(); expect(oneRm(0, 5)).toBeNull()
})
test('volume leaves out warm-ups and unticked sets', () => {
  expect(volumeOf(w('2026-12-30', [{ reps: 10, kg: 20, type: 'warmup' }, { reps: 8, kg: 50 }, { reps: 8, kg: 50, done: false }]))).toBe(400)
})
test('records: none on the first session, band sets never count', () => {
  expect(records([set(8, 50)], [])).toEqual([])
  expect(records([set(8, 52)], [sess('a', set(8, 50))]).map(r => r.what)).toEqual(['kg', 'e1rm', 'volume'])
  expect(records([set(8, undefined, { assisted: true })], [sess('a', set(1))])).toEqual([])
})
const range = [{ reps: 8, repsMax: 10, kg: 7 }, { reps: 8, repsMax: 10, kg: 7 }]
test('double progression climbs the range, then adds load', () => {
  const up = nextTarget(item('double', range), [sess('a', set(8, 7), set(7, 7))])
  expect(up.reason.code).toBe('addRep'); expect(up.sets.map(s => s.reps)).toEqual([9, 8])
  const top = nextTarget(item('double', range), [sess('a', set(10, 7), set(10, 7))])
  expect(top.reason).toEqual({ code: 'addLoad', kg: 1 }); expect(top.sets[0]).toMatchObject({ reps: 8, kg: 8 })
})
test('linear: a miss repeats, three stalls deload', () => {
  const it = item('linear', [{ reps: 5, kg: 60 }], { stepKg: 2.5 }), miss = sess('a', set(4, 60))
  expect(nextTarget(it, [sess('z', set(5, 57.5)), miss]).reason.code).toBe('repeat')
  const d = nextTarget(it, [miss, miss, miss]); expect(d.reason.code).toBe('deload'); expect(d.sets[0]!.kg).toBe(55)
  expect(nextTarget(it, [sess('a', set(5, 60))]).sets[0]!.kg).toBe(62.5)
})
test('greyskull doubles the step on a big last set', () => {
  const it = item('greyskull', [{ reps: 5, kg: 60 }, { reps: 5, kg: 60 }], { stepKg: 2.5 })
  expect(nextTarget(it, [sess('a', set(5, 60), set(10, 60))]).sets[0]!.kg).toBe(65)
  expect(nextTarget(it, [sess('a', set(5, 60), set(4, 60))]).sets[0]!.kg).toBe(55)
})
test('triple adds a set before load; time adds seconds', () => {
  const t = nextTarget(item('triple', range, { maxSets: 3 }), [sess('a', set(10, 7), set(10, 7))])
  expect(t.reason.code).toBe('addSet'); expect(t.sets).toHaveLength(3)
  expect(nextTarget(item('triple', range, { maxSets: 3 }), [sess('a', set(10, 7), set(10, 7), set(10, 7))]).reason.code).toBe('addLoad')
  expect(nextTarget(item('time', [{ sec: 60 }], { stepSec: 10 }), [{ date: 'a', sets: [doneSet.parse({ sec: 60 })] }]).sets[0]!.sec).toBe(70)
})
test('an unassisted target never takes the load of a band set', () => {
  const it = item('none', [{ reps: 5, kg: 0 }])
  expect(nextTarget(it, [sess('a', set(5, 20, { assisted: true }))]).sets[0]!.kg).toBe(0)
})
test('plates and warm-ups', () => {
  const stock = [{ kg: 20, pairs: 1 }, { kg: 10, pairs: 2 }, { kg: 1.25, pairs: 1 }]
  expect(plates(82.5, 20, stock)).toEqual({ side: [20, 10, 1.25], reached: 82.5 })
  expect(plates(200, 20, stock).reached).toBe(102.5)
  expect(warmups(100).map(s => s.kg)).toEqual([40, 60, 80]); expect(warmups(20)).toEqual([])
})
const bench: Exercise = { name: 'B', primary: ['chest'], secondary: ['triceps'], equipment: ['barbell'], measure: 'weightReps' }
test('muscles: sets and recovery', () => {
  const x = w('2026-12-29', [set(8, 50), set(8, 50)], { end: '2026-12-29T18:00:00Z' })
  expect(muscleSets([x], () => bench, '2026-12-28', '2026-12-30')).toEqual({ chest: 2, triceps: 1 })
  expect(recovery([x], () => bench, new Date('2026-12-30T10:00:00Z')).chest).toBe(0.5)
  expect(recovery([x], () => bench, new Date('2027-01-05T10:00:00Z')).chest).toBeUndefined()
})
test('plan: weekday, override, rotation, planned deload', () => {
  const wk = plan.parse({ mode: 'week', week: { 1: ['pull'] }, overrides: { '2026-12-28': [] } })
  expect(plannedFor(wk, '2027-01-04', []).ids).toEqual(['pull']); expect(plannedFor(wk, '2026-12-28', [])).toEqual({ ids: [], from: 'override' })
  const rot = plan.parse({ mode: 'rotation', rotation: ['a', 'b', 'c'] })
  expect(plannedFor(rot, '2026-12-30', []).ids).toEqual(['a'])
  expect(plannedFor(rot, '2026-12-30', [w('2026-12-20', [], { routineId: 'c' })]).ids).toEqual(['a'])
  const d = plan.parse({ mode: 'week', deloadEveryWeeks: 4, deloadStart: '2026-12-01' })
  expect(isDeloadWeek(d, '2026-12-22')).toBe(true); expect(isDeloadWeek(d, '2026-12-28')).toBe(false)
})
test('history and streak', () => {
  const all = [w('2026-12-30', [set(8, 50)]), w('2026-12-22', [set(8, 45)]), w('2026-12-08', [set(8, 40)])]
  expect(sessionsOf('x', all).map(s => s.date)).toEqual(['2026-12-08', '2026-12-22', '2026-12-30'])
  expect(weekStreak(all, '2026-12-31')).toBe(2)
})
