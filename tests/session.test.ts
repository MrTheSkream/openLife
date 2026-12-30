import { describe, expect, test } from 'vitest'
import { EXERCISES, apart, exerciseById, usual } from '@openlife/shared/exercises.ts'
import { buildSession, canDo, itemSeconds, swapFor } from '@openlife/shared/builder.ts'
import { endPlayer, idle, jump, lengthOf, pause, playAt, playedSets, segments, startPlayer, unpause } from '@openlife/shared/player.ts'
import { MUSCLES, doneSet, gym, plan, routine, timed, workout, type Workout } from '@openlife/shared/schema.ts'
import { autoEnd, changePlan, dayState, keepChanges, lastActivity, nearRecord, repRecords, resume, routineChanges, routineFrom, sessionFrom, sessionsAt, setRecords, suggestLight } from '@openlife/shared/session.ts'
import { addDays } from '@openlife/shared/dates.ts'
import { nextTarget } from '@openlife/shared/training.ts'

const set = (reps: number, kg?: number, more = {}) => doneSet.parse({ reps, ...(kg ? { kg } : {}), ...more })
const day = (date: string, ...sets: ReturnType<typeof set>[]) => ({ date, sets })
const wo = (o: object, sets: object[] = [{ reps: 8, kg: 50 }], id = 'x'): Workout => workout.parse({ date: '2026-12-01', name: 'A', exercises: [{ exerciseId: id, name: 'X', sets }], ...o })

describe('records', () => {
  const past = [day('a', set(8, 80), set(5, 90)), day('b', set(12, 60))]
  test('best load for 1 to 12 reps', () => {
    const r = repRecords(past); expect(r.map(x => x.kg)).toEqual([90, 90, 90, 90, 90, 80, 80, 80, 60, 60, 60, 60]); expect(r[8]).toEqual({ reps: 9, kg: 60, date: 'b' })
    expect(repRecords([day('a', set(5, 40, { assisted: true }), set(5, 40, { type: 'warmup' }))])).toEqual([])
  })
  test('told at the tick: once, not on a first session, not for help or a warm-up', () => {
    expect(setRecords(set(6, 90), [], past).map(r => r.what)).toEqual(['e1rm', 'repMax']); expect(setRecords(set(6, 90), [set(6, 90)], past)).toEqual([])
    expect(setRecords(set(10, 70), [], past)).toEqual([{ what: 'repMax', value: 70, was: 60, reps: 10 }])
    expect(setRecords(set(5, 95), [], past).map(r => r.what)).toEqual(['kg', 'e1rm']); expect(setRecords(set(5, 95), [], [])).toEqual([])
    expect(setRecords(set(5, 200, { assisted: true }), [], past)).toEqual([]); expect(setRecords(set(5, 200, { type: 'warmup' }), [], past)).toEqual([])
  })
  test('distance to a record before the set', () => {
    expect(nearRecord(set(8, 80, { done: false }), [], past)).toMatchObject({ what: 'repsAt', need: 9, was: 8, more: 1 })
    expect(nearRecord(set(5, 95, { done: false }), [], past)).toMatchObject({ need: 1, was: 0 })
    expect(nearRecord(set(10, undefined, { done: false }), [], [day('a', set(12))])).toMatchObject({ what: 'reps', need: 13, more: 3 })
    expect(nearRecord(doneSet.parse({ sec: 60, done: false }), [], [{ date: 'a', sets: [doneSet.parse({ sec: 70 })] }])).toMatchObject({ what: 'sec', need: 71 })
    expect(nearRecord(set(8, 80, { done: false }), [], [])).toBeNull(); expect(nearRecord(set(8, 80, { assisted: true }), [], past)).toBeNull()
  })
})

describe('numbers per gym', () => {
  const a = wo({ gymId: 'a' }, [{ reps: 10, kg: 40 }]), b = wo({ gymId: 'b', date: '2026-12-02' }, [{ reps: 10, kg: 70 }]), old = wo({ date: '2026-11-01' }, [{ reps: 10, kg: 30 }])
  const gyms = (own: object) => [{ id: 'a', data: gym.parse({ name: 'A' }) }, { id: 'b', data: gym.parse({ name: 'B', ...own }) }], kgs = (l: { sets: { kg?: number }[] }[]) => l.map(s => s.sets[0]!.kg)
  test('shared by default', () => expect(kgs(sessionsAt('x', [a, b, old], gyms({}), 'a'))).toEqual([30, 40, 70]))
  test('a machine marked as its own stays apart, both ways', () => {
    const g = gyms({ exercises: { x: { own: true, note: 'Siège 4' } } }); expect(kgs(sessionsAt('x', [a, b, old], g, 'b'))).toEqual([70]); expect(kgs(sessionsAt('x', [a, b, old], g, 'a'))).toEqual([30, 40])
  })
  test('all machines at once, free weights still shared', () => {
    const g = gyms({ ownMachines: true }); expect(kgs(sessionsAt('x', [a, b, old], g, 'a', { equipment: ['cable'] }))).toEqual([30, 40]); expect(sessionsAt('x', [a, b, old], g, 'a', { equipment: ['dumbbell'] })).toHaveLength(3)
  })
})

