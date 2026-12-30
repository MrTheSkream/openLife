import { readFileSync } from 'node:fs'
import type { Profile } from '@openlife/shared/schema.ts'

const files = new Map<string, Record<string, string>>()
const dict = (l: string) => { let d = files.get(l); if (!d) { try { d = JSON.parse(readFileSync(new URL(`../../shared/i18n/${l}.json`, import.meta.url), 'utf8')) as Record<string, string> } catch { d = {} } files.set(l, d) } return d }
/** A text the server writes itself, in the person's language. Values go in {0}, {1}… */
export function say(lang: Profile['lang'], fr: string, en: string, ...values: (string | number)[]): string {
  const t = !lang || lang === 'fr' ? fr : lang === 'en' ? en : dict(lang)[`${en}|${fr}`] ?? dict(lang)[en] ?? en
  return values.length ? t.replace(/\{(\d+)\}/g, (_, i) => String(values[+i] ?? '')) : t
}
export const LOCALE = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-PT' } as const
export const localeOf = (lang: Profile['lang']) => LOCALE[lang ?? 'fr']
