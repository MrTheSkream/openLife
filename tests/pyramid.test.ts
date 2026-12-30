import { afterEach, describe, expect, test } from 'vitest'
import { routineOf } from '../shared/src/coach.ts'
import { stepsOf } from '../shared/src/live.ts'
import { existing, rack } from '../shared/src/loads.ts'
import { mostSteps, orderOf, pyramidOf, pyramidSets, topFrom, usualReps, type Pyramid } from '../shared/src/pyramid.ts'
import { reasonText } from '../shared/src/reasons.ts'
import { gym, routine, routineItem, workout, type DoneSet, type TargetSet } from '../shared/src/schema.ts'
import { keepChanges, routineChanges, routineFrom, sessionFrom } from '../shared/src/session.ts'
import { countIn, inUnitOf, linkLoads, loadNear, loadStep, nextTarget, stepOf, type Session } from '../shared/src/training.ts'
import { gymDefaults, toShown, toStored, unitsOf } from '../shared/src/units.ts'

const p = (o: Partial<Pyramid> = {}): Pyramid => ({ shape: 'up', steps: 4, topKg: 100, by: { pct: 10 }, reps: usualReps(6, 4), ...o }), kgs = (l: { kg?: number | undefined }[]) => l.map(s => s.kg), reps = (l: { reps?: number | undefined }[]) => l.map(s => s.reps)
const item = (sets: TargetSet[], rule = 'linear', more = {}) => routineItem.parse({ exerciseId: 'squat', sets, progression: { rule, stepKg: 2.5, ...more } })
/** Does the target as asked; `change` says what went differently. */
const did = (sets: TargetSet[], date = 'a', change: (s: DoneSet) => Partial<DoneSet> = () => ({})): Session => ({ date, sets: sets.map(({ repsMax: _, ...s }) => ({ ...s, done: true, ...change({ ...s, done: true }) })) })
afterEach(() => countIn(null))

