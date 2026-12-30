import { Camera, ClipboardPaste, Copy, Settings } from 'lucide-react'
import { useRef, useState } from 'react'
import { chatPrompt, readAnswer, type AnswerItem } from '@openlife/shared/answers.ts'
import { scale } from '@openlife/shared/nutrition.ts'
import type { Nutrients } from '@openlife/shared/schema.ts'
import { aiError, useAi, type AiStatus } from '../../lib/ai.ts'
import { api, getSession } from '../../lib/api.ts'
import { L, fmt, getLang } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'
import { shrink, type Shot } from '../../lib/image.ts'
import { go } from '../../lib/router.ts'
import { Btn, Field, Input, Num, Sheet, useUi } from '../../ui/kit.tsx'
import { UNum } from '../../ui/units.tsx'
import type { Entry } from './common.tsx'
import { Dictate } from './voice.tsx'

type Wire = { kcal: number | null, protein: number | null, carbs: number | null, fat: number | null, fiber: number | null, sugar: number | null, satFat: number | null, salt: number | null, caffeineMg?: number | null, alcohol?: number | null }
const nutrientsOf = ({ kcal, ...r }: Wire): Nutrients => Object.fromEntries(Object.entries({ energy: kcal, protein: r.protein, carbs: r.carbs, fat: r.fat, fiber: r.fiber, sugar: r.sugar, satFat: r.satFat, salt: r.salt, caffeineMg: r.caffeineMg, alcohol: r.alcohol }).filter(([, v]) => v != null)) as Nutrients

/** Without a provider, says what to do instead of failing. */
export function NoAi({ s, onPaste }: { s: AiStatus & { on: false }, onPaste?: (() => void) | undefined }) {
  const me = getSession(), admin = !!me && 'user' in me && me.user.admin
  return <div className="stack"><p className="b">{s.why === 'offline' ? L('Le serveur ne répond pas.', 'The server does not answer.') : s.why === 'local' ? L('La lecture de photos demande un serveur openLife.', 'Reading photos needs an openLife server.') : L('La lecture de photos n’est pas activée sur ce serveur.', 'Reading photos is not turned on for this server.')}</p>
    {s.why === 'off' && <p className="soft">{admin ? L('Choisis un fournisseur d’IA : un service en ligne avec ta clé, ou un modèle qui tourne chez toi.', 'Pick an AI provider: an online service with your key, or a model running at home.') : L('La personne qui gère le serveur peut l’activer dans Réglages, Intelligence artificielle.', 'The person running the server can turn it on in Settings, Artificial intelligence.')}</p>}
    {s.why === 'off' && admin && <Btn k="p" onClick={() => go('/ai')}><Settings size={18} />{L('Régler l’IA', 'Set up the AI')}</Btn>}
    {onPaste && <><p className="soft">{L('En attendant, envoie ta photo dans l’IA de ton choix et colle sa réponse ici.', 'Meanwhile, send your photo to the AI you like and paste its answer here.')}</p><Btn onClick={onPaste}><ClipboardPaste size={18} />{L('Coller une réponse', 'Paste an answer')}</Btn></>}</div>
}
/** Says in plain words where the photo goes, before anything is sent. */
export const WhereItGoes = ({ s }: { s: AiStatus & { on: true } }) => <p className="small soft">{s.local ? L(`La photo est lue par ${s.model} sur ${s.host}, dans le réseau de ton serveur. Elle ne va pas sur Internet et openLife ne la garde pas.`, `The photo is read by ${s.model} on ${s.host}, inside your server’s network. It does not go on the internet and openLife does not keep it.`) : L(`La photo et ta note partent chez ${s.host} (modèle ${s.model}), choisi par la personne qui gère ton serveur. openLife ne garde pas la photo ; ce service suit ses propres règles.`, `The photo and your note are sent to ${s.host} (model ${s.model}), chosen by the person running your server. openLife does not keep the photo; that service follows its own rules.`)}</p>

