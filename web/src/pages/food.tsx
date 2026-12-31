import { CalendarCheck, CalendarClock, CalendarDays, ChevronLeft, ChevronRight, Copy, Dumbbell, Ellipsis, Plus, ScanBarcode, Search, ShoppingBasket, Sofa, Star, Timer, Trash2, Zap } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { addDays } from '@openlife/shared/dates.ts'
import { gramsOf, parseMeal } from '@openlife/shared/mealtext.ts'
import { mealTargets, scale, sum } from '@openlife/shared/nutrition.ts'
import { newId, type DiaryEntry, type Nutrients, type Recipe } from '@openlife/shared/schema.ts'
import { dayTotals, isTraining, proteinMeals, targetsOn } from '@openlife/shared/summary.ts'
import { toBuy } from '@openlife/shared/weekplan.ts'
import { moduleOn, setProfile, slotsOf, useBody, useProfile, useSource, useToday } from '../lib/derive.ts'
import type { Table } from '@openlife/shared/foodtable.ts'
import { copyOf, loadCatalog, searchLocal, searchOwn, useFoodSearch, type Hit } from '../lib/foods.ts'
import { api } from '../lib/api.ts'
import { L, cap, dayName, fmt, getLang } from '../lib/i18n.ts'
import { U } from '../lib/units.ts'
import { go, leave } from '../lib/router.ts'
import { add, get, put, remove, save, useList } from '../lib/store.ts'
import { Bar, Btn, Chip, Empty, Field, Icon, Input, Item, Num, Page, Seg, Sheet, Stepper, useUi } from '../ui/kit.tsx'
import { Amount } from '../ui/units.tsx'
import { BalanceCard } from './food/balance.tsx'
import { MacroInputs, guessSlot, logEdits, perServing, recipeEntries, useEnergy, type Target } from './food/common.tsx'
import { MealSheet } from './food/meal.tsx'
import { FoodEditor, Scan } from './food/product.tsx'
import { SortBy, SortTag, sortHits, useFoodSort } from './food/sort.tsx'
import { TableFile, TableImport, useOwnTable } from './food/table.tsx'
import { Dictate } from './food/voice.tsx'
import { FoodAhead } from './food/ahead.tsx'
import { DishPhoto, Thumb, dropPhoto } from './food/photo.tsx'
import { PlanCard } from './food/week.tsx'

