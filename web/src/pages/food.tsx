import { Barcode, CalendarClock, ChevronLeft, ChevronRight, Copy, MessageSquareText, Pencil, Plus, ScanBarcode, Search, ShoppingBasket, Star, Timer, Trash2, Zap } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { addDays } from '@openlife/shared/dates.ts'
import { parseMeal } from '@openlife/shared/foods.ts'
import { energyFromMacros, scale, sum } from '@openlife/shared/nutrition.ts'
import { newId, type DiaryEntry, type Food, type Nutrients, type Recipe } from '@openlife/shared/schema.ts'
import { dayTotals, proteinMeals, targetsOn } from '@openlife/shared/summary.ts'
import { moduleOn, setProfile, slotsOf, useBody, useProfile, useSource, useToday } from '../lib/derive.ts'
import { catalogFood, entryFrom, loadCatalog, searchLocal, useFoodSearch, useFrequent, type Hit } from '../lib/foods.ts'
import { api, isLocal } from '../lib/api.ts'
import { L, cap, dayName, fmt, timeOf } from '../lib/i18n.ts'
import { buzz } from '../lib/native.ts'
import { go, leave } from '../lib/router.ts'
import { add, get, put, remove, save, useList, type Edit } from '../lib/store.ts'
import { Bar, Btn, Chip, Empty, Field, Icon, Input, Item, Num, Page, Seg, Sheet, Stepper, useUi } from '../ui/kit.tsx'

export const useEnergy = () => { const { energyUnit: u } = useProfile(); return { u, e: (k: number | undefined) => fmt(u === 'kJ' ? (k ?? 0) * 4.184 : k ?? 0) } }
export function DayNav({ date, base }: { date: string, base: string }) {
  const today = useToday(), name = date === today ? L('Aujourd’hui', 'Today') : date === addDays(today, -1) ? L('Hier', 'Yesterday') : date === addDays(today, 1) ? L('Demain', 'Tomorrow') : cap(dayName(date, { weekday: 'short', day: 'numeric', month: 'short' })), to = (d: string) => go(d === today ? base : `${base === '/' ? '/day' : base}/${d}`, true)
  return <><h1 className="grow"><label style={{ position: 'relative', cursor: 'pointer' }}>{name}<input type="date" value={date} aria-label={L('Choisir un jour', 'Pick a day')} onChange={e => e.target.value && to(e.target.value)} onClick={e => { try { e.currentTarget.showPicker() } catch { /* the browser opens it itself */ } }} style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', cursor: 'pointer' }} /></label></h1>
    <Icon label={L('Jour précédent', 'Previous day')} onClick={() => to(addDays(date, -1))}><ChevronLeft /></Icon><Icon label={L('Jour suivant', 'Next day')} onClick={() => to(addDays(date, 1))}><ChevronRight /></Icon></>
}
export function MacroBars({ date, compact }: { date: string, compact?: boolean }) {
  const s = useSource(), b = useBody(s), t = targetsOn(s, b, date), { u, e } = useEnergy(), list = s.diary.filter(d => d.data.date === date).map(d => d.data), { eaten, planned, partial } = dayTotals(list)
  if (!t) return <section className="card"><p className="big num">{e(eaten.energy)} <small className="soft" style={{ fontSize: '1rem' }}>{u}</small></p><p className="soft" style={{ marginTop: '.5rem' }}>{L('Ajoute une pesée pour calculer tes objectifs.', 'Add a weigh-in to work out your targets.')} <a href="#/weight">{L('Me peser', 'Weigh in')}</a></p></section>
  const left = t.kcal - (eaten.energy ?? 0), macros: [string, number, number, number, string, boolean][] = [[L('Protéines', 'Protein'), eaten.protein ?? 0, t.protein, planned.protein ?? 0, 'var(--move)', partial.includes('protein')], [L('Glucides', 'Carbs'), eaten.carbs ?? 0, t.carbs, planned.carbs ?? 0, 'var(--water)', partial.includes('carbs')], [L('Lipides', 'Fat'), eaten.fat ?? 0, t.fat, planned.fat ?? 0, 'var(--sleep)', partial.includes('fat')]]
  return <section className="card stack" style={{ gap: '.8rem' }}>
    <div className="row between" style={{ alignItems: 'end' }}><div><span className="big num">{e(Math.abs(left))}</span> <span className="soft">{u} {left >= 0 ? L('restantes', 'left') : L('en trop', 'over')}</span></div><span className="soft small tn">{e(eaten.energy)} / {e(t.kcal)}</span></div>
    <Bar value={eaten.energy ?? 0} max={t.kcal} planned={planned.energy ?? 0} color="var(--food)" />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.9rem' }}>{macros.map(([n, v, m, pl, c, part]) => <div key={n} className="stack" style={{ gap: '.25rem' }}><span className="small soft">{n}</span><Bar value={v} max={m} planned={pl} color={c} /><span className="small tn"><b>{part ? '≥ ' : ''}{fmt(v)}</b> <span className="soft">/ {fmt(m)} g</span></span></div>)}</div>
    {!compact && b.kg && <p className="small soft">{L(`Minimum protéines : ${t.proteinMin} g. Repas assez protéinés : ${proteinMeals(list, b.kg)} (au moins ${Math.round(b.kg * 0.4)} g chacun).`, `Protein minimum: ${t.proteinMin} g. Meals with enough protein: ${proteinMeals(list, b.kg)} (at least ${Math.round(b.kg * 0.4)} g each).`)}{t.floor && ' ' + L('Objectif relevé : jamais sous ta dépense au repos.', 'Target raised: never below your resting burn.')}</p>}
  </section>
}
export function Meals({ date }: { date: string }) {
  const p = useProfile(), diary = useList('diary'), [open, setOpen] = useState<string | null>(null), { u, e } = useEnergy(), day = diary.filter(d => d.data.date === date), slots = slotsOf(p), known = new Set(slots.map(s => s.id)), extra = [...new Set(day.map(d => d.data.slot))].filter(s => !known.has(s)).map(s => ({ id: s, name: s }))
  return <>{[...slots, ...extra].map(s => {
    const l = day.filter(d => d.data.slot === s.id).sort((a, b) => (a.data.time ?? a.id) < (b.data.time ?? b.id) ? -1 : 1), n = sum(l.map(x => x.data.nutrients)).total
    return <section className="list" key={s.id} aria-label={s.name}><div className="item" style={{ minHeight: '3rem' }}><span className="t b">{s.name}{l.length > 0 && <small className="tn">{e(n.energy)} {u}, {fmt(n.protein ?? 0)} g {L('de protéines', 'protein')}</small>}</span><Icon label={`${L('Ajouter à', 'Add to')} ${s.name}`} onClick={() => go(`/add?date=${date}&slot=${encodeURIComponent(s.id)}`)}><Plus color="var(--food)" /></Icon></div>
      {l.map(x => <Item key={x.id} onClick={() => setOpen(x.id)} title={<span style={x.data.planned ? { opacity: .65 } : undefined}>{x.data.name}</span>} sub={[x.data.planned && L('prévu', 'planned'), x.data.grams != null && `${fmt(x.data.grams)} g`, `${fmt(x.data.nutrients.protein ?? 0)} g ${L('prot.', 'prot.')}`, x.data.estimated && L('estimé', 'estimated')].filter(Boolean).join(' · ')} value={e(x.data.nutrients.energy)} />)}</section>
  })}{open && get('diary', open) && <EntrySheet id={open} onClose={() => setOpen(null)} />}</>
}
export function FoodPage({ date }: { date: string }) {
  const p = useProfile(), today = useToday(), diary = useList('diary'), { toast } = useUi(), prev = addDays(date, -1), y = diary.filter(d => d.data.date === prev && !d.data.planned), day = diary.filter(d => d.data.date === date), planned = day.filter(d => d.data.planned)
  const repeat = () => toast(L('Repas de la veille copiés', 'Yesterday’s meals copied'), save(y.map(x => { const { time: _, group: __, ...r } = x.data; return { kind: 'diary' as const, id: newId(), data: { ...r, date, ...(date > today ? { planned: true } : {}) } } })))
  return <main className="app"><div className="top"><DayNav date={date} base="/food" /></div><div className="stack">
    <MacroBars date={date} />
    {planned.length > 0 && date <= today && <Btn k="t" onClick={() => toast(L('Bon appétit', 'Enjoy'), save(planned.map(x => { const { planned: _, ...r } = x.data; return { kind: 'diary', id: x.id, data: r } })))}>{L(`J’ai mangé tout ce qui était prévu (${planned.length})`, `I ate everything planned (${planned.length})`)}</Btn>}
    <Meals date={date} />
    {!day.length && y.length > 0 && <Btn onClick={repeat}><Copy size={18} />{L('Reprendre les repas de la veille', 'Repeat the day before')}</Btn>}
    <h2 className="sec">{L('Outils', 'Tools')}</h2>
    <div className="list"><Item href="/recipes" icon={<Star size={20} />} title={L('Recettes et repas enregistrés', 'Recipes and saved meals')} /><Item href={`/plan-food/${addDays(today, 1)}`} icon={<CalendarClock size={20} />} title={L('Prévoir demain', 'Plan tomorrow')} /><Item href="/shopping" icon={<ShoppingBasket size={20} />} title={L('Liste de courses', 'Shopping list')} /><Item href="/nutrients" icon={<Search size={20} />} title={L('Vitamines et minéraux', 'Vitamins and minerals')} />{moduleOn(p, 'supplements') && <Item href="/supplements" icon={<Zap size={20} />} title={L('Compléments', 'Supplements')} />}{moduleOn(p, 'fasting') && <Item href="/fasting" icon={<Timer size={20} />} title={L('Jeûne', 'Fasting')} />}</div>
  </div></main>
}

