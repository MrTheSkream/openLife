import { useSyncExternalStore } from 'react'
import { cue } from './cues.ts'
import { flash } from './flash.ts'
import { L } from './i18n.ts'
import { native } from './native.ts'
import { get } from './store.ts'
export { wakeSound } from './cues.ts'

// Rest timer. It is an end time, not a countdown, so it stays right when the screen sleeps.
type T = { end: number, total: number, next: string, say?: string } | null
let t: T = (() => { try { const x = JSON.parse(localStorage.getItem('ol.rest') ?? 'null'); return x && x.end > Date.now() ? x : null } catch { return null } })()
const subs = new Set<() => void>(); let ids: number[] = []
/** A rest that is over and that nobody has acted on yet: how long it really lasts is worth knowing. */
type Over = { since: number, next: string } | null
let over: Over = null
export const useOver = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => over)
export const dropOver = () => { if (over) { over = null; subs.forEach(f => f()) } }
const emit = () => { if (t) localStorage.setItem('ol.rest', JSON.stringify(t)); else localStorage.removeItem('ol.rest'); subs.forEach(f => f()) }
export const useRest = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => t)
/** A notification of the phone itself, so it comes with the screen off and no network. Ids 70 to 99 are for sessions. */
export async function phoneAlarm(id: number, at: number | null, title = '', body = '') {
  if (!native) return
  const { LocalNotifications: N } = await import('@capacitor/local-notifications')
  await N.cancel({ notifications: [{ id }] }).catch(() => {})
  if (at != null && at > Date.now() && (await N.requestPermissions()).display === 'granted') await N.schedule({ notifications: [{ id, title, body, schedule: { at: new Date(at), allowWhileIdle: true } }] }).catch(() => {})
}
// With the live notification on, the phone announces the end of the rest itself.
const notify = () => phoneAlarm(77, localStorage.getItem('ol.live') ? null : t?.end ?? null, L('Repos terminé', 'Rest is over'), t?.next || L('À toi', 'Your turn'))
const prep = () => get('profile', 'me')?.training?.prepSec ?? 10
function arm() {
  ids.forEach(clearTimeout); ids = []
  if (!t) return
  const mine = t, heard = () => t === mine && (!document.hidden || !native), at = (ms: number, f: () => void) => { if (ms > 0) ids.push(window.setTimeout(f, ms)) }
  const left = t.end - Date.now(), p = prep() * 1000
  if (p >= 5000 && t.total * 1000 > p + 3000) at(left - p, () => { if (heard()) cue('ready', mine.say ?? mine.next) })
  for (const s of [3, 2, 1]) at(left - s * 1000, () => { if (heard()) cue('count') })
  const end = () => { if (t !== mine) return; if (mine.end > Date.now() + 50) return arm(); if (heard()) { cue('go'); flash() } over = { since: mine.end, next: mine.next }; t = null; emit() }
  ids.push(window.setTimeout(end, Math.max(0, left)))
}
/** `say` is the same thing written to be spoken. */
export function startRest(sec: number, next = '', say?: string) { if (sec <= 0) return stopRest(); over = null; t = { end: Date.now() + sec * 1000, total: sec, next, ...(say ? { say } : {}) }; emit(); arm(); void notify() }
export function addRest(sec: number) { if (!t) return; t = { ...t, end: Math.max(Date.now() + 1000, t.end + sec * 1000), total: Math.max(5, t.total + sec) }; emit(); arm(); void notify() }
export function stopRest() { t = null; over = null; arm(); emit(); void notify() }
arm()