describe('session and routine', () => {
  const r = routine.parse({ name: 'Push', items: [{ exerciseId: 'bench-press', restSec: 120, tempo: '3-1-1-0', repHoldSec: 2, groupRestSec: 10, group: 'A', sets: [{ reps: 8, repsMax: 10, kg: 60, restSec: 200, color: 'red' }, { type: 'backoff', reps: 12, pct: 80 }], progression: { rule: 'none' } }, { exerciseId: 'dip', sets: [{ reps: 8 }, { reps: 8 }], progression: { rule: 'none' } }] })
  const live = (): Workout => ({ ...wo({ routineId: 'r' }), exercises: sessionFrom(r, { workouts: [], gyms: [], exerciseOf: id => exerciseById.get(id), done: true }) })
  test('everything planned reaches the session', () => {
    const [b] = live().exercises; expect(b).toMatchObject({ name: 'Développé couché à la barre', tempo: '3-1-1-0', repHoldSec: 2, groupRestSec: 10, restSec: 120, group: 'A' })
    expect(b!.sets).toEqual([{ type: 'work', reps: 8, kg: 60, restSec: 200, color: 'red', done: true }, { type: 'backoff', reps: 12, pct: 80, kg: 48, done: true }]); expect(() => workout.parse(live())).not.toThrow()
  })
  test('no difference when done as planned', () => expect(routineChanges(r, live())).toEqual([]))
  test('differences, kept or not', () => {
    const w = live(); w.exercises[0]!.sets.push(set(8, 60)); w.exercises[0]!.restSec = 150; w.exercises[0]!.sets[0]!.kg = 65; w.exercises[1] = { ...w.exercises[1]!, exerciseId: 'push-up', planned: 'dip' }; w.exercises.push({ exerciseId: 'plank', name: 'P', sets: [doneSet.parse({ sec: 40 })] })
    const c = routineChanges(r, w); expect(c.map(x => x.kind)).toEqual(['sets', 'rest', 'load', 'replaced', 'added'])
    const all = keepChanges(r, w, c); expect(() => routine.parse(all)).not.toThrow(); expect(all.items.map(i => i.exerciseId)).toEqual(['bench-press', 'push-up', 'plank']); expect(all.items[0]).toMatchObject({ restSec: 150, tempo: '3-1-1-0' }); expect(all.items[0]!.sets).toHaveLength(3); expect(all.items[0]!.sets[0]!.kg).toBe(65)
    expect(keepChanges(r, w, [])).toEqual(r); expect(r.items[0]!.sets).toHaveLength(2)
  })
  test('left out, cut short and reordered', () => {
    const w = live(); w.exercises.reverse(); expect(routineChanges(r, w)).toEqual([{ kind: 'order' }]); expect(keepChanges(r, w, [{ kind: 'order' }]).items[0]!.exerciseId).toBe('dip')
    const cut = live(); cut.exercises[1]!.sets.pop(); expect(keepChanges(r, cut, routineChanges(r, cut)).items[1]!.sets).toHaveLength(1)
    const out = live(); out.exercises.pop(); expect(routineChanges(r, out)).toEqual([{ kind: 'removed', exerciseId: 'dip' }]); expect(keepChanges(r, out, routineChanges(r, out)).items).toHaveLength(1)
  })
  test('loads moved by a rule are no difference', () => { const p = { ...r, items: r.items.map(i => ({ ...i, progression: { rule: 'double' as const } })) }, w = live(); w.exercises[0]!.sets[0]!.kg = 90; expect(routineChanges(p, w)).toEqual([]) })
  test('a routine out of a past workout', () => {
    const got = routineFrom(live()); expect(() => routine.parse(got)).not.toThrow(); expect(got.items[0]).toMatchObject({ tempo: '3-1-1-0', sets: [{ reps: 8, kg: 60, color: 'red' }, { type: 'backoff', pct: 80 }] }); expect(JSON.stringify(got)).not.toContain('"done"')
  })
})

