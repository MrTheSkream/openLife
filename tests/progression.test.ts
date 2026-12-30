import { describe, expect, test } from 'vitest'
import { doneSet, plan, routineItem, workout, type Cycle } from '@openlife/shared/schema.ts'
import { reasonText } from '@openlife/shared/reasons.ts'
import { bestOf, cycleWeeks, isDeloadWeek, linkLoads, nextTarget, plannedFor, records, sessionsOf, setVolume, type Session } from '@openlife/shared/training.ts'

type S = [reps: number, kg?: number, more?: object]
const did = (...sets: S[]): Session => ({ date: '2026-01-01', sets: sets.map(([reps, kg, more]) => doneSet.parse({ reps, ...(kg != null ? { kg } : {}), ...more })) })
const item = (rule: string, sets: object[], more = {}, top = {}) => routineItem.parse({ exerciseId: 'x', sets, progression: { rule, stepKg: 2.5, ...more }, ...top })
const n = (count: number, s: object) => Array.from({ length: count }, () => s)
const kg = (t: { sets: { kg?: number }[] }) => t.sets.map(s => s.kg), reps = (t: { sets: { reps?: number }[] }) => t.sets.map(s => s.reps)

describe('5/3/1', () => {
  const it = item('531', n(3, { reps: 5 }), { tmKg: 100 })
  const as = (c: Partial<Cycle>, ...sets: S[]): Session => ({ ...did(...sets), cycle: { rule: '531', week: 1, tmKg: 100, fromKg: 100, ...c } })
  const w1 = as({}, [5, 65], [5, 75], [7, 85]), w2 = as({ week: 2 }, [3, 70], [3, 80], [5, 90]), w3 = as({ week: 3 }, [5, 75], [3, 85], [2, 95]), w4 = as({ week: 4 }, [5, 40], [5, 50], [5, 60])
  test('first time with a training max: week 1', () => {
    const t = nextTarget(it, []); expect(kg(t)).toEqual([65, 75, 85]); expect(t.sets.map(s => !!s.failure)).toEqual([false, false, true])
    expect(t.cycle).toEqual({ rule: '531', week: 1, tmKg: 100, fromKg: 100 }); expect(t.reason).toMatchObject({ code: 'cycleStart', week: 1, of: 4 })
  })
  test('first time with nothing known asks for a heavy set, then works the max out of it', () => {
    const free = item('531', [{ type: 'warmup', reps: 8, kg: 20 }, ...n(3, { reps: 5 })]), a = nextTarget(free, [])
    expect(a.reason.code).toBe('needMax'); expect(a.sets.map(s => s.type)).toEqual(['warmup', 'work'])
    const b = nextTarget(free, [did([5, 100])]); expect(b.cycle).toEqual({ rule: '531', week: 1, tmKg: 105 }); expect(b.sets[0]!.type).toBe('warmup')
  })
  test('the weeks follow the last session, the fourth is light', () => {
    expect(kg(nextTarget(it, [w1]))).toEqual([70, 80, 90]); expect(kg(nextTarget(it, [w1, w2]))).toEqual([75, 85, 95]); expect(reps(nextTarget(it, [w1, w2]))).toEqual([5, 3, 1])
    const l = nextTarget(it, [w1, w2, w3]); expect(kg(l)).toEqual([40, 50, 60]); expect(l.reason.phase).toBe('light'); expect(l.sets.some(s => s.failure)).toBe(false)
  })
  test('no counter: deleting the last session goes back a week', () => expect(nextTarget(it, [w1, w2, w3].slice(0, 2)).cycle!.week).toBe(3))
  test('success: the max goes up at the end of the cycle', () => {
    const t = nextTarget(it, [w1, w2, w3, w4]); expect(t.reason).toMatchObject({ code: 'tmUp', kg: 102.5, week: 1 }); expect(t.cycle!.tmKg).toBe(102.5)
    expect(nextTarget(item('531', n(3, { reps: 5 }), { tmKg: 100, lightWeek: false }), [w1, w2, w3]).reason.code).toBe('tmUp')
  })
  test('a miss lowers the max and starts again; missing again lowers it again', () => {
    const t = nextTarget(it, [w1, as({ week: 2 }, [3, 70], [3, 80], [2, 90])]); expect(t.reason).toMatchObject({ code: 'tmDown', n: 10, kg: 90, week: 1 })
    expect(nextTarget(it, [w1, as({ tmKg: 90 }, [5, 57.5], [5, 67.5], [3, 77.5])]).cycle!.tmKg).toBe(80)
    expect(nextTarget(it, [as({}, [5, 65], [5, 75])]).reason.code).toBe('tmDown')
    expect(nextTarget(it, [as({}, [5, 65], [5, 75], [9, 70])]).reason.code).toBe('tmDown')
  })
  test('band sets never complete a week', () => expect(nextTarget(it, [as({}, [5, 65], [5, 75], [5, 85, { assisted: true }])]).reason.code).toBe('tmDown'))
  test('a new max typed in the routine counts from where the cycle stands', () => {
    const t = nextTarget(item('531', n(3, { reps: 5 }), { tmKg: 110 }), [w1]); expect(t.reason).toMatchObject({ code: 'tmSet', week: 2 }); expect(t.cycle).toEqual({ rule: '531', week: 2, tmKg: 110, fromKg: 110 })
  })
  test('a planned lighter week does not move the cycle', () => {
    const t = nextTarget(it, [w1], true); expect(kg(t)).toEqual([40, 50, 60]); expect(t.cycle).toBeUndefined()
    expect(nextTarget(it, [w1, { ...did([5, 40]), light: true }]).cycle!.week).toBe(2)
  })
  test('back-off sets stay after the main sets, in % of the heaviest', () => {
    const t = nextTarget(item('531', [...n(3, { reps: 5 }), { type: 'backoff', reps: 10, pct: 60 }], { tmKg: 100 }), [w1])
    expect(t.sets.map(s => s.type)).toEqual(['work', 'work', 'work', 'backoff']); expect(t.sets[3]!.kg).toBe(55)
  })
})

