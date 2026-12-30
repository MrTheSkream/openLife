import { expect, test } from 'vitest'
import { KINDS } from '@openlife/shared/schema.ts'
import { matchExercise, readImport, toCsv, when } from '@openlife/shared/import.ts'
const valid = (p: ReturnType<typeof readImport>) => p.records.every(r => KINDS[r.kind].safeParse(r.data).success)
test('dates', () => { expect(when('25/12/2026')!.date).toBe('2026-12-25'); expect(when('12/25/2026')!.date).toBe('2026-12-25'); expect(when('2026-12-25 18:30:00')!.date).toBe('2026-12-25'); expect(when('nope')).toBeNull() })
test('Hevy', () => {
  const p = readImport('w.csv', 'title,start_time,end_time,exercise_title,superset_id,exercise_notes,set_index,set_type,weight_kg,reps,distance_km,duration_seconds,rpe\n"Push","2026-12-01 12:00","2026-12-01 13:00","Bench Press (Barbell)",,,0,warmup,40,8,,,\n"Push","2026-12-01 12:00","2026-12-01 13:00","Bench Press (Barbell)",,,1,normal,60,8,,,8\n"Push","2026-12-01 12:00","2026-12-01 13:00","Zzz Machine",,,0,normal,10,8,,,')
  expect(p.counts).toEqual({ workout: 1, exercise: 1 }); expect(p.unknownExercises).toEqual(['Zzz Machine']); expect(valid(p)).toBe(true)
  const w = p.records.at(-1)!.data as any; expect(w.exercises[0].exerciseId).toMatch(/bench-press/); expect(w.exercises[0].sets[1]).toMatchObject({ kg: 60, reps: 8, rir: 2 }); expect(w.durationSec).toBe(3600)
})
test('Strong with semicolons, weights, foods', () => {
  expect(readImport('s.csv', 'Date;Workout Name;Duration;Exercise Name;Set Order;Weight;Reps;Distance;Seconds;Notes;Workout Notes;RPE\n2026-12-01 12:00:00;"Legs";1h;"Squat (Barbell)";1;80,5;5;0;0;"";"";').counts).toEqual({ workout: 1 })
  const w = readImport('p.csv', 'Date,Weight (lb)\n2026-12-01,200\n2026-12-02,'); expect(w.counts.weight).toBe(1); expect(w.skipped).toBe(1); expect((w.records[0]!.data as any).kg).toBe(90.72)
  const f = readImport('f.csv', 'Date,Meal,Calories,Protein (g),Fat (g),Carbohydrates (g)\n2026-12-01,Lunch,700,40,20,80'); expect(f.records[0]!.data).toMatchObject({ slot: 'lunch', nutrients: { energy: 700, protein: 40 } }); expect(valid(f)).toBe(true)
})
test('importing twice gives the same ids; unknown files are refused', () => {
  const t = 'Date,Weight\n2026-12-01,90'; expect(readImport('a', t).records[0]!.id).toBe(readImport('a', t).records[0]!.id)
  expect(() => readImport('x', 'a,b\n1,2')).toThrow(); expect(() => readImport('x', '{"a":1}')).toThrow()
})
test('spreadsheets cannot be made to run a formula', () => { expect(toCsv(['a'], [['=1+1'], ['x,y']])).toBe('a\n\'=1+1\n"x,y"') })
test('names from other apps', () => {
  const want: [string, string][] = [['Squat (Barbell)', 'squat'], ['Bench Press (Barbell)', 'bench-press'], ['Bench Press (Dumbbell)', 'db-bench-press'], ['Deadlift (Barbell)', 'deadlift'], ['Lat Pulldown (Cable)', 'lat-pulldown'], ['Bicep Curl (Dumbbell)', 'curl-db'], ['Pull Up', 'pull-up'], ['Chin Up', 'chin-up'], ['Leg Press (Machine)', 'leg-press'], ['Lateral Raise (Dumbbell)', 'lateral-raise']]
  expect(want.map(([n]) => [n, matchExercise(n)])).toEqual(want); expect(matchExercise('Zzz Machine')).toBeNull()
})