export { FoodAhead, useEnergy }
const logRecipe = (id: string, r: Recipe, servings: number, t: Target, today: string) => save(logEdits(t, today, recipeEntries(id, r, servings)))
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
    {(s.profile.trainingDayKcal > 0 || s.profile.dayTypes?.[date]) && <DayType date={date} training={isTraining(s, date)} />}
    {!compact && b.kg && <p className="small soft">{L(`Minimum protéines : ${t.proteinMin} g. Repas assez protéinés : ${proteinMeals(list, b.kg)} (au moins ${Math.round(b.kg * 0.4)} g chacun).`, `Protein minimum: ${t.proteinMin} g. Meals with enough protein: ${proteinMeals(list, b.kg)} (at least ${Math.round(b.kg * 0.4)} g each).`)}{t.floor && ' ' + L('Objectif relevé : jamais sous ta dépense au repos.', 'Target raised: never below your resting burn.')}</p>}
  </section>
}
/** One tap moves the day between training and rest: only its calories change, the training plan stays. */
function DayType({ date, training }: { date: string, training: boolean }) {
  const p = useProfile(), { toast } = useUi(), said = p.dayTypes?.[date]
  const set = (v: 'training' | 'rest' | null) => { const keep = Object.fromEntries(Object.entries(p.dayTypes ?? {}).filter(([d]) => d > addDays(date, -90) && d !== date)); setProfile({ dayTypes: v ? { ...keep, [date]: v } : keep }) }
  return <div className="row"><Chip aria-label={training ? L('Jour de séance, passer en jour de repos', 'Training day, switch to rest day') : L('Jour de repos, passer en jour de séance', 'Rest day, switch to training day')} onClick={() => { const v = training ? 'rest' : 'training'; set(v); toast(v === 'training' ? L('Compté comme jour de séance', 'Counted as a training day') : L('Compté comme jour de repos', 'Counted as a rest day'), () => set(said ?? null)) }}>{training ? <Dumbbell size={16} color="var(--sport)" /> : <Sofa size={16} />}{training ? L('Jour de séance', 'Training day') : L('Jour de repos', 'Rest day')}</Chip>{said && <Btn sm k="g" onClick={() => set(null)}>{L('Automatique', 'Automatic')}</Btn>}</div>
}
export function Meals({ date }: { date: string }) {
  const s = useSource(), b = useBody(s), p = s.profile, diary = useList('diary'), [open, setOpen] = useState<string | null>(null), [meal, setMeal] = useState<string | null>(null), { u, e } = useEnergy(), t = targetsOn(s, b, date), goals = t && mealTargets(slotsOf(p), t), day = diary.filter(d => d.data.date === date), slots = slotsOf(p), known = new Set(slots.map(s => s.id)), extra = [...new Set(day.map(d => d.data.slot))].filter(s => !known.has(s)).map(s => ({ id: s, name: s })), picked = meal && [...slots, ...extra].find(x => x.id === meal)
  return <>{[...slots, ...extra].map(s => {
    const l = day.filter(d => d.data.slot === s.id).sort((a, b) => (a.data.time ?? a.id) < (b.data.time ?? b.id) ? -1 : 1), n = sum(l.map(x => x.data.nutrients)).total, goal = goals?.get(s.id)
    return <section className="list" key={s.id} aria-label={s.name}><div className="item" style={{ minHeight: '3rem' }}><span className="t b">{s.name}{(l.length > 0 || goal) && <small className="tn">{e(n.energy)}{goal?.kcal ? ` / ${e(goal.kcal)}` : ''} {u}, {fmt(n.protein ?? 0)}{goal?.protein ? ` / ${fmt(goal.protein)}` : ''} g {goal ? 'prot.' : L('de protéines', 'protein')}</small>}</span>{l.length > 0 && <Icon label={`${L('Options de', 'Options for')} ${s.name}`} onClick={() => setMeal(s.id)}><Ellipsis size={20} className="soft" /></Icon>}<Icon label={`${L('Ajouter à', 'Add to')} ${s.name}`} onClick={() => go(`/add?date=${date}&slot=${encodeURIComponent(s.id)}`)}><Plus color="var(--food)" /></Icon></div>
      {l.map(x => <Item key={x.id} onClick={() => setOpen(x.id)} title={<span style={x.data.planned ? { opacity: .65 } : undefined}>{x.data.name}</span>} sub={[x.data.planned && L('prévu', 'planned'), x.data.grams != null && U.amount(x.data.grams, x.data.ml != null), `${fmt(x.data.nutrients.protein ?? 0)} g ${L('prot.', 'prot.')}`, x.data.estimated && L('estimé', 'estimated')].filter(Boolean).join(' · ')} value={e(x.data.nutrients.energy)} />)}</section>
  })}{open && get('diary', open) && <EntrySheet id={open} onClose={() => setOpen(null)} />}{picked && <MealSheet name={picked.name} date={date} entries={day.filter(d => d.data.slot === picked.id).map(d => d.data)} onClose={() => setMeal(null)} />}</>
}
export function FoodPage({ date }: { date: string }) {
  const p = useProfile(), today = useToday(), diary = useList('diary'), { toast } = useUi(), prev = addDays(date, -1), y = diary.filter(d => d.data.date === prev && !d.data.planned), day = diary.filter(d => d.data.date === date), planned = day.filter(d => d.data.planned)
  const repeat = () => toast(L('Repas de la veille copiés', 'Yesterday’s meals copied'), save(y.map(x => { const { time: _, group: __, ...r } = x.data; return { kind: 'diary' as const, id: newId(), data: { ...r, date, ...(date > today ? { planned: true } : {}) } } })))
  return <main className="app"><div className="top"><DayNav date={date} base="/food" /></div><div className="stack">
    <MacroBars date={date} />
    {planned.length > 0 && date <= today && <Btn k="t" onClick={() => toast(L('Bon appétit', 'Enjoy'), save(planned.map(x => { const { planned: _, ...r } = x.data; return { kind: 'diary', id: x.id, data: r } })))}>{L(`J’ai mangé tout ce qui était prévu (${planned.length})`, `I ate everything planned (${planned.length})`)}</Btn>}
    <PlanCard date={date} />
    <Meals date={date} />
    {!day.length && y.length > 0 && <Btn onClick={repeat}><Copy size={18} />{L('Reprendre les repas de la veille', 'Repeat the day before')}</Btn>}
    <BalanceCard date={date} />
    <h2 className="sec">{L('Outils', 'Tools')}</h2>
    <div className="list"><Item href="/food-month" icon={<CalendarDays size={20} />} title={L('Calendrier et statistiques', 'Calendar and statistics')} /><Item href="/meal-plan" icon={<CalendarCheck size={20} />} title={L('Plan de la semaine', 'Weekly plan')} /><Item href="/recipes" icon={<Star size={20} />} title={L('Recettes et repas enregistrés', 'Recipes and saved meals')} /><Item href="/food-ahead" icon={<CalendarClock size={20} />} title={L('Prévoir mes repas', 'Plan my meals')} sub={L('Demain ou n’importe quel jour', 'Tomorrow or any day')} /><Item href="/shopping" icon={<ShoppingBasket size={20} />} title={L('Liste de courses', 'Shopping list')} /><Item href="/nutrients" icon={<Search size={20} />} title={L('Vitamines et minéraux', 'Vitamins and minerals')} />{moduleOn(p, 'supplements') && <Item href="/supplements" icon={<Zap size={20} />} title={L('Compléments', 'Supplements')} />}{moduleOn(p, 'fasting') && <Item href="/fasting" icon={<Timer size={20} />} title={L('Jeûne', 'Fasting')} />}</div>
  </div></main>
}

