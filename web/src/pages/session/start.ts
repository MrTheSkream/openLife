import { isoOf } from '@openlife/shared/dates.ts'
import { exerciseById } from '@openlife/shared/exercises.ts'
import { endPlayer, startPlayer } from '@openlife/shared/player.ts'
import type { Routine, Workout } from '@openlife/shared/schema.ts'
import { sessionFrom } from '@openlife/shared/session.ts'
import { isDeloadWeek } from '@openlife/shared/training.ts'
import { stopRest } from '../../lib/timer.ts'
import { L, getLang } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { add, get, list, put, remove } from '../../lib/store.ts'

export const exerciseOf = (id: string) => { const own = get('exercise', id); return own ? { ...own, en: own.name } : exerciseById.get(id) }
const nameOf = (id: string) => { const e = exerciseOf(id); return e ? (getLang() === 'en' && 'en' in e ? e.en : e.name) : '?' }
export const currentGym = () => list('gym').find(g => g.data.current)
/** The exercises of a routine with today's targets. `before` leaves later sessions out, to log a past one. */
export function targetsFor(r: Routine, o: { light?: boolean, done?: boolean, gymId?: string, before?: string } = {}): Workout['exercises'] {
  const workouts = list('workout').map(w => w.data).filter(w => !o.before || w.date < o.before)
  return sessionFrom(r, { ...o, workouts, gyms: list('gym'), exerciseOf }).map(e => ({ ...e, name: nameOf(e.exerciseId) }))
}
/** This phone runs the session: only it may end it by itself, another one could be behind. */
export const runsHere = (id: string) => localStorage.getItem('ol.session.here') === id
export const claim = (id: string) => localStorage.setItem('ol.session.here', id)
export function begin(r: Routine | undefined, routineId?: string) {
  if (list('workout').some(w => w.data.active)) return go('/session')
  const now = new Date(), date = isoOf(now), gymId = currentGym()?.id, light = !!r && isDeloadWeek(get('plan', 'me'), date)
  let exercises = r ? targetsFor(r, { light, gymId }) : []
  if (r?.timed) exercises = exercises.map(({ cycle: _, ...e }) => ({ ...e, sets: e.sets.slice(0, 1) }))
  localStorage.removeItem('ol.page')
  claim(add('workout', { date, start: now.toISOString(), name: r?.name || L('Séance libre', 'Free workout'), active: true, exercises, ...(routineId ? { routineId } : {}), ...(gymId ? { gymId } : {}), ...(light ? { light } : {}), ...(r?.timed ? { timer: startPlayer(r.timed, now.getTime()) } : {}) }))
  go('/session')
}
export const startWorkout = (routineId?: string) => begin(routineId ? get('routine', routineId) : undefined, routineId)
/** A session done another day, filled in with what was planned then, ready to correct. */
export function logPast(date: string, routineId?: string) {
  const r = routineId ? get('routine', routineId) : undefined, light = !!r && isDeloadWeek(get('plan', 'me'), date)
  const id = add('workout', { date, name: r?.name ?? L('Séance', 'Workout'), ...(routineId ? { routineId } : {}), ...(light ? { light } : {}), exercises: r ? targetsFor(r, { light, done: true, before: date }) : [] })
  go(`/workout/${id}?edit=1`)
}
/** Ends the running session: ticked sets are kept. With nothing ticked there is nothing to keep. */
export function finishNow(id: string) {
  const w = get('workout', id), now = new Date(); if (!w) return
  stopRest(); localStorage.removeItem('ol.hold')
  if (w.timer) { const x = endPlayer(w, now.getTime()); if (!x.exercises.length) { remove('workout', id); return go('/train', true) } put('workout', id, x); return go(`/workout/${id}?new=1`, true) }
  const exercises = w.exercises.map(e => ({ ...e, sets: e.sets.filter(s => s.done) })).filter(e => e.sets.length)
  if (!exercises.length) { remove('workout', id); return go('/train', true) }
  const { active: _, seenAt: _s, ...x } = w
  put('workout', id, { ...x, exercises, end: now.toISOString(), durationSec: Math.min(172800, Math.max(0, Math.round((now.getTime() - Date.parse(w.start ?? now.toISOString())) / 1000))) }); go(`/workout/${id}?new=1`, true)
}
