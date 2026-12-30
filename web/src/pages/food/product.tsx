import { Barcode, Camera, Pencil, Sparkles, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CREDITS } from '@openlife/shared/foods.ts'
import { copyFood, fillGaps, gapsOf, per100From } from '@openlife/shared/complete.ts'
import { energyFromMacros, scale } from '@openlife/shared/nutrition.ts'
import { newId, type Food, type Nutrient, type Nutrients } from '@openlife/shared/schema.ts'
import { api, isLocal } from '../../lib/api.ts'
import { useProfile, useToday } from '../../lib/derive.ts'
import { entryFrom, loadCatalog, searchLocal, type Hit } from '../../lib/foods.ts'
import { L, fmt, getLang } from '../../lib/i18n.ts'
import { glasses } from '@openlife/shared/units.ts'
import { U, units } from '../../lib/units.ts'
import { buzz } from '../../lib/native.ts'
import { get, put, save, useList } from '../../lib/store.ts'
import { Btn, Chip, Field, Icon, Input, Item, Num, Seg, Sheet, Stepper, useUi } from '../../ui/kit.tsx'
import { Amount, UNum } from '../../ui/units.tsx'
import { LabelPhoto } from './ai.tsx'
import { LABELLED, MORE, MacroInputs, logEdits, nutrientLabel, type Entry, type Target } from './common.tsx'

