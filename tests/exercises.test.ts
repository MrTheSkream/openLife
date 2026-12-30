import { expect, test } from 'vitest'
import { exercise } from '@openlife/shared/schema.ts'
import { EXERCISES, findExercises } from '@openlife/shared/exercises.ts'
test('the catalogue is valid and has no double', () => {
  for (const e of EXERCISES) expect(exercise.safeParse(e).success, e.id).toBe(true)
  expect(new Set(EXERCISES.map(e => e.id)).size).toBe(EXERCISES.length)
  expect(EXERCISES.length).toBeGreaterThan(180)
})
test('search in both languages', () => {
  expect(findExercises(EXERCISES, 'russian')[0]!.id).toBe('russian-twist')
  expect(findExercises(EXERCISES, 'traction supination')[0]!.id).toBe('chin-up')
  expect(findExercises(EXERCISES, 'curl incline')[0]!.id).toBe('curl-incline')
  expect(findExercises(EXERCISES, 'developpe couche barre')[0]!.id).toBe('bench-press')
})