describe('accumulation then intensification', () => {
  const it = item('block', n(4, { reps: 8 }), { tmKg: 100, accWeeks: 2, intWeeks: 2 }), at = (week: number, r: number, k: number, count: number): Session => ({ ...did(...n(count, [r, k]) as S[]), cycle: { rule: 'block', week, tmKg: 100, fromKg: 100 } })
  test('the weeks: more volume, then heavier', () => {
    expect(cycleWeeks(it).map(w => [w.phase, w.sets.length, w.sets[0]!.pct, w.sets[0]!.reps])).toEqual([['acc', 4, 65, 8], ['acc', 4, 75, 8], ['int', 3, 80, 5], ['int', 3, 90, 3], ['light', 3, 60, 5]])
  })
  test('first, next phase, success and miss', () => {
    expect(nextTarget(it, []).reason).toMatchObject({ code: 'cycleStart', phase: 'acc', of: 5 })
    expect(nextTarget(it, [at(2, 8, 75, 4)]).reason).toMatchObject({ code: 'cycle', phase: 'int', week: 3 })
    expect(nextTarget(it, [at(4, 3, 90, 3)]).reason.phase).toBe('light')
    expect(nextTarget(it, [at(5, 5, 60, 3)]).reason).toMatchObject({ code: 'tmUp', kg: 102.5 })
    expect(nextTarget(it, [at(3, 4, 80, 3)]).reason).toMatchObject({ code: 'tmDown', week: 1 })
  })
})

describe('steady double progression', () => {
  const it = item('steady', n(3, { reps: 8, repsMax: 10, kg: 40 }))
  test('first time', () => expect(nextTarget(it, []).reason.code).toBe('first'))
  test('all sets move together, led by the weakest', () => {
    const up = nextTarget(it, [did([8, 40], [8, 40], [8, 40])]); expect(reps(up)).toEqual([9, 9, 9]); expect(up.reason).toEqual({ code: 'steadyUp', n: 8, reps: 9 })
    const hold = nextTarget(it, [did([10, 40], [9, 40], [8, 40])]); expect(reps(hold)).toEqual([9, 9, 9]); expect(hold.reason.code).toBe('steadyHold')
  })
  test('success adds load and goes back to the bottom', () => { const t = nextTarget(it, [did([10, 40], [10, 40], [10, 40])]); expect(kg(t)).toEqual([42.5, 42.5, 42.5]); expect(reps(t)).toEqual([8, 8, 8]) })
  test('a miss repeats, a stall lightens', () => {
    const miss = did([8, 40], [7, 40], [6, 40]); expect(nextTarget(it, [miss]).reason.code).toBe('repeat')
    expect(nextTarget(it, [miss, miss, miss]).reason).toEqual({ code: 'deload', n: 10 })
  })
  test('a set left out counts as a miss', () => expect(nextTarget(it, [did([10, 40], [10, 40])]).reason.code).toBe('repeat'))
})

