import { expect, test } from 'vitest'
import { activity, healthDay, workout, type Exercise } from '../shared/src/schema.ts'
import { ACTIVITIES, activityLoad, allActivities, calendar, freshness, isRecovery, typeOfPhone, type Done } from '../shared/src/activities.ts'

const mine = (id: string, d: object) => ({ kind: 'activity' as const, id, updatedAt: 1, data: activity.parse({ date: '2026-12-29', type: 'run', min: 60, ...d }) })
const phone = (l: object[]) => [{ kind: 'health' as const, id: '2026-12-29', updatedAt: 1, data: healthDay.parse({ activities: l }) }]
const run = { id: 'hc1', start: '2026-12-29T17:00:00Z', end: '2026-12-29T17:45:00Z', type: 56, source: 'watch' }
const squat: Exercise = { name: 'S', primary: ['quads'], secondary: ['glutes'], equipment: ['barbell'], measure: 'weightReps' }
const legs = workout.parse({ date: '2026-12-29', name: 'Legs', start: '2026-12-29T10:00:00Z', end: '2026-12-29T11:00:00Z', exercises: [{ exerciseId: 's', name: 'S', sets: Array.from({ length: 6 }, () => ({ reps: 5, kg: 100 })) }] })

test('the phone type numbers are each used once', () => { const all = Object.values(ACTIVITIES).flatMap(a => a.hc ?? []); expect(new Set(all).size).toBe(all.length); expect(typeOfPhone(56)).toBe('run'); expect(typeOfPhone(64)).toBe('football'); expect(typeOfPhone(999)).toBe('other') })
test('one outing is counted once', () => {
  const twice = { ...run, id: 'hc2', start: '2026-12-29T17:01:00Z' }, gym = { id: 'hc3', start: '2026-12-29T10:05:00Z', end: '2026-12-29T11:02:00Z', type: 70 }, stroll = { id: 'hc4', start: '2026-12-29T08:00:00Z', end: '2026-12-29T08:09:00Z', type: 79 }
  expect(allActivities([], phone([run, twice, gym, stroll]), [legs]).map(a => [a.id, a.type, a.min, a.from])).toEqual([['hc1', 'run', 45, 'phone']])
  expect(allActivities([mine('a', { healthId: 'hc1', distanceM: 9000, min: 45 })], phone([run]), [])).toMatchObject([{ id: 'a', distanceM: 9000, from: 'me' }])
  expect(allActivities([mine('a', { healthId: 'hc1', hidden: true })], phone([run]), [])).toEqual([])
  expect(allActivities([mine('a', { start: '2026-12-29T17:00:00Z', min: 50 })], phone([run]), [])).toHaveLength(1)
})
const now = new Date('2026-12-30T11:00:00Z'), of = () => squat
test('hours before a muscle is ready', () => {
  const f = freshness([legs], [], of, now)
  // Six sets: 24 + 6 × 4 = 48 h, of which 24 are behind.
  expect(f.quads).toMatchObject({ hoursLeft: 24, share: 0.5, readyAt: '2026-12-31T11:00:00.000Z' }); expect(f.glutes!.hoursLeft).toBe(12); expect(f.chest).toBeUndefined()
  const hard = { ...legs, exercises: [{ ...legs.exercises[0]!, sets: legs.exercises[0]!.sets.map(s => ({ ...s, rir: 0 })) }] }
  expect(freshness([hard], [], of, now).quads!.hoursLeft).toBe(36)
  expect(freshness([legs], [], of, new Date('2027-01-05T11:00:00Z'))).toEqual({})
})
test('a run tires the legs, a sauna does not change anything', () => {
  const r = allActivities([mine('a', { start: '2026-12-30T09:00:00Z', date: '2026-12-30', effort: 'hard' })], [], []), base = freshness([legs], [], of, now), f = freshness([legs], r, of, now), sauna: Done = { id: 's', date: '2026-12-30', type: 'sauna', min: 20, effort: 'medium', from: 'me' }
  expect(f.calves!.hoursLeft).toBeGreaterThan(48); expect(f.quads!.hoursLeft).toBeGreaterThan(base.quads!.hoursLeft); expect(f.quads!.why).toEqual(['Legs', 'run']); expect(f.chest).toBeUndefined()
  expect(freshness([legs], [sauna], of, now)).toEqual(base); expect(isRecovery('sauna')).toBe(true); expect(activityLoad(sauna)).toEqual({})
  expect(freshness([], [{ ...sauna, type: 'walk', min: 40 }], of, now)).toEqual({})
})
test('calendar data', () => {
  const l = allActivities([mine('a', {}), mine('b', { type: 'sauna', min: 15 })], [], []), c = calendar({ workouts: [legs], activities: l, pauses: [{ from: '2026-12-28', to: '2026-12-28' }] }, ['2026-12-28', '2026-12-29'])
  expect(c.get('2026-12-28')).toEqual({ workouts: [], sports: [], recovery: [], paused: true }); expect(c.get('2026-12-29')).toMatchObject({ workouts: [{ name: 'Legs' }], sports: [{ id: 'a' }], recovery: [{ id: 'b' }], paused: false })
})

test('what the watch measured during an outing is kept, also after an edit', () => {
  const walk = { id: 'w', start: '2026-12-29T10:56:00Z', end: '2026-12-29T12:29:00Z', type: 79, title: '', distanceM: 7220, kcal: 628, hrAvg: 116, hrMax: 140 }
  expect(allActivities([], phone([walk]), [])[0]).toMatchObject({ type: 'walk', min: 93, distanceM: 7220, kcal: 628, hrAvg: 116, hrMax: 140 })
  const mine = [{ kind: 'activity' as const, id: 'm', updatedAt: 1, data: { date: '2026-12-29', type: 'hike', min: 89, distanceM: 7220, effort: 'easy' as const, healthId: 'w' } }]
  expect(allActivities(mine, phone([walk]), [])).toMatchObject([{ type: 'hike', min: 89, distanceM: 7220, kcal: 628, hrAvg: 116 }])
})
