import { useMemo, useSyncExternalStore } from 'react'
import { isoOf, addDays } from '@openlife/shared/dates.ts'
import { EXERCISES, exerciseById, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { plan as planSchema, profile as profileSchema, type Profile, type Workout } from '@openlife/shared/schema.ts'
import { withBody } from '@openlife/shared/bodyload.ts'
import { dailyWeights, trend } from '@openlife/shared/nutrition.ts'
import { changePlan, withoutRoutine } from '@openlife/shared/session.ts'
import { bodyOf, type Source } from '@openlife/shared/summary.ts'
import { isWhole, useCatalog } from './catalog.ts'
import { L, getLang } from './i18n.ts'
import { get, list, put, save, useList, useRec } from './store.ts'

const EMPTY = profileSchema.parse({})
export const useProfile = (): Profile => useRec('profile', 'me') ?? EMPTY
export const setProfile = (c: Partial<Profile>) => put('profile', 'me', { ...(get('profile', 'me') ?? EMPTY), ...c })
export const setPlan = (c: Partial<ReturnType<typeof planSchema.parse>>) => put('plan', 'me', changePlan(get('plan', 'me') ?? planSchema.parse({ mode: 'week' }), c, isoOf(new Date())))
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
  const mine = useList('exercise'), prefs = useList('exercisePref'), version = useCatalog(), aka = useMemo(() => prefs.flatMap(r => r.data.alias ? [[r.id, r.data.alias] as const] : []), [prefs]), key = JSON.stringify(aka)
  return useMemo(() => {
    const own = new Map(mine.map(r => [r.id, { id: r.id, en: r.data.name, ...r.data } as CatalogExercise])), named = new Map<string, CatalogExercise>()
    // A name given by the person comes first everywhere, and the usual one is still found by the search.
    for (const [id, alias] of aka) { const e = own.get(id) ?? exerciseById.get(id); if (e) named.set(id, { ...e, alias }) }
    const of = (id: string) => named.get(id) ?? own.get(id) ?? exerciseById.get(id), all = [...own.values(), ...EXERCISES]
    return { all: named.size ? all.map(e => named.get(e.id) ?? e) : all, of, nameOf: (id, saved) => { const e = of(id); return e?.alias ? e.alias : e ? (getLang() === 'fr' ? e.name : e.en) : saved ?? (isWhole() ? L('Exercice supprimé', 'Deleted exercise') : '…') } }
  }, [mine, version, key])
}
/** Gives a workout the body weight its pull-ups and push-ups lifted, so that its volume counts it. */
export function useHeavy(): (w: Workout) => Workout {
  const weights = useList('weight'), { of } = useExercises()
  return useMemo(() => { const t = trend(dailyWeights(weights.map(w => w.data))); return w => withBody(w, t, of) }, [weights, of])
}
export const heavyNow = (w: Workout): Workout => withBody(w, trend(dailyWeights(list('weight').map(x => x.data))), id => get('exercise', id) ?? exerciseById.get(id))
export const useWorkouts = (): Workout[] => { const l = useList('workout'), heavy = useHeavy(); return useMemo(() => l.map(r => r.data).filter(w => !w.active).map(heavy), [l, heavy]) }
/** Deletes a routine and takes it out of the plan. Answers what undoes both. */
export function dropRoutine(id: string) { const plan = withoutRoutine(get('plan', 'me'), x => x === id, isoOf(new Date())); return save([{ kind: 'routine', id }, ...(plan ? [{ kind: 'plan' as const, id: 'me', data: plan }] : [])]) }
export const MODULES: [string, () => string][] = [['food', () => L('Nutrition', 'Nutrition')], ['train', () => L('Sport', 'Training')], ['coach', () => L('Coach IA', 'AI coach')], ['body', () => L('Poids et mesures', 'Weight and measurements')], ['health', () => L('Sommeil, pas et cœur', 'Sleep, steps and heart')], ['water', () => L('Eau', 'Water')], ['supplements', () => L('Compléments', 'Supplements')], ['fasting', () => L('Jeûne', 'Fasting')], ['feel', () => L('Ressenti du jour', 'How I feel')], ['photos', () => L('Photos de progression', 'Progress photos')],
  ['strength', () => L('Niveaux de force et équilibre', 'Strength levels and balance')], ['calc', () => L('Calculateurs', 'Calculators')], ['activities', () => L('Sports et récupération', 'Sports and recovery')], ['streak', () => L('Série de semaines, défis et trophées', 'Week streak, challenges and trophies')], ['recaps', () => L('Bilans en images', 'Recaps in pictures')], ['form', () => L('Forme du jour', 'Daily form')], ['journal', () => L('Toutes mes notes', 'All my notes')], ['pressure', () => L('Tension', 'Blood pressure')], ['season', () => L('Thèmes de saison', 'Seasonal themes')]]
const OFF_BY_DEFAULT = new Set(['fasting', 'supplements', 'photos', 'season'])
export const moduleOn = (p: Profile, m: string) => p.modules[m] ?? !OFF_BY_DEFAULT.has(m)
/** Ready-made choices of what to show. */
export const PRESETS: { id: string, name: () => string, about: () => string, on: string[] }[] = [
  { id: 'train', name: () => L('Juste le sport', 'Just training'), about: () => L('Séances, programmes et progrès', 'Workouts, plans and progress'), on: ['train', 'strength', 'calc', 'streak', 'recaps'] },
  { id: 'body', name: () => L('Sport et corps', 'Training and body'), about: () => L('Avec le poids, les mesures, le sommeil et les photos', 'With weight, measurements, sleep and photos'), on: ['train', 'strength', 'calc', 'streak', 'recaps', 'body', 'health', 'feel', 'photos', 'activities', 'form', 'journal'] },
  { id: 'all', name: () => L('Tout', 'Everything'), about: () => L('Avec les repas, l’eau, les compléments et le jeûne', 'With meals, water, supplements and fasting'), on: MODULES.map(([k]) => k).filter(k => k !== 'season') },
]