describe('assisted sets are never mixed with unassisted ones', () => {
  const band = { assisted: true }
  test.each(['linear', 'double', 'steady', 'triple', 'greyskull'])('%s: a band session neither proves nor breaks anything', rule => {
    const it = item(rule, n(2, { reps: 5, repsMax: 5 })), alone = did([5, 10], [5, 10])
    expect(nextTarget(it, [alone, did([12, 30, band], [12, 30, band])])).toEqual(nextTarget(it, [alone]))
    expect(nextTarget(it, [did([12, 30, band])]).reason.code).toBe('firstAlone')
    expect(nextTarget(it, [did([5, 10], [5, 10, band])]).reason.code).not.toBe('addLoad')
  })
  test('with help, success takes help away and a stall gives some back', () => {
    const it = item('double', n(2, { reps: 5, repsMax: 8, assisted: true, kg: 20 }), { stepKg: 5 })
    expect(nextTarget(it, [did([8, 20, band], [8, 20, band])])).toMatchObject({ reason: { code: 'lessHelp', kg: 5 }, sets: [{ kg: 15 }, { kg: 15 }] })
    expect(nextTarget(it, [did([8, 5, band], [8, 5, band])])).toMatchObject({ reason: { code: 'tryAlone' } })
    const stuck = did([5, 20, band], [5, 20, band]); expect(nextTarget(it, [stuck, stuck, stuck])).toMatchObject({ reason: { code: 'moreHelp' }, sets: [{ kg: 22.5 }, { kg: 22.5 }] })
    expect(nextTarget(it, [did([5]), did([5])]).reason.code).toBe('firstHelp')
  })
  test('a routine with both kinds compares each with its own', () => {
    const it = item('double', [{ reps: 3, repsMax: 5 }, { reps: 6, repsMax: 8, assisted: true }]), t = nextTarget(it, [did([4], [7, undefined, band])])
    expect(reps(t)).toEqual([5, 8])
  })
  test('kg of help are neither volume nor record', () => {
    const s = did([8, 30, band]).sets; expect(setVolume(s[0]!)).toBe(0); expect(bestOf(s)).toEqual({})
  })
})

describe('the other rules', () => {
  test('linear with body weight only keeps climbing from what was done', () => {
    const it = item('linear', n(2, { reps: 5 })); expect(reps(nextTarget(it, [did([5], [5])]))).toEqual([6, 6]); expect(reps(nextTarget(it, [did([9], [8])]))).toEqual([9, 9])
  })
  test('triple keeps the set it added', () => {
    const it = item('triple', n(2, { reps: 8, repsMax: 10, kg: 20 }), { maxSets: 3 }), t = nextTarget(it, [did([10, 20], [10, 20], [6, 20])])
    expect(reps(t)).toEqual([10, 10, 8]); expect(t.reason.code).toBe('addRep')
    const top = nextTarget(it, [did([10, 20], [10, 20], [10, 20])]); expect(top.sets).toHaveLength(2); expect(top.reason.code).toBe('addLoad')
  })
  test('time: success, no gain, miss, first', () => {
    const it = item('time', [{ sec: 30 }], { stepSec: 5 }), h = (sec: number): Session => ({ date: 'a', sets: [doneSet.parse({ sec })] })
    expect(nextTarget(it, []).reason.code).toBe('first'); expect(nextTarget(it, [h(20)])).toMatchObject({ reason: { code: 'repeat' }, sets: [{ sec: 30 }] })
    expect(nextTarget(it, [h(40)]).sets[0]!.sec).toBe(45); expect(nextTarget(it, [h(40), h(38)])).toMatchObject({ reason: { code: 'holdTime' }, sets: [{ sec: 45 }] })
  })
  test('after a lighter week, back to the loads from before', () => {
    const it = item('linear', [{ reps: 5, kg: 60 }]); expect(kg(nextTarget(it, [did([5, 60]), { ...did([5, 50]), light: true }]))).toEqual([62.5])
  })
  test('bands: a stronger one at the top of the range, unless its kg are typed as load', () => {
    const b = { id: 'b', name: 'Rouge', color: 'red' }, it = item('double', [{ reps: 10, repsMax: 15, band: b }])
    expect(nextTarget(it, [did([15, undefined, { band: b }])]).reason.code).toBe('heavierBand')
  })
})

