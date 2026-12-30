import { expect, test } from 'vitest'
import { addDays } from '../shared/src/dates.ts'
import { exerciseById } from '../shared/src/exercises.ts'
import { challenges, motivation, points, streak, suggested, type Log } from '../shared/src/motivation.ts'
import { dueDates, emptyRecap, journal, periodOf, pressureClass, recap, reminderOf } from '../shared/src/recap.ts'
import { profile, workout, type Pause } from '../shared/src/schema.ts'

const day = (date: string, kg = 60, id = 'bench-press', reps = 5) => workout.parse({ date, name: 'Push', durationSec: 3600, exercises: [{ exerciseId: id, name: 'Bench', sets: [{ reps, kg }, { reps, kg }] }] })
const log = (o: Partial<Log> = {}): Log => ({ profile: profile.parse({ sex: 'male' }), today: '2026-12-30', workouts: [], activities: [], pauses: [], health: [], diary: [], challenges: [], trend: [{ date: '2026-01-01', kg: 80 }, { date: '2026-11-15', kg: 80 }], of: id => exerciseById.get(id), ...o })
/** One workout in each of the weeks given, counted back from the week of 28 December. */
const weeks = (...back: number[]) => back.map(b => day(addDays('2026-12-28', -7 * b)))

test('streak: a freeze saves one week, earned every four', () => {
  expect(streak(log({ workouts: weeks(5, 4, 3, 2, 0) }))).toMatchObject({ weeks: 5, freezes: 0, best: 5 })
  expect(streak(log({ workouts: weeks(5, 4, 3, 2, 0) })).history.map(h => h.state)).toEqual(['done', 'done', 'done', 'done', 'frozen', 'done'])
  expect(streak(log({ workouts: weeks(4, 3, 1, 0) }))).toMatchObject({ weeks: 2, best: 2, nextFreezeIn: 2 })
  expect(streak(log({ workouts: weeks(6, 5, 4, 3, 0) }))).toMatchObject({ weeks: 1, best: 4 })
  expect(streak(log({ workouts: weeks(10, 9, 8, 7, 6, 5, 4, 3, 2, 1) }))).toMatchObject({ weeks: 10, freezes: 2, doneThisWeek: 0 })
  expect(streak(log())).toMatchObject({ weeks: 0, history: [{ state: 'running' }] })
})
test('streak: sick weeks are skipped, a cold of two days is not', () => {
  const pause = (from: string, to: string): Pause[] => [{ from, to, why: 'sick' }]
  expect(streak(log({ workouts: weeks(3, 2, 0), pauses: pause('2026-12-20', '2026-12-26') }))).toMatchObject({ weeks: 3 })
  expect(streak(log({ workouts: weeks(3, 2, 0), pauses: pause('2026-12-22', '2026-12-23') }))).toMatchObject({ weeks: 1 })
  expect(streak(log({ workouts: weeks(2, 1), pauses: pause('2026-12-28', '2026-12-31') }))).toMatchObject({ weeks: 2, excusedNow: true })
})
test('streak: own goal, and sports when asked', () => {
  const run = { id: 'r', date: '2026-12-29', type: 'run', min: 40, effort: 'medium' as const, from: 'me' as const }, two = profile.parse({ weekGoal: 2 })
  expect(streak(log({ profile: two, workouts: weeks(0), activities: [run] })).weeks).toBe(0)
  expect(streak(log({ profile: { ...two, weekSports: true }, workouts: weeks(0), activities: [run] })).weeks).toBe(1)
  expect(streak(log({ profile: { ...two, weekSports: true }, workouts: weeks(0), activities: [{ ...run, type: 'sauna' }] })).weeks).toBe(0)
})
test('challenges follow the months before, or the person', () => {
  const l = log({ workouts: [...Array(10)].map((_, i) => day(`2026-11-${10 + i}`)).concat(day('2026-12-02')) })
  expect(suggested(l, 'workouts', '2026-12')).toBe(11); expect(suggested(l, 'steps', '2026-12')).toBeNull()
  expect(challenges(l, '2026-12')).toEqual([{ what: 'workouts', target: 11, value: 1, own: false, done: false }])
  expect(challenges({ ...l, challenges: [{ month: '2026-12', what: 'workouts', target: 0 }, { month: '2026-12', what: 'volume', target: 500 }] }, '2026-12')).toEqual([{ what: 'volume', target: 500, value: 600, own: true, done: true }])
})
test('points and levels', () => {
  const l = log({ workouts: [day('2026-12-29'), day('2026-12-29'), day('2026-12-30', 70)] }), m = motivation(l)
  expect(m.points.by).toMatchObject({ workout: 200, record: 25, week: 50 }); expect(m.points).toMatchObject({ total: 275, level: 1, into: 275, need: 500 })
  expect(points(log({ workouts: Array.from({ length: 15 }, (_, i) => day(addDays('2026-01-01', i))) }), { ...m.streak, history: [] }, [])).toMatchObject({ total: 1500, level: 3, into: 0, need: 1500 })
})
test('trophies carry the day they were won', () => {
  const m = motivation(log({ workouts: [day('2026-01-05', 40, 'bench-press', 1), day('2026-11-20', 80, 'bench-press', 1), day('2026-11-21', 0, 'pull-up', 6)] })), got = m.trophies.filter(t => t.date).map(t => `${t.id}-${t.need} ${t.date}`)
  expect(got).toEqual(expect.arrayContaining(['workouts-1 2026-01-05', 'bench-0.5 2026-01-05', 'bench-1 2026-11-20', 'pullUps-5 2026-11-21', 'comeback-1 2026-11-20'])); expect(got.some(x => x.startsWith('bench-1.5') || x.startsWith('muscles') || x.startsWith('pullUps-10'))).toBe(false)
})
test('recap of a week, a month, a year', () => {
  expect(periodOf('month', '2026-02-10')).toEqual({ from: '2026-02-01', to: '2026-02-28' }); expect(periodOf('week', '2027-01-01')).toEqual({ from: '2026-12-28', to: '2027-01-03' }); expect(periodOf('month', '2028-02-10').to).toBe('2028-02-29')
  const l = log({ workouts: [day('2026-11-20', 50), day('2026-12-15', 60), day('2026-12-29', 65)], health: [{ kind: 'health', id: '2026-12-28', updatedAt: 1, data: { steps: 9000 } }, { kind: 'health', id: '2026-12-30', updatedAt: 1, data: { steps: 100 } }] })
  const r = recap(l, 'month', '2026-12-10'); expect(r).toMatchObject({ workouts: 2, minutes: 120, volume: 1250, to: '2026-12-30', was: { workouts: 1 }, steps: { mean: 9000 } }); expect(r.topRecord).toMatchObject({ what: 'kg', value: 60, was: 50 })
  expect(recap(l, 'year', '2026-12-30').byMonth).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2]); expect(emptyRecap(recap(l, 'month', '2026-05-10'))).toBe(true)
  // A past week does not know about later workouts.
  expect(recap(l, 'week', '2026-11-20')).toMatchObject({ workouts: 1, records: [], streak: 1 })
})
test('journal: a routine’s own note appears once', () => {
  const x = (id: string, date: string) => ({ kind: 'workout' as const, id, updatedAt: 1, data: { ...day(date), notes: id === 'b' ? 'Bien' : '', exercises: [{ ...day(date).exercises[0]!, note: 'coudes serrés' }] } }), none = { diary: [], weight: [], measurement: [], photo: [], activity: [], pressure: [], pause: [] }
  expect(journal({ ...none, dayNote: [{ kind: 'dayNote', id: '2026-12-30', updatedAt: 1, data: { text: ' Fatigué ' } }], workout: [x('b', '2026-12-29'), x('a', '2026-12-22')] }).map(n => [n.date, n.from, n.text])).toEqual([['2026-12-30', 'day', 'Fatigué'], ['2026-12-29', 'workout', 'Bien'], ['2026-12-22', 'exercise', 'coudes serrés']])
})
test('reminders and blood pressure', () => {
  expect(dueDates('2026-12-20', 14, '2026-12-30', 2)).toEqual(['2027-01-03', '2027-01-17']); expect(dueDates('2026-12-01', 14, '2026-12-30')).toEqual(['2026-12-30']); expect(dueDates(null, 7, '2026-12-30')).toEqual(['2026-12-30'])
  expect(reminderOf(profile.parse({ reminders: { measure: { on: true } } }), 'measure')).toEqual({ on: true, time: '08:00', everyDays: 14 })
  expect([pressureClass(115, 65), pressureClass(118, 75), pressureClass(136, 60), pressureClass(150, 112)]).toEqual(['normal', 'raised', 'high', 'veryHigh'])
})
