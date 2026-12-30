import { useSyncExternalStore } from 'react'
const read = () => location.hash.replace(/^#/, '') || '/'
const sub = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }
export type Route = { path: string, parts: string[], q: URLSearchParams }
export function parse(h: string): Route { const [p = '/', q = ''] = h.split('?'); return { path: p, parts: p.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(q) } }
export const useRoute = () => parse(useSyncExternalStore(sub, read))
// Pages walked through since the app opened, so that Back never leaves it.
const trail = [read()]
addEventListener('hashchange', () => { const h = read(); if (trail.at(-2) === h) trail.pop(); else if (swap) trail[trail.length - 1] = h; else if (trail.at(-1) !== h) trail.push(h); swap = false })
let swap = false
export const go = (to: string, replace = false) => { if (read() === to) return; if (replace) { swap = true; location.replace(`#${to}`) } else location.hash = to }
/** To the page before; a page opened directly goes to its parent. */
export const back = (parent = '/') => { if (trail.length > 1) history.back(); else go(parent, true) }
/** After saving or deleting: to the parent, never back into the form. */
export const leave = (parent: string) => { if (trail.at(-2)?.split('?')[0] === parent) history.back(); else go(parent, true) }
