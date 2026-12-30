import { expect, test } from 'vitest'
import { applyDone, stepsOf, type LiveEvent } from '../shared/src/live.ts'
import { workout, type Workout } from '../shared/src/schema.ts'
const S = (n: number, done = 0, more = {}) => Array.from({ length: n }, (_, i) => ({ type: 'work', reps: 8, kg: 60, done: i < done, ...(i < done ? { at: `2026-12-30T10:0${i}:00.000Z` } : {}), ...more }))
const w = (exercises: object[], more = {}): Workout => workout.parse({ date: '2026-12-30', name: 'Push', active: true, exercises: exercises.map((e, i) => ({ exerciseId: `x${i}`, name: `X${i}`, ...e })), ...more })
const say = { title: (e: { name: string }) => e.name, sub: (s: { reps?: number | undefined }) => `${s.reps}` }, keys = (x: Workout) => stepsOf(x, say).map(s => s.k)
const ev = (k: string, more = {}): LiveEvent => ({ id: 'e', workout: 'w', type: 'done', k, at: Date.parse('2026-12-30T10:30:00Z'), ...more })

test('sets in order, with the rest that follows each', () => {
  const l = stepsOf(w([{ sets: S(2), restSec: 120 }, { sets: S(1) }]), say)
  expect(l.map(s => [s.k, s.n, s.rest])).toEqual([['0:0:x0', '1/2', 120], ['0:1:x0', '2/2', 120], ['1:0:x1', '1/1', 0]])
})
test('a superset goes round by round, rest only after the round; no rest inside a drop set', () => {
  const l = stepsOf(w([{ sets: S(2), group: 'A', restSec: 60 }, { sets: S(3), group: 'A', restSec: 60 }, { sets: S(1, 0, { type: 'drop' }) }, { sets: S(1) }]), say)
  expect(l.map(s => [s.k, s.rest])).toEqual([['0:0:x0', 0], ['1:0:x1', 60], ['0:1:x0', 0], ['1:1:x1', 60], ['1:2:x1', 60], ['2:0:x2', 0], ['3:0:x3', 0]])
})
test('we go on from the last set ticked, then come back to what was skipped', () => {
  const x = w([{ sets: S(2) }, { sets: S(2) }, { sets: S(1) }]); x.exercises[1]!.sets[0]!.done = true; x.exercises[1]!.sets[0]!.at = '2026-12-30T10:10:00.000Z'
  expect(keys(x)).toEqual(['1:1:x1', '2:0:x2', '0:0:x0', '0:1:x0'])
})
test('ticking from outside: once, with the pulse, even after the list was reordered', () => {
  const x = w([{ sets: S(2) }, { sets: S(2) }]), y = applyDone(x, ev('1:0:x1', { hr: 141.6 }))!
  expect(y.exercises[1]!.sets[0]).toMatchObject({ done: true, hr: 142, at: '2026-12-30T10:30:00.000Z' }); expect(applyDone(y, ev('1:0:x1'))).toBeNull(); expect(applyDone(x, ev('0:7:x0'))).toBeNull(); expect(applyDone(x, ev('0:0:gone'))).toBeNull(); expect(applyDone(x, ev('nonsense'))).toBeNull()
  // A hold timed on the watch: what was really held is kept.
  expect(applyDone(w([{ sets: [{ type: 'work', sec: 60, done: false }] }]), ev('0:0:x0', { sec: 42 }))!.exercises[0]!.sets[0]).toMatchObject({ sec: 42, done: true })
  const moved = { ...x, exercises: [x.exercises[1]!, x.exercises[0]!] }; expect(applyDone(moved, ev('1:0:x1'))!.exercises[0]!.sets[0]!.done).toBe(true)
  expect(applyDone(w([{ sets: S(1), exerciseId: 'my-a:b' }]), ev('0:0:my-a:b'))).not.toBeNull()
})
test('a watch that comes back after the end still gets its set in, and only once', () => {
  const x = w([{ sets: S(1, 1) }], { active: undefined }), e = ev('0:1:x0', { set: { type: 'work', reps: 8, kg: 60 } }), y = applyDone(x, e)!
  expect(y.exercises[0]!.sets).toHaveLength(2); expect(y.exercises[0]!.sets[1]).toMatchObject({ kg: 60, done: true }); expect(applyDone(y, e)).toBeNull()
  expect(applyDone(x, ev('3:0:x9', { set: { reps: 5 }, title: 'Dips' }))!.exercises[1]).toMatchObject({ name: 'Dips', sets: [{ reps: 5, done: true }] })
})
