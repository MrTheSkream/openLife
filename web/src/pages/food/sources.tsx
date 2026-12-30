import { ChevronDown, Plus, ShoppingBasket } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CatalogRow } from '@openlife/shared/foods.ts'
import type { Nutrient } from '@openlife/shared/schema.ts'
import { AVOID, sourcesOf, type Avoid, type Source } from '@openlife/shared/sources.ts'
import { setProfile, slotsOf, useProfile, useSource, useToday } from '../../lib/derive.ts'
import { foodById, loadEveryday, type Hit } from '../../lib/foods.ts'
import { L, fmt, getLang } from '../../lib/i18n.ts'
import { buzz } from '../../lib/native.ts'
import { add, get, list, remove, save } from '../../lib/store.ts'
import { Btn, Chip, Icon, useUi } from '../../ui/kit.tsx'
import { U } from '../../lib/units.ts'
import { guessSlot, logEdits } from './common.tsx'
import { Portion } from './product.tsx'

const avoidName = (a: Avoid) => ({ meat: L('Viande', 'Meat'), fish: L('Poisson et fruits de mer', 'Fish and seafood'), eggs: L('Œufs', 'Eggs'), dairy: L('Laitages', 'Dairy') })[a]
/** Best sources of one nutrient for a usual portion: what the person already eats first, then everyday foods. */
export function Sources({ k, target, unit }: { k: Nutrient, target: number, unit: string }) {
  const s = useSource(), p = useProfile(), today = useToday(), slots = slotsOf(p), [rows, setRows] = useState<CatalogRow[] | null>(null), [bad, setBad] = useState(false), [more, setMore] = useState(false), [pick, setPick] = useState<{ f: Hit, g?: number | undefined } | null>(null), { toast } = useUi()
  useEffect(() => { loadEveryday().then(setRows, () => setBad(true)) }, [])
  if (bad) return <p className="soft">{L('La table des aliments n’est pas encore sur cet appareil. Réessaie avec du réseau.', 'The food table is not on this device yet. Try again with a network.')}</p>
  if (!rows) return <p className="soft">…</p>
  const r = sourcesOf(k, { rows, diary: s.diary.map(d => d.data), today, target, lang: getLang(), allergens: p.allergens, avoid: p.avoid, food: id => get('food', id) }), slot = guessSlot(slots), where = slots.find(x => x.id === slot)!.name
  const log = (x: Source) => { const { date: _, slot: __, ...e } = x.entry; buzz(); toast(L(`Ajouté (${where}) : ${x.name}`, `Added (${where}): ${x.name}`), save(logEdits({ date: today, slot }, today, [e]))) }
  const buy = (x: Source) => { if (list('shopping').some(i => !i.data.checked && i.data.name === x.shop)) return toast(L('Déjà sur ta liste de courses', 'Already on your shopping list')); const id = add('shopping', { name: x.shop }); buzz(); toast(L(`${x.shop} : sur ta liste de courses`, `${x.shop}: on your shopping list`), () => void remove('shopping', id)) }
  const line = (x: Source) => <div className="item" key={x.key} style={{ gap: '.3rem', paddingRight: '.4rem' }}><button type="button" className="t" onClick={async () => { const f = x.foodId && await foodById(x.foodId); if (f) setPick({ f, g: x.g }); else log(x) }}>{x.name}<small className="tn">{[x.g != null && U.amount(x.g, x.entry.ml != null), `${fmt(x.value, x.value < 10 ? 1 : 0)} ${unit}`].filter(Boolean).join(' · ')}</small></button><b className="tn">{Math.round(x.share * 100)} %</b><Icon label={`${L('Acheter', 'Buy')} ${x.name}`} onClick={() => buy(x)}><ShoppingBasket size={20} className="soft" /></Icon><Icon label={`${L('Ajouter', 'Add')} ${x.name}`} onClick={() => log(x)}><Plus color="var(--food)" /></Icon></div>
  return <>
    <p className="soft">{L(`Où en trouver : la part de ton repère (${fmt(target, 1)} ${unit}) dans une portion habituelle.`, `Where to find it: the share of your reference (${fmt(target, 1)} ${unit}) in a usual portion.`)}</p>
    {r.mine.length > 0 && <><h3 className="sec">{L('Dans ce que tu manges déjà', 'In what you already eat')}</h3><div className="list">{r.mine.slice(0, more ? 20 : 5).map(line)}</div></>}
    {r.common.length > 0 && <><h3 className="sec">{r.mine.length ? L('Et aussi', 'And also') : L('Dans les aliments courants', 'In everyday foods')}</h3><div className="list">{r.common.slice(0, more ? 40 : 8).map(line)}</div></>}
    {!r.mine.length && !r.common.length && <p className="soft">{L('Rien à montrer avec tes choix.', 'Nothing to show with your choices.')}</p>}
    {!more && (r.mine.length > 5 || r.common.length > 8) && <Btn sm onClick={() => setMore(true)}><ChevronDown size={17} />{L('Voir plus', 'See more')}</Btn>}
    {r.unknown > 0.3 && <p className="small soft">{L('La table ne donne cette valeur que pour une partie des aliments : d’autres en contiennent aussi.', 'The table only gives this value for some foods: others contain it too.')}</p>}
    <p className="b">{L('Ne pas me proposer', 'Do not suggest')}</p><div className="chips">{AVOID.map(a => <Chip key={a} on={!!p.avoid?.includes(a)} onClick={() => setProfile({ avoid: p.avoid?.includes(a) ? p.avoid.filter(x => x !== a) : [...p.avoid ?? [], a] })}>{avoidName(a)}</Chip>)}</div>
    {p.allergens.length > 0 && <p className="small soft">{L('Les aliments qui peuvent contenir tes allergènes sont laissés de côté, d’après leur nom : vérifie toujours l’étiquette.', 'Foods that may hold your allergens are left out, going by their name: always check the label.')}</p>}
    {pick && <Portion f={pick.f} grams={pick.g} t={{ date: today, slot }} onClose={() => setPick(null)} />}
  </>
}
