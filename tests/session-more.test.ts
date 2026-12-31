import { expect, test } from 'vitest'
import { heartOf, workoutKcal } from '../shared/src/effort.ts'
import { exerciseById, findExercises, EXERCISES } from '../shared/src/exercises.ts'
import { glanceOf } from '../shared/src/glance.ts'
import { restAfter, stepsOf } from '../shared/src/live.ts'
import { applyAct } from '../shared/src/live-edit.ts'
import { idle } from '../shared/src/player.ts'
import { recordLog } from '../shared/src/progress.ts'
import { plan as planSchema, profile, type DoneSet, type Workout } from '../shared/src/schema.ts'
import { elapsedSec, finished, goOn, leftOf, letGo, pauseWorkout, resume, toPickUp } from '../shared/src/session.ts'
import type { Source } from '../shared/src/summary.ts'
import { forRecords, weekSets } from '../shared/src/training.ts'
import { planFor, toBuy } from '../shared/src/weekplan.ts'

const set = (x: Partial<DoneSet> = {}): DoneSet => ({ type: 'work', reps: 8, done: false, ...x }), ex = (exerciseId: string, sets: DoneSet[], more = {}) => ({ exerciseId, name: exerciseId, sets, ...more }), at = (min: number) => new Date(Date.UTC(2026, 5, 1, 10, min))
const run = (): Workout => ({ date: '2026-06-01', name: 'Push', active: true, start: at(0).toISOString(), exercises: [ex('bench-press', [set({ type: 'warmup' }), set({ done: true, at: at(5).toISOString() }), set()], { restSec: 120 }), ex('dip', [set(), set()], { restSec: 90 })] })
const of = (id: string) => exerciseById.get(id)

