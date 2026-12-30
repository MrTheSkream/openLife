import { useMemo, type ReactNode } from 'react'
import { ACTIVITIES, allActivities, type Done } from '@openlife/shared/activities.ts'
import type { Log, TrophyId, What } from '@openlife/shared/motivation.ts'
import type { BigLift, RecordHit } from '@openlife/shared/progress.ts'
import { useBody, useExercises, useSource, useWorkouts } from '../../lib/derive.ts'
import { L, clock, fmt, getLang, hm } from '../../lib/i18n.ts'
import { U, Ux, type Show } from '../../lib/units.ts'
import { useList } from '../../lib/store.ts'

/** One place writes loads and distances, so another unit only has to be added here. */
export const kgText = (kg: number, d = 1, u: Show = U) => `${u.kg.s(kg, d)}`
export const kmText = (m: number) => `${U.km.s(m, m < 10000 ? 2 : 1)}`
export const tonnes = (kg: number, u: Show = U) => kg >= 10000 ? u.heavy(kg) : u.kg.s(kg, 0)
export const paceText = (secPerKm: number) => `${clock(U.pace(secPerKm))} /${U.km.u()}`
export const minText = (min: number) => min < 60 ? `${Math.round(min)} min` : hm(min)

export function useActivities(): Done[] {
  const mine = useList('activity'), health = useList('health'), workouts = useList('workout')
  return useMemo(() => allActivities(mine, health, workouts.map(w => w.data)), [mine, health, workouts])
}
export function useLog(): Log {
  const s = useSource(), body = useBody(s), workouts = useWorkouts(), activities = useActivities(), pauses = useList('pause'), health = useList('health'), diary = useList('diary'), challenges = useList('challenge'), { of } = useExercises()
  return useMemo(() => ({ profile: s.profile, today: s.today, workouts, activities, pauses: pauses.map(p => p.data), health, diary, challenges: challenges.map(c => c.data), trend: body.trend, of }), [s, body, workouts, activities, pauses, health, diary, challenges, of])
}
export const activityName = (type: string) => { const a = ACTIVITIES[type] ?? ACTIVITIES.other!; return L(a.fr, a.en) }
export const effortName = (e: Done['effort']) => ({ easy: L('Tranquille', 'Easy'), medium: L('Moyen', 'Medium'), hard: L('Intense', 'Hard') })[e]
export const liftName = (k: BigLift) => ({ squat: L('Squat', 'Squat'), bench: L('Développé couché', 'Bench press'), deadlift: L('Soulevé de terre', 'Deadlift') })[k]
export const levelName = (n: number) => [L('Premiers pas', 'First steps'), L('Débutant', 'Beginner'), L('Intermédiaire', 'Intermediate'), L('Confirmé', 'Skilled'), L('Avancé', 'Advanced'), L('Élite', 'Elite')][n]!
/** In the unit of the exercise it was set on. */
export const recordValue = (r: Pick<RecordHit, 'what' | 'value' | 'exerciseId'>) => ({ kg: kgText(r.value, 2, Ux(r.exerciseId)), reps: `${r.value} reps`, sec: clock(r.value), distanceM: kmText(r.value), e1rm: `${kgText(r.value, 1, Ux(r.exerciseId))} ${L('de 1RM estimé', 'estimated 1RM')}` })[r.what]
export const whatName = (w: What) => ({ workouts: L('Séances', 'Workouts'), volume: L('Poids soulevé', 'Weight lifted'), sportMin: L('Temps de sport hors salle', 'Sport outside the gym'), steps: L('Pas', 'Steps'), nights: L('Nuits à l’objectif', 'Nights at goal'), foodDays: L('Jours de repas notés', 'Days of food logged') })[w]
export const whatValue = (w: What, v: number) => w === 'volume' ? tonnes(v) : w === 'sportMin' ? minText(v) : fmt(v)
export function trophyText(id: TrophyId, n: number): string {
  switch (id) {
    case 'workouts': return n === 1 ? L('Première séance', 'First workout') : L(`${fmt(n)} séances`, `${fmt(n)} workouts`)
    case 'weeks': return L(`${n} semaines d’affilée`, `${n} weeks in a row`)
    case 'tonnes': return L(`${U.heavy(n * 1000)} soulevés`, `${U.heavy(n * 1000)} lifted`)
    case 'records': return n === 1 ? L('Premier record', 'First record') : L(`${n} records battus`, `${n} records beaten`)
    case 'run': return L(`${U.km.s(n * 1000, 1)} d’une traite`, `${U.km.s(n * 1000, 1)} in one run`)
    case 'sportHours': return L(`${n} h de sport hors salle`, `${n} h of sport outside the gym`)
    case 'steps': return L(`${fmt(n)} pas en un jour`, `${fmt(n)} steps in a day`)
    case 'nights': return L(`${n} bonnes nuits de suite`, `${n} good nights in a row`)
    case 'foodDays': return L(`${n} jours de repas notés`, `${n} days of food logged`)
    case 'pullUps': return n === 1 ? L('Première traction', 'First pull-up') : L(`${n} tractions d’affilée`, `${n} pull-ups in a row`)
    case 'pushUps': return L(`${n} pompes d’affilée`, `${n} push-ups in a row`)
    case 'bench': return L(`Couché à ${fmt(n, 1)} × ton poids`, `Bench at ${fmt(n, 1)} × your weight`)
    case 'squat': return L(`Squat à ${fmt(n, 1)} × ton poids`, `Squat at ${fmt(n, 1)} × your weight`)
    case 'deadlift': return L(`Soulevé à ${fmt(n, 1)} × ton poids`, `Deadlift at ${fmt(n, 1)} × your weight`)
    case 'strength': return L(`Niveau ${levelName(n).toLowerCase()} sur un grand mouvement`, `${levelName(n)} level on a big lift`)
    case 'muscles': return L('Tout le corps en une semaine', 'Whole body in one week')
    case 'comeback': return L('De retour après 3 semaines', 'Back after 3 weeks')
    case 'sports': return L(`${n} sports différents`, `${n} different sports`)
  }
}

/** Fold for the "how is this worked out" texts, closed until asked. */
export const Why = ({ title, children }: { title?: string, children: ReactNode }) => <details className="why"><summary>{title ?? L('Comment c’est calculé', 'How it is worked out')}</summary><div className="stack small soft">{children}</div></details>
