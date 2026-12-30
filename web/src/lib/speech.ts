import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { getLang, locale } from './i18n.ts'
import { native } from './native.ts'

// Two ways to listen: Android's own recogniser in the app, whose web view has none, and SpeechRecognition in browsers that offer it.
type Said = { text: string, final: boolean }
type Plugin = {
  status(): Promise<{ available: boolean, onDevice: boolean }>, start(o: { lang: string, online: boolean }): Promise<void>, stop(): Promise<void>, cancel(): Promise<void>,
  addListener(e: 'said', f: (s: Said) => void): Promise<PluginListenerHandle>, addListener(e: 'ended', f: (s: { code?: string }) => void): Promise<PluginListenerHandle>,
}
const Voice = registerPlugin<Plugin>('OpenLifeVoice')
type Browser = { lang: string, interimResults: boolean, continuous: boolean, onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void, onerror: (e: { error: string }) => void, onend: () => void, start(): void, stop(): void, abort(): void }
const maker = (): (new () => Browser) | undefined => { const w = window as unknown as Record<string, new () => Browser>; return w.SpeechRecognition ?? w.webkitSpeechRecognition }

export type Ears = { how: 'phone' | 'browser', /** the voice stays on this device */ onDevice: boolean }
let ears: Promise<Ears | null> | null = null
/** How this device can listen, or null when nothing here can. */
export const canListen = () => ears ??= native ? Voice.status().then(s => s.available ? { how: 'phone', onDevice: s.onDevice } : null, () => null) : Promise.resolve(maker() && isSecureContext ? { how: 'browser', onDevice: false } : null)

export type Trouble = 'refused' | 'silence' | 'network' | 'language' | 'online' | 'failed'
export type Listening = { stop: () => void, cancel: () => void }
/** `heard` gets everything said since the start, again and again. `done` comes once, with what went wrong if something did. */
export async function listen(o: { online: boolean, /** the words are looked up in the food table, which only knows French and English */ table?: boolean | undefined, heard: (text: string) => void, done: (t: Trouble | null) => void }): Promise<Listening> {
  let over = false, any = false; const lang = o.table && !/^(fr|en)/.test(locale()) ? getLang() === 'fr' ? 'fr-FR' : 'en-GB' : locale()
  const end = (t: Trouble | null) => { if (over) return; over = true; o.done(any && t !== 'refused' ? null : t) }, hear = (t: string) => { if (over || !t.trim()) return; any = true; o.heard(t.trim()) }
  if (native) {
    const h = await Promise.all([Voice.addListener('said', s => hear(s.text)), Voice.addListener('ended', s => { h.forEach(x => void x.remove()); end((s.code as Trouble | undefined) ?? (any ? null : 'silence')) })]), off = () => h.forEach(x => void x.remove())
    try { await Voice.start({ lang, online: o.online }) } catch (e) { off(); end(((e as { code?: string }).code as Trouble) ?? 'failed') }
    return { stop: () => void Voice.stop().catch(() => {}), cancel: () => { over = true; off(); void Voice.cancel().catch(() => {}) } }
  }
  const r = new (maker()!)(); r.lang = lang; r.interimResults = true
  // Chrome on Android says everything twice when it keeps listening; there it stops at the first pause.
  r.continuous = !/Android/.test(navigator.userAgent)
  let quiet = 0; const pause = () => { clearTimeout(quiet); quiet = window.setTimeout(() => r.stop(), 3500) }
  r.onresult = e => { hear(Array.from(e.results, x => x[0]!.transcript.trim()).join(' ')); if (r.continuous) pause() }
  r.onerror = e => { if (e.error !== 'aborted') end(e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture' ? 'refused' : e.error === 'no-speech' ? 'silence' : e.error === 'network' ? 'network' : e.error === 'language-not-supported' ? 'language' : 'failed') }
  r.onend = () => { clearTimeout(quiet); end(any ? null : 'silence') }
  try { r.start() } catch { end('failed') }
  return { stop: () => r.stop(), cancel: () => { over = true; clearTimeout(quiet); r.abort() } }
}