const MACROS: [keyof Nutrients, string][] = [['energy', 'kcal'], ['protein', L('Protéines', 'Protein')], ['carbs', L('Glucides', 'Carbs')], ['fat', L('Lipides', 'Fat')]]
export function MacroInputs({ n, onN, all }: { n: Nutrients, onN: (n: Nutrients) => void, all?: boolean }) {
  const list: [keyof Nutrients, string][] = [...MACROS, ...(all ? [['fiber', L('Fibres', 'Fibre')], ['sugar', L('Sucres', 'Sugars')], ['satFat', L('Saturés', 'Saturates')], ['salt', L('Sel', 'Salt')]] as [keyof Nutrients, string][] : [])]
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.7rem' }}>{list.map(([k, l]) => <Field key={k} label={k === 'energy' ? L('Énergie (kcal)', 'Energy (kcal)') : `${l} (g)`}><Num value={n[k]} placeholder={k === 'energy' && energyFromMacros(n) ? String(energyFromMacros(n)) : ''} onValue={v => { const m = { ...n }; if (v == null) delete m[k]; else m[k] = v; onN(m) }} /></Field>)}</div>
}
function EntrySheet({ id, onClose }: { id: string, onClose: () => void }) {
  const e = get('diary', id)!, [d, setD] = useState(e), p = useProfile(), { toast } = useUi(), base = useRef(e)
  const grams = (g: number) => setD(x => ({ ...x, grams: g, nutrients: base.current.grams ? scale(base.current.nutrients, g / base.current.grams) : x.nutrients }))
  return <Sheet title={e.name} onClose={onClose}>
    {d.grams != null ? <Field label={L('Quantité', 'Amount')}><Stepper label={L('Grammes', 'Grams')} value={d.grams} step={10} unit="g" onValue={grams} /></Field> : null}
    {d.grams == null ? <MacroInputs n={d.nutrients} onN={n => setD({ ...d, nutrients: n })} /> : <p className="soft tn">{fmt(d.nutrients.energy ?? 0)} kcal, {fmt(d.nutrients.protein ?? 0, 1)} g {L('de protéines', 'protein')}, {fmt(d.nutrients.carbs ?? 0, 1)} g {L('de glucides', 'carbs')}, {fmt(d.nutrients.fat ?? 0, 1)} g {L('de lipides', 'fat')}</p>}
    <div className="chips">{slotsOf(p).map(s => <Chip key={s.id} on={d.slot === s.id} onClick={() => setD({ ...d, slot: s.id })}>{s.name}</Chip>)}</div>
    <Field label={L('Jour', 'Day')}><Input type="date" value={d.date} onChange={x => x.target.value && setD({ ...d, date: x.target.value })} /></Field>
    <Btn k="p" wide onClick={() => { put('diary', id, d); onClose() }}>{L('Enregistrer', 'Save')}</Btn>
    <div className="row"><Btn className="grow" onClick={() => { const { time: _, ...r } = d; add('diary', r); toast(L('Ajouté une deuxième fois', 'Added again')); onClose() }}><Copy size={18} />{L('Dupliquer', 'Duplicate')}</Btn><Btn k="d" className="grow" onClick={() => { toast(L('Supprimé', 'Deleted'), remove('diary', id)); onClose() }}><Trash2 size={18} />{L('Supprimer', 'Delete')}</Btn></div>
  </Sheet>
}

