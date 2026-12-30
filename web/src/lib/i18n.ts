import { useSyncExternalStore } from 'react'
/** French and English are written in the code. The others are laid over them from shared/i18n/<lang>.json. */
export type Lang = 'fr' | 'en' | 'de' | 'es' | 'it' | 'pt'
export const LANGS: [Lang, string, string][] = [['fr', 'Français', 'fr-FR'], ['en', 'English', 'en-GB'], ['de', 'Deutsch', 'de-DE'], ['es', 'Español', 'es-ES'], ['it', 'Italiano', 'it-IT'], ['pt', 'Português', 'pt-PT']]
type Dict = Record<string, string>
const FILES: Partial<Record<Lang, () => Promise<{ default: Dict }>>> = { de: () => import('../../../shared/i18n/de.json'), es: () => import('../../../shared/i18n/es.json'), it: () => import('../../../shared/i18n/it.json'), pt: () => import('../../../shared/i18n/pt.json') }
const known = (l: string | null | undefined): Lang | null => LANGS.find(([k]) => k === l)?.[0] ?? null
let lang: Lang = known(localStorage.getItem('ol.lang')) ?? known(navigator.language.slice(0, 2)) ?? 'en'
const subs = new Set<() => void>()
document.documentElement.lang = lang
const load = async (l: Lang) => { const f = FILES[l]; try { return f ? (await f()).default : null } catch { return null } }
// Every module that shows a text waits here, so even a text read while loading is in the right language.
let dict: Dict | null = await load(lang)
/**
 * Both languages side by side, so a text can never miss its translation.
 * The build adds the last three arguments when a text holds values: the pattern in English, in French, and the values.
 */
export const L = (fr: string, en: string, ...[pattern, frPattern, values]: [] | [string, string, unknown[]]): string => {
  if (lang === 'fr') return fr
  if (!dict) return en
  const k = pattern ?? en, t = dict[`${k}|${frPattern ?? fr}`] ?? dict[k]
  if (t && values) {
    // "{0} Satz || {0} Sätze": one, then several, told apart by the first value.
    const [one, many] = t.split(' || ')
    return (many === undefined || String(values[0]) === '1' ? one! : many).replace(/\{(\d+)\}/g, (_, i) => String(values[+i]))
  }
  return t ?? en
}
/** Language of data that only exists in French and English, such as the food table. */
export const getLang = (): 'fr' | 'en' => lang === 'fr' ? 'fr' : 'en'
export const uiLang = () => lang
export async function setLang(l: Lang) { dict = await load(l); lang = l; localStorage.setItem('ol.lang', l); document.documentElement.lang = l; subs.forEach(f => f()) }
export const useLang = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => lang)

export const locale = () => LANGS.find(([k]) => k === lang)![2]
/** The decimal sign people type and read in this language. */
export const comma = () => (1.5).toLocaleString(locale()).charAt(1)
export const fmt = (n: number, d = 0) => n.toLocaleString(locale(), { maximumFractionDigits: d, minimumFractionDigits: 0 })
export const signed = (n: number, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), d)
export const hm = (min: number) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')}`
export const clock = (sec: number) => { const s = Math.max(0, Math.round(sec)), h = Math.floor(s / 3600); return (h ? `${h}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}` : String(Math.floor(s / 60))) + `:${String(s % 60).padStart(2, '0')}` }
const at = (iso: string) => new Date(`${iso}T12:00:00`)
export const dayName = (iso: string, o: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => at(iso).toLocaleDateString(locale(), o)
export const shortDay = (iso: string) => dayName(iso, { day: 'numeric', month: 'short' })
export const timeOf = (s: string) => new Date(s).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const weekdayName = (d: number, style: 'long' | 'short' | 'narrow' = 'long') => new Date(2026, 1, 1 + d).toLocaleDateString(locale(), { weekday: style })
