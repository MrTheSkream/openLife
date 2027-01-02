import { expect, test } from 'vitest'
import { nightOf } from '../shared/src/summary.ts'
import type { HealthDay } from '../shared/src/schema.ts'

type S = NonNullable<HealthDay['sleep']>[number]
const s = (id: string, start: string, end: string, asleepMin: number, more: Partial<S> = {}): S => ({ id, start: `2027-03-02T${start}:00Z`, end: `2027-03-02T${end}:00Z`, inBedMin: (Date.parse(`2027-03-02T${end}:00Z`) - Date.parse(`2027-03-02T${start}:00Z`)) / 60000, asleepMin, source: 'watch', ...more })
const a = s('a', '00:10', '04:40', 250, { stages: { light: 160, deep: 45, rem: 45, awake: 20 } }), b = s('b', '05:30', '09:30', 200, { stages: { light: 140, deep: 10, rem: 50, awake: 40 } })

test('a night cut in two is one night, whatever the order', () => {
  for (const sleep of [[a, b], [b, a]]) expect(nightOf({ sleep } as HealthDay)).toMatchObject({ start: a.start, end: b.end, min: 450, inBedMin: 510, stages: { light: 300, deep: 55, rem: 95, awake: 60 } })
  expect(a.stages!.light).toBe(160)
})
test('three parts are one night too', () => {
  expect(nightOf({ sleep: [s('x', '00:00', '02:00', 110), s('y', '02:30', '04:30', 110), s('z', '05:00', '07:00', 110)] } as HealthDay)).toMatchObject({ min: 330, inBedMin: 360 })
})
test('a nap later in the day is not the night', () => {
  expect(nightOf({ sleep: [a, s('nap', '13:00', '14:00', 50)] } as HealthDay)?.min).toBe(250)
})
test('the same hours sent twice, or by two devices, count once', () => {
  expect(nightOf({ sleep: [a, { ...a, id: 'copy', asleepMin: 240 }, b] } as HealthDay)?.min).toBe(450)
  expect(nightOf({ sleep: [a, b, s('phone', '00:00', '09:40', 430, { source: 'phone' })] } as HealthDay)?.min).toBe(450)
})
test('one session stays as it is, and no session is no night', () => {
  expect(nightOf({ sleep: [a] } as HealthDay)).toEqual({ ...a, min: 250 })
  expect(nightOf({} as HealthDay)).toBeNull(); expect(nightOf(undefined)).toBeNull()
})
