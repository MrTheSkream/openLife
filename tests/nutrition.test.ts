import { expect, test } from 'vitest'
import { profile } from '@openlife/shared/schema.ts'
import { addDays, isoIn, isoOf, startOfWeek } from '@openlife/shared/dates.ts'
import { dailyWeights, goalDate, measuredBurn, navyBodyFat, sum, targets, trend, weeklyPace } from '@openlife/shared/nutrition.ts'

const p = profile.parse({ sex: 'male', birthYear: 1997, heightCm: 185, goal: 'lose', goalKg: 80 })
const T = '2026-12-30'

test('dates: weeks, late day start, time zones', () => {
  expect(startOfWeek('2027-01-03')).toBe('2026-12-28')
  expect(startOfWeek('2027-01-03', 0)).toBe('2027-01-03')
  expect(isoOf(new Date(2026, 11, 30, 2, 0), 4)).toBe('2026-12-29')
  expect(isoIn(new Date('2026-12-30T23:30:00Z'), 'Europe/Paris')).toBe('2026-12-31')
})
test('a total says which nutrients were not stated', () => {
  const s = sum([{ energy: 100, protein: 10 }, { energy: 50 }])
  expect(s.total).toEqual({ energy: 150, protein: 10 })
  expect([...s.partial]).toEqual(['protein'])
})
test('the first weigh-in of the day counts', () => {
  expect(dailyWeights([{ date: T, kg: 91, time: '21:00' }, { date: T, kg: 90, time: '08:00' }])).toEqual([{ date: T, kg: 90 }])
})
test('the trend shrugs off one salty meal', () => {
  const t = trend([{ date: '2026-12-28', kg: 90 }, { date: '2026-12-29', kg: 92 }])
  expect(t[1]!.kg).toBeGreaterThan(90); expect(t[1]!.kg).toBeLessThan(90.4)
})
test('measured burn finds a simulated person\'s real expenditure', () => {
  // Real burn 2,650; eats 2,100; weigh-ins with a kilo of noise that repeats every five days.
  const noise = [0.4, -0.5, 0.2, -0.3, 0.2], weights = [], intake = new Map<string, number>()
  for (let i = 28; i >= 0; i--) { const d = addDays(T, -i); weights.push({ date: d, kg: 92 - (28 - i) * 550 / 7700 + noise[i % 5]! }); intake.set(d, 2100) }
  const b = measuredBurn({ profile: p, today: T, weights, intakeByDay: intake })
  expect(b.confidence).toBeGreaterThan(0.9)
  expect(Math.abs(b.measured! - 2650)).toBeLessThan(80)
  expect(Math.abs(b.value - 2650)).toBeLessThan(80)
})
test('three days of data do not move the burn', () => {
  const b = measuredBurn({ profile: p, today: T, weights: [{ date: '2026-12-28', kg: 91.5 }, { date: T, kg: 90.6 }], intakeByDay: new Map([['2026-12-29', 1952]]) })
  expect(b.measured).toBeUndefined(); expect(b.value).toBe(b.formula)
})
test('targets: deficit, macros that add up, floor, soft landing', () => {
  const t = targets(p, { burn: 2700, kg: 90.6, date: T })
  expect(t.kcal).toBeGreaterThan(2000); expect(t.kcal).toBeLessThan(2200)
  expect(Math.abs(t.protein * 4 + t.fat * 9 + t.carbs * 4 - t.kcal)).toBeLessThan(10)
  expect(targets(p, { burn: 1500, kg: 90, date: T }).floor).toBe(true)
  expect(Math.abs(weeklyPace(p, 81))).toBeLessThan(Math.abs(weeklyPace(p, 90)) / 2)
  expect(weeklyPace(p, 79.5)).toBe(0)
})
test('training days move food, not the weekly total', () => {
  const q = { ...p, trainingDayKcal: 200 }, base = { burn: 2700, kg: 90, trainingDays: 3 }
  const on = targets(q, { ...base, date: T, training: true }).kcal, off = targets(q, { ...base, date: T, training: false }).kcal, flat = targets(p, { ...base, date: T }).kcal
  expect(Math.abs(on * 3 + off * 4 - flat * 7)).toBeLessThan(60)
})
test('goal date and tape body fat', () => {
  expect(goalDate(T, 90, 80, -0.5)).toBe(addDays(T, 140))
  expect(goalDate(T, 90, 80, 0.2)).toBeNull()
  expect(navyBodyFat('male', 180, { waist: 90, neck: 40 })).toBeGreaterThan(15)
  expect(navyBodyFat('male', 180, { waist: 90, neck: 40 })).toBeLessThan(21)
})