const APPROX = (f: Pick<Food, 'filled'>, k: Nutrient) => f.filled?.includes(k) ? '≈ ' : ''
/** How much of a food. `onPick` takes the entry instead of logging it, for a basket or a recipe. */
export function Portion({ f, grams, t, left, onClose, onPick }: { f: Hit, grams?: number | undefined, t: Target, left?: number | undefined, onClose: (saved?: boolean) => void, onPick?: ((e: Entry) => void) | undefined }) {
  const today = useToday(), p = useProfile(), mine = get('food', f.id), [g, setG] = useState(grams ?? f.portions[0]?.g ?? 100), n = scale(f.per100, g / 100), { toast } = useUi(), warn = f.allergens?.filter(a => p.allergens.includes(a)) ?? [], [edit, setEdit] = useState<'fix' | 'copy' | null>(null), gaps = LABELLED.filter(k => f.per100[k] == null)
  const keep = (x: Partial<Food>) => { const { id, ...d } = f; put('food', id, { ...d, ...mine, ...x }) }
  const log = () => {
    const { date: _, slot: __, ...e } = entryFrom(f, g, t)
    // A scanned product is kept, so it is found next time without a network.
    if (f.source === 'off' && !mine) { const { id, ...d } = f; save([{ kind: 'food', id, data: d }]) }
    if (onPick) onPick(e); else { buzz(); toast(t.plan != null ? L('Ajouté au plan', 'Added to the plan') : L('Ajouté', 'Added'), save(logEdits(t, today, [e]))) }
    onClose(true)
  }
  if (edit === 'fix') return <FoodEditor id={f.id} food={{ ...f, ...mine }} onClose={() => { setEdit(null); onClose() }} />
  if (edit === 'copy') return <FoodEditor copy food={copyFood(f)} onClose={() => { setEdit(null); onClose() }} />
  return <Sheet title={f.name} onClose={() => onClose()} right={<><Icon label={L('Favori', 'Favourite')} onClick={() => { keep({ favorite: !mine?.favorite }); toast(mine?.favorite ? L('Retiré des favoris', 'Removed from favourites') : L('Gardé dans tes aliments', 'Kept in your foods')) }}><Star fill={mine?.favorite ? 'currentColor' : 'none'} /></Icon><Icon label={L('Corriger cet aliment', 'Correct this food')} onClick={() => setEdit('fix')}><Pencil size={20} /></Icon></>}>
    {f.brand && <p className="soft">{f.brand}</p>}{warn.length > 0 && <p className="err b">{L('Contient', 'Contains')} : {warn.join(', ')}</p>}
    <Amount ml={f.liquid} label={L('Quantité', 'Amount')} value={g} step={g < 30 ? 5 : 10} min={1} onValue={setG} />
    <div className="chips">{f.portions.map(x => <Chip key={x.name + x.g} on={g === x.g} onClick={() => setG(x.g)}>{x.name} ({U.amount(x.g, f.liquid)})</Chip>)}{(f.liquid && U.imperial('ml') ? glasses(units()) : [50, 100, 150, 200]).filter(x => !f.portions.some(y => y.g === x)).map(x => <Chip key={x} on={g === x} onClick={() => setG(x)}>{U.amount(x, f.liquid)}</Chip>)}</div>
    <div className="tiles" style={{ gridTemplateColumns: 'repeat(4,1fr)', gap: '.4rem', textAlign: 'center' }}>{([['energy', U.kcal.u()], ['protein', L('prot.', 'prot.')], ['carbs', L('gluc.', 'carbs')], ['fat', L('lip.', 'fat')]] as const).map(([k, l]) => <div key={k}><div className="num" style={{ fontSize: '1.35rem' }}>{n[k] == null ? '?' : APPROX(f, k) + (k === 'energy' ? U.kcal.n(n[k]) : fmt(n[k]!, 1))}</div><small className="soft">{l}</small></div>)}</div>
    {left != null && <p className="tn" role="status">{left - (n.energy ?? 0) >= 0 ? L(`Après ça, il te restera ${U.kcal.s(left - (n.energy ?? 0))}.`, `After this you will have ${U.kcal.s(left - (n.energy ?? 0))} left.`) : L(`Après ça, tu seras ${U.kcal.s((n.energy ?? 0) - left)} au-dessus.`, `After this you will be ${U.kcal.s((n.energy ?? 0) - left)} over.`)}</p>}
    <p className="small soft">{CREDITS[f.source ?? ''] ? CREDITS[f.source!]![getLang()] : f.source === 'off' ? 'Open Food Facts' : L('Ton aliment', 'Your food')}{f.nova ? ` · NOVA ${f.nova}` : ''}{f.nutriScore ? ` · Nutri-Score ${f.nutriScore.toUpperCase()}` : ''}{f.filled?.length ? ` · ≈ ${L('valeurs complétées', 'completed values')}` : ''}</p>
    {gaps.length > 0 && <div className="row between"><span className="small soft grow">{L('Non indiqué', 'Not stated')} : {gaps.map(k => nutrientLabel(k).replace(/ \(.*/, '').toLowerCase()).join(', ')}</span><Btn sm onClick={() => setEdit('copy')}>{L('Compléter une copie', 'Complete a copy')}</Btn></div>}
    <Btn k="p" wide onClick={log}>{onPick || t.plan != null || t.date <= today ? L('Ajouter', 'Add') : L('Prévoir', 'Plan')}</Btn>
  </Sheet>
}
type Basis = '100' | 'serving'
export function FoodEditor({ id, food, name, code, copy, onClose }: { id?: string | undefined, food?: Food, name?: string, code?: string | undefined, copy?: boolean, onClose: (f?: Hit) => void }) {
  const [f, setF] = useState<Food>(food ?? { name: name ?? '', per100: {}, portions: [], source: 'own', ...(code ? { barcode: code } : {}) }), [portion, setPortion] = useState<number | undefined>(food?.portions[0]?.g), [basis, setBasis] = useState<Basis>('100'), [typed, setTyped] = useState<Nutrients>(food?.per100 ?? {}), [near, setNear] = useState<Hit[] | null>(null), [photo, setPhoto] = useState(false), { toast } = useUi()
  const per100 = basis === '100' ? typed : per100From(typed, portion ?? 0), kcal = per100.energy ?? energyFromMacros(per100), high = kcal > 950, ok = f.name.trim() && kcal > 0 && !high && (basis === '100' || !!portion), missing = copy ? LABELLED.filter(k => typed[k] == null) : []
  const flip = (b: Basis) => { if (b === basis) return; if (portion && Object.keys(typed).length) setTyped(b === '100' ? per100From(typed, portion) : scale(typed, portion / 100)); setBasis(b) }
  const type = (n: Nutrients, k: Nutrient) => { setTyped(n); if (f.filled?.includes(k)) setF({ ...f, filled: f.filled.filter(x => x !== k) }) }
  const done = () => { const fid = id ?? newId(), d = { ...f, name: f.name.trim(), per100: { ...per100, energy: Math.round(kcal * 10) / 10 }, portions: portion ? [{ name: f.portions[0]?.name ?? L('1 portion', '1 serving'), g: portion }, ...f.portions.slice(1)] : [] } as Food & { id?: string }; delete d.id; if (!d.filled?.length) delete d.filled; put('food', fid, d); if (copy) toast(L('Copie enregistrée dans tes aliments', 'Copy saved in your foods')); onClose({ id: fid, ...d }) }
  const suggest = async () => { await loadCatalog(); let l = searchLocal(f.name, 6); for (let w = f.name.split(/\s+/); !l.length && w.length > 1;) { w = w.slice(0, -1); l = searchLocal(w.join(' '), 6) } setNear(l) }
  const take = (h: Hit) => { const x = fillGaps({ ...f, per100: basis === '100' ? typed : per100 }, h.per100), added = gapsOf(per100).filter(k => h.per100[k] != null).length; setF({ ...f, filled: x.filled }); setTyped(basis === '100' || !portion ? x.per100 : scale(x.per100, portion / 100)); setNear(null); toast(L(`${added} valeurs complétées avec « ${h.name} »`, `${added} values completed from “${h.name}”`)) }
  if (photo) return <LabelPhoto onClose={() => setPhoto(false)} onLabel={l => { setPhoto(false); setF({ ...f, ...(f.name.trim() || !l.name ? {} : { name: l.name.slice(0, 200) }), ...(f.brand || !l.brand ? {} : { brand: l.brand.slice(0, 120) }), ...(l.liquid ? { liquid: true } : {}) }); if (l.servingG) setPortion(l.servingG); setBasis(l.per === 'serving' ? 'serving' : '100'); setTyped(l.values) }} />
  return <Sheet title={copy ? L('Copie à compléter', 'Copy to complete') : id ? L('Corriger l’aliment', 'Correct the food') : L('Nouvel aliment', 'New food')} onClose={() => onClose()}>
    {!copy && !id && <Btn k="t" onClick={() => setPhoto(true)}><Camera size={18} />{L('Photographier l’étiquette', 'Photograph the label')}</Btn>}
    {copy && <p className="soft">{missing.length ? <>{L('Il manque', 'Missing')} : <b>{missing.map(k => nutrientLabel(k).replace(/ \(.*/, '').toLowerCase()).join(', ')}</b>. </> : null}{L('Lis l’étiquette, ou prends les valeurs d’un aliment proche.', 'Read the label, or take the values of a similar food.')}</p>}
    <Field label={L('Nom', 'Name')}><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field><Field label={L('Marque', 'Brand')}><Input value={f.brand ?? ''} onChange={e => setF({ ...f, brand: e.target.value })} /></Field>
    <Seg label={L('Valeurs', 'Values')} value={basis} onValue={flip} options={[['100', f.liquid ? L('Pour 100 ml', 'Per 100 ml') : L('Pour 100 g', 'Per 100 g')], ['serving', L('Par portion', 'Per serving')]]} />
    <Field label={f.liquid ? `${L('Volume d’une portion', 'Volume of a serving')} (${U.ml.u()})` : L('Poids d’une portion (g)', 'Weight of a serving (g)')} hint={basis === 'serving' && !portion ? L('Il faut ce poids pour calculer les valeurs pour 100 g.', 'This weight is needed to work out the values per 100 g.') : undefined}><UNum q={f.liquid ? 'ml' : 'g'} value={portion} onValue={setPortion} /></Field>
    <MacroInputs all n={typed} onN={type} filled={f.filled} />
    <details><summary className="b" style={{ minHeight: '2.6rem', display: 'flex', alignItems: 'center', cursor: 'pointer' }}>{L('Alcool, caféine, vitamines…', 'Alcohol, caffeine, vitamins…')}</summary><MacroInputs keys={MORE} n={typed} onN={type} filled={f.filled} /></details>
    {(copy || id) && (near ? <><p className="b">{L('Aliment proche', 'Similar food')}</p>{near.length ? <div className="list">{near.map(h => <Item key={h.id} title={h.name} sub={`${U.kcal.s(h.per100.energy ?? 0)} / 100 g`} onClick={() => take(h)} />)}</div> : <p className="soft">{L('Rien d’assez proche.', 'Nothing close enough.')}</p>}</> : <Btn onClick={() => void suggest()}><Sparkles size={18} />{L('Compléter avec un aliment proche', 'Complete from a similar food')}</Btn>)}
    {f.filled?.length ? <p className="small soft">≈ {L('Ces valeurs viennent d’un autre aliment : elles sont approximatives.', 'These values come from another food: they are approximate.')}</p> : null}
    {basis === 'serving' && portion && kcal > 0 && <p className="soft tn">{L('Soit pour 100 g', 'That is per 100 g')} : {U.kcal.s(kcal)}, {fmt(per100.protein ?? 0, 1)} g {L('de protéines', 'protein')}</p>}{high && <p className="err">{L(`Plus de ${U.kcal.s(950)} pour 100 g, c’est impossible. Vérifie le poids de la portion.`, `More than ${U.kcal.s(950)} per 100 g cannot be. Check the weight of the serving.`)}</p>}
    <Btn k="p" wide disabled={!ok} onClick={done}>{L('Enregistrer', 'Save')}</Btn></Sheet>
}
export function Scan({ onFood, onNew, onClose }: { onFood: (f: Hit) => void, onNew: (code?: string) => void, onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null), foods = useList('food'), [code, setCode] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [cam, setCam] = useState(true), lock = useRef(false)
  const find = async (c: string) => {
    if (lock.current) return
    lock.current = true; setCode(c); setMsg('')
    const same = foods.filter(f => f.data.barcode === c), own = same.find(f => f.data.source === 'own') ?? same[0]
    if (own) return onFood({ id: own.id, ...own.data })
    if (isLocal()) { setMsg(L('La recherche de produits demande un serveur openLife.', 'Product lookup needs an openLife server.')); lock.current = false; return }
    setBusy(true)
    try { onFood((await api<{ food: Hit }>(`/api/foods/barcode/${c}`)).food) } catch (e) { setMsg((e as { status?: number }).status === 404 ? L('Produit inconnu. Tu peux le créer avec son étiquette.', 'Unknown product. You can create it from its label.') : L('Recherche impossible, vérifie le réseau.', 'Lookup failed, check the network.')); setTimeout(() => { lock.current = false }, 2500) }
    setBusy(false)
  }
  const cb = useRef(find); cb.current = find
  useEffect(() => {
    let stop = false, stream: MediaStream | null = null
    void (async () => {
      try {
        const { readBarcodes } = await import('../../lib/scan.ts')
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } })
        const v = video.current; if (stop || !v) { stream.getTracks().forEach(t => t.stop()); return }
        v.srcObject = stream; await v.play()
        const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!
        while (!stop) { if (!lock.current && v.videoWidth) { c.width = 800; c.height = 800 * v.videoHeight / v.videoWidth; x.drawImage(v, 0, 0, c.width, c.height); const r = await readBarcodes(x.getImageData(0, 0, c.width, c.height)); if (r && !stop) { buzz(30); void cb.current(r) } } await new Promise(r => setTimeout(r, 140)) }
      } catch { if (!stop) setCam(false) }
    })()
    return () => { stop = true; stream?.getTracks().forEach(t => t.stop()) }
  }, [])
  return <Sheet title={L('Scanner', 'Scan')} onClose={onClose}>{cam ? <video ref={video} className="video" muted playsInline /> : <p className="soft">{L('Pas d’accès à la caméra. Tape le code-barres.', 'No camera access. Type the barcode.')}</p>}<div className="row"><Input className="grow" inputMode="numeric" value={code} aria-label={L('Code-barres', 'Barcode')} placeholder={L('Code-barres', 'Barcode')} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /><Btn k="p" disabled={busy || code.length < 6} onClick={() => { lock.current = false; void find(code) }}><Barcode size={18} />{L('Chercher', 'Look up')}</Btn></div>{busy && <p className="soft">{L('Recherche du produit…', 'Looking up the product…')}</p>}{msg && <><p className="err">{msg}</p><Btn onClick={() => onNew(code)}>{L('Créer l’aliment', 'Create the food')}</Btn></>}</Sheet>
}
