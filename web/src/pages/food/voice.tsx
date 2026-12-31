import { Mic, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { L, uiLang } from '../../lib/i18n.ts'
import { buzz } from '../../lib/native.ts'
import { canListen, listen, type Ears, type Listening, type Trouble } from '../../lib/speech.ts'
import { Btn, useUi } from '../../ui/kit.tsx'

export function useEars(): Ears | null { const [e, setE] = useState<Ears | null>(null); useEffect(() => { let on = true; void canListen().then(x => { if (on) setE(x) }); return () => { on = false } }, []); return e }
const said = (t: Trouble) => ({ refused: L('Micro refusé. Autorise-le dans les réglages, ou écris au clavier.', 'Microphone refused. Allow it in the settings, or type instead.'), silence: L('Rien entendu. Réessaie en parlant un peu plus près.', 'Nothing heard. Try again a little closer.'), network: L('L’écoute demande du réseau ici. Réessaie, ou écris au clavier.', 'Listening needs a network here. Try again, or type instead.'), language: L('Ta langue n’est pas reconnue sur cet appareil. Écris au clavier.', 'Your language is not recognised on this device. Type instead.'), online: L('Ta langue n’est pas installée sur ce téléphone.', 'Your language is not installed on this phone.'), failed: L('L’écoute n’a pas marché. Réessaie, ou écris au clavier.', 'Listening did not work. Try again, or type instead.') })[t]
const AGREED = 'ol.voice'
/**
 * Speak instead of typing. `text` is what is already written, `onText` gets it with the words heard added as they come,
 * `onDone` is called once the person has finished. Nothing is drawn where nothing can listen.
 */
export function Dictate({ text, onText, onDone, now, sm, table, train }: { table?: boolean, /** a workout: each go starts a line */ train?: boolean, text: string, onText: (t: string) => void, onDone?: ((t: string) => void) | undefined, now?: boolean, sm?: boolean }) {
  const ears = useEars(), { ask } = useUi(), [on, setOn] = useState(false), [err, setErr] = useState<Trouble | null>(null), run = useRef<Listening | null>(null), begun = useRef(false), cb = useRef({ onText, onDone }), busy = useRef(false)
  cb.current = { onText, onDone }
  useEffect(() => () => run.current?.cancel(), [])
  /** Said plainly once, before the first word: where the voice goes. */
  const agree = async (online: boolean) => {
    if (!ears || (ears.onDevice && !online) || localStorage.getItem(AGREED)) return true
    const ok = await ask({ title: train ? L('Dire ta séance ?', 'Say your workout?') : L('Dire ton repas ?', 'Say your meal?'), text: ears.how === 'phone' ? L('Ce téléphone ne sait pas tout reconnaître seul : ta voix peut être envoyée à son service de reconnaissance vocale, en général celui de Google. openLife ne reçoit que le texte.', 'This phone cannot recognise everything by itself: your voice may be sent to its speech service, usually Google’s. openLife only receives the text.') : L('Ton navigateur peut envoyer ta voix au service de son fabricant (Google, Apple ou Microsoft) pour la changer en texte. openLife ne reçoit que le texte.', 'Your browser may send your voice to its maker’s service (Google, Apple or Microsoft) to turn it into text. openLife only receives the text.'), ok: L('J’ai compris, écouter', 'I understand, listen') })
    if (ok) localStorage.setItem(AGREED, '1')
    return ok
  }
  const start = async (online = !ears?.onDevice) => {
    if (busy.current) return
    busy.current = true; setErr(null)
    try {
      if (!await agree(online)) return
      const before = text.trim(); let all = before; setOn(true); buzz()
      run.current = await listen({ online, table: table || train, heard: t => { all = before ? train ? `${before}\n${t}` : `${before}${/[,.;]$/.test(before) ? '' : ','} ${t}` : t; cb.current.onText(all) }, done: t => { run.current = null; setOn(false); if (t === 'online') void agree(true).then(ok => { if (ok) void start(true) }); else if (t) setErr(t); else if (all !== before) cb.current.onDone?.(all) } })
    } finally { busy.current = false }
  }
  useEffect(() => { if (now && ears && !begun.current) { begun.current = true; void start() } }, [now, ears])
  if (!ears) return null
  return <>{train && !/^(fr|en)$/.test(uiLang()) && <p className="small soft">{L('Dis la séance en anglais : c’est la langue lue ici avec le français.', 'Say the workout in English: with French, it is the language read here.')}</p>}{table && !/^(fr|en)$/.test(uiLang()) && <p className="small soft">{L('La table des aliments parle français et anglais : dis les aliments en anglais.', 'The food table speaks French and English: say the foods in English.')}</p>}<Btn sm={!!sm} k={on ? 'p' : 't'} aria-pressed={on} onClick={() => on ? run.current?.stop() : void start()}>{on ? <><Square size={16} fill="currentColor" className="hears" />{L('J’écoute, touche pour finir', 'Listening, tap to finish')}</> : <><Mic size={18} />{text.trim() ? L('Ajouter en parlant', 'Add by speaking') : L('Parler', 'Speak')}</>}</Btn>{err && <p className="err" role="alert">{said(err)}</p>}</>
}