describe('forgotten session', () => {
  const w = wo({ active: true, start: '2026-12-01T18:00:00.000Z', exercises: [{ exerciseId: 'x', name: 'X', sets: [{ reps: 8, kg: 50, at: '2026-12-01T18:20:00.000Z' }, { reps: 8, kg: 50, done: false }] }] })
  test('ends at the last tick and loses nothing', () => {
    expect(lastActivity(w)).toBe(Date.parse('2026-12-01T18:20:00.000Z')); const e = autoEnd(w); expect(e).toMatchObject({ autoEnded: true, durationSec: 1200, end: '2026-12-01T18:20:00.000Z' }); expect(e.active).toBeUndefined(); expect(e.exercises).toEqual(w.exercises)
    const back = resume(e, new Date('2026-12-01T19:30:00.000Z')); expect(back).toMatchObject({ active: true, start: w.start }); expect(back.exercises).toEqual(w.exercises); expect(lastActivity(back)).toBe(Date.parse('2026-12-01T19:30:00.000Z'))
  })
})

describe('plan and calendar', () => {
  const p0 = plan.parse({ mode: 'week' }), p1 = changePlan(p0, { week: { 1: ['a'], 3: ['a', 'b'] } }, '2026-12-01'), p2 = changePlan(p1, { week: { 2: ['c'] } }, '2026-12-14')
  test('the past keeps its plan', () => { expect(p1).toMatchObject({ since: '2026-12-01' }); expect(p1.before).toBeUndefined(); expect(p2.before).toEqual([{ until: '2026-12-13', week: { 1: ['a'], 3: ['a', 'b'] } }]); expect(() => plan.parse(p2)).not.toThrow(); expect(changePlan(p2, { mode: 'week' }, '2026-12-20').since).toBe('2026-12-14'); expect(changePlan(p2, { week: { 5: ['d'] } }, '2026-12-14').before).toHaveLength(1) })
  test('done, planned, missed; several a day', () => {
    const l = [{ id: 'w1', data: wo({ date: '2026-12-02', routineId: 'a' }) }], s = (d: string) => dayState(p2, d, '2026-12-16', l)
    expect(s('2026-12-02')).toMatchObject({ done: ['w1'], missed: [] }); expect(s('2026-12-07').missed).toEqual(['a']); expect(s('2026-12-09').missed).toEqual(['a', 'b']); expect(s('2026-12-22').planned).toEqual(['c']); expect(s('2026-11-09').missed).toEqual([])
    expect(dayState({ ...p2, overrides: { '2026-12-16': ['a', 'b'] } }, '2026-12-16', '2026-12-16', [{ id: 'z', data: wo({ date: '2026-12-16', routineId: 'a' }) }])).toMatchObject({ done: ['z'], planned: ['b'] })
  })
  test('a rotation is due today only', () => { const r = plan.parse({ mode: 'rotation', rotation: ['a', 'b'] }); expect(dayState(r, '2026-12-17', '2026-12-16', []).planned).toEqual([]); expect(dayState(r, '2026-12-16', '2026-12-16', []).planned).toEqual(['a']) })
})

describe('suggested lighter week', () => {
  const today = '2026-12-16', run = (weeks: number, kg: (i: number) => number, ids = ['x', 'y']) => Array.from({ length: weeks * 2 }, (_, i) => i).map(i => workout.parse({ date: addDays('2026-12-14', -7 * (weeks - Math.floor(i / 2)) + (i % 2) * 3), name: 'A', exercises: ids.map(id => ({ exerciseId: id, name: id, sets: [{ reps: 5, kg: kg(i) }] })) }))
  test('after six full weeks', () => { expect(suggestLight(run(6, i => 50 + i), undefined, today)).toEqual({ weeks: 6, lifts: [] }); expect(suggestLight(run(5, i => 50 + i), undefined, today)).toBeNull() })
  test('sooner when two lifts go down', () => expect(suggestLight(run(4, i => i > 5 ? 90 : 100), undefined, today)).toEqual({ weeks: 4, lifts: ['x', 'y'] }))
  test('quiet when asked, during one, and after one', () => {
    const l = run(8, i => 50 + i), p = plan.parse({ mode: 'week' }); expect(suggestLight(l, { ...p, lightSnooze: '2026-12-20' }, today)).toBeNull(); expect(suggestLight(l, { ...p, lightWeeks: ['2026-12-14'] }, today)).toBeNull(); expect(suggestLight(l, { ...p, lightWeeks: ['2026-11-30'] }, today)).toBeNull()
    expect(suggestLight([], undefined, today)).toBeNull()
  })
})

