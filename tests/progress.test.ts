import { expect, test } from 'vitest'
import { gym, profile, workout, type Exercise, type Workout } from '../shared/src/schema.ts'
import { bmi, dots, ffmi, ipfGl, liftBalance, lifts, loadAtRpe, loadFor, muscleBalance, nearestLoad, recordLog, rmRange, strengthLevel, total, weeklyLoad, wilks, yardstick } from '../shared/src/progress.ts'
import { bodyOn } from '../shared/src/bodyload.ts'
import { navyBodyFat } from '../shared/src/nutrition.ts'

export const w = (date: string, exerciseId: string, sets: object[], o: object = {}): Workout => workout.parse({ date, name: 'W', exercises: [{ exerciseId, name: exerciseId, sets }], ...o })
const p = profile.parse({ sex: 'male' })

test('1RM: the formulas agree on heavy sets and drift apart on long ones', () => {
  const heavy = rmRange(100, 3)!, long = rmRange(100, 12)!
  expect(heavy).toEqual({ low: 105.9, high: 114, value: 110 })
  expect(long.high - long.low).toBeGreaterThan(heavy.high - heavy.low)
  expect(rmRange(100, 1)).toEqual({ low: 100, high: 100, value: 100 }); expect(rmRange(100, 20)).toBeNull()
})
test('load for reps goes backwards through the same formula', () => {
  expect(loadFor(130, 9, 'epley')).toBeCloseTo(100); expect(loadFor(100 * 36 / 27, 10, 'brzycki')).toBeCloseTo(100); expect(loadFor(100 * 5 ** 0.1, 5, 'lombardi')).toBeCloseTo(100)
  // Five reps at RPE 8 are two short of a set of seven.
  expect(loadAtRpe(123.333, 5, 8)).toBeCloseTo(100, 1); expect(loadAtRpe(100, 1, 10)).toBe(100)
})
test('rounding to what the gym has', () => {
  const g = gym.parse({ name: 'G', plates: [{ kg: 20, pairs: 1 }, { kg: 10, pairs: 1 }, { kg: 2.5, pairs: 1 }], dumbbells: [10, 12, 14, 18] })
  expect(nearestLoad(83, g)).toBe(85); expect(nearestLoad(300, g)).toBe(85); expect(nearestLoad(42, g)).toBe(40); expect(nearestLoad(5, g)).toBe(20)
  expect(nearestLoad(15.5, g, 'dumbbell')).toBe(14); expect(nearestLoad(81, undefined)).toBe(80); expect(nearestLoad(7, undefined, 'other')).toBe(7.5)
  // A greedy fill would stop at 60: three pairs of 15 reach 110 exactly.
  expect(nearestLoad(110, gym.parse({ name: 'G', plates: [{ kg: 25, pairs: 1 }, { kg: 15, pairs: 3 }] }))).toBe(110)
})
test('points match published examples', () => {
  // Coefficients at 100 kg as published with the formula, and IPF competition results.
  expect(wilks('male', 100, 1000)).toBeCloseTo(608.59, 1); expect(wilks('female', 60, 500)).toBeCloseTo(557.44, 1)
  expect(ipfGl('male', 73.86, 712.5)).toBeCloseTo(104.7, 1); expect(ipfGl('female', 70.5, 122.5, 'bench')).toBeCloseTo(96.78, 1)
  // DOTS polynomial worked out by hand at 100 kg: 500 / 811.23…
  expect(dots('male', 100, 500)).toBeCloseTo(500 * 500 / (-307.75076 + 2409.00756 - 1918.759221 + 739.1293 - 109.3), 1)
  expect(dots('female', 60, 300)).toBeGreaterThan(dots('male', 60, 300)); expect(dots('male', 250, 500)).toBe(dots('male', 210, 500))
})
test('body', () => {
  expect(bmi(90.6, 185)).toBe(26.5)
  expect(ffmi(90, 180, 20)).toEqual({ lean: 72, ffmi: 22.2, at180: 22.2 }); expect(ffmi(90, 190, 20).at180).toBeLessThan(ffmi(90, 190, 20).ffmi)
  // US Navy formula by hand: 495 / (1.0324 - 0.19077 log 48 + 0.15456 log 178) - 450.
  expect(navyBodyFat('male', 178, { waist: 86, neck: 38 })).toBe(17.2)
})
test('levels are a share of 100 IPF GL points at that body weight', () => {
  const all = (['squat', 'bench', 'deadlift'] as const).reduce((a, k) => a + yardstick(k, 'male', 90), 0)
  expect(ipfGl('male', 90, all)).toBeCloseTo(100, 1)
  const l = strengthLevel('bench', 'male', 90, 100); expect(l.level).toBe(2); expect(l.next).toBeCloseTo(yardstick('bench', 'male', 90) * 0.55, 0)
  expect(strengthLevel('bench', 'male', 70, 100).share).toBeGreaterThan(l.share); expect(strengthLevel('squat', 'female', 60, 300).next).toBeNull(); expect(strengthLevel('squat', 'male', 90, 5).level).toBe(0)
  const o = yardstick('squat', 'other', 75); expect(o).toBeLessThan(yardstick('squat', 'male', 75)); expect(o).toBeGreaterThan(yardstick('squat', 'female', 75))
})
const trend = [{ date: '2026-06-01', kg: 95 }, { date: '2026-12-01', kg: 88 }]
test('the level uses the body weight of the day of the lift', () => {
  expect(bodyOn(trend, '2026-06-15')).toBe(95); expect(bodyOn(trend, '2026-05-20')).toBe(95); expect(bodyOn(trend, '2026-01-01')).toBeNull(); expect(bodyOn(trend, '2026-11-20')).toBeNull()
  const ws = [w('2026-06-15', 'bench-press', [{ reps: 5, kg: 90 }]), w('2026-12-20', 'bench-press', [{ reps: 5, kg: 85 }, { reps: 5, kg: 200, assisted: true }]), w('2026-12-21', 'curl-ez', [{ reps: 8, kg: 30 }]), w('2026-12-22', 'curl-ez', [{ reps: 8, kg: 30 }])]
  const l = lifts({ workouts: ws, trend, profile: { ...p, pins: ['bench-press'] }, today: '2026-12-30' })
  expect(l.map(x => x.exerciseId)).toEqual(['bench-press', 'curl-ez']); expect(l[0]!.best).toMatchObject({ date: '2026-06-15', body: 95, kg: 105 }); expect(l[0]!.level!.level).toBe(3); expect(l[0]!.change).toBeCloseTo(-5.8); expect(l[1]!.level).toBeUndefined()
})
test('total and balance between lifts', () => {
  const ws = [w('2026-12-20', 'squat', [{ reps: 1, kg: 150 }]), w('2026-12-20', 'bench-press', [{ reps: 1, kg: 50 }]), w('2026-12-20', 'sumo-deadlift', [{ reps: 1, kg: 170 }])]
  const t = total({ workouts: ws, trend, profile: p, today: '2026-12-30' }); expect(t.total).toBe(370); expect(liftBalance(t, 'male').filter(x => x.behind).map(x => x.lift)).toEqual(['bench'])
  expect(total({ workouts: ws.slice(1), trend, profile: p, today: '2026-12-30' }).total).toBeNull()
})
const ex: Record<string, Exercise> = { push: { name: 'p', primary: ['chest'], secondary: ['triceps'], equipment: ['barbell'], measure: 'weightReps' }, pull: { name: 'q', primary: ['lats'], secondary: [], equipment: ['cable'], measure: 'weightReps' } }
const sets = (n: number, o: object = {}) => Array.from({ length: n }, () => ({ reps: 8, kg: 50, ...o }))
test('muscle balance only judges with enough sets', () => {
  const b = (a: number, c: number) => muscleBalance([w('2026-12-28', 'push', sets(a)), w('2026-12-29', 'pull', sets(c))], id => ex[id], '2026-12-01', '2026-12-30').find(x => x.id === 'chestBack')!
  expect(b(12, 3)).toMatchObject({ a: 12, b: 3, lean: 'a' }); expect(b(6, 6).lean).toBeNull(); expect(b(4, 1).lean).toBeNull()
})
test('weekly load: effort is averaged over the sets where it was written', () => {
  const l = weeklyLoad([w('2026-12-21', 'push', sets(2, { rir: 2 }), { durationSec: 3600 }), w('2026-12-22', 'pull', [...sets(1, { rir: 0 }), ...sets(3)]), w('2026-12-29', 'pull', sets(2))], '2026-12-30', 3)
  expect(l.map(x => x.week)).toEqual(['2026-12-14', '2026-12-21', '2026-12-28']); expect(l[1]).toMatchObject({ workouts: 2, sets: 6, volume: 2400, min: 60, rir: 1.3, rirSets: 3, hard: 1 }); expect(l[2]!.rir).toBeNull()
  expect(weeklyLoad([w('2026-12-29', 'push', sets(4))], '2026-12-30', 1, 1, id => ex[id]!.secondary.includes('triceps') ? 0.5 : 0)[0]!.sets).toBe(2)
})
test('records in one walk', () => {
  const r = recordLog([w('2026-12-20', 'push', [{ reps: 5, kg: 55 }]), w('2026-12-10', 'push', [{ reps: 5, kg: 50 }]), w('2026-12-28', 'push', [{ reps: 5, kg: 52 }])])
  expect(r.map(x => [x.date, x.what, x.value, x.was])).toEqual([['2026-12-20', 'kg', 55, 50], ['2026-12-20', 'e1rm', 64.2, 58.3]])
})