describe('building a pyramid', () => {
  test('ascending, descending, triangle', () => {
    expect(kgs(pyramidSets(p()))).toEqual([70, 80, 90, 100]); expect(reps(pyramidSets(p()))).toEqual([12, 10, 8, 6])
    expect(kgs(pyramidSets(p({ shape: 'down' })))).toEqual([100, 90, 80, 70]); expect(kgs(pyramidSets(p({ shape: 'full', steps: 3 })))).toEqual([80, 90, 100, 90, 80]); expect(reps(pyramidSets(p({ shape: 'full', steps: 3 })))).toEqual([10, 8, 6, 8, 10])
    expect(orderOf('full', 2)).toEqual([1, 0, 1]); expect(pyramidSets(p()).filter(s => !s.ramp)).toHaveLength(1)
  })
  test('by a load step, and from the first set', () => {
    expect(kgs(pyramidSets(p({ by: { kg: 5 }, topKg: 60 })))).toEqual([45, 50, 55, 60]); expect(topFrom(40, { by: { kg: 10 }, steps: 4 })).toBe(70); expect(topFrom(70, { by: { pct: 10 }, steps: 4 })).toBeCloseTo(100)
  })
  test('steps never go down to an empty hand', () => { expect(mostSteps({ by: { pct: 40 } })).toBe(3); expect(mostSteps({ by: { pct: 10 } })).toBe(6); expect(mostSteps({ by: { kg: 5 }, topKg: 12 })).toBe(3); expect(mostSteps({ by: { kg: 5 }, topKg: 10 })).toBe(2) })
  test('read back to be changed, or not when it was rewritten by hand', () => {
    for (const x of [p(), p({ shape: 'down', by: { kg: 5 } }), p({ shape: 'full', steps: 3, reps: [5, 8, 12] })]) expect(pyramidOf([{ type: 'warmup', reps: 10 }, ...pyramidSets(x)])).toEqual({ ...x, reps: x.reps.slice(0, x.steps) })
    expect(pyramidOf([{ type: 'work', reps: 8 }, { type: 'work', reps: 8 }])).toBeNull(); expect(pyramidOf([...pyramidSets(p()), { type: 'work', reps: 5, kg: 100 }])).toBeNull()
  })
  test('without a load, or without weights at all', () => { expect(kgs(pyramidSets(p({ topKg: undefined } as never)))).toEqual([undefined, undefined, undefined, undefined]) })
})
describe('loads that exist', () => {
  const g = gym.parse({ name: 'A', plates: [{ kg: 20, pairs: 2 }, { kg: 10, pairs: 1 }, { kg: 5, pairs: 1 }, { kg: 2.5, pairs: 1 }], dumbbells: rack(4, 30, 2) }), at = (equipment: string[], more = {}) => (kg: number) => existing(kg, { equipment: equipment as never, gym: g, unit: 'kg', mine: 'kg', ...more })
  test('plates, dumbbells, a stack, the bar that goes with it', () => {
    expect(kgs(pyramidSets(p({ topKg: 60 }), at(['barbell']) as never))).toEqual([40, 50, 55, 60]); expect(at(['barbell'])(82)).toBe(80); expect(at(['ezBar'])(27)).toBe(25); expect(at(['smith'])(12)).toBeUndefined()
    expect(kgs(pyramidSets(p({ topKg: 24 }), at(['dumbbell']) as never))).toEqual([16, 20, 22, 24]); expect(at(['machine'])(43)).toBeUndefined(); expect(at(['machine'], { stackKg: 7 })(43)).toBe(42); expect(at(['cable'], { stackKg: 5 })(1)).toBe(5)
  })
  test('a bar in pounds in a gym in kilos uses plates in pounds', () => { const x = existing(toStored(unitsOf({ units: 'imperial', energyUnit: 'kcal' }), 'kg', 137), { equipment: ['barbell'], gym: g, unit: 'lb', mine: 'kg' })!; expect(Math.round(x / 0.45359237 * 100) / 100).toBe(135) })
  test('a rack said in three numbers', () => { expect(rack(2, 10, 2)).toEqual([2, 4, 6, 8, 10]); expect(rack(1, 2, 0.25)).toHaveLength(5); expect(rack(5, 2, 1)).toEqual([]); expect(rack(0.1, 200, 0.1)).toHaveLength(100) })
})
describe('progression follows the top', () => {
  const sets = pyramidSets(p())
  test('first time as written, then the top goes up and the steps with it', () => {
    const it = item(sets); expect(kgs(nextTarget(it, []).sets)).toEqual([70, 80, 90, 100])
    const n = nextTarget(it, [did(nextTarget(it, []).sets)]); expect(n.reason).toEqual({ code: 'addLoad', kg: 2.5 }); expect(kgs(n.sets)).toEqual([72.5, 82.5, 92.5, 102.5]); expect(n.sets.map(s => !!s.ramp)).toEqual([true, true, true, false])
  })
  test('a missed step says nothing, a missed top repeats, then gets lighter', () => {
    const it = item(sets), t = nextTarget(it, []).sets; expect(nextTarget(it, [did(t, 'a', s => s.ramp ? { reps: 3 } : {})]).reason.code).toBe('addLoad')
    const miss = (d: string) => did(t, d, s => s.ramp ? {} : { reps: 4 }); expect(nextTarget(it, [miss('a')]).reason.code).toBe('repeat')
    const down = nextTarget(it, [miss('a'), miss('b'), miss('c')]); expect(down.reason.code).toBe('deload'); expect(kgs(down.sets)).toEqual([62.5, 72.5, 80, 90])
  })
  test('the top typed another weight leads, whatever was typed on the steps', () => {
    const it = item(sets), h = did(nextTarget(it, []).sets, 'a', s => s.ramp ? { kg: 40, pct: undefined } : { kg: 110 }); expect(kgs(nextTarget(it, [h]).sets)).toEqual([80, 90, 102.5, 112.5])
  })
  test('straight sets of before, or a log without steps: the heaviest is the one compared', () => {
    const flat: Session = { date: 'a', sets: [60, 80, 90, 100].map(kg => ({ type: 'work', reps: 8, kg, done: true })) }; expect(kgs(nextTarget(item(sets), [flat]).sets).at(-1)).toBe(102.5)
    const back = nextTarget(item([{ type: 'work', reps: 6 }, { type: 'work', reps: 6 }]), [did(nextTarget(item(sets), []).sets)]); expect(kgs(back.sets)).toEqual([100, 100])
  })
  test('other rules: a range, one more set beside the top, a cycle, reps only, a lighter week', () => {
    const d = item(pyramidSets(p({ reps: usualReps(6, 4) }), undefined, 8), 'double'), t = nextTarget(d, []).sets; expect(nextTarget(d, [did(t)]).sets.at(-1)).toMatchObject({ reps: 7, repsMax: 8, kg: 100 })
    const full = item(pyramidSets(p({ shape: 'full', steps: 3 })), 'triple'); expect(kgs(nextTarget(full, [did(nextTarget(full, []).sets)]).sets)).toEqual([80, 90, 100, 100, 90, 80])
    const body = item(pyramidSets({ ...p(), topKg: undefined } as never)), n = nextTarget(body, [did(body.sets)]); expect(reps(n.sets)).toEqual([13, 11, 9, 7]); expect(kgs(nextTarget(item(sets), [did(nextTarget(item(sets), []).sets)], true).sets)).toEqual([60, 68, 76.5, 85].map(x => Math.round(x / 2.5) * 2.5))
    expect(nextTarget(item(sets, '531', { tmKg: 100 }), []).sets.filter(s => !s.ramp).map(s => s.kg)).toEqual([65, 75, 85])
  })
  test('a load step keeps the same distance as the top grows', () => { const it = item(pyramidSets(p({ by: { kg: 10 } }))); expect(kgs(nextTarget(it, [did(nextTarget(it, []).sets)]).sets)).toEqual([72.5, 82.5, 92.5, 102.5]) })
})
test('session, notification, routine again, and what changed', () => {
  const r = routine.parse({ name: 'A', items: [item(pyramidSets(p()), 'none')] }), exercises = sessionFrom(r, { workouts: [], gyms: [], exerciseOf: () => undefined }), w = workout.parse({ date: '2026-01-01', name: 'A', active: true, exercises })
  expect(stepsOf(w, { title: () => 'Squat', sub: s => `${s.reps} × ${s.kg}` }).map(s => s.sub)).toEqual(['12 × 70', '10 × 80', '8 × 90', '6 × 100'])
  const done = { ...w, exercises: [{ ...w.exercises[0]!, sets: w.exercises[0]!.sets.map(s => ({ ...s, done: true, ...(s.ramp ? {} : { kg: 105 }) })) }] }
  expect(pyramidOf(routineFrom(done).items[0]!.sets)).toMatchObject({ shape: 'up', steps: 4, topKg: 105 })
  const c = routineChanges(r, done); expect(c).toEqual([{ kind: 'load', exerciseId: 'squat', was: 100, now: 105 }]); expect(kgs(keepChanges(r, done, c).items[0]!.sets)).toEqual([72.5, 85, 95, 105])
})
test('the coach can ask for one', () => {
  const i = { exerciseId: 'squat', sets: 5, reps: 6, repsMax: null, seconds: null, kg: 80, restSec: 90, group: null, rule: 'linear' as const, stepKg: 2.5, note: null, pyramid: 'full' as const }, r = routineOf({ type: 'routine', why: '', routineId: null, name: 'A', notes: null, items: [i] })
  expect(kgs(r.items[0]!.sets)).toEqual([64, 72, 80, 72, 64]); expect(routine.safeParse(r).success).toBe(true)
})

