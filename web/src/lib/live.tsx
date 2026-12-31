import { useEffect, useRef } from 'react'
import { applyDone, stepsOf, type Live } from '@openlife/shared/live.ts'
import type { DoneSet, Workout } from '@openlife/shared/schema.ts'
import { glanceOf, type Glance } from '@openlife/shared/glance.ts'
import { useBody, useExercises, useProfile, useSource } from './derive.ts'
import { L, clock, uiLang } from './i18n.ts'
import { native } from './native.ts'
import { Phone, onPhone } from './phone.ts'
import { go } from './router.ts'
import { get, list, put, save, useList } from './store.ts'
import { addRest, startRest, stopRest, useRest } from './timer.ts'
import { U, Ux } from './units.ts'

const setText = (s: DoneSet, e: { exerciseId: string }) => { const u = Ux(e.exerciseId); return [s.distanceM ? U.km.s(s.distanceM, 2) : '', s.sec != null ? (s.sec >= 120 ? clock(s.sec) : `${s.sec} s`) : '', s.reps != null ? (s.kg ? `${s.reps} × ${u.kg.s(s.kg, 2)}` : `${s.reps} ${L('reps', 'reps')}`) : s.kg ? u.kg.s(s.kg, 2) : ''].filter(Boolean).join(' · ') }
/** Ticks what was done on the lock screen or on the watch, in the order it happened. Each event is applied once, then forgotten by the phone. */
async function drain(nameOf: (id: string, saved?: string) => string) {
  const r = await onPhone(() => Phone.events()); if (!r?.events.length) return
  for (const ev of [...r.events].sort((a, b) => a.at - b.at)) {
    const rec = list('workout').find(w => w.id === ev.workout), now = Date.now()
    if (ev.type === 'done' && rec) {
      const w = applyDone(rec.data, ev); if (!w) continue
      put('workout', rec.id, w); if (!w.active) continue
      const pace = get('profile', 'me')?.training, next = stepsOf(w, { title: e => nameOf(e.exerciseId, e.name), sub: setText }, pace)[0], was = stepsOf(rec.data, { title: () => '', sub: () => '' }, pace).find(s => s.k === ev.k), left = ev.at + (was?.rest ?? 0) * 1000 - now
      if (left > 1000 && next) startRest(Math.round(left / 1000), `${next.title}, ${next.sub}`); else stopRest()
    } else if (ev.type === 'skip' && now - ev.at < 600000) stopRest()
    else if (ev.type === 'add' && now - ev.at < 600000) addRest(ev.sec ?? 15)
  }
  await onPhone(() => Phone.ack({ ids: r.events.map(e => e.id) }))
}
/** Watches the running workout and the rest timer, and keeps the notification and the watch in step with them. */
function LiveBridge() {
  const rec = useList('workout').find(w => w.data.active), rest = useRest(), prefs = useList('exercisePref'), training = useProfile().training, { nameOf } = useExercises(), name = useRef(nameOf); name.current = nameOf
  useEffect(() => {
    let off: (() => void)[] = []; const run = () => void drain(name.current), route = () => void onPhone(() => Phone.takeRoute()).then(r => { if (r?.route) go(r.route) })
    run(); route(); void Phone.addListener('live', run).then(h => off.push(() => void h.remove())); void Phone.addListener('route', route).then(h => off.push(() => void h.remove()))
    const vis = () => { if (!document.hidden) run() }; document.addEventListener('visibilitychange', vis); off.push(() => document.removeEventListener('visibilitychange', vis))
    void onPhone(() => Phone.language({ lang: uiLang() }))
    return () => off.forEach(f => f())
  }, [])
  useEffect(() => {
    const t = setTimeout(() => void (async () => {
      await drain(name.current); const w: Workout | undefined = rec && get('workout', rec.id)
      if (!rec || !w?.active) { localStorage.removeItem('ol.live'); await onPhone(() => Phone.liveClear()); return }
      const sets = w.exercises.flatMap(e => e.sets), state: Live = { id: rec.id, name: w.name, start: Date.parse(w.start ?? new Date().toISOString()) + (w.pausedSec ?? 0) * 1000, paused: w.pausedAt ? Date.parse(w.pausedAt) : 0, ...(w.locker ? { locker: w.locker } : {}), done: sets.filter(s => s.done).length, total: sets.length, steps: stepsOf(w, { title: e => name.current(e.exerciseId, e.name), sub: setText }, training), restEnd: rest?.end ?? 0, restTotal: rest?.total ?? 0 }
      const r = await onPhone(() => Phone.live({ state: JSON.stringify(state) })); if (r?.shown) localStorage.setItem('ol.live', '1'); else localStorage.removeItem('ol.live')
    })(), 150)
    return () => clearTimeout(t)
  }, [rec, rest, prefs, training])
  return null
}
/** The home screen widget shows the same numbers as the day page. */
function GlanceBridge() {
  const s = useSource(), b = useBody(s), health = useList('health'), water = useList('water'), activity = useList('activity'), pauses = useList('pause'), routines = useList('routine'), last = useRef('')
  useEffect(() => {
    const t = setTimeout(() => { const g: Glance = glanceOf(s, { routineName: id => get('routine', id)?.name, health, water, activity, pauses: pauses.map(x => x.data), body: b }), k = JSON.stringify(g); if (k !== last.current) { last.current = k; void onPhone(() => Phone.glance(g)) } }, 800)
    return () => clearTimeout(t)
  }, [s, b, health, water, activity, pauses, routines])
  // Glasses added from the home screen: the phone sends them by itself, this only makes them show at once. The id is the same, so none counts twice.
  useEffect(() => {
    const f = () => { void onPhone(() => Phone.waterTaken()).then(r => { if (!r?.list.length) return; const fresh = r.list.filter(x => x.gone ? get('water', x.id) : !get('water', x.id)); if (fresh.length) save(fresh.map(x => ({ kind: 'water' as const, id: x.id, ...(x.gone ? {} : { data: { date: x.date, ml: x.ml, time: x.time } }) }))); void Phone.waterFiled({ keys: r.list.map(x => x.key) }) }) }
    let off = () => {}, gone = false; f(); document.addEventListener('visibilitychange', f); void Phone.addListener('water', f).then(h => { if (gone) void h.remove(); else off = () => void h.remove() }); return () => { gone = true; off(); document.removeEventListener('visibilitychange', f) }
  }, [])
  return null
}
export const PhoneBridge = () => native ? <><LiveBridge /><GlanceBridge /></> : null