describe('timed sessions', () => {
  const st = [{ exerciseId: 'burpee', reps: 10 }, { exerciseId: 'plank', sec: 30 }], t0 = Date.parse('2026-12-01T18:00:00Z'), s = 1000
  const T = (o: object) => timed.parse(o), live = (o: object, stations: object[] = [{ reps: 10 }, { sec: 30 }]): Workout => workout.parse({ date: '2026-12-01', name: 'T', active: true, start: new Date(t0).toISOString(), timer: startPlayer(T(o), t0), exercises: stations.map((x, i) => ({ exerciseId: ['burpee', 'plank', 'squat'][i], name: 'S', sets: [{ ...x, done: false }] })) })
  test('circuit: taps for reps, clock for time, rests between', () => {
    const w = live({ mode: 'circuit', rounds: 2, restSec: 15, roundRestSec: 60 }), segs = segments(w.timer!, st); expect(segs.map(x => x.kind)).toEqual(['prep', 'work', 'rest', 'work', 'round', 'work', 'rest', 'work'])
    expect(playAt(segs, w.timer!, t0 + 4 * s)).toMatchObject({ i: 0, left: 6 }); const wait = playAt(segs, w.timer!, t0 + 500 * s); expect(wait).toMatchObject({ i: 1, elapsed: 490, over: false }); expect(wait.left).toBeUndefined()
    const next = jump(w.timer!, 2, t0 + 50 * s); expect(playAt(segs, next, t0 + (50 + 15 + 12) * s)).toMatchObject({ i: 3, left: 18 }); expect(playAt(segs, next, t0 + (50 + 15 + 30 + 60 + 5) * s)).toMatchObject({ i: 5 })
    const done = playedSets({ ...w, timer: next }, t0 + (50 + 15 + 30 + 60 + 5) * s); expect(done.exercises.map(e => e.sets)).toEqual([[{ type: 'work', reps: 10, done: true }], [{ type: 'work', sec: 30, done: true }]])
  })
  test('intervals run to the end alone, however long the phone sleeps', () => {
    const w = live({ mode: 'intervals', rounds: 8, workSec: 20, restSec: 10 }, [{ reps: 10 }]), e = endPlayer(w, t0 + 9999 * s); expect(lengthOf(w.timer!, st.slice(0, 1))).toBe(10 + 8 * 20 + 7 * 10)
    expect(e.exercises[0]!.sets).toHaveLength(8); expect(e.exercises[0]!.sets[0]).toEqual({ type: 'work', sec: 20, done: true }); expect(e.durationSec).toBe(240); expect(e.active).toBeUndefined(); expect(() => workout.parse(e)).not.toThrow()
  })
  test('EMOM: a station every minute', () => { const w = live({ mode: 'emom', rounds: 4, prepSec: 0 }), segs = segments(w.timer!, st); expect(segs.map(x => x.station)).toEqual([0, 1, 0, 1]); expect(playAt(segs, w.timer!, t0 + 125 * s)).toMatchObject({ i: 2, left: 55 }); expect(playedSets(w, t0 + 999 * s).exercises.map(e => e.sets.length)).toEqual([2, 2]) })
  test('AMRAP: rounds until the cap, with the reps of the station cut short', () => {
    let w = live({ mode: 'amrap', totalSec: 300 }, [{ reps: 10 }, { reps: 5 }]), p = w.timer!; for (let k = 1; k <= 5; k++) p = jump(p, k + 1, t0 + (10 + k * 40) * s)
    w = { ...w, timer: { ...p, got: { 6: { reps: 3 } } } }; const segs = segments(p, [{ exerciseId: 'a', reps: 10 }, { exerciseId: 'b', reps: 5 }])
    expect(playAt(segs, p, t0 + 220 * s)).toMatchObject({ i: 6, capLeft: 90, over: false }); expect(playAt(segs, p, t0 + 311 * s).over).toBe(true)
    const r = playedSets(w, t0 + 900 * s); expect(r.rounds).toBe(2); expect(r.exercises.map(e => e.sets.map(x => x.reps))).toEqual([[10, 10, 10], [5, 5, 3]]); expect(endPlayer(w, t0 + 900 * s).durationSec).toBe(310)
  })
  test('run/walk: both are saved, warm-up included', () => {
    const w = live({ mode: 'runwalk', rounds: 3, workSec: 60, restSec: 90, warmupSec: 300, cooldownSec: 120, prepSec: 0 }, [{}, {}]), segs = segments(w.timer!, st); expect(segs.map(x => x.station)).toEqual([1, 0, 1, 0, 1, 0, 1])
    const [run, walk] = playedSets(w, t0 + (300 + 60 + 90 + 30) * s).exercises; expect(run!.sets.map(x => x.sec)).toEqual([60, 30]); expect(walk!.sets.map(x => x.sec)).toEqual([300, 90])
  })
  test('pause stops every clock, skip leaves the set out', () => {
    const w = live({ mode: 'amrap', totalSec: 100, prepSec: 0 }), segs = segments(w.timer!, st), p = pause(w.timer!, t0 + 10 * s); expect(playAt(segs, p, t0 + 500 * s)).toMatchObject({ capLeft: 90, elapsed: 10 })
    expect(playAt(segs, unpause(p, t0 + 500 * s), t0 + 510 * s)).toMatchObject({ capLeft: 80, elapsed: 20 })
    expect(playAt(segs, jump(p, 1, t0 + 500 * s), t0 + 510 * s)).toMatchObject({ i: 1, capLeft: 80, left: 20 })
    expect(playedSets({ ...w, timer: { ...jump(w.timer!, 1, t0 + s), got: { 0: { skip: true } } } }, t0 + 2 * s).exercises).toEqual([])
  })
  test('a clock that runs is a sign of life, a wait is not', () => {
    const run = live({ mode: 'intervals', rounds: 50, workSec: 60, restSec: 30 }), wait = live({ mode: 'circuit', rounds: 3 }); expect(idle(run, t0 + 3000 * s)).toBe(0); expect(idle(wait, t0 + 1210 * s)).toBe(1200 * s)
    expect(idle({ ...run, timer: pause(run.timer!, t0 + 20 * s) }, t0 + 620 * s)).toBe(600 * s)
  })
})

