import { ChefHat, Copy, ShoppingBasket, Trash2 } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import { shares } from '@openlife/shared/coach.ts'
import { readPantry, restock, samePantry, type PantryLine } from '@openlife/shared/pantry.ts'
import { PLACES, newId, type Pantry, type Profile } from '@openlife/shared/schema.ts'
import { dayTotals, targetsOn } from '@openlife/shared/summary.ts'
import { useAi } from '../../lib/ai.ts'
import { setProfile, useBody, useProfile, useSource } from '../../lib/derive.ts'
import { L, fmt } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { list, put, save, useList, type Edit } from '../../lib/store.ts'
import { U } from '../../lib/units.ts'
import { Btn, Empty, Field, Input, Item, Page, Seg, Sheet, Switch, useUi } from '../../ui/kit.tsx'

type Place = Pantry['place']
const placeName = (p: Place) => ({ fridge: L('Frigo', 'Fridge'), freezer: L('Congélateur', 'Freezer'), cupboard: L('Placard', 'Cupboard') })[p]
/** New foods, or more of one that is already there. */
export function intoPantry(lines: { name: string, amount?: string | undefined }[], place?: Place): Edit[] {
  const out = new Map<string, Edit & { data: Pantry }>(), known = list('pantry')
  for (const l of lines) {
    const same = [...out.values()].find(x => samePantry(x.data.name, l.name)) ?? known.find(x => samePantry(x.data.name, l.name)), id = same?.id ?? newId()
    out.set(id, { kind: 'pantry', id, data: same ? restock(same.data, l) : { name: l.name, ...(l.amount ? { amount: l.amount } : {}), place: place ?? 'cupboard' } })
  }
  return [...out.values()]
}
const line = (x: PantryLine) => x.amount ? `${x.name} (${x.amount})` : x.name
/** The whole question in plain words, for any assistant. */
function question(l: Pantry[], p: Profile, left: { kcal: number, protein: number } | null) {
  const soon = l.filter(x => x.soon)
  return [L('Propose-moi 3 repas simples et équilibrés avec ce que j’ai chez moi.', 'Suggest 3 simple, balanced meals with what I have at home.'),
    left && L(`Il me reste ${U.kcal.s(Math.max(0, left.kcal))} et ${fmt(Math.max(0, Math.round(left.protein)))} g de protéines pour aujourd’hui.`, `I have ${U.kcal.s(Math.max(0, left.kcal))} and ${fmt(Math.max(0, Math.round(left.protein)))} g of protein left for today.`),
    ...PLACES.flatMap(w => { const m = l.filter(x => x.place === w); return m.length ? [`${placeName(w)} : ${m.map(line).join(', ')}.`] : [] }),
    soon.length > 0 && `${L('À finir en premier', 'To eat first')} : ${soon.map(x => x.name).join(', ')}.`,
    p.kitchen && `${L('Mes habitudes', 'My habits')} : ${p.kitchen}`, p.allergens.length > 0 && `${L('Allergènes à éviter', 'Allergens to avoid')} : ${p.allergens.join(', ')}.`,
    L('Utilise seulement ces aliments, plus sel, épices et huile. Pour chaque repas : quantités, cuisson, calories et protéines estimées.', 'Use only these foods, plus salt, spices and oil. For each meal: amounts, cooking, estimated calories and protein.')].filter(Boolean).join('\n')
}
export function PantryPage() {
  const all = useList('pantry'), p = useProfile(), s = useSource(), body = useBody(s), ai = useAi(), { toast } = useUi(), [t, setT] = useState(''), [place, setPlace] = useState<Place>('fridge'), [open, setOpen] = useState<string | null>(null), [habits, setHabits] = useState(p.kitchen ?? '')
  useEffect(() => { setHabits(p.kitchen ?? '') }, [p.kitchen])
  const sorted = [...all].sort((a, b) => +!!b.data.soon - +!!a.data.soon || a.data.name.localeCompare(b.data.name)), target = targetsOn(s, body, s.today), eaten = dayTotals(s.diary.map(x => x.data).filter(x => x.date === s.today)).eaten, left = target ? { kcal: target.kcal - (eaten.energy ?? 0), protein: target.protein - (eaten.protein ?? 0) } : null, ask = () => question(sorted.map(x => x.data), p, left), e = open ? all.find(x => x.id === open) : undefined
  const addAll = () => { const l = readPantry(t); if (!l.length) return; toast(l.length > 1 ? L(`${l.length} aliments rangés`, `${l.length} foods put away`) : L('Rangé', 'Put away'), save(intoPantry(l, place))); setT('') }
  const copy = () => void navigator.clipboard.writeText(ask()).then(() => toast(L('Question copiée : colle-la dans ton assistant', 'Question copied: paste it into your assistant')), () => toast(L('Copie refusée par le navigateur', 'The browser refused to copy')))
  return <Page title={L('Mes placards', 'My cupboards')} parent="/food">
    {all.length > 0 && <section className="card stack"><h2 style={{ margin: 0 }}>{L('Que cuisiner ?', 'What to cook?')}</h2><p className="soft">{left && left.kcal > 0 ? L(`Avec ce que tu as, et les ${U.kcal.s(Math.max(0, left.kcal))} qui te restent aujourd’hui.`, `With what you have, and the ${U.kcal.s(Math.max(0, left.kcal))} you have left today.`) : L('Avec ce que tu as chez toi.', 'With what you have at home.')}</p>
      {ai?.on && <Btn k="p" wide onClick={() => go(`/coach/new?ask=${encodeURIComponent(shares(p, 'food') ? L('Propose-moi 3 repas avec ce que j’ai dans mes placards.', 'Suggest 3 meals with what I have in my cupboards.') : ask())}`)}><ChefHat size={18} />{L('Demander au coach', 'Ask the coach')}</Btn>}
      <Btn {...(ai?.on ? {} : { k: 'p' as const })} wide onClick={copy}><Copy size={18} />{L('Copier la question', 'Copy the question')}</Btn></section>}
    <section className="card stack"><h2 style={{ margin: 0 }}>{L('Ajouter', 'Add')}</h2><Seg label={L('Où', 'Where')} value={place} onValue={setPlace} options={PLACES.map(x => [x, placeName(x)])} />
      <textarea className="in" value={t} maxLength={8000} aria-label={L('Aliments à ranger', 'Foods to put away')} placeholder={L('6 œufs, skyr 1 kg, 2 boîtes de thon', '6 eggs, skyr 1 kg, 2 tins of tuna')} onChange={x => setT(x.target.value)} /><p className="small soft">{L('Plusieurs à la fois, avec une virgule ou une ligne chacun. La quantité est facultative.', 'Several at once, with a comma or a line each. The amount is optional.')}</p><Btn k={all.length ? 't' : 'p'} wide disabled={!t.trim()} onClick={addAll}>{L('Ranger', 'Put away')}</Btn></section>
    {PLACES.map(w => { const m = sorted.filter(x => x.data.place === w); return m.length > 0 && <Fragment key={w}><h2 className="sec">{placeName(w)}</h2><div className="list">{m.map(x => <Item key={x.id} title={x.data.name} sub={x.data.soon ? <span style={{ color: 'var(--food)' }}>{L('À finir vite', 'Eat soon')}</span> : undefined} value={x.data.amount} onClick={() => setOpen(x.id)} chevron />)}</div></Fragment> })}
    {!all.length && <Empty>{L('Note ce que tu as chez toi : ton coach ou ton assistant te proposera des repas avec. Les courses cochées peuvent aussi se ranger ici.', 'Write down what you have at home: your coach or assistant will suggest meals with it. Ticked shopping can be put away here too.')}</Empty>}
    <section className="card stack"><Field label={L('Ce que je ne mange pas, et comment je cuisine', 'What I do not eat, and how I cook')}><textarea className="in" value={habits} maxLength={500} placeholder={L('Pas de champignons. Je cuisine au four.', 'No mushrooms. I cook in the oven.')} onChange={x => setHabits(x.target.value)} onBlur={() => { if (habits.trim() !== (p.kitchen ?? '')) setProfile({ kitchen: habits.trim() }) }} /></Field></section>
    <p className="small soft">{L('Noter un repas ne retire rien d’ici : change la quantité, ou marque « fini ».', 'Logging a meal takes nothing out of here: change the amount, or mark it finished.')}</p>
    {e && <ItemSheet key={e.id} id={e.id} item={e.data} onClose={() => setOpen(null)} />}</Page>
}
function ItemSheet({ id, item, onClose }: { id: string, item: Pantry, onClose: () => void }) {
  const [d, setD] = useState(item), { toast } = useUi()
  const keep = () => { const { amount, soon, ...r } = d; put('pantry', id, { ...r, name: d.name.trim(), ...(amount?.trim() ? { amount: amount.trim() } : {}), ...(soon ? { soon } : {}) }); onClose() }
  const gone = (buy: boolean) => { const again = buy && !list('shopping').some(x => !x.data.checked && samePantry(x.data.name, item.name)); toast(buy ? L('Fini, et sur ta liste de courses', 'Finished, and on your shopping list') : L('Retiré de tes placards', 'Taken out of your cupboards'), save([{ kind: 'pantry', id }, ...(again ? [{ kind: 'shopping' as const, id: newId(), data: { name: item.name } }] : [])])); onClose() }
  return <Sheet title={item.name} onClose={onClose}><Field label={L('Nom', 'Name')}><Input value={d.name} maxLength={200} onChange={x => setD({ ...d, name: x.target.value })} /></Field><Field label={L('Ce qu’il reste', 'What is left')}><Input value={d.amount ?? ''} maxLength={80} placeholder="500 g" onChange={x => setD({ ...d, amount: x.target.value })} /></Field>
    <Seg label={L('Où', 'Where')} value={d.place} onValue={v => setD({ ...d, place: v })} options={PLACES.map(x => [x, placeName(x)])} /><div className="row between"><span>{L('À finir vite', 'Eat soon')}</span><Switch on={!!d.soon} label={L('À finir vite', 'Eat soon')} onChange={v => setD({ ...d, soon: v })} /></div>
    <Btn k="p" wide disabled={!d.name.trim()} onClick={keep}>{L('Enregistrer', 'Save')}</Btn><div className="row"><Btn className="grow" onClick={() => gone(false)}><Trash2 size={18} />{L('C’est fini', 'Finished')}</Btn><Btn className="grow" onClick={() => gone(true)}><ShoppingBasket size={18} />{L('Fini, à racheter', 'Finished, buy again')}</Btn></div></Sheet>
}