type Target = { date: string, slot: string }
const stamp = (t: Target, today: string): Partial<DiaryEntry> => t.date === today ? { time: new Date().toISOString() } : t.date > today ? { planned: true } : {}
/** Meal the clock suggests. */
export function guessSlot(slots: { id: string }[], h = new Date().getHours()) { const want = h < 10 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snacks' : 'dinner'; return slots.find(s => s.id === want)?.id ?? slots[Math.min(slots.length - 1, h < 16 ? 0 : 1)]!.id }
export function AddFood({ q }: { q: URLSearchParams }) {
  const p = useProfile(), today = useToday(), slots = slotsOf(p), date = q.get('date') ?? today, [slot, setSlot] = useState(q.get('slot') ?? guessSlot(slots)), [text, setText] = useState(''), [pick, setPick] = useState<{ f: Hit, g?: number | undefined } | null>(null), [sheet, setSheet] = useState<'scan' | 'describe' | 'quick' | 'new' | null>((q.get('open') as 'scan') ?? null), [byProtein, setByProtein] = useState(false)
  const s = useFoodSearch(text), often = useFrequent(slot), recipes = useList('recipe'), { toast } = useUi(), t = { date, slot }, { e } = useEnergy()
  const again = (x: DiaryEntry) => { const { planned: _, time: __, group: ___, importId: ____, ...r } = x; const id = newId(); buzz(); toast(L(`${x.name} ajouté`, `${x.name} added`), save([{ kind: 'diary', id, data: { ...r, ...t, ...stamp(t, today) } }])) }
  const row = (f: Hit) => <Item key={f.id} onClick={() => setPick({ f })} title={f.name} sub={[f.brand, `${fmt(f.per100.energy ?? 0)} kcal`, `${fmt(f.per100.protein ?? 0, 1)} g prot.`, f.nutriScore && `Nutri-Score ${f.nutriScore.toUpperCase()}`].filter(Boolean).join(' · ')} value={f.allergens?.some(a => p.allergens.includes(a)) ? <span className="bad b">{L('Allergène', 'Allergen')}</span> : undefined} />
  const order = (l: Hit[]) => byProtein ? [...l].sort((a, b) => (b.per100.protein ?? 0) / (b.per100.energy || 1e9) - (a.per100.protein ?? 0) / (a.per100.energy || 1e9)) : l
  return <Page title={L('Ajouter', 'Add')} parent="/food">
    <div className="chips scroll">{slots.map(x => <Chip key={x.id} on={slot === x.id} onClick={() => setSlot(x.id)}>{x.name}</Chip>)}</div>
    {date !== today && <p className="soft">{cap(dayName(date))}</p>}
    <div className="row"><Input type="search" className="grow" autoFocus={!q.get('open')} placeholder={L('Chercher un aliment', 'Search a food')} aria-label={L('Chercher un aliment', 'Search a food')} value={text} onChange={x => setText(x.target.value)} enterKeyHint="search" onKeyDown={x => { if (x.key === 'Enter' && s.canOnline && text.trim().length > 1) void s.goOnline() }} /><Icon label={L('Scanner un code-barres', 'Scan a barcode')} onClick={() => setSheet('scan')}><ScanBarcode /></Icon></div>
    {!text.trim() ? <>
      <div className="row wrap"><Btn sm k="t" onClick={() => setSheet('describe')}><MessageSquareText size={17} />{L('Décrire le repas', 'Describe the meal')}</Btn><Btn sm k="t" onClick={() => setSheet('quick')}><Zap size={17} />{L('Saisie rapide', 'Quick entry')}</Btn><Btn sm k="t" onClick={() => setSheet('new')}><Pencil size={17} />{L('Créer un aliment', 'New food')}</Btn></div>
      {recipes.length > 0 && <><h2 className="sec">{L('Recettes et repas', 'Recipes and meals')}</h2><div className="list">{recipes.slice(0, 6).map(r => <Item key={r.id} title={r.data.name} sub={`${e(perServing(r.data).energy)} kcal · ${fmt(perServing(r.data).protein ?? 0)} g prot.`} onClick={() => { toast(L(`${r.data.name} ajouté`, `${r.data.name} added`), logRecipe(r.id, r.data, 1, t, today)); leave('/food') }} right={<Plus color="var(--food)" />} />)}</div></>}
      <h2 className="sec">{L('Tes habitudes', 'Your usuals')}</h2>
      {often.length ? <div className="list">{often.map((x, i) => <div className="item" key={i}><button type="button" className="t" onClick={() => { const f = x.foodId && (catalogFood(x.foodId) ?? ((d => d && { id: x.foodId!, ...d })(get('food', x.foodId)))); if (f) setPick({ f, g: x.grams }); else again(x) }}>{x.name}<small>{[x.grams != null && `${fmt(x.grams)} g`, `${e(x.nutrients.energy)} kcal`, `${fmt(x.nutrients.protein ?? 0)} g prot.`].filter(Boolean).join(' · ')}</small></button><Icon label={`${L('Ajouter', 'Add')} ${x.name}`} onClick={() => again(x)}><Plus color="var(--food)" /></Icon></div>)}</div> : <Empty>{L('Tes aliments habituels apparaîtront ici après tes premiers repas.', 'Your usual foods will show up here after your first meals.')}</Empty>}
    </> : <>
      <div className="chips"><Chip on={byProtein} onClick={() => setByProtein(!byProtein)}>{L('Plus protéiné d’abord', 'Most protein first')}</Chip></div>
      {s.own.length > 0 && <><h2 className="sec">{L('Mes aliments', 'My foods')}</h2><div className="list">{order(s.own).map(row)}</div></>}
      {s.online.foods.length > 0 && <><h2 className="sec">{L('Produits de marque', 'Branded products')}</h2><div className="list">{order(s.online.foods).map(row)}</div></>}
      {s.canOnline && s.online.state !== 'done' && <Btn k="t" disabled={s.online.state === 'busy' || text.trim().length < 2} onClick={s.goOnline}>{s.online.state === 'busy' ? L('Recherche…', 'Searching…') : L('Chercher les produits de marque', 'Search branded products')}</Btn>}
      {s.online.state === 'error' && <p className="err">{L('Open Food Facts ne répond pas. Réessaie, ou crée l’aliment.', 'Open Food Facts is not answering. Try again, or create the food.')}</p>}
      {s.online.state === 'done' && !s.online.foods.length && <p className="soft">{L('Aucun produit de marque trouvé.', 'No branded product found.')}</p>}
      {s.local.length > 0 ? <><h2 className="sec">{L('Aliments de base', 'Basic foods')}</h2><div className="list">{order(s.local).map(row)}</div></> : s.ready && text.trim().length > 1 && !s.own.length && <Empty action={<Btn sm onClick={() => setSheet('new')}>{L('Créer cet aliment', 'Create this food')}</Btn>}>{L('Rien trouvé dans la table des aliments.', 'Nothing found in the food table.')}</Empty>}
    </>}
    {pick && <Portion f={pick.f} grams={pick.g} t={t} onClose={ok => { setPick(null); if (ok) { setText(''); setSheet(null) } }} />}
    {sheet === 'scan' && !pick && <Scan onFood={f => setPick({ f })} onNew={() => setSheet('new')} onClose={() => setSheet(null)} />}
    {sheet === 'describe' && <Describe t={t} onClose={() => setSheet(null)} />}{sheet === 'quick' && <Quick t={t} onClose={() => setSheet(null)} />}{sheet === 'new' && <FoodEditor name={text} onClose={f => { setSheet(null); if (f) setPick({ f }) }} />}
  </Page>
}
function Portion({ f, grams, t, onClose }: { f: Hit, grams?: number | undefined, t: Target, onClose: (saved?: boolean) => void }) {
  const today = useToday(), p = useProfile(), mine = get('food', f.id), [g, setG] = useState(grams ?? f.portions[0]?.g ?? 100), n = scale(f.per100, g / 100), { toast } = useUi(), unit = f.liquid ? 'ml' : 'g', warn = f.allergens?.filter(a => p.allergens.includes(a)) ?? [], [edit, setEdit] = useState(false)
  const keep = (x: Partial<Food>) => { const { id, ...d } = f; put('food', id, { ...d, ...mine, ...x }) }
  const log = () => {
    const edits: Edit[] = [{ kind: 'diary', id: newId(), data: entryFrom(f, g, { ...t, ...stamp(t, today) }) }]
    // A scanned product is kept, so it is found next time without a network.
    if (f.source === 'off' && !mine) { const { id, ...d } = f; save([{ kind: 'food', id, data: d }]) }
    buzz(); toast(L('Ajouté', 'Added'), save(edits)); onClose(true)
  }
  if (edit) return <FoodEditor id={f.id} food={{ ...f, ...mine }} onClose={() => { setEdit(false); onClose() }} />
  return <Sheet title={f.name} onClose={() => onClose()} right={<><Icon label={L('Favori', 'Favourite')} onClick={() => { keep({ favorite: !mine?.favorite }); toast(mine?.favorite ? L('Retiré des favoris', 'Removed from favourites') : L('Gardé dans tes aliments', 'Kept in your foods')) }}><Star fill={mine?.favorite ? 'currentColor' : 'none'} /></Icon><Icon label={L('Corriger cet aliment', 'Correct this food')} onClick={() => setEdit(true)}><Pencil size={20} /></Icon></>}>
    {f.brand && <p className="soft">{f.brand}</p>}{warn.length > 0 && <p className="err b">{L('Contient', 'Contains')} : {warn.join(', ')}</p>}
    <Stepper label={L('Quantité', 'Amount')} value={g} step={g < 30 ? 5 : 10} min={1} unit={unit} onValue={setG} />
    <div className="chips">{f.portions.map(x => <Chip key={x.name + x.g} on={g === x.g} onClick={() => setG(x.g)}>{x.name} ({fmt(x.g)} {unit})</Chip>)}{[50, 100, 150, 200].filter(x => !f.portions.some(y => y.g === x)).map(x => <Chip key={x} on={g === x} onClick={() => setG(x)}>{x} {unit}</Chip>)}</div>
    <div className="tiles" style={{ gridTemplateColumns: 'repeat(4,1fr)', gap: '.4rem', textAlign: 'center' }}>{([['energy', 'kcal'], ['protein', L('prot.', 'prot.')], ['carbs', L('gluc.', 'carbs')], ['fat', L('lip.', 'fat')]] as const).map(([k, l]) => <div key={k}><div className="num" style={{ fontSize: '1.35rem' }}>{n[k] == null ? '?' : fmt(n[k]!, k === 'energy' ? 0 : 1)}</div><small className="soft">{l}</small></div>)}</div>
    <p className="small soft">{f.source === 'ciqual' ? 'Ciqual 2025, Anses' : f.source === 'off' ? 'Open Food Facts' : L('Ton aliment', 'Your food')}{f.nova ? ` · NOVA ${f.nova}` : ''}{f.nutriScore ? ` · Nutri-Score ${f.nutriScore.toUpperCase()}` : ''}</p>
    <Btn k="p" wide onClick={log}>{t.date > today ? L('Prévoir', 'Plan') : L('Ajouter', 'Add')}</Btn>
  </Sheet>
}
export function FoodEditor({ id, food, name, code, onClose }: { id?: string, food?: Food, name?: string, code?: string, onClose: (f?: Hit) => void }) {
  const [f, setF] = useState<Food>(food ?? { name: name ?? '', per100: {}, portions: [], source: 'own', ...(code ? { barcode: code } : {}) }), [portion, setPortion] = useState<number | undefined>(food?.portions[0]?.g), kcal = f.per100.energy ?? energyFromMacros(f.per100), ok = f.name.trim() && kcal > 0
  const done = () => { const fid = id ?? newId(), { ...d } = { ...f, name: f.name.trim(), per100: { ...f.per100, energy: kcal }, portions: portion ? [{ name: L('1 portion', '1 serving'), g: portion }, ...f.portions.slice(1)] : [] } as Food & { id?: string }; delete d.id; put('food', fid, d); onClose({ id: fid, ...d }) }
  return <Sheet title={id ? L('Corriger l’aliment', 'Correct the food') : L('Nouvel aliment', 'New food')} onClose={() => onClose()}><Field label={L('Nom', 'Name')}><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field><Field label={L('Marque', 'Brand')}><Input value={f.brand ?? ''} onChange={e => setF({ ...f, brand: e.target.value })} /></Field>
    <p className="b">{L('Pour 100 g', 'Per 100 g')}</p><MacroInputs all n={f.per100} onN={n => setF({ ...f, per100: n })} /><Field label={L('Poids d’une portion (g)', 'Weight of a serving (g)')}><Num value={portion} onValue={setPortion} /></Field><Btn k="p" wide disabled={!ok} onClick={done}>{L('Enregistrer', 'Save')}</Btn></Sheet>
}
function Quick({ t, onClose }: { t: Target, onClose: () => void }) {
  const [name, setName] = useState(''), [n, setN] = useState<Nutrients>({}), kcal = n.energy ?? energyFromMacros(n), today = useToday(), { toast } = useUi()
  return <Sheet title={L('Saisie rapide', 'Quick entry')} onClose={onClose}><Field label={L('Quoi', 'What')}><Input value={name} placeholder={L('Restaurant, plat maison…', 'Restaurant, home cooking…')} onChange={e => setName(e.target.value)} /></Field><MacroInputs n={n} onN={setN} /><Btn k="p" wide disabled={!kcal} onClick={() => { toast(L('Ajouté', 'Added'), save([{ kind: 'diary', id: newId(), data: { ...t, name: name.trim() || L('Saisie rapide', 'Quick entry'), nutrients: { ...n, energy: kcal }, estimated: true, ...stamp(t, today) } }])); onClose() }}>{L('Ajouter', 'Add')} {kcal ? `${fmt(kcal)} kcal` : ''}</Btn></Sheet>
}
/** Written or dictated meal, matched against the tables. The person checks before anything is saved. */
function Describe({ t, onClose }: { t: Target, onClose: () => void }) {
  type Line = { on: boolean, f: Hit | null, g: number, options: Hit[], query: string }
  const [text, setText] = useState(''), [lines, setLines] = useState<Line[] | null>(null), mine = useList('food'), today = useToday(), { toast } = useUi()
  const match = async () => { await loadCatalog(); setLines(parseMeal(text).map(p => { const own = mine.filter(f => f.data.name.toLowerCase().includes(p.query.toLowerCase())).map(f => ({ id: f.id, ...f.data })), options = [...own, ...searchLocal(p.query, 6)], f = options[0] ?? null, unit = f?.portions[0]?.g ?? 100; return { on: !!f, f, options, query: p.query, g: Math.round(p.grams ?? unit * (p.count ?? 1)) } })) }
  const set = (i: number, c: Partial<Line>) => setLines(l => l!.map((x, k) => k === i ? { ...x, ...c } : x)), chosen = lines?.filter(l => l.on && l.f) ?? [], kcal = chosen.reduce((a, l) => a + (l.f!.per100.energy ?? 0) * l.g / 100, 0)
  return <Sheet title={L('Décrire le repas', 'Describe the meal')} onClose={onClose}>
    <textarea className="in" autoFocus value={text} placeholder={L('2 œufs, 150 g de pommes de terre, une courgette et 200 g de skyr', '2 eggs, 150 g potatoes, one courgette and 200 g skyr')} aria-label={L('Ton repas', 'Your meal')} onChange={e => { setText(e.target.value); setLines(null) }} />
    {!lines ? <Btn k="p" wide disabled={!text.trim()} onClick={() => void match()}>{L('Trouver les aliments', 'Find the foods')}</Btn> : <>
      {lines.map((l, i) => <div key={i} className="stack" style={{ gap: '.4rem', opacity: l.on ? 1 : .5 }}><div className="row"><input type="checkbox" checked={l.on} disabled={!l.f} aria-label={l.query} onChange={e => set(i, { on: e.target.checked })} style={{ width: '1.4rem', height: '1.4rem', accentColor: 'var(--act)' }} />{l.f ? <select className="in grow" value={l.f.id} aria-label={l.query} onChange={e => set(i, { f: l.options.find(o => o.id === e.target.value)! })}>{l.options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select> : <span className="grow">{l.query} : {L('introuvable', 'not found')}</span>}</div>{l.f && <div className="row"><Stepper label={`${L('Grammes de', 'Grams of')} ${l.query}`} value={l.g} step={10} min={1} unit="g" onValue={g => set(i, { g })} /><span className="soft small tn">{fmt((l.f.per100.energy ?? 0) * l.g / 100)} kcal</span></div>}</div>)}
      <Btn k="p" wide disabled={!chosen.length} onClick={() => { toast(L(`${chosen.length} aliments ajoutés`, `${chosen.length} foods added`), save(chosen.map(l => ({ kind: 'diary' as const, id: newId(), data: { ...entryFrom(l.f!, l.g, { ...t, ...stamp(t, today) }), estimated: true } })))); onClose() }}>{L('Ajouter', 'Add')} {fmt(kcal)} kcal</Btn></>}
  </Sheet>
}
function Scan({ onFood, onNew, onClose }: { onFood: (f: Hit) => void, onNew: () => void, onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null), foods = useList('food'), [code, setCode] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [cam, setCam] = useState(true), lock = useRef(false)
  const find = async (c: string) => {
    if (lock.current) return
    lock.current = true; setCode(c); setMsg('')
    const own = foods.find(f => f.data.barcode === c)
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
        const { readBarcodes } = await import('../lib/scan.ts')
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } })
        const v = video.current; if (stop || !v) { stream.getTracks().forEach(t => t.stop()); return }
        v.srcObject = stream; await v.play()
        const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!
        while (!stop) { if (!lock.current && v.videoWidth) { c.width = 800; c.height = 800 * v.videoHeight / v.videoWidth; x.drawImage(v, 0, 0, c.width, c.height); const r = await readBarcodes(x.getImageData(0, 0, c.width, c.height)); if (r && !stop) { buzz(30); void cb.current(r) } } await new Promise(r => setTimeout(r, 140)) }
      } catch { if (!stop) setCam(false) }
    })()
    return () => { stop = true; stream?.getTracks().forEach(t => t.stop()) }
  }, [])
  return <Sheet title={L('Scanner', 'Scan')} onClose={onClose}>{cam ? <video ref={video} className="video" muted playsInline /> : <p className="soft">{L('Pas d’accès à la caméra. Tape le code-barres.', 'No camera access. Type the barcode.')}</p>}<div className="row"><Input className="grow" inputMode="numeric" value={code} aria-label={L('Code-barres', 'Barcode')} placeholder={L('Code-barres', 'Barcode')} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /><Btn k="p" disabled={busy || code.length < 6} onClick={() => { lock.current = false; void find(code) }}><Barcode size={18} />{L('Chercher', 'Look up')}</Btn></div>{busy && <p className="soft">{L('Recherche du produit…', 'Looking up the product…')}</p>}{msg && <><p className="err">{msg}</p><Btn onClick={onNew}>{L('Créer l’aliment', 'Create the food')}</Btn></>}</Sheet>
}

