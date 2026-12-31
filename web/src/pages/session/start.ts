import { isoOf } from '@openlife/shared/dates.ts'
import { exerciseById } from '@openlife/shared/exercises.ts'
import { endPlayer, startPlayer } from '@openlife/shared/player.ts'
import { newId, type Routine, type Workout } from '@openlife/shared/schema.ts'
import { finished, letGo, sessionFrom } from '@openlife/shared/session.ts'
import { isDeloadWeek } from '@openlife/shared/training.ts'
import { heavyNow } from '../../lib/derive.ts'
import { keepPulse } from '../../lib/strap.ts'
import { stopRest } from '../../lib/timer.ts'
import { L, getLang } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { add, get, list, put, remove, save, type Edit } from '../../lib/store.ts'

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
/** Takes up what was left of an earlier workout, by itself or on top of the one running. It is not that routine again: a rotation does not move. */
export function pickUp(from: string, name: string, left: NonNullable<Workout['left']>) {
  const w = get('workout', from), run = list('workout').find(x => x.data.active), exercises = left.map(e => ({ ...e, name: nameOf(e.exerciseId) === '?' ? e.name : nameOf(e.exerciseId), sets: e.sets.map(s => ({ ...s, done: false })) })), edits: Edit[] = w ? [{ kind: 'workout', id: from, data: letGo(w) }] : []
  if (run && !run.data.timer) save([...edits, { kind: 'workout', id: run.id, data: { ...run.data, exercises: [...run.data.exercises, ...exercises].slice(0, 60) } }])
  else if (!run) { const now = new Date(), id = newId(), gymId = currentGym()?.id; localStorage.removeItem('ol.page'); claim(id); save([...edits, { kind: 'workout', id, data: { date: isoOf(now), start: now.toISOString(), name, active: true, exercises, ...(gymId ? { gymId } : {}) } }]) }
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
  const x = finished(w, now); if (!x) { remove('workout', id); return go('/train', true) }
  put('workout', id, heavyNow(x)); void keepPulse(id); go(`/workout/${id}?new=1`, true)
}