describe('one exercise in its own unit', () => {
  const lb = unitsOf({ units: 'imperial', energyUnit: 'kcal' }), inLb = (kg = 0) => toShown(lb, 'kg', kg), machine = (sets: object[], rule = 'linear') => routineItem.parse({ exerciseId: 'machine', sets: sets.length ? sets : [{}], progression: { rule, stepKg: 2.5 } }), did1 = (kg: number): Session[] => [{ date: 'a', sets: [{ type: 'work', reps: 8, kg, done: true }] }]
  const kilosButOne = () => countIn('kg', { unitOf: id => id === 'machine' ? 'lb' : undefined })
  test('its targets climb by pounds, the others by kilos', () => {
    kilosButOne(); const n = nextTarget(machine([{ reps: 8 }]), did1(toStored(lb, 'kg', 70))); expect(inLb(n.sets[0]!.kg)).toBe(75); expect(reasonText(n.reason, 'en', lb)).toBe('Done last time: +5 lb')
    expect(nextTarget({ ...machine([{ reps: 8 }]), exerciseId: 'squat' }, did1(70)).sets[0]!.kg).toBe(72.5); expect(stepOf()).toBe(2.5); expect(inLb(inUnitOf('machine', () => stepOf()))).toBe(5); expect(inLb(loadStep(machine([{ reps: 8 }])))).toBe(5)
  })
  test('and the other way round, in a gym in pounds', () => { countIn('lb', { unitOf: id => id === 'machine' ? 'kg' : undefined }); expect(nextTarget(machine([{ reps: 8 }]), did1(40)).sets[0]!.kg).toBe(42.5); expect(inLb(stepOf())).toBe(5) })
  test('a load noted before the change becomes a whole number, typed ones stay', () => {
    kilosButOne(); expect(inLb(nextTarget(machine([{ reps: 8 }], 'none'), did1(60)).sets[0]!.kg)).toBe(132); expect(inLb(nextTarget(machine([{ reps: 8 }], 'none'), did1(toStored(lb, 'kg', 132.5))).sets[0]!.kg)).toBe(132.5); expect(nextTarget({ ...machine([{ reps: 8 }], 'none'), exerciseId: 'squat' }, did1(61.25)).sets[0]!.kg).toBe(61.25)
  })
  test('steps and back-off sets stay whole pounds while the app counts in kilos', () => {
    kilosButOne(); const it = machine([]), top = toStored(lb, 'kg', 225), l = linkLoads([{ type: 'work', ramp: true, pct: 70 }, { type: 'work', ramp: true, pct: 80 }, { type: 'work', kg: top }, { type: 'backoff', pct: 70 }] as TargetSet[], loadStep(it), kg => loadNear(kg, it)); expect(kgs(l).map(inLb)).toEqual([155, 180, 225, 155])
  })
  test('what exists is asked for that exercise only', () => { countIn('kg', { loadOf: (id, kg) => id === 'machine' ? Math.round(kg / 7) * 7 : undefined }); expect(loadNear(45, { exerciseId: 'machine' })).toBe(42); expect(loadNear(45.2, { exerciseId: 'squat' })).toBe(45); expect(gymDefaults(lb).plates).toHaveLength(6) })
})