describe('session built from the map', () => {
  const ask = (o: object) => buildSession(EXERCISES, { muscles: ['chest', 'triceps'], minutes: 40, ...o } as never), secs = (l: ReturnType<typeof ask>) => l.reduce((a, i) => a + itemSeconds(exerciseById.get(i.exerciseId)!, i), 0)
  test.each([20, 40, 60])('fits in %i minutes and fills them', minutes => { const l = ask({ minutes }), m = secs(l) / 60; expect(m).toBeLessThan(minutes + 3); expect(m).toBeGreaterThan(minutes * 0.75); expect(() => routine.parse({ name: 'B', items: l })).not.toThrow() })
  test('works the muscles asked for, with the gear there is, big moves first', () => {
    const l = ask({ equipment: ['dumbbell', 'band'] }).map(i => exerciseById.get(i.exerciseId)!); for (const e of l) { expect(canDo(e, ['dumbbell', 'band'])).toBe(true); expect(e.primary.some(m => ['chest', 'triceps'].includes(m))).toBe(true) }
    expect(new Set(l.map(e => e.id)).size).toBe(l.length); expect(new Set(l.flatMap(e => e.primary)).has('triceps')).toBe(true)
  })
  test('prefers what is known, and can offer others', () => {
    expect(ask({ used: new Map([['machine-chest-press', 9]]) }).map(i => i.exerciseId)).toContain('machine-chest-press'); const l = ask({}), other = swapFor(EXERCISES, l, 0, { muscles: ['chest', 'triceps'], minutes: 40 }); expect(other && !l.some(i => i.exerciseId === other.id)).toBe(true)
    expect(ask({ muscles: [] })).toEqual([])
  })
  test('proposes what everybody knows, never an odd variant, whatever the muscle and the gear', () => {
    const gears = [undefined, ['dumbbell'], ['band'], [], ['machine', 'cable'], ['barbell', 'bench', 'dumbbell', 'machine', 'cable', 'kettlebell', 'reformer', 'club', 'bosu']]
    for (const m of MUSCLES.filter(m => m !== 'cardio' && m !== 'neck')) for (const equipment of gears) for (const seed of [0, 3]) {
      const l = ask({ muscles: [m], equipment, seed }).map(i => exerciseById.get(i.exerciseId)!); for (const [i, e] of l.entries()) { if (!i || apart(e)) if (EXERCISES.some(x => usual(x) > 0 && x.primary.includes(m) && !['mobility', 'cardio'].includes(x.type!) && canDo(x, equipment) && !l.includes(x))) expect(usual(e), `${m} ${equipment} ${e.id}`).toBeGreaterThan(0) }
      if (l.length) { const items = ask({ muscles: [m], equipment, seed }), other = swapFor(EXERCISES, items, 0, { muscles: [m], minutes: 40, ...(equipment ? { equipment } : {}) }); if (other) { if (!equipment) expect(usual(other), `swap ${m} ${other.id}`).toBeGreaterThan(0) } }
    }
  })
  test('a set of a new session has a target and a reason', () => expect(nextTarget(ask({})[0]!, []).reason.code).toBe('first'))
})
