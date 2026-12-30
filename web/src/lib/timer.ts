import { useSyncExternalStore } from 'react'
import { L } from './i18n.ts'
import { buzz, native } from './native.ts'

// Rest timer. It is an end time, not a countdown, so it stays right when the screen sleeps.
type T = { end: number, total: number, next: string } | null
let t: T = (() => { try { const x = JSON.parse(localStorage.getItem('ol.rest') ?? 'null'); return x && x.end > Date.now() ? x : null } catch { return null } })()
const subs = new Set<() => void>(); let id = 0, audio: AudioContext | null = null
const emit = () => { if (t) localStorage.setItem('ol.rest', JSON.stringify(t)); else localStorage.removeItem('ol.rest'); subs.forEach(f => f()) }
export const useRest = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => t)
/** Call from a tap: browsers only allow sound after one. */
export const wakeSound = () => { try { audio ??= new AudioContext(); void audio.resume() } catch { /* no sound */ } }
function beep() {
  buzz([180, 90, 180, 90, 260])
  if (!audio) return
  for (const [i, f] of [660, 660, 990].entries()) { const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * 0.2; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.3, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + 0.18) }
}
async function notify(on: boolean) {
  if (!native) return
  const { LocalNotifications: N } = await import('@capacitor/local-notifications')
  await N.cancel({ notifications: [{ id: 77 }] }).catch(() => {})
  if (on && t && (await N.requestPermissions()).display === 'granted') await N.schedule({ notifications: [{ id: 77, title: L('Repos terminé', 'Rest is over'), body: t.next || L('À toi', 'Your turn'), schedule: { at: new Date(t.end), allowWhileIdle: true } }] }).catch(() => {})
}
const arm = () => { clearTimeout(id); if (t) id = window.setTimeout(() => { if (t && t.end <= Date.now() + 50) { if (!document.hidden || !native) beep(); t = null; emit() } else arm() }, Math.max(0, t.end - Date.now())) }
export function startRest(sec: number, next = '') { if (sec <= 0) return stopRest(); t = { end: Date.now() + sec * 1000, total: sec, next }; emit(); arm(); void notify(true) }
export function addRest(sec: number) { if (!t) return; t = { ...t, end: Math.max(Date.now() + 1000, t.end + sec * 1000), total: Math.max(5, t.total + sec) }; emit(); arm(); void notify(true) }
export function stopRest() { t = null; clearTimeout(id); emit(); void notify(false) }
arm()