export const perServing = (r: Recipe): Nutrients => scale(sum(r.ingredients.map(i => i.nutrients)).total, 1 / r.servings)
const logRecipe = (id: string, r: Recipe, servings: number, t: Target, today: string) => r.type === 'meal'
  ? save(((group: string) => r.ingredients.map(i => ({ kind: 'diary' as const, id: newId(), data: { ...t, name: i.name, nutrients: scale(i.nutrients, servings), group, ...(i.grams != null ? { grams: i.grams * servings } : {}), ...(i.foodId ? { foodId: i.foodId } : {}), ...stamp(t, today) } })))(newId()))
  : save([{ kind: 'diary', id: newId(), data: { ...t, name: r.name, recipeId: id, nutrients: scale(perServing(r), servings), qty: servings, ...(r.cookedG ? { grams: Math.round(r.cookedG / r.servings * servings) } : {}), ...stamp(t, today) } }])
export function Recipes() {
  const list = useList('recipe'), foods = useList('food'), [edit, setEdit] = useState<Hit | null>(null)
  return <Page title={L('Recettes et repas', 'Recipes and meals')} parent="/food" right={<Icon label={L('Nouvelle recette', 'New recipe')} onClick={() => go('/recipe/new')}><Plus /></Icon>}>
    {list.length ? <div className="list">{list.map(r => <Item key={r.id} href={`/recipe/${r.id}`} title={r.data.name} sub={`${fmt(perServing(r.data).energy ?? 0)} kcal · ${fmt(perServing(r.data).protein ?? 0)} g ${L('prot. par part', 'prot. per serving')}`} />)}</div> : <Empty action={<Btn k="p" onClick={() => go('/recipe/new')}>{L('Créer une recette', 'Create a recipe')}</Btn>}>{L('Enregistre un plat que tu refais souvent : une gamelle s’ajoute ensuite en un geste.', 'Save a dish you cook often: a lunch box is then one tap away.')}</Empty>}
    {foods.length > 0 && <><h2 className="sec">{L('Mes aliments', 'My foods')}</h2><div className="list">{foods.map(f => <Item key={f.id} title={f.data.name} sub={[f.data.brand, `${fmt(f.data.per100.energy ?? 0)} kcal / 100 g`].filter(Boolean).join(' · ')} onClick={() => setEdit({ id: f.id, ...f.data })} chevron />)}</div></>}
    {edit && <FoodEditor id={edit.id} food={edit} onClose={() => setEdit(null)} />}
  </Page>
}
export function RecipePage({ id }: { id: string }) {
  const [r, setR] = useState<Recipe>(() => get('recipe', id) ?? { name: '', servings: 2, ingredients: [], type: 'recipe' }), [q, setQ] = useState(''), s = useFoodSearch(q), { toast, ask } = useUi(), today = useToday(), p = useProfile(), n = perServing(r), isNew = id === 'new', [n2, setN2] = useState(1), [paste, setPaste] = useState<string | null>(null)
  const set = (c: Partial<Recipe>) => setR({ ...r, ...c }), addF = (f: Hit, g = f.portions[0]?.g ?? 100) => { set({ ingredients: [...r.ingredients, { foodId: f.id, name: f.name, grams: g, nutrients: scale(f.per100, g / 100) }] }); setQ('') }
  const grams = (i: number, g: number) => set({ ingredients: r.ingredients.map((x, k) => k === i ? { ...x, grams: g, nutrients: scale(x.nutrients, g / (x.grams || g)) } : x) })
  return <Page title={isNew ? L('Nouvelle recette', 'New recipe') : r.name} parent="/recipes" right={!isNew && <Icon label={L('Supprimer', 'Delete')} onClick={async () => { if (await ask({ title: L('Supprimer cette recette ?', 'Delete this recipe?'), ok: L('Supprimer', 'Delete'), danger: true })) { toast(L('Supprimée', 'Deleted'), remove('recipe', id)); leave('/recipes') } }}><Trash2 /></Icon>}>
    {!isNew && <section className="card stack"><div className="row between"><span><b className="num" style={{ fontSize: '1.5rem' }}>{fmt((n.energy ?? 0) * n2)}</b> kcal, {fmt((n.protein ?? 0) * n2)} g {L('de protéines', 'protein')}</span></div><Stepper label={L('Parts', 'Servings')} value={n2} step={0.5} min={0.5} unit={L('part(s)', 'serving(s)')} onValue={setN2} /><Btn k="p" onClick={() => { toast(L('Ajouté à aujourd’hui', 'Added to today'), logRecipe(id, r, n2, { date: today, slot: guessSlot(slotsOf(p)) }, today)) }}>{L('Ajouter à aujourd’hui', 'Add to today')}</Btn><Btn onClick={() => { const d = addDays(today, 1); toast(L('Prévu demain midi', 'Planned for tomorrow lunch'), logRecipe(id, r, n2, { date: d, slot: slotsOf(p).find(x => x.id === 'lunch')?.id ?? slotsOf(p)[0]!.id }, today)) }}>{L('Gamelle de demain midi', 'Tomorrow’s lunch box')}</Btn></section>}
    <section className="card stack"><Field label={L('Nom', 'Name')}><Input value={r.name} onChange={e => set({ name: e.target.value })} /></Field><Seg label={L('Type', 'Type')} value={r.type} onValue={type => set({ type })} options={[['recipe', L('Plat à partager', 'Dish in servings')], ['meal', L('Repas tout prêt', 'Ready-made meal')]]} /><Field label={L('Nombre de parts', 'Servings')}><Stepper label={L('Nombre de parts', 'Servings')} value={r.servings} min={1} onValue={v => set({ servings: v })} /></Field><Field label={L('Poids total cuit (g)', 'Total cooked weight (g)')} hint={L('Facultatif, pour peser ta part.', 'Optional, to weigh your share.')}><Num value={r.cookedG} onValue={v => { const { cookedG: _, ...x } = r; setR(v ? { ...x, cookedG: v } : x) }} /></Field></section>
    <h2 className="sec">{L('Ingrédients', 'Ingredients')}<Btn sm k="g" onClick={() => setPaste('')}>{L('Coller une liste ou un lien', 'Paste a list or a link')}</Btn></h2>
    {r.ingredients.length > 0 && <div className="list">{r.ingredients.map((x, i) => <div className="item" key={i}><span className="t">{x.name}<small className="tn">{fmt(x.nutrients.energy ?? 0)} kcal</small></span><div style={{ width: '5.4rem' }}><Num aria-label={`${L('Grammes', 'Grams')} ${x.name}`} value={x.grams} onValue={g => g && grams(i, g)} style={{ textAlign: 'right' }} /></div>g<Icon label={`${L('Retirer', 'Remove')} ${x.name}`} onClick={() => set({ ingredients: r.ingredients.filter((_, k) => k !== i) })}><Trash2 size={18} /></Icon></div>)}</div>}
    <Input type="search" placeholder={L('Ajouter un ingrédient', 'Add an ingredient')} aria-label={L('Ajouter un ingrédient', 'Add an ingredient')} value={q} onChange={e => setQ(e.target.value)} />{q.trim().length > 1 && <div className="list">{[...s.own, ...s.local].slice(0, 12).map(f => <Item key={f.id} title={f.name} sub={`${fmt(f.per100.energy ?? 0)} kcal / 100 g`} onClick={() => addF(f)} />)}</div>}
    <Field label={L('Préparation', 'Method')}><textarea className="in" value={r.steps ?? ''} onChange={e => set({ steps: e.target.value })} /></Field>
    <p className="soft tn">{L('Par part', 'Per serving')} : {fmt(n.energy ?? 0)} kcal, {fmt(n.protein ?? 0)} g {L('prot.', 'prot.')}, {fmt(n.carbs ?? 0)} g {L('gluc.', 'carbs')}, {fmt(n.fat ?? 0)} g {L('lip.', 'fat')}</p>
    <Btn k="p" wide disabled={!r.name.trim() || !r.ingredients.length} onClick={() => { put('recipe', isNew ? newId() : id, { ...r, name: r.name.trim() }); toast(L('Recette enregistrée', 'Recipe saved')); leave('/recipes') }}>{L('Enregistrer', 'Save')}</Btn>
    {paste != null && <Sheet title={L('Liste ou lien', 'List or link')} onClose={() => setPaste(null)}><textarea className="in" autoFocus value={paste} onChange={e => setPaste(e.target.value)} placeholder={'500 g de poulet\n3 courgettes\n1 oignon\n\nou https://…'} /><Btn k="p" wide onClick={async () => { await loadCatalog(); let text = paste, more: Partial<Recipe> = {}; const link = paste.trim().match(/^https:\/\/\S+$/)?.[0]; if (link) { try { const { recipe: x } = await api<{ recipe: { name: string, servings: number, ingredients: string[], steps: string } }>('/api/recipe-import', { url: link }); text = x.ingredients.map(i => i.replace(/,/g, '.')).join('\n'); more = { name: x.name, servings: x.servings, steps: x.steps, url: link } } catch { toast(L('Pas de recette lisible à cette adresse', 'No readable recipe at this address')); return } } const found = parseMeal(text).flatMap(x => { const f = searchLocal(x.query, 1)[0]; const g = Math.round(x.grams ?? (f?.portions[0]?.g ?? 100) * (x.count ?? 1)); return f ? [{ foodId: f.id, name: f.name, grams: g, nutrients: scale(f.per100, g / 100) }] : [] }); set({ ...more, ingredients: [...r.ingredients, ...found] }); setPaste(null); toast(L(`${found.length} ingrédients trouvés, vérifie-les`, `${found.length} ingredients found, check them`)) }}>{L('Ajouter', 'Add')}</Btn></Sheet>}
  </Page>
}