function Picker({ shot, onShot }: { shot: Shot | null, onShot: (s: Shot) => void }) {
  const input = useRef<HTMLInputElement>(null), { toast } = useUi()
  return <><input ref={input} type="file" accept="image/*" hidden aria-label={L('Photo', 'Photo')} onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { onShot(await shrink(f)) } catch { toast(L('Cette image ne s’ouvre pas', 'This picture cannot be opened')) } }} />{shot && <img src={shot.url} alt={L('Ta photo', 'Your photo')} style={{ width: '100%', maxHeight: '40dvh', objectFit: 'contain', borderRadius: '1rem', background: 'var(--bg)' }} />}<Btn {...(shot ? {} : { k: 'p' as const })} onClick={() => input.current?.click()}><Camera size={18} />{shot ? L('Changer de photo', 'Change the photo') : L('Prendre ou choisir une photo', 'Take or choose a photo')}</Btn></>
}
export function PhotoMeal({ onItems, onPaste, onClose }: { onItems: (e: Entry[]) => void, onPaste: () => void, onClose: () => void }) {
  const s = useAi(), [shot, setShot] = useState<Shot | null>(null), [note, setNote] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [r, setR] = useState<{ items: AnswerItem[], unsure: string | null } | null>(null)
  const ask = async () => {
    setBusy(true); setErr('')
    try { const a = await api<{ items: ({ name: string, grams: number | null } & Wire)[], unsure: string | null }>('/api/ai/meal', { ...(shot ? { image: { media: shot.media, data: shot.data } } : {}), note, lang: getLang() }), items = a.items.filter(i => i.name.trim()).map(i => ({ name: i.name.trim().slice(0, 200), nutrients: nutrientsOf(i), ...(i.grams ? { grams: Math.round(i.grams) } : {}) })); if (items.length) setR({ items, unsure: a.unsure }); else setErr(L('Aucun aliment reconnu. Essaie une photo plus proche, ou décris le repas.', 'No food recognised. Try a closer photo, or describe the meal.')) } catch (e) { setErr(aiError(e)) }
    setBusy(false)
  }
  if (r) return <ReviewItems items={r.items} note={r.unsure ?? undefined} onAdd={onItems} onClose={onClose} />
  return <Sheet title={L('Photo du repas', 'Meal photo')} onClose={onClose}>{!s ? <p className="soft">…</p> : !s.on ? <NoAi s={s} onPaste={onPaste} /> : <><Picker shot={shot} onShot={setShot} /><Field label={L('Une précision ? (facultatif)', 'Anything to add? (optional)')}><textarea className="in" value={note} maxLength={1500} placeholder={L('Cuit à l’huile d’olive, 200 g de riz…', 'Cooked in olive oil, 200 g of rice…')} onChange={e => setNote(e.target.value)} /></Field><Dictate sm text={note} onText={x => setNote(x.slice(0, 1500))} /><WhereItGoes s={s} />{err && <p className="err" role="alert">{err}</p>}<Btn k="p" wide disabled={busy || (!shot && !note.trim())} onClick={() => void ask()}>{busy ? L('Lecture en cours…', 'Reading…') : L('Estimer', 'Estimate')}</Btn></>}</Sheet>
}
export type Label = { name: string | null, brand: string | null, liquid: boolean, per: '100' | 'serving', servingG: number | null, values: Nutrients }
export function LabelPhoto({ onLabel, onClose }: { onLabel: (l: Label) => void, onClose: () => void }) {
  const s = useAi(), [shot, setShot] = useState<Shot | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState(''), { toast } = useUi()
  const ask = async () => { setBusy(true); setErr(''); try { const l = await api<Label & Wire & { readable: boolean }>('/api/ai/label', { image: { media: shot!.media, data: shot!.data } }); if (!l.readable || l.kcal == null) setErr(L('Tableau illisible. Approche-toi, bien à plat et sans reflet.', 'The table cannot be read. Move closer, flat and without glare.')); else { toast(L('Vérifie chaque valeur avec l’étiquette', 'Check every value against the label')); onLabel({ name: l.name, brand: l.brand, liquid: l.liquid, per: l.per, servingG: l.servingG, values: nutrientsOf(l) }); return } } catch (e) { setErr(aiError(e)) } setBusy(false) }
  return <Sheet title={L('Photo de l’étiquette', 'Label photo')} onClose={onClose}>{!s ? <p className="soft">…</p> : !s.on ? <><NoAi s={s} /><Btn onClick={onClose}>{L('Taper les valeurs', 'Type the values')}</Btn></> : <><p>{L('Cadre le tableau des valeurs nutritionnelles.', 'Frame the nutrition table.')}</p><Picker shot={shot} onShot={setShot} /><WhereItGoes s={s} />{err && <p className="err" role="alert">{err}</p>}<Btn k="p" wide disabled={busy || !shot} onClick={() => void ask()}>{busy ? L('Lecture en cours…', 'Reading…') : L('Lire l’étiquette', 'Read the label')}</Btn></>}</Sheet>
}
/** For any AI chat, with no provider needed: a question to copy, an answer to paste. */
export function PasteAnswer({ onItems, onClose }: { onItems: (e: Entry[]) => void, onClose: () => void }) {
  const [text, setText] = useState(''), [items, setItems] = useState<AnswerItem[] | null>(null), [none, setNone] = useState(false), { toast } = useUi()
  if (items) return <ReviewItems items={items} onAdd={onItems} onClose={onClose} />
  return <Sheet title={L('Réponse d’une IA', 'An AI’s answer')} onClose={onClose}>
    <p>{L('1. Copie la question et envoie-la avec ta photo, ou une description, dans l’IA que tu utilises déjà.', '1. Copy the question and send it with your photo, or a description, to the AI you already use.')}</p>
    <Btn k="t" onClick={() => void navigator.clipboard.writeText(chatPrompt(getLang())).then(() => toast(L('Question copiée', 'Question copied')), () => toast(L('Copie refusée par le navigateur', 'The browser refused to copy')))}><Copy size={18} />{L('Copier la question', 'Copy the question')}</Btn>
    <Field label={L('2. Colle sa réponse ici', '2. Paste its answer here')} hint={L('Phrases, tableau, CSV ou JSON : tout est lu sur ton appareil, rien n’est envoyé.', 'Sentences, table, CSV or JSON: it is all read on your device, nothing is sent.')}><textarea className="in" style={{ minHeight: '9rem' }} value={text} placeholder={L('Poulet grillé, 150 g, 248 kcal, 46 g protéines…', 'Grilled chicken, 150 g, 248 kcal, 46 g protein…')} onChange={e => { setText(e.target.value); setNone(false) }} /></Field>
    {none && <p className="err" role="alert">{L('Aucun aliment avec des calories dans ce texte. Colle la réponse entière.', 'No food with calories in this text. Paste the whole answer.')}</p>}
    <Btn k="p" wide disabled={!text.trim()} onClick={() => { const l = readAnswer(text); if (l.length) setItems(l); else setNone(true) }}>{L('Lire la réponse', 'Read the answer')}</Btn></Sheet>
}
/** Estimates never go straight to the diary: each line can be changed or left out first. */
export function ReviewItems({ items, note, onAdd, onClose }: { items: AnswerItem[], note?: string | undefined, onAdd: (e: Entry[]) => void, onClose: () => void }) {
  const [l, setL] = useState(items.map(i => ({ ...i, on: true }))), set = (i: number, c: Partial<typeof l[number]>) => setL(x => x.map((y, k) => k === i ? { ...y, ...c } : y)), on = l.filter(x => x.on && x.name.trim() && x.nutrients.energy != null), kcal = on.reduce((a, x) => a + (x.nutrients.energy ?? 0), 0)
  return <Sheet title={L('Vérifie l’estimation', 'Check the estimate')} onClose={onClose}>
    <p className="soft">{L('Rien n’est encore noté. Corrige les quantités : les valeurs suivent.', 'Nothing is logged yet. Correct the amounts: the values follow.')}</p>{note && <p>{L('Le plus incertain', 'Least certain')} : {note}</p>}
    {l.map((x, i) => <section key={i} className="card stack" style={{ gap: '.5rem', background: 'var(--bg)', boxShadow: 'none', opacity: x.on ? 1 : .55 }} aria-label={x.name}>
      <div className="row"><input type="checkbox" checked={x.on} aria-label={`${L('Garder', 'Keep')} ${x.name}`} onChange={e => set(i, { on: e.target.checked })} style={{ width: '1.4rem', height: '1.4rem', accentColor: 'var(--act)', flex: 'none' }} /><Input className="grow" value={x.name} aria-label={L('Aliment', 'Food')} onChange={e => set(i, { name: e.target.value })} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '.35rem' }}>{([['grams', 'g'], ['energy', U.kcal.u()], ['protein', L('prot.', 'prot.')], ['carbs', L('gluc.', 'carbs')], ['fat', L('lip.', 'fat')]] as const).map(([k, n]) => <label key={k} className="field" style={{ gap: '.1rem', minWidth: 0 }}><span style={{ fontSize: '.8rem' }}>{n}</span><UNum q={k === 'energy' ? 'kcal' : 'g'} style={{ padding: '.2rem .35rem', textAlign: 'center' }} aria-label={`${n} ${x.name}`} value={k === 'grams' ? x.grams : x.nutrients[k]} onValue={v => k === 'grams' ? v && set(i, { grams: v, nutrients: x.grams ? scale(x.nutrients, v / x.grams) : x.nutrients }) : set(i, { nutrients: { ...x.nutrients, [k]: v } })} /></label>)}</div></section>)}
    <Btn k="p" wide disabled={!on.length} onClick={() => { onAdd(on.map(x => ({ name: x.name.trim().slice(0, 200), nutrients: Object.fromEntries(Object.entries(x.nutrients).filter(([, v]) => v != null)) as Nutrients, estimated: true, ...(x.grams ? { grams: x.grams } : {}) }))); onClose() }}>{L('Ajouter', 'Add')} {on.length > 1 ? `${on.length} ${L('aliments', 'foods')}, ` : ''}{U.kcal.s(kcal)}</Btn></Sheet>
}
