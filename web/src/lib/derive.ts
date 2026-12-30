import { useMemo, useSyncExternalStore } from 'react'
import { isoOf, addDays } from '@openlife/shared/dates.ts'
import { EXERCISES, exerciseById, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { plan as planSchema, profile as profileSchema, type Profile, type Workout } from '@openlife/shared/schema.ts'
import { bodyOf, type Source } from '@openlife/shared/summary.ts'
import { L, getLang } from './i18n.ts'
import { get, put, useList, useRec } from './store.ts'

const EMPTY = profileSchema.parse({})
export const useProfile = (): Profile => useRec('profile', 'me') ?? EMPTY
export const setProfile = (c: Partial<Profile>) => put('profile', 'me', { ...(get('profile', 'me') ?? EMPTY), ...c })
export const setPlan = (c: Partial<ReturnType<typeof planSchema.parse>>) => put('plan', 'me', { ...(get('plan', 'me') ?? planSchema.parse({ mode: 'week' })), ...c })
let tick = isoOf(new Date())
const minute = (f: () => void) => { const i = setInterval(f, 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }
export function useToday() { const { dayStartH } = useProfile(); return useSyncExternalStore(minute, () => (tick = isoOf(new Date(), dayStartH))) }
export const slotsOf = (p: Profile) => p.meals?.length ? p.meals : [{ id: 'breakfast', name: L('Petit-déjeuner', 'Breakfast') }, { id: 'lunch', name: L('Déjeuner', 'Lunch') }, { id: 'dinner', name: L('Dîner', 'Dinner') }, { id: 'snacks', name: L('Collations', 'Snacks') }]
export function useSource(): Source {
  const profile = useProfile(), plan = useRec('plan', 'me'), today = useToday(), diary = useList('diary'), weights = useList('weight'), workouts = useList('workout')
  return useMemo(() => { const from = addDays(today, -400); return { profile, plan, today, diary: diary.filter(d => d.data.date >= from), weights, workouts } }, [profile, plan, today, diary, weights, workouts])
}
export function useBody(s: Source) { return useMemo(() => bodyOf(s), [s]) }
export function useExercises(): { all: CatalogExercise[], of: (id: string) => CatalogExercise | undefined, nameOf: (id: string, saved?: string) => string } {
  const mine = useList('exercise')
  return useMemo(() => {
    const own = new Map(mine.map(r => [r.id, { id: r.id, en: r.data.name, ...r.data } as CatalogExercise])), of = (id: string) => own.get(id) ?? exerciseById.get(id)
    return { all: [...own.values(), ...EXERCISES], of, nameOf: (id, saved) => { const e = of(id); return e ? (getLang() === 'en' ? e.en : e.name) : saved ?? L('Exercice supprimé', 'Deleted exercise') } }
  }, [mine])
}
export const useWorkouts = (): Workout[] => { const l = useList('workout'); return useMemo(() => l.map(r => r.data).filter(w => !w.active), [l]) }
export const MODULES: [string, () => string][] = [['food', () => L('Nutrition', 'Nutrition')], ['train', () => L('Sport', 'Training')], ['health', () => L('Sommeil, pas et cœur', 'Sleep, steps and heart')], ['water', () => L('Eau', 'Water')], ['supplements', () => L('Compléments', 'Supplements')], ['fasting', () => L('Jeûne', 'Fasting')], ['feel', () => L('Ressenti du jour', 'How I feel')], ['photos', () => L('Photos de progression', 'Progress photos')]]
const OFF_BY_DEFAULT = new Set(['fasting', 'supplements', 'photos'])
export const moduleOn = (p: Profile, m: string) => p.modules[m] ?? !OFF_BY_DEFAULT.has(m)