describe('limits, back-off, drop and cluster', () => {
  test('to failure: none, last, all, chosen', () => {
    const f = (failure: string, sets: object[] = n(3, { reps: 8 })) => nextTarget(item('double', sets, {}, { failure }), []).sets.map(s => !!s.failure)
    expect(f('none', n(2, { reps: 8, failure: true }))).toEqual([false, false]); expect(f('last')).toEqual([false, false, true]); expect(f('all')).toEqual([true, true, true])
    expect(f('chosen', [{ reps: 8 }, { reps: 8, failure: true }])).toEqual([false, true]); expect(f('last', [{ reps: 8 }, { reps: 8 }, { type: 'drop', reps: 10, pct: 80 }])).toEqual([false, true, false])
  })
  test('loads in % follow the work sets and are not judged', () => {
    const it = item('linear', [{ reps: 5, kg: 100 }, { type: 'backoff', reps: 10, pct: 70 }, { type: 'drop', reps: 10, pct: 80 }])
    expect(kg(nextTarget(it, []))).toEqual([100, 70, 55]); const t = nextTarget(it, [did([5, 100], [4, 70, { type: 'backoff' }])]); expect(t.reason.code).toBe('addLoad'); expect(kg(t)).toEqual([102.5, 72.5, 57.5])
    const done = linkLoads([doneSet.parse({ reps: 5, kg: 80 }), doneSet.parse({ type: 'backoff', pct: 50, kg: 45 }), doneSet.parse({ type: 'backoff', pct: 50, done: false })]); expect(done.map(s => s.kg)).toEqual([80, 45, 40])
  })
  test('a cluster progresses on its total and shares it out', () => {
    const t = nextTarget(item('double', [{ type: 'cluster', reps: 8, repsMax: 12, parts: [2, 2, 2, 2], kg: 90 }]), [did([8, 90, { type: 'cluster', parts: [2, 2, 2, 2] }])])
    expect(t.sets[0]).toMatchObject({ reps: 9, parts: [3, 2, 2, 2] })
  })
})

test('bands count in volume and records only when their resistance is known', () => {
  const known = { band: { id: 'b', name: 'Rouge', color: 'red', kg: 15 } }, unknown = { band: { id: 'c', name: 'Vert', color: 'green' } }
  expect(setVolume(did([10, undefined, known]).sets[0]!)).toBe(150); expect(setVolume(did([10, 20, known]).sets[0]!)).toBe(350); expect(setVolume(did([10, undefined, unknown]).sets[0]!)).toBe(0)
  expect(records(did([10, undefined, known]).sets, [did([10, 12])]).map(r => r.what)).toContain('kg'); expect(records(did([30, undefined, unknown]).sets, [did([10])])).toEqual([])
})
test('a session carries its cycle and its lightness', () => {
  const w = workout.parse({ date: '2026-01-01', name: 'A', light: true, gymId: 'g', exercises: [{ exerciseId: 'x', name: 'X', cycle: { rule: '531', week: 2, tmKg: 90 }, sets: [{ reps: 3, kg: 60 }] }] })
  expect(sessionsOf('x', [w])[0]).toMatchObject({ light: true, gymId: 'g', cycle: { week: 2 } })
})
test('plan: lighter week chosen by hand, and the past keeps its own plan', () => {
  const p = plan.parse({ mode: 'week', week: { 1: ['new'] }, lightWeeks: ['2026-12-28'], since: '2026-12-21', before: [{ until: '2026-11-30', week: { 1: ['oldest'] } }, { until: '2026-12-20', week: { 1: ['old'] } }] })
  expect(isDeloadWeek(p, '2027-01-03')).toBe(true); expect(isDeloadWeek(p, '2027-01-04')).toBe(false)
  expect(['2026-11-30', '2026-12-14', '2026-12-28'].map(d => plannedFor(p, d, []).ids[0])).toEqual(['oldest', 'old', 'new'])
})
test('every reason has words in both languages', () => {
  for (const code of ['first', 'firstAlone', 'firstHelp', 'same', 'repeat', 'addLoad', 'lessHelp', 'moreHelp', 'tryAlone', 'lighterBand', 'heavierBand', 'addRep', 'steadyUp', 'steadyHold', 'addSet', 'addTime', 'holdTime', 'deload', 'plannedDeload', 'needMax', 'cycleStart', 'cycle', 'tmSet', 'tmUp', 'tmDown'])
    for (const lang of ['fr', 'en'] as const) { const t = reasonText({ code, kg: 2.5, n: 3, reps: 9, sec: 5, week: 2, of: 4, phase: '3' }, lang); expect(t.length, code).toBeGreaterThan(8); expect(t).not.toMatch(/undefined|NaN/) }
})
