import { L, LANGS, uiLang } from './i18n.ts'
import { buzz } from './native.ts'
import { get } from './store.ts'

// Sounds and spoken cues. Each moment can be silenced on its own; the voice is off until someone turns it on.
export const MOMENTS = ['ready', 'count', 'go', 'next', 'half', 'stop', 'record', 'end'] as const
export type Moment = typeof MOMENTS[number]
export const VOICES = ['off', 'calm', 'coach', 'short'] as const
export type Voice = typeof VOICES[number]
export const momentName = (m: Moment) => ({ ready: L('Préparation avant la fin du repos', 'Get ready before the rest ends'), count: L('Compte à rebours 3, 2, 1', 'Countdown 3, 2, 1'), go: L('À toi', 'Your turn'), next: L('Annonce de la suite', 'What comes next'), half: L('Moitié d’un maintien', 'Halfway through a hold'), stop: L('Fin d’un maintien ou d’un effort', 'End of a hold or an effort'), record: L('Record', 'Record'), end: L('Fin de séance', 'End of the workout') })[m]
export const voiceName = (v: Voice) => ({ off: L('Aucune', 'None'), calm: L('Calme', 'Calm'), coach: 'Coach', short: L('Bref', 'Short') })[v]
/** What each style says. `x` is what comes next, when there is something to say about it. */
function words(m: Moment, v: Voice, x: string): string {
  const calm = v === 'calm', coach = v === 'coach'
  switch (m) {
    case 'ready': return coach ? L(`Allez, on se place ! ${x}`, `Come on, get set! ${x}`) : calm ? L(`Prépare-toi tranquillement. ${x}`, `Get ready, no rush. ${x}`) : L('Prêt ?', 'Ready?')
    case 'go': return coach ? L('C’est à toi, donne tout !', 'Your turn, give it all!') : calm ? L('À toi.', 'Your turn.') : 'Go'
    case 'next': return coach ? L(`Ensuite, ${x}`, `Next, ${x}`) : x
    case 'half': return coach ? L('La moitié, tiens bon !', 'Halfway, hold on!') : L('Moitié', 'Halfway')
    case 'stop': return coach ? L('Relâche, bien joué !', 'Let go, well done!') : calm ? L('Relâche.', 'Let go.') : 'Stop'
    case 'record': return coach ? L(`Record battu ! ${x}. Énorme !`, `New record! ${x}. Huge!`) : calm ? L(`Bravo, nouveau record. ${x}`, `Well done, a new record. ${x}`) : L('Record', 'Record')
    case 'end': return coach ? L('Séance bouclée, beau travail !', 'Workout done, great work!') : calm ? L('C’est fini. Bon repos.', 'All done. Rest well.') : L('Terminé', 'Done')
    default: return x
  }
}
let audio: AudioContext | null = null
/** Call from a tap: browsers only allow sound after one. */
export const wakeSound = () => { try { audio ??= new AudioContext(); void audio.resume() } catch { /* no sound */ } }
export const canSpeak = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'
function tones(l: [hz: number, at: number, len?: number][], loud = 0.3) {
  if (!audio) return
  for (const [hz, t, len = 0.17] of l) { const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t; o.frequency.value = hz; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + len + 0.02) }
}
const TONES: Record<Moment, [number, number, number?][]> = { ready: [[520, 0], [520, 0.22]], count: [[700, 0, 0.09]], go: [[660, 0], [660, 0.2], [990, 0.4, 0.3]], next: [[590, 0]], half: [[590, 0], [740, 0.16]], stop: [[880, 0], [660, 0.16, 0.3]], record: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36, 0.5]], end: [[784, 0], [659, 0.18], [523, 0.36, 0.4]] }
export function speak(text: string, style: Voice) {
  if (!canSpeak() || !text || style === 'off') return
  const u = new SpeechSynthesisUtterance(text), lang = uiLang()
  u.lang = LANGS.find(([k]) => k === lang)![2]; u.rate = style === 'coach' ? 1.12 : style === 'calm' ? 0.92 : 1; u.pitch = style === 'coach' ? 1.1 : style === 'calm' ? 0.95 : 1
  const v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().startsWith(lang)); if (v) u.voice = v
  speechSynthesis.cancel(); speechSynthesis.speak(u)
}
/** One moment of a session: buzz, sound and voice as set. `x` is what comes next. */
export function cue(m: Moment, x = '') {
  const t = get('profile', 'me')?.training
  if (t?.mute?.includes(m)) return
  if (m === 'go') buzz([180, 90, 180, 90, 260]); else if (m === 'record') buzz([60, 40, 60, 40, 200]); else if (m !== 'count') buzz([90, 60, 90])
  if (t?.sound !== false) tones(TONES[m])
  if (m !== 'count') speak(words(m, t?.voice ?? 'off', x).trim(), t?.voice ?? 'off')
}
