import { expect, test } from 'vitest'
import { profile } from '@openlife/shared/schema.ts'
import { sportMinutes, waterGoal } from '@openlife/shared/water.ts'

const man = profile.parse({ sex: 'male' }), woman = profile.parse({ sex: 'female' })
test('the water of a day follows the weight and the sport, and never goes under the reference', () => {
  expect(waterGoal(man, 91, 0)).toEqual({ ml: 2300, base: 2300, sport: 0, auto: true })
  expect(waterGoal(man, 91, 60).ml).toBe(2800)
  expect(waterGoal(man, 60, 0).ml).toBe(2000); expect(waterGoal(woman, 55, 0).ml).toBe(1600); expect(waterGoal(man, null, 0).ml).toBe(2000)
  expect(waterGoal(man, 200, 600).ml).toBe(4500)
})
test('a goal the person chose stays theirs', () => {
  expect(waterGoal(profile.parse({ waterGoalMl: 3000 }), 91, 60)).toEqual({ ml: 3000, base: 3000, sport: 0, auto: false })
  expect(waterGoal(profile.parse({ waterGoalMl: 2000, waterAuto: false }), 91, 60).ml).toBe(2000)
  expect(waterGoal(profile.parse({ waterGoalMl: 3000, waterAuto: true, sex: 'male' }), 91, 0).ml).toBe(2300)
})
test('a planned workout counts until it is done, and walks do not', () => {
  expect(sportMinutes({ workouts: [], activities: [], planned: 1 })).toBe(60)
  expect(sportMinutes({ workouts: [{ durationSec: 4500 }], activities: [{ type: 'walk', min: 40 }, { type: 'run', min: 30 }], planned: 1 })).toBe(105)
  expect(sportMinutes({ workouts: [{ start: '2026-12-30T17:00:00Z', end: '2026-12-30T18:00:00Z' }], activities: [], planned: 0 })).toBe(60)
})