/** A day built from meals this person really ate, sized to the target. */
export function PlanFood({ date }: { date: string }) {
  const s = useSource(), b = useBody(s), t = targetsOn(s, b, date), p = useProfile(), slots = slotsOf(p), [seed, setSeed] = useState(0), { toast } = useUi(), today = useToday(), have = s.diary.filter(d => d.data.date === date)
  const idea = useMemo(() => {
    if (!t) return null
    const groups = new Map<string, DiaryEntry[]>(); for (const { data: d } of s.diary) if (!d.planned && d.date > addDays(today, -60) && d.date < date) { const k = `${d.date}|${d.slot}`; groups.set(k, [...(groups.get(k) ?? []), d]) }
    const pool = new Map<string, { l: DiaryEntry[], n: Nutrients }[]>(); for (const [k, l] of groups) { const n = sum(l.map(x => x.nutrients)).total, slot = k.split('|')[1]!; if ((n.energy ?? 0) > 80) pool.set(slot, [...(pool.get(slot) ?? []), { l, n }]) }
    const use = [...pool.keys()].filter(k => slots.some(x => x.id === k)); if (!use.length) return null
    let best: { l: DiaryEntry[], n: Nutrients }[] | null = null, bs = Infinity, r = seed * 7919 + 17; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647
    for (let i = 0; i < 400; i++) { const c = use.map(k => pool.get(k)![Math.floor(rnd() * pool.get(k)!.length)]!), n = sum(c.map(x => x.n)).total, f = Math.min(1.25, Math.max(0.75, t.kcal / (n.energy || 1))), score = Math.abs((n.energy ?? 0) * f - t.kcal) / t.kcal + Math.max(0, t.protein - (n.protein ?? 0) * f) / t.protein * 1.5 + rnd() * 0.08; if (score < bs) { bs = score; best = c } }
    const n = sum(best!.map(x => x.n)).total, f = Math.min(1.25, Math.max(0.75, t.kcal / (n.energy || 1)))
    return best!.flatMap(x => x.l).map(({ time: _, group: __, ...d }) => { const g = d.grams ? Math.max(5, Math.round(d.grams * f / 5) * 5) : undefined, k = g ? g / d.grams! : 1; return { ...d, date, planned: true, nutrients: scale(d.nutrients, k), ...(g ? { grams: g } : {}) } })
  }, [s, t?.kcal, seed, date])
  const n = idea && sum(idea.map(x => x.nutrients)).total
  return <Page title={cap(dayName(date, { weekday: 'long', day: 'numeric', month: 'short' }))} parent="/food"><MacroBars date={date} compact />{have.length > 0 && <Meals date={date} />}
    <Btn onClick={() => go(`/add?date=${date}`)}><Plus size={18} />{L('Ajouter un aliment', 'Add a food')}</Btn>
    {!have.length && (idea ? <><h2 className="sec">{L('Proposition, avec tes repas', 'A suggestion, from your meals')}</h2><div className="list">{idea.map((d, i) => <Item key={i} title={d.name} sub={[slots.find(x => x.id === d.slot)?.name, d.grams && `${fmt(d.grams)} g`].filter(Boolean).join(' · ')} value={fmt(d.nutrients.energy ?? 0)} />)}</div><p className="soft">{fmt(n!.energy ?? 0)} kcal, {fmt(n!.protein ?? 0)} g {L('de protéines', 'protein')}</p><div className="row"><Btn className="grow" onClick={() => setSeed(seed + 1)}>{L('Autre idée', 'Another idea')}</Btn><Btn k="p" className="grow" onClick={() => toast(L('Journée prévue', 'Day planned'), save(idea.map(d => ({ kind: 'diary' as const, id: newId(), data: d }))))}>{L('Garder', 'Keep')}</Btn></div></> : <Empty>{L('Après quelques jours de repas notés, je pourrai te proposer une journée complète.', 'After a few days of logged meals, a whole day can be suggested here.')}</Empty>)}
    {have.length > 0 && <Btn onClick={() => go('/shopping')}><ShoppingBasket size={18} />{L('Faire la liste de courses', 'Make the shopping list')}</Btn>}
  </Page>
}
export function Shopping() {
  const list = useList('shopping'), diary = useList('diary'), today = useToday(), [t, setT] = useState(''), { toast } = useUi(), sorted = [...list].sort((a, b) => +!!a.data.checked - +!!b.data.checked)
  const fromPlan = () => { const m = new Map<string, number>(); for (const { data: d } of diary) if (d.planned && d.date >= today && d.date <= addDays(today, 7)) m.set(d.name, (m.get(d.name) ?? 0) + (d.grams ?? 0)); const have = new Set(list.map(x => x.data.name)); const e = [...m].filter(([n]) => !have.has(n)).map(([name, g]) => ({ kind: 'shopping' as const, id: newId(), data: { name, fromPlan: true, ...(g ? { amount: `${fmt(g)} g` } : {}) } })); if (e.length) toast(L(`${e.length} articles ajoutés`, `${e.length} items added`), save(e)); else toast(L('Rien de nouveau à acheter dans les 7 jours prévus', 'Nothing new to buy in the planned week')) }
  const text = sorted.filter(x => !x.data.checked).map(x => `- ${x.data.name}${x.data.amount ? ` (${x.data.amount})` : ''}`).join('\n')
  return <Page title={L('Courses', 'Shopping')} parent="/food"><form className="row" onSubmit={e => { e.preventDefault(); if (t.trim()) { add('shopping', { name: t.trim() }); setT('') } }}><Input className="grow" value={t} onChange={e => setT(e.target.value)} placeholder={L('Ajouter un article', 'Add an item')} aria-label={L('Ajouter un article', 'Add an item')} /><Btn k="p" type="submit">{L('Ajouter', 'Add')}</Btn></form><Btn onClick={fromPlan}>{L('Reprendre les repas prévus', 'Add what is planned')}</Btn>
    {sorted.length ? <><div className="list">{sorted.map(x => <label className="item" key={x.id} style={{ cursor: 'pointer' }}><input type="checkbox" checked={!!x.data.checked} onChange={e => put('shopping', x.id, { ...x.data, checked: e.target.checked })} style={{ width: '1.5rem', height: '1.5rem', accentColor: 'var(--ok)' }} /><span className="t" style={x.data.checked ? { textDecoration: 'line-through', opacity: .55 } : undefined}>{x.data.name}</span><span className="v">{x.data.amount}</span></label>)}</div><div className="row">{text && <Btn className="grow" onClick={() => { void navigator.clipboard.writeText(text).then(() => toast(L('Liste copiée', 'List copied'))) }}><Copy size={18} />{L('Copier', 'Copy')}</Btn>}{sorted.some(x => x.data.checked) && <Btn className="grow" onClick={() => toast(L('Articles cochés retirés', 'Ticked items removed'), save(sorted.filter(x => x.data.checked).map(x => ({ kind: 'shopping' as const, id: x.id }))))}>{L('Retirer les cochés', 'Clear ticked')}</Btn>}</div></> : <Empty>{L('Ta liste est vide.', 'Your list is empty.')}</Empty>}</Page>
}
export { setProfile }
