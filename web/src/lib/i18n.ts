import { useSyncExternalStore } from 'react'
export type Lang = 'fr' | 'en'
let lang: Lang = (localStorage.getItem('ol.lang') as Lang) || (navigator.language.startsWith('fr') ? 'fr' : 'en')
const subs = new Set<() => void>()
document.documentElement.lang = lang
/** Both languages side by side, so a text can never miss its translation. */
export const L = (fr: string, en: string) => lang === 'fr' ? fr : en
export const getLang = () => lang
export function setLang(l: Lang) { lang = l; localStorage.setItem('ol.lang', l); document.documentElement.lang = l; subs.forEach(f => f()) }
export const useLang = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => lang)

const loc = () => lang === 'fr' ? 'fr-FR' : 'en-GB'
export const fmt = (n: number, d = 0) => n.toLocaleString(loc(), { maximumFractionDigits: d, minimumFractionDigits: 0 })
export const signed = (n: number, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), d)
export const hm = (min: number) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')}`
export const clock = (sec: number) => { const s = Math.max(0, Math.round(sec)), h = Math.floor(s / 3600); return (h ? `${h}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}` : String(Math.floor(s / 60))) + `:${String(s % 60).padStart(2, '0')}` }
const at = (iso: string) => new Date(`${iso}T12:00:00`)
export const dayName = (iso: string, o: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => at(iso).toLocaleDateString(loc(), o)
export const shortDay = (iso: string) => dayName(iso, { day: 'numeric', month: 'short' })
export const timeOf = (s: string) => new Date(s).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' })
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const weekdayName = (d: number, style: 'long' | 'short' | 'narrow' = 'long') => new Date(2026, 1, 1 + d).toLocaleDateString(loc(), { weekday: style })