test('rests: short after a warm-up, longer before another exercise, and what was said for one set wins', () => {
  const w = run(), [a, b] = w.exercises as [Workout['exercises'][0], Workout['exercises'][0]], warm = a.sets[0]!, work = a.sets[1]!
  expect([restAfter(a, warm, false, undefined), restAfter({ ...a, restSec: 45 }, warm, false, undefined), restAfter(a, warm, false, { warmRestSec: 30 }), restAfter(a, warm, false, { warmRestSec: 0 })]).toEqual([60, 45, 30, 120])
  expect([restAfter(a, work, false, { nextRestSec: 180 }), restAfter(a, work, true, { nextRestSec: 180 }), restAfter(a, work, true, undefined), restAfter(a, { ...work, restSec: 15 }, true, { nextRestSec: 180 }), restAfter(b, work, true, { nextRestSec: 0 })]).toEqual([120, 180, 120, 15, 90])
  // The phone's notification and the watch count the same rests.
  const say = { title: () => '', sub: () => '' }; expect(stepsOf(w, say, { nextRestSec: 180 }).map(s => [s.k.slice(0, 3), s.rest])).toEqual([['0:2', 120], ['1:0', 90], ['1:1', 180], ['0:0', 0]])
})
test('a pause is no part of the workout, and ticking a set ends it', () => {
  const p = pauseWorkout(run(), at(10)); expect(elapsedSec(p, at(40))).toBe(600); expect(pauseWorkout(p, at(20)).pausedAt).toBe(p.pausedAt); expect(idle(p, at(100).getTime())).toBe(0); expect(idle(p, at(10 + 150).getTime())).toBe(30 * 60000)
  const on = goOn(p, at(25)); expect(on.pausedAt).toBeUndefined(); expect(on.pausedSec).toBe(900); expect(elapsedSec(on, at(40))).toBe(1500); expect(finished(on, at(40))).toMatchObject({ durationSec: 1500, end: at(40).toISOString() })
  // Ended while paused: it stopped when the pause began.
  expect(finished(p, at(90))).toMatchObject({ durationSec: 600, end: at(10).toISOString() }); expect(finished(p, at(90))).not.toHaveProperty('pausedAt')
  expect(applyAct(p, { type: 'done', ex: 2, set: 1 }, at(20).toISOString())).toMatchObject({ pausedSec: 600 }); expect(applyAct(run(), { type: 'pause', on: true }, at(3).toISOString()).pausedAt).toBe(at(3).toISOString())
})
test('what was not done can be picked up, once, for a week', () => {
  const w = finished({ ...run(), locker: '42' }, at(60))!; expect(w.exercises).toHaveLength(1); expect(w.left!.map(e => [e.exerciseId, e.sets.length])).toEqual([['bench-press', 2], ['dip', 2]]); expect(w.locker).toBeUndefined()
  const l = [{ id: 'w', data: w }], x = toPickUp(l, '2026-06-03')!; expect(x).toMatchObject({ id: 'w', name: 'Push' }); expect(toPickUp(l, '2026-06-09')).toBeNull(); expect(toPickUp([{ id: 'w', data: letGo(w) }], '2026-06-03')).toBeNull()
  // Done since: only the rest is left, then nothing.
  const later = (...ids: string[]) => ({ id: 'z', data: { date: '2026-06-02', name: 'z', exercises: ids.map(i => ex(i, [set({ done: true })])) } as Workout }); expect(toPickUp([...l, later('dip')], '2026-06-03')!.left.map(e => e.exerciseId)).toEqual(['bench-press']); expect(toPickUp([...l, later('dip', 'bench-press')], '2026-06-03')).toBeNull()
  expect(leftOf({ ...run(), exercises: [ex('dip', [set({ type: 'warmup' }), set({ done: true })])] })).toEqual([]); expect(resume(w, at(70))).not.toHaveProperty('left')
})
test('pulse and energy say where they come from', () => {
  const samples = Array.from({ length: 720 }, (_, i): [number, number] => [at(0).getTime() + i * 5000, 110 + Math.round(20 * Math.sin(i / 30))]), h = heartOf(samples, at(0).toISOString(), at(60).toISOString())!
  expect(h.line.length).toBeLessThanOrEqual(240); expect(h.avg).toBeGreaterThan(105); expect(h.avg).toBeLessThan(115); expect(h.max).toBe(130); expect(heartOf(samples.slice(0, 5), at(0).toISOString(), at(60).toISOString())).toBeNull()
  const w: Workout = { ...finished(run(), at(60))!, durationSec: 3600 }, who = { kg: 80, year: 2026, profile: { sex: 'male' as const, birthYear: 1994 } }
  expect(workoutKcal(w, who)).toEqual({ kcal: 200, from: 'time' }); const pulse = workoutKcal({ ...w, heart: { avg: 115, max: 150, line: [] } }, who)!; expect(pulse.from).toBe('pulse'); expect(pulse.kcal).toBeGreaterThan(250); expect(pulse.kcal).toBeLessThanOrEqual(400)
  expect(workoutKcal({ ...w, kcal: 312.4 }, who)).toEqual({ kcal: 312, from: 'watch' }); expect(workoutKcal(w, { ...who, kg: null })).toBeNull(); expect(workoutKcal({ ...w, durationSec: 60 }, who)).toBeNull()
})
test('the week, muscle by muscle: done and still planned', () => {
  const routines: Record<string, { items: any[] }> = { a: { items: [{ exerciseId: 'bench-press', restSec: 90, sets: [set({ type: 'warmup' }), set(), set(), set()] }] }, b: { items: [{ exerciseId: 'squat', restSec: 90, sets: [set(), set()] }] } }
  const plan = planSchema.parse({ mode: 'week', week: { 1: ['a'], 3: ['a'], 5: ['b'] } }), done: Workout[] = [{ date: '2026-06-01', name: 'x', routineId: 'a', exercises: [ex('bench-press', [set({ done: true }), set({ done: true })])] }], o = { plan, routine: (id: string) => routines[id], workouts: done, of, today: '2026-06-03' }
  expect(weekSets(o).chest).toEqual({ done: 2, planned: 5 }); expect(weekSets(o).quads).toEqual({ done: 0, planned: 2 }); expect(weekSets({ ...o, today: '2026-06-05' }).chest).toEqual({ done: 2, planned: 2 })
  const turn = planSchema.parse({ mode: 'rotation', rotation: ['a', 'b'] }); expect(weekSets({ ...o, plan: turn, goal: 3 })).toMatchObject({ quads: { done: 0, planned: 2 }, chest: { done: 2, planned: 5 } }); expect(weekSets({ ...o, plan: turn, goal: 1 }).chest).toEqual({ done: 2, planned: 2 }); expect(weekSets({ ...o, plan: undefined }).chest).toEqual({ done: 2, planned: 2 })
})
test('records can start afresh without losing the old ones', () => {
  const w = (date: string, kg: number): Workout => ({ date, name: 'x', exercises: [ex('bench-press', [set({ done: true, kg })])] }), l = [w('2025-01-01', 100), w('2025-02-01', 105), w('2026-05-01', 80), w('2026-05-08', 85)]
  expect(recordLog(l).filter(h => h.what === 'kg').map(h => h.value)).toEqual([105]); expect(recordLog(l, 'epley', '2026-01-01').filter(h => h.what === 'kg').map(h => [h.value, h.was])).toEqual([[105, 100], [85, 80]]); expect(forRecords(l, '2026-01-01')).toHaveLength(2); expect(forRecords(l, undefined)).toHaveLength(4)
})
test('an exercise is found by the name the person gave it, and by its own', () => {
  const l = EXERCISES.map(e => e.id === 'leg-press' ? { ...e, alias: 'Pressa Technogym 12' } : e); expect(findExercises(l, 'technogym')[0]!.id).toBe('leg-press'); expect(findExercises(l, 'pressa technogym 12')[0]!.id).toBe('leg-press'); expect(findExercises(l, 'presse à cuisses').slice(0, 3).map(e => e.id)).toContain('leg-press')
})
test('a day out of the weekly meal plan', () => {
  const plan = [{ kind: 'mealPlan' as const, id: 'm', updatedAt: 1, data: { day: 3, slot: 'dinner', name: 'Riz', nutrients: { energy: 300 }, grams: 100 } }]; expect(planFor(plan, '2026-06-03')).toHaveLength(1); expect(planFor(plan, '2026-06-03', ['2026-06-03'])).toHaveLength(0); expect(planFor(plan, '2026-06-10', ['2026-06-03'])).toHaveLength(1)
  const o = { today: '2026-06-01', diary: [], plan, recipe: () => undefined }; expect(toBuy(o).get('Riz')).toBe(100); expect(toBuy({ ...o, off: ['2026-06-03'] }).size).toBe(0)
})
test('the widgets: one day in numbers', () => {
  const rec = <K extends string, D>(kind: K, id: string, data: D) => ({ kind, id, updatedAt: 1, data }), today = '2026-06-03'
  const s: Source = { profile: profile.parse({ sex: 'male', weekGoal: 3, goalKg: 78 }), today, plan: planSchema.parse({ mode: 'week', week: { 3: ['a'], 5: ['gone'] } }), diary: [rec('diary', 'd', { date: today, slot: 'lunch', name: 'x', nutrients: { energy: 500, protein: 40, carbs: 50, fat: 10 } })] as any, weights: [rec('weight', 'k1', { date: '2026-05-20', kg: 81 }), rec('weight', 'k2', { date: '2026-06-02', kg: 80 })] as any, workouts: [rec('workout', 'w', { date: '2026-06-01', name: 'Legs', exercises: [ex('squat', [set({ done: true })])] })] as any }
  const g = glanceOf(s, { routineName: id => id === 'a' ? 'Push' : undefined, health: [rec('health', today, { steps: 5000 })] as any, water: [rec('water', 'a', { date: today, ml: 500 }), rec('water', 'b', { date: '2026-06-02', ml: 900 })] as any, activity: [], pauses: [] })
  expect(g).toMatchObject({ date: today, kcal: 500, protein: 40, carbs: 50, fat: 10, steps: 5000, workout: 'Push', workoutId: 'a', workoutDone: false, waterMl: 500, week: 'drprrrr', weekDone: 1, weekGoal: 3, weightGoal: 78, imperial: false }); expect(g.weights.length).toBeGreaterThan(1); expect(g.weightChange).toBeLessThan(0); expect(g.waterGoal).toBeGreaterThan(2000)
})
