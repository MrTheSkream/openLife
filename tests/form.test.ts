import { expect, test } from 'vitest'
import { addDays } from '../shared/src/dates.ts'
import { findLinks, formRows, lighten, permutationP, todayForm, workoutScores, type FormRow } from '../shared/src/form.ts'
import { workout, type HealthDay } from '../shared/src/schema.ts'

const wo = (date: string, a: number, b: number) => workout.parse({ date, name: 'W', exercises: [['x', a], ['y', b]].map(([id, kg]) => ({ exerciseId: id, name: id, sets: [{ reps: 5, kg }] })) })
const night = (date: string, min: number, o: object = {}): { kind: 'health', id: string, updatedAt: number, data: HealthDay } => ({ kind: 'health', id: date, updatedAt: 1, data: { sleep: [{ id: 's', start: `${date}T00:00:00Z`, end: `${date}T07:00:00Z`, asleepMin: min }], ...o } })
test('a workout is scored against the sessions before it', () => {
  const l = [1, 2, 3].map(i => wo(`2026-12-0${i}`, 100, 50)); expect(workoutScores(l)).toEqual([])
  const s = workoutScores([...l, wo('2026-12-04', 110, 50)]); expect(s).toHaveLength(1); expect(s[0]!.score).toBeCloseTo(5, 0)
})
const rows = (n: number, f: (i: number) => Partial<FormRow>): FormRow[] => Array.from({ length: n }, (_, i) => ({ date: addDays('2026-01-01', i), score: 0, ...f(i) }))
const noise = (i: number) => Math.sin(i * 12.9898) * 2
test('nothing is said without enough workouts', () => { expect(findLinks(rows(15, i => ({ sleep: 300 + i * 10, score: i })))[0]).toMatchObject({ factor: 'sleep', n: 15, state: 'few' }); expect(findLinks([]).every(x => x.state === 'few')).toBe(true) })
test('a clear link is found, noise and tiny gaps are not', () => {
  expect(findLinks(rows(30, i => ({ sleep: i % 2 ? 480 : 360, score: (i % 2 ? 3 : -3) + noise(i) })))[0]).toMatchObject({ state: 'link', cut: 480, nHigh: 15, nLow: 15 })
  expect(findLinks(rows(30, i => ({ sleep: 400 + (i * 37 % 90), score: noise(i) })))[0]!.state).toBe('none')
  expect(findLinks(rows(30, i => ({ sleep: i % 2 ? 480 : 360, score: i % 2 ? 0.2 : -0.2 })))[0]!.state).toBe('none')
  // Everyone always answering 4: no two groups to compare.
  expect(findLinks(rows(30, i => ({ energy: 4, score: i })))[2]!.state).toBe('few')
})
test('pure noise is rarely called a link', () => {
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, said = Array.from({ length: 200 }, () => findLinks(rows(24, () => ({ sleep: 300 + r() * 200, energy: 1 + Math.floor(r() * 5), stress: 1 + Math.floor(r() * 5), score: (r() - 0.5) * 12 }))).some(x => x.state === 'link')).filter(Boolean).length
  expect(said).toBeLessThanOrEqual(18)
})
test('permutation test', () => { expect(permutationP([1, 2, 3, 4, 5, 6], [11, 12, 13, 14, 15, 16])).toBeLessThan(0.01); expect(permutationP([1, 2, 3, 4], [1, 2, 3, 4])).toBe(1) })
test('today compared with the last four weeks', () => {
  const past = Array.from({ length: 14 }, (_, i) => night(addDays('2026-12-15', i), 450, { restingHr: 58 + i % 2 })), note = (d: object) => [{ kind: 'dayNote' as const, id: '2026-12-30', updatedAt: 1, data: d }]
  expect(todayForm('2026-12-30', [], []).state).toBe('unknown')
  expect(todayForm('2026-12-30', note({ energy: 2 }), [...past, night('2026-12-30', 340)]).state).toBe('rough')
  expect(todayForm('2026-12-30', note({ energy: 4 }), [...past, night('2026-12-30', 440)]).state).toBe('good')
  expect(todayForm('2026-12-30', note({ soreness: 4, energy: 3 }), past)).toMatchObject({ state: 'usual', signs: [{ what: 'energy', bad: false }, { what: 'soreness', bad: true }] })
  expect(todayForm('2026-12-30', [], [...past, night('2026-12-30', 450, { restingHr: 66 })]).signs.find(s => s.what === 'restingHr')).toMatchObject({ bad: true })
  expect(formRows([1, 2, 3, 4].map(i => wo(`2026-12-0${i}`, 100, 50)), [{ kind: 'dayNote', id: '2026-12-04', updatedAt: 1, data: { energy: 4 } }], [night('2026-12-04', 420)])).toMatchObject([{ sleep: 420, energy: 4 }])
})
test('a lighter workout keeps what is done', () => {
  const w = workout.parse({ date: '2026-12-30', name: 'W', exercises: [{ exerciseId: 'x', name: 'x', sets: [{ type: 'warmup', reps: 8, kg: 40, done: false }, { reps: 5, kg: 100, done: true }, { reps: 5, kg: 100, done: false }, { reps: 5, kg: 100, done: false }] }, { exerciseId: 'y', name: 'y', sets: [{ reps: 10, kg: 8, done: false }, { reps: 10, done: false }] }] }), l = lighten(w)
  expect(l.exercises[0]!.sets.map(s => s.kg)).toEqual([40, 100, 90]); expect(l.exercises[1]!.sets.map(s => s.kg)).toEqual([7, undefined])
})
