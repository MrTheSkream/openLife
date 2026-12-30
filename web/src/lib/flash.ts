import { get } from './store.ts'

// The screen as a signal, for a loud gym or a phone on silent. Flashing lights can trigger seizures: never more than
// three flashes, under two a second, and no red (WCAG 2.3.1 allows three a second). With reduced motion, one steady colour.
export const FLASHES = 3, EVERY = 600, STEADY = 1600
let last = 0
export function flash(force = false) {
  if (!force && (!get('profile', 'me')?.training?.flash || document.hidden)) return
  // Two signals in a row, such as a stop and a go, are one.
  const now = Date.now(); if (now - last < FLASHES * EVERY + 400) return
  last = now
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, el = document.createElement('div')
  el.className = still ? 'flash still' : 'flash'; el.setAttribute('aria-hidden', 'true'); document.body.append(el)
  setTimeout(() => el.remove(), still ? STEADY : FLASHES * EVERY)
}
