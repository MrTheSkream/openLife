import { expect, test } from 'vitest'
import type { Done } from '../shared/src/activities.ts'
import { THINGS, doneDays, lifetime, likened, shadeOf } from '../shared/src/lifetime.ts'
import { workout } from '../shared/src/schema.ts'

const w = (date: string, sets: object[], more = {}) => workout.parse({ date, name: 'A', durationSec: 3600, exercises: [{ exerciseId: 'x', name: 'X', sets }], ...more }), sport = (o: Partial<Done>): Done => ({ id: 's', date: '2026-01-01', type: 'run', min: 30, effort: 'medium', from: 'me', ...o } as Done)
const l = [w('2025-12-31', [{ reps: 10, kg: 50 }, { reps: 10, kg: 20, type: 'warmup' }, { reps: 5, kg: 30, assisted: true }]), w('2026-01-02', [{ reps: 8, repsRight: 8, kg: 10 }, { sec: 600, distanceM: 2000 }, { reps: 9, kg: 99, done: false }]), w('2026-01-03', [{ reps: 5, kg: 100, done: false }]), w('2026-01-04', [{ reps: 5, kg: 100 }], { active: true })]
test('only what was really done counts', () => {
  expect(lifetime(l, [sport({ distanceM: 5000 }), sport({ type: 'sauna', distanceM: 10 }), sport({ type: 'football' })])).toEqual({ kg: 660, sets: 4, reps: 31, minutes: 120, workouts: 2, distanceM: 7000, since: '2025-12-31' })
  expect(lifetime(l, [], '2026-01-01', '2026-12-31')).toMatchObject({ kg: 160, workouts: 1, since: '2026-01-02' }); expect(lifetime([])).toMatchObject({ since: null, kg: 0 })
})
test('a comparison one can picture, never by hundreds of the same', () => {
  expect(likened(3)).toBeNull(); expect(likened(5)).toEqual({ thing: 'cat', n: 1 }); expect(likened(1300)).toEqual({ thing: 'car', n: 1 }); expect(likened(17000)).toEqual({ thing: 'bus', n: 1 }); expect(likened(100000)).toEqual({ thing: 'plane', n: 2 })
  const v = Object.values(THINGS); expect([...v].sort((a, b) => a - b)).toEqual(v); for (let kg = 5; kg < 7e6; kg *= 1.3) expect(likened(kg)!.n).toBeLessThanOrEqual(19)
})
test('the days of the map and their shades', () => {
  const d = doneDays([...l].reverse().map((data, i) => ({ id: `w${i}`, data })), [sport({ date: '2026-02-01' }), sport({ date: '2026-01-02', id: 't' }), sport({ type: 'sauna', date: '2026-02-02' })]); expect([...d.keys()]).toEqual(['2025-12-31', '2026-01-02', '2026-01-03', '2026-02-01'])
  expect(d.get('2026-01-02')).toMatchObject({ workouts: [{ sets: 2 }], sports: [{ id: 't' }] }); expect([undefined, d.get('2026-02-01'), d.get('2026-01-03'), d.get('2025-12-31')].map(shadeOf)).toEqual([null, 0, 1, 1])
  const of = (sets: number) => shadeOf({ date: '', workouts: [{ id: '', name: '', sets }], sports: [] }); expect([1, 9, 10, 19, 20, 29, 30, 80].map(of)).toEqual([1, 1, 2, 2, 3, 3, 4, 4])
})
