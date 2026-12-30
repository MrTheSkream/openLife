import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { checkProposals } from '../shared/src/coach.ts'
import { dayText } from '../shared/src/daytext.ts'
import { lighten } from '../shared/src/form.ts'
import { nearestLoad } from '../shared/src/progress.ts'
import { reasonText } from '../shared/src/reasons.ts'
import { profile, routineItem, workout } from '../shared/src/schema.ts'
import { feetInches, fromFeet, gymDefaults, jumpIn, toShown, toStored, unitName, unitsOf, type Quantity } from '../shared/src/units.ts'
import { countIn, linkLoads, loadStep, nextTarget, plates, stepOf, warmups } from '../shared/src/training.ts'
import { addPatterns, findTexts } from '../web/i18n-ast.ts'
const us = unitsOf({ units: 'imperial', energyUnit: 'kJ' }), si = unitsOf({ units: 'metric', energyUnit: 'kcal' })

test('one unit can differ from the system', () => {
  const uk = unitsOf({ units: 'metric', energyUnit: 'kcal', distanceUnit: 'mi' })
  expect(uk).toEqual({ kg: 'kg', cm: 'cm', m: 'mi', ml: 'ml', kcal: 'kcal' }); expect(unitName(us, 'perKg')).toBe('g/lb')
})
/** What the boxes of the app do: typed, stored, shown again. */
const back = (q: Quantity, typed: number) => Math.round(toShown(us, q, toStored(us, q, typed)) * 1000) / 1000
test('what is typed comes back exactly as typed', () => {
  for (let lb = 0.25; lb <= 1100; lb += 0.25) expect(back('kg', lb), `${lb} lb`).toBe(lb)
  for (let n = 1; n < 40000; n += 7) { const x = n / 100; for (const q of ['kg', 'cm', 'ml'] as const) expect(back(q, x), `${x} ${q}`).toBe(x) }
  for (let n = 1; n < 60000; n += 11) expect(back('m', n / 1000), `${n / 1000} mi`).toBe(n / 1000)
  for (let kj = 1; kj < 20000; kj += 13) expect(back('kcal', kj)).toBe(kj)
  for (let n = 40; n < 160; n++) expect(back('perKg', n / 100)).toBe(n / 100)
  for (const kg of [62.5, 90.6, 0.1, 61.235]) { expect(toStored(si, 'kg', kg)).toBe(kg); expect(toShown(si, 'kg', kg)).toBe(kg) }
  expect(toStored(si, 'm', 5.25)).toBe(5250); expect(toShown(si, 'm', 5250)).toBe(5.25)
})
test('a pound typed is a pound stored, not a kilo', () => { expect(toStored(us, 'kg', 225)).toBeCloseTo(102.0583, 4); expect(toStored(us, 'cm', 32)).toBeCloseTo(81.28, 4); expect(toStored(us, 'ml', 12)).toBeCloseTo(354.88, 2); expect(toStored(us, 'kcal', 4184)).toBe(1000) })
test('height in feet', () => { expect(feetInches(185)).toEqual([6, 1]); expect(feetInches(fromFeet(5, 11))).toEqual([5, 11]); expect(feetInches(182.9)).toEqual([6, 0]) })
const lb = (kg: number) => toShown(us, 'kg', kg), kg = (n: number) => toStored(us, 'kg', n), hist = (load: number, reps: number, sets = 1) => [{ date: '2026-01-01', sets: Array.from({ length: sets }, () => ({ type: 'work' as const, reps, kg: load, done: true })) }]
describe('where people count in pounds', () => {
  beforeEach(() => countIn('lb')); afterEach(() => countIn(null))
  const g = gymDefaults(us), item = (rule: 'linear' | '531' | 'double', stepKg?: number, sets = [{ type: 'work' as const, reps: 5 }] as object[]) => routineItem.parse({ exerciseId: 'squat', restSec: 90, sets, progression: { rule, ...(stepKg ? { stepKg } : {}) } })
  test('plates and warm-ups', () => {
    const p = plates(kg(225), g.barKg, g.plates); expect(p.side.map(lb)).toEqual([45, 45]); expect(lb(p.reached)).toBe(225); expect(plates(kg(187.5), g.barKg, g.plates).side.map(lb)).toEqual([45, 25]); expect(lb(plates(kg(190), g.barKg, g.plates).reached)).toBe(190)
    expect(warmups(kg(225)).map(s => lb(s.kg!))).toEqual([90, 135, 180]); expect(warmups(kg(95)).map(s => lb(s.kg!))).toEqual([45, 70])
    expect(lb(nearestLoad(kg(188), undefined))).toBe(190); expect(lb(nearestLoad(kg(188), { ...g, name: 'x', dumbbells: [], current: true } as never))).toBe(190)
  })
  test('a step written in kilos becomes the plate jump next to it, one typed in pounds is kept', () => {
    expect([undefined, 2.5, 1.25, 1, 5, 0.5].map(s => lb(stepOf(s)))).toEqual([5, 5, 2.5, 2.5, 10, 1]); expect(lb(stepOf(kg(7.5)))).toBe(7.5); expect(jumpIn('kg', kg(5))).toBe(2.5); expect(lb(loadStep(item('linear', 10)))).toBe(5)
  })
  test('a load on small plates keeps them; one from the days in kilos moves to a round number', () => { expect(lb(nextTarget(item('linear', 2.5), hist(kg(187.5), 5)).sets[0]!.kg!)).toBe(192.5); expect(lb(nextTarget(item('linear', 2.5), hist(60, 5)).sets[0]!.kg!)).toBe(135) })
  test('twelve weeks of progress stay on round numbers', () => {
    for (const step of [2.5, g.step]) { let w = kg(135); const seen = []; for (let i = 0; i < 12; i++) { const n = nextTarget(item('linear', step), hist(w, 5)); w = n.sets[0]!.kg!; seen.push(lb(w)); expect(lb(n.reason.kg!)).toBe(5); expect(reasonText(n.reason, 'en', us)).toBe('Done last time: +5 lb') } expect(seen).toEqual(Array.from({ length: 12 }, (_, i) => 140 + 5 * i)) }
  })
  test('lighter after failing, cycles, back-off sets and a rough day also land on plates', () => {
    const failed = [0, 1, 2].flatMap(() => hist(kg(185), 3)), down = nextTarget(item('linear', 2.5), failed); expect(down.reason.code).toBe('deload'); expect(lb(down.sets[0]!.kg!) % 5).toBe(0)
    for (const s of nextTarget({ ...item('531', 2.5), progression: { rule: '531', tmKg: kg(300) } }, []).sets) expect(lb(s.kg!) % 5).toBe(0)
    expect(lb(linkLoads([{ type: 'work', reps: 5, kg: kg(200) }, { type: 'backoff', reps: 10, pct: 77 }] as never[], loadStep(item('linear', 2.5)))[1]!['kg'] as number)).toBe(155)
    const w = lighten(workout.parse({ date: '2026-01-01', name: 'x', exercises: [{ exerciseId: 'squat', name: 'Squat', sets: [{ reps: 5, kg: kg(225), done: false }, { reps: 5, kg: kg(30), done: false }] }] })); expect(w.exercises[0]!.sets.map(s => lb(s.kg!))).toEqual([200, 25])
  })
})
test('without a word from the app, targets stay in the kilos of the routine', () => { expect(stepOf()).toBe(2.5); expect(stepOf(kg(5))).toBe(kg(5)); expect(warmups(100).map(s => s.kg)).toEqual([40, 60, 80]); expect(reasonText({ code: 'addLoad', kg: 2.5 }, 'fr')).toBe('Réussi la dernière fois : +2,5 kg') })
test('what the AI coach proposes can be put on a bar in pounds', () => {
  const p = (units: 'metric' | 'imperial') => checkProposals([{ type: 'routine', why: '', routineId: null, name: 'A', notes: null, items: [{ exerciseId: 'squat', sets: 3, reps: 5, repsMax: null, seconds: null, kg: 61, restSec: 90, group: null, rule: 'linear', stepKg: 2.5, note: null, pyramid: null }] }], { exercise: () => true, routines: [], profile: profile.parse({ units }), kg: 80, year: 2026 }).good[0] as { items: { kg: number, stepKg: number }[] }
  expect(p('metric').items[0]).toMatchObject({ kg: 61, stepKg: 2.5 }); expect(lb(p('imperial').items[0]!.kg)).toBe(135); expect(lb(p('imperial').items[0]!.stepKg)).toBe(5)
})
test('the day copied as text follows the units and the language', () => {
  const t = dayText({ title: 'Today', lang: 'en', entries: [{ date: '2026-01-01', slot: 'lunch', name: 'Rice', nutrients: { energy: 100 }, grams: 100 }], slots: [{ id: 'lunch', name: 'Lunch' }], targets: null, kg: kg(199.7), waterMl: toStored(us, 'ml', 16), workouts: [], units: us, say: (_, en) => en.toUpperCase(), locale: 'en-GB' })
  expect(t).toContain('WEIGHT: 199.7 lb'); expect(t).toContain('WATER: 16 fl oz'); expect(t).toContain('418 kJ'); expect(t).not.toMatch(/kcal|\bkg\b/)
})
test('texts holding values keep their pattern for the other languages', () => {
  const code = 'const a = <p>{L(`${n} jours`, `${n} days over ${f(x)}`)}</p>, b = L(\'Oui\', \'Yes\')'
  expect(findTexts(code).map(f => f.text && [f.text.fr, f.text.en])).toEqual([['{0} jours', '{0} days over {1}'], ['Oui', 'Yes']])
  expect(addPatterns(code)).toBe('const a = <p>{L(`${n} jours`, `${n} days over ${f(x)}`, "{0} days over {1}", "{0} jours", [n, f(x)])}</p>, b = L(\'Oui\', \'Yes\')')
})