function EntrySheet({ id, onClose }: { id: string, onClose: () => void }) {
  const e = get('diary', id)!, [d, setD] = useState(e), p = useProfile(), { toast } = useUi(), base = useRef(e)
  const grams = (g: number) => setD(x => ({ ...x, grams: g, ...(x.ml != null ? { ml: g } : {}), nutrients: base.current.grams ? scale(base.current.nutrients, g / base.current.grams) : x.nutrients }))
  return <Sheet title={e.name} onClose={onClose}>
    {d.grams != null ? <Field label={L('Quantité', 'Amount')}><Amount ml={d.ml != null} label={L('Quantité', 'Amount')} value={d.grams} onValue={grams} /></Field> : null}
    {d.grams == null ? <MacroInputs n={d.nutrients} onN={n => setD({ ...d, nutrients: n })} /> : <p className="soft tn">{U.kcal.s(d.nutrients.energy ?? 0)}, {fmt(d.nutrients.protein ?? 0, 1)} g {L('de protéines', 'protein')}, {fmt(d.nutrients.carbs ?? 0, 1)} g {L('de glucides', 'carbs')}, {fmt(d.nutrients.fat ?? 0, 1)} g {L('de lipides', 'fat')}</p>}
    <div className="chips">{slotsOf(p).map(s => <Chip key={s.id} on={d.slot === s.id} onClick={() => setD({ ...d, slot: s.id })}>{s.name}</Chip>)}</div>
    <Field label={L('Jour', 'Day')}><Input type="date" value={d.date} onChange={x => x.target.value && setD({ ...d, date: x.target.value })} /></Field>
    <Btn k="p" wide onClick={() => { put('diary', id, d); onClose() }}>{L('Enregistrer', 'Save')}</Btn>
    <div className="row"><Btn className="grow" onClick={() => { const { time: _, ...r } = d; add('diary', r); toast(L('Ajouté une deuxième fois', 'Added again')); onClose() }}><Copy size={18} />{L('Dupliquer', 'Duplicate')}</Btn><Btn k="d" className="grow" onClick={() => { toast(L('Supprimé', 'Deleted'), remove('diary', id)); onClose() }}><Trash2 size={18} />{L('Supprimer', 'Delete')}</Btn></div>
  </Sheet>
}

export function Recipes() {
  const list = useList('recipe'), [edit, setEdit] = useState<Hit | null>(null)
  return <Page title={L('Recettes et repas', 'Recipes and meals')} parent="/food" right={<Icon label={L('Nouvelle recette', 'New recipe')} onClick={() => go('/recipe/new')}><Plus /></Icon>}>
    {list.length ? <div className="list">{list.map(r => <Item key={r.id} href={`/recipe/${r.id}`} {...(r.data.mediaId ? { icon: <Thumb id={r.data.mediaId} /> } : {})} title={r.data.name} sub={`${U.kcal.s(perServing(r.data).energy ?? 0)} · ${fmt(perServing(r.data).protein ?? 0)} g ${L('prot. par part', 'prot. per serving')}`} />)}</div> : <Empty action={<Btn k="p" onClick={() => go('/recipe/new')}>{L('Créer une recette', 'Create a recipe')}</Btn>}>{L('Enregistre un plat que tu refais souvent : une gamelle s’ajoute ensuite en un geste.', 'Save a dish you cook often: a lunch box is then one tap away.')}</Empty>}
    <OwnFoods onEdit={setEdit} />
    {edit && <FoodEditor id={edit.id} food={edit} onClose={() => setEdit(null)} />}
  </Page>
}
/** Everything the person made, corrected, scanned or imported. It can be thousands: only a part is drawn. */
function OwnFoods({ onEdit }: { onEdit: (f: Hit) => void }) {
  const foods = useList('food'), [q, setQ] = useState(''), [show, setShow] = useState(30), [by, setBy] = useFoodSort(), [table, setTable] = useState<{ table: Table, name: string } | null>(null), keep = useOwnTable(), all = useMemo(() => { const c = new Intl.Collator(getLang()); return foods.map(f => ({ id: f.id, ...f.data })).sort((a, b) => c.compare(a.name, b.name)) }, [foods]), l = useMemo(() => sortHits(q.trim() ? searchOwn(q, 200) : all, by), [all, q, by])
  return <><h2 className="sec">{L('Mes aliments', 'My foods')}{foods.length > 0 && <span className="small soft tn">{fmt(foods.length)}</span>}</h2>
    {foods.length > 8 && <Input type="search" value={q} placeholder={L('Chercher dans mes aliments', 'Search my foods')} aria-label={L('Chercher dans mes aliments', 'Search my foods')} onChange={e => { setQ(e.target.value); setShow(30) }} />}
    {foods.length > 1 && <SortBy by={by} onBy={setBy} first={q.trim() ? L('Les plus proches', 'Best match') : L('De A à Z', 'From A to Z')} />}
    {l.length > 0 ? <div className="list">{l.slice(0, show).map(f => <Item key={f.id} title={f.name} sub={[f.brand, `${U.kcal.s(f.per100.energy ?? 0)} / 100 g`, f.from].filter(Boolean).join(' · ')} right={<SortTag n={f.per100} by={by} />} onClick={() => onEdit(f)} chevron />)}</div> : foods.length > 0 && <p className="soft">{L('Aucun de tes aliments ne porte ce nom.', 'None of your foods has this name.')}</p>}
    {l.length > show && <Btn sm onClick={() => setShow(show + 100)}>{L(`Voir plus (${fmt(l.length - show)})`, `See more (${fmt(l.length - show)})`)}</Btn>}
    <TableFile label={L('Importer une table d’aliments', 'Import a table of foods')} onTable={(t, name) => setTable({ table: t, name })} /><p className="small soft">{L('Un tableau CSV avec un nom et des valeurs pour 100 g. Il est lu sur ton appareil.', 'A CSV spreadsheet with a name and values per 100 g. It is read on your device.')}</p>
    {table && <TableImport {...table} onSave={keep} onClose={() => setTable(null)} />}</>
}
export function RecipePage({ id }: { id: string }) {
  const [r, setR] = useState<Recipe>(() => get('recipe', id) ?? { name: '', servings: 2, ingredients: [], type: 'recipe' }), [q, setQ] = useState(''), s = useFoodSearch(q), { toast, ask } = useUi(), today = useToday(), p = useProfile(), n = perServing(r), isNew = id === 'new', [n2, setN2] = useState(1), [paste, setPaste] = useState<string | null>(null), [scan, setScan] = useState<'scan' | 'new' | null>(null), [code, setCode] = useState<string>(), [when, setWhen] = useState<{ date: string, slot: string } | null>(null)
  const set = (c: Partial<Recipe>) => setR({ ...r, ...c }), addF = (f: Hit, g = f.portions[0]?.g ?? 100) => { set({ ingredients: [...r.ingredients, { foodId: f.id, name: f.name, grams: g, nutrients: scale(f.per100, g / 100) }] }); setQ('') }
  const grams = (i: number, g: number) => set({ ingredients: r.ingredients.map((x, k) => k === i ? { ...x, grams: g, nutrients: scale(x.nutrients, g / (x.grams || g)) } : x) })
  return <Page title={isNew ? L('Nouvelle recette', 'New recipe') : r.name} parent="/recipes" right={!isNew && <><Icon label={L('Dupliquer', 'Duplicate')} onClick={() => { const copy = newId(); put('recipe', copy, { ...r, name: `${r.name} (${L('copie', 'copy')})`.slice(0, 200) }); toast(L('Recette dupliquée', 'Recipe duplicated')); go(`/recipe/${copy}`, true) }}><Copy size={20} /></Icon><Icon label={L('Supprimer', 'Delete')} onClick={async () => { if (await ask({ title: L('Supprimer cette recette ?', 'Delete this recipe?'), ok: L('Supprimer', 'Delete'), danger: true })) { const undo = remove('recipe', id); toast(L('Supprimée', 'Deleted'), undo); leave('/recipes') } }}><Trash2 /></Icon></>}>
    <DishPhoto id={r.mediaId} name={r.name} onChange={mediaId => { const { mediaId: old, ...x } = r, next = mediaId ? { ...x, mediaId } : x; setR(next); if (!isNew) { const kept = get('recipe', id); if (kept) { const { mediaId: _, ...y } = kept; put('recipe', id, mediaId ? { ...y, mediaId } : y) } } dropPhoto(old, id) }} />
    {!isNew && <section className="card stack"><div className="row between"><span><b className="num" style={{ fontSize: '1.5rem' }}>{U.kcal.n((n.energy ?? 0) * n2)}</b> {U.kcal.u()}, {fmt((n.protein ?? 0) * n2)} g {L('de protéines', 'protein')}</span></div><Stepper label={L('Parts', 'Servings')} value={n2} step={0.5} min={0.5} unit={L('part(s)', 'serving(s)')} onValue={setN2} /><Btn k="p" onClick={() => { toast(L('Ajouté à aujourd’hui', 'Added to today'), logRecipe(id, r, n2, { date: today, slot: guessSlot(slotsOf(p)) }, today)) }}>{L('Ajouter à aujourd’hui', 'Add to today')}</Btn><Btn onClick={() => { const d = addDays(today, 1); toast(L('Prévu demain midi', 'Planned for tomorrow lunch'), logRecipe(id, r, n2, { date: d, slot: slotsOf(p).find(x => x.id === 'lunch')?.id ?? slotsOf(p)[0]!.id }, today)) }}>{L('Gamelle de demain midi', 'Tomorrow’s lunch box')}</Btn><Btn onClick={() => setWhen({ date: addDays(today, 2), slot: 'dinner' })}><CalendarClock size={18} />{L('Prévoir un autre jour', 'Plan for another day')}</Btn></section>}
    {when && <Sheet title={L('Prévoir ce plat', 'Plan this dish')} onClose={() => setWhen(null)}><Field label={L('Jour', 'Day')}><Input type="date" min={today} value={when.date} onChange={e => e.target.value && setWhen({ ...when, date: e.target.value })} /></Field><div className="chips">{slotsOf(p).map(x => <Chip key={x.id} on={when.slot === x.id} onClick={() => setWhen({ ...when, slot: x.id })}>{x.name}</Chip>)}</div><Btn k="p" wide disabled={!slotsOf(p).some(x => x.id === when.slot)} onClick={() => { toast(L(`Prévu ${dayName(when.date, { weekday: 'long', day: 'numeric', month: 'short' })}`, `Planned for ${dayName(when.date, { weekday: 'long', day: 'numeric', month: 'short' })}`), logRecipe(id, r, n2, when, today)); setWhen(null) }}>{L('Prévoir', 'Plan it')}</Btn></Sheet>}
    <section className="card stack"><Field label={L('Nom', 'Name')}><Input value={r.name} onChange={e => set({ name: e.target.value })} /></Field><Seg label={L('Type', 'Type')} value={r.type} onValue={type => set({ type })} options={[['recipe', L('Plat à partager', 'Dish in servings')], ['meal', L('Repas tout prêt', 'Ready-made meal')]]} /><Field label={L('Nombre de parts', 'Servings')}><Stepper label={L('Nombre de parts', 'Servings')} value={r.servings} min={1} onValue={v => set({ servings: v })} /></Field><Field label={L('Poids total cuit (g)', 'Total cooked weight (g)')} hint={L('Facultatif, pour peser ta part.', 'Optional, to weigh your share.')}><Num value={r.cookedG} onValue={v => { const { cookedG: _, ...x } = r; setR(v ? { ...x, cookedG: v } : x) }} /></Field></section>
    <h2 className="sec">{L('Ingrédients', 'Ingredients')}<Btn sm k="g" onClick={() => setPaste('')}>{L('Coller une liste ou un lien', 'Paste a list or a link')}</Btn></h2>
    {r.ingredients.length > 0 && <div className="list">{r.ingredients.map((x, i) => <div className="item" key={i}><span className="t">{x.name}<small className="tn">{U.kcal.s(x.nutrients.energy ?? 0)}</small></span><div style={{ width: '5.4rem' }}><Num aria-label={`${L('Grammes', 'Grams')} ${x.name}`} value={x.grams} onValue={g => g && grams(i, g)} style={{ textAlign: 'right' }} /></div>g<Icon label={`${L('Retirer', 'Remove')} ${x.name}`} onClick={() => set({ ingredients: r.ingredients.filter((_, k) => k !== i) })}><Trash2 size={18} /></Icon></div>)}</div>}
    <div className="row"><Input type="search" className="grow" placeholder={L('Ajouter un ingrédient', 'Add an ingredient')} aria-label={L('Ajouter un ingrédient', 'Add an ingredient')} value={q} onChange={e => setQ(e.target.value)} /><Icon label={L('Scanner un ingrédient', 'Scan an ingredient')} onClick={() => setScan('scan')}><ScanBarcode /></Icon></div>{scan === 'scan' && <Scan onFood={f => { save(copyOf(f)); addF(f); setScan(null); toast(L(`${f.name} ajouté`, `${f.name} added`)) }} onNew={c => { setCode(c); setScan('new') }} onClose={() => setScan(null)} />}{scan === 'new' && <FoodEditor code={code} onClose={f => { setScan(null); if (f) addF(f) }} />}{q.trim().length > 1 && <div className="list">{[...s.own, ...s.local.slice(0, 8), ...s.shared.slice(0, 6)].map(f => <Item key={f.id} title={f.name} sub={[f.brand, f.from, `${U.kcal.s(f.per100.energy ?? 0)} / 100 g`].filter(Boolean).join(' · ')} onClick={() => { save(copyOf(f)); addF(f) }} />)}</div>}
    <Field label={L('Préparation', 'Method')}><textarea className="in" value={r.steps ?? ''} onChange={e => set({ steps: e.target.value })} /></Field>
    <p className="soft tn">{L('Par part', 'Per serving')} : {U.kcal.s(n.energy ?? 0)}, {fmt(n.protein ?? 0)} g {L('prot.', 'prot.')}, {fmt(n.carbs ?? 0)} g {L('gluc.', 'carbs')}, {fmt(n.fat ?? 0)} g {L('lip.', 'fat')}</p>
    <Btn k="p" wide disabled={!r.name.trim() || !r.ingredients.length} onClick={() => { put('recipe', isNew ? newId() : id, { ...r, name: r.name.trim() }); toast(L('Recette enregistrée', 'Recipe saved')); leave('/recipes') }}>{L('Enregistrer', 'Save')}</Btn>
    {paste != null && <Sheet title={L('Liste ou lien', 'List or link')} onClose={() => setPaste(null)}><textarea className="in" autoFocus value={paste} onChange={e => setPaste(e.target.value)} placeholder={'500 g de poulet\n3 courgettes\n1 oignon\n\nou https://…'} /><Dictate table text={paste} onText={setPaste} /><Btn k="p" wide onClick={async () => { await loadCatalog(); let said = parseMeal(paste, getLang()), more: Partial<Recipe> = {}; const link = paste.trim().match(/^https:\/\/\S+$/)?.[0]; if (link) { try { const { recipe: x } = await api<{ recipe: { name: string, servings: number, ingredients: string[], steps: string } }>('/api/recipe-import', { url: link }); said = x.ingredients.flatMap(i => parseMeal(i, getLang()).slice(0, 1)); more = { name: x.name, servings: x.servings, steps: x.steps, url: link } } catch { toast(L('Pas de recette lisible à cette adresse', 'No readable recipe at this address')); return } } const found = said.flatMap(x => { const f = searchLocal(x.query, 1)[0], g = f ? gramsOf(x, f) : 0; return f ? [{ foodId: f.id, name: f.name, grams: g, nutrients: scale(f.per100, g / 100) }] : [] }); set({ ...more, ingredients: [...r.ingredients, ...found] }); setPaste(null); toast(L(`${found.length} ingrédients trouvés, vérifie-les`, `${found.length} ingredients found, check them`)) }}>{L('Ajouter', 'Add')}</Btn></Sheet>}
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
    {!have.length && (idea ? <><h2 className="sec">{L('Proposition, avec tes repas', 'A suggestion, from your meals')}</h2><div className="list">{idea.map((d, i) => <Item key={i} title={d.name} sub={[slots.find(x => x.id === d.slot)?.name, d.grams && `${fmt(d.grams)} g`].filter(Boolean).join(' · ')} value={U.kcal.n(d.nutrients.energy)} />)}</div><p className="soft">{U.kcal.s(n!.energy ?? 0)}, {fmt(n!.protein ?? 0)} g {L('de protéines', 'protein')}</p><div className="row"><Btn className="grow" onClick={() => setSeed(seed + 1)}>{L('Autre idée', 'Another idea')}</Btn><Btn k="p" className="grow" onClick={() => toast(L('Journée prévue', 'Day planned'), save(idea.map(d => ({ kind: 'diary' as const, id: newId(), data: d }))))}>{L('Garder', 'Keep')}</Btn></div></> : <Empty>{L('Après quelques jours de repas notés, je pourrai te proposer une journée complète.', 'After a few days of logged meals, a whole day can be suggested here.')}</Empty>)}
    {have.length > 0 && <Btn onClick={() => go('/shopping')}><ShoppingBasket size={18} />{L('Faire la liste de courses', 'Make the shopping list')}</Btn>}
  </Page>
}
export function Shopping() {
  const list = useList('shopping'), diary = useList('diary'), today = useToday(), [t, setT] = useState(''), { toast } = useUi(), sorted = [...list].sort((a, b) => +!!a.data.checked - +!!b.data.checked)
  const plan = useList('mealPlan'), fromPlan = () => { const m = toBuy({ today, diary, plan, recipe: id => get('recipe', id), off: get('profile', 'me')?.planOff }); const have = new Set(list.map(x => x.data.name)); const e = [...m].filter(([n]) => !have.has(n)).map(([name, g]) => ({ kind: 'shopping' as const, id: newId(), data: { name, fromPlan: true, ...(g ? { amount: `${fmt(g)} g` } : {}) } })); if (e.length) toast(L(`${e.length} articles ajoutés`, `${e.length} items added`), save(e)); else toast(L('Rien de nouveau à acheter dans les 7 jours prévus', 'Nothing new to buy in the planned week')) }
  const text = sorted.filter(x => !x.data.checked).map(x => `- ${x.data.name}${x.data.amount ? ` (${x.data.amount})` : ''}`).join('\n')
  return <Page title={L('Courses', 'Shopping')} parent="/food"><form className="row" onSubmit={e => { e.preventDefault(); if (t.trim()) { add('shopping', { name: t.trim() }); setT('') } }}><Input className="grow" value={t} onChange={e => setT(e.target.value)} placeholder={L('Ajouter un article', 'Add an item')} aria-label={L('Ajouter un article', 'Add an item')} /><Btn k="p" type="submit">{L('Ajouter', 'Add')}</Btn></form><Btn onClick={fromPlan}>{L('Reprendre les repas prévus', 'Add what is planned')}</Btn>
    {sorted.length ? <><div className="list">{sorted.map(x => <label className="item" key={x.id} style={{ cursor: 'pointer' }}><input type="checkbox" checked={!!x.data.checked} onChange={e => put('shopping', x.id, { ...x.data, checked: e.target.checked })} style={{ width: '1.5rem', height: '1.5rem', accentColor: 'var(--ok)' }} /><span className="t" style={x.data.checked ? { textDecoration: 'line-through', opacity: .55 } : undefined}>{x.data.name}</span><span className="v">{x.data.amount}</span></label>)}</div><div className="row">{text && <Btn className="grow" onClick={() => { void navigator.clipboard.writeText(text).then(() => toast(L('Liste copiée', 'List copied'))) }}><Copy size={18} />{L('Copier', 'Copy')}</Btn>}{sorted.some(x => x.data.checked) && <Btn className="grow" onClick={() => toast(L('Articles cochés retirés', 'Ticked items removed'), save(sorted.filter(x => x.data.checked).map(x => ({ kind: 'shopping' as const, id: x.id }))))}>{L('Retirer les cochés', 'Clear ticked')}</Btn>}</div></> : <Empty>{L('Ta liste est vide.', 'Your list is empty.')}</Empty>}</Page>
}
export { setProfile }
