import { Check, ChevronDown, Copy, Film, ImagePlus, Merge, Pencil, Plus, SlidersHorizontal, Star, Trash2, TrendingUp, X } from 'lucide-react'
import { Fragment, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { TYPES, doable, exerciseById, findExercises, grouped, matches, type Group as Family, type CatalogExercise, type ExerciseType, type Filter } from '@openlife/shared/exercises.ts'
import type { HowTo } from '@openlife/shared/howto/index.ts'
import { LADDERS, ladderIds, ladderOf, ladderState, type LadderId } from '@openlife/shared/ladders.ts'
import { EQUIPMENT, MUSCLES, newId, type Exercise, type ExercisePref, type Gym, type Muscle } from '@openlife/shared/schema.ts'
import { bestOf, sessionsOf } from '@openlife/shared/training.ts'
import { api, isLocal, raw } from '../lib/api.ts'
import { isWhole, wantCatalog } from '../lib/catalog.ts'
import { useBody, useExercises, useProfile, useSource, useToday, useWorkouts } from '../lib/derive.ts'
import { L, clock, fmt, getLang, shortDay } from '../lib/i18n.ts'
import { U, Ux, units } from '../lib/units.ts'
import { go, leave } from '../lib/router.ts'
import { get, put, remove, useList } from '../lib/store.ts'
import { LineChart } from '../ui/charts.tsx'
import { BodyMap, Figure, Worked } from '../ui/Figure.tsx'
import { Btn, Chip, Empty, Field, Icon, Input, Item, Page, Seg, Sheet, Switch, useUi } from '../ui/kit.tsx'
import { UNum } from '../ui/units.tsx'
import { cleanImage } from './health.tsx'
import { RepRecords } from './session/after.tsx'
import { summary } from './session/text.tsx'
import { GoalCard } from './goal.tsx'
import { MergeSheet } from './merge.tsx'
import { equipName, muscleName } from './train.tsx'

const typeName = (t: ExerciseType) => ({ compound: L('Plusieurs articulations', 'Compound'), isolation: L('Isolation', 'Isolation'), hold: L('Maintien', 'Hold'), power: L('Explosif', 'Explosive'), cardio: 'Cardio', mobility: L('Souplesse', 'Mobility') })[t]
const toggle = <T,>(l: readonly T[], x: T): T[] => l.includes(x) ? l.filter(y => y !== x) : [...l, x]

// ---- Favourites, own photo or video
export function usePrefs() { const l = useList('exercisePref'); return useMemo(() => new Map(l.map(r => [r.id, r.data])), [l]) }
const setPref = (id: string, c: Partial<ExercisePref>) => {
  const next = Object.fromEntries(Object.entries({ ...get('exercisePref', id), ...c }).filter(([, v]) => v !== undefined && v !== false))
  if (Object.keys(next).length) put('exercisePref', id, next); else remove('exercisePref', id)
}
export function FavButton({ id }: { id: string }) {
  const on = !!usePrefs().get(id)?.favorite
  return <button type="button" className="ib" aria-pressed={on} aria-label={on ? L('Retirer des favoris', 'Remove from favourites') : L('Ajouter aux favoris', 'Add to favourites')} onClick={() => setPref(id, { favorite: !on })}><Star size={22} color={on ? 'var(--act)' : 'currentColor'} fill={on ? 'var(--act)' : 'none'} /></button>
}
/** Kilos or pounds for one exercise, whatever the rest of the app counts in. */
export function UnitChoice({ id, onChange }: { id: string, onChange?: () => void }) {
  const mine = units().kg, pref = usePrefs().get(id)
  return <div className="field"><span>{L('Unité de cet exercice', 'Unit for this exercise')}</span><Seg label={L('Unité de cet exercice', 'Unit for this exercise')} value={pref?.unit ?? mine} onValue={v => { setPref(id, { unit: v === mine ? undefined : v }); onChange?.() }} options={[['kg', L('Kilos', 'Kilos')], ['lb', L('Livres', 'Pounds')]]} /></div>
}
/** What is the person's own about any exercise: its unit, the stack of its machine, a note. */
/** Saved when leaving the field: the title of the page would otherwise change at every letter. */
function AliasInput({ id, usual }: { id: string, usual: string }) {
  const saved = usePrefs().get(id)?.alias ?? '', [t, setT] = useState(saved)
  return <Input value={t} maxLength={80} placeholder={usual} aria-label={L('Le nom que je lui donne', 'What I call it')} onChange={e => setT(e.target.value)} onBlur={() => { const v = t.trim(); if (v !== saved) setPref(id, { alias: v || undefined }) }} />
}
function OwnSettings({ id, ex }: { id: string, ex: Exercise }) {
  const pref = usePrefs().get(id), u = Ux(id), stack = ex.equipment.some(x => x === 'machine' || x === 'cable' || x === 'kettlebell')
  return <section className="card stack"><h2 style={{ margin: 0 }}>{L('Mes réglages', 'My settings')}</h2>
    <Field label={L('Le nom que je lui donne', 'What I call it')} hint={L('Comme écrit sur la machine de ta salle, par exemple. La recherche trouve les deux noms.', 'As written on the machine in your gym, for example. Search finds both names.')}><AliasInput id={id} usual={getLang() === 'fr' || !('en' in ex) ? ex.name : (ex as CatalogExercise).en} /></Field>
    {(ex.measure === 'weightReps' || ex.measure === 'reps') && <><UnitChoice id={id} /><p className="small soft">{L('Pour une machine marquée dans une autre unité que le reste de ta salle, par exemple. Ce que tu as déjà noté est converti, rien n’est perdu.', 'For a machine marked in another unit than the rest of your gym, for example. What you already logged is converted, nothing is lost.')}</p>
      {stack && <Field label={`${L('Écart entre deux poids', 'Gap between two loads')} (${u.kg.u()})`} hint={L('Pour que les pyramides tombent sur un poids qui existe. Vide si tu ne sais pas.', 'So that pyramids land on a load that exists. Empty if you do not know.')}><UNum q="kg" u={u} aria-label={L('Écart entre deux poids', 'Gap between two loads')} value={pref?.stackKg} onValue={v => setPref(id, { stackKg: v && v >= 0.05 ? Math.min(100, v) : undefined })} /></Field>}</>}
    <Field label={L('Ma note', 'My note')}><textarea className="in" style={{ minHeight: '4rem' }} maxLength={3000} value={pref?.note ?? ''} onChange={e => setPref(id, { note: e.target.value || undefined })} /></Field></section>
}
const loaded = new Map<string, { url: string, type: string }>()
/** A photo, or a short silent film. */
function OwnMedia({ id, alt }: { id: string, alt: string }) {
  const [m, setM] = useState(loaded.get(id)), [bad, setBad] = useState(false)
  useEffect(() => { let on = true; setBad(false); setM(loaded.get(id)); if (!loaded.has(id)) raw(`/api/media/${id}`).then(async r => { const b = await r.blob(), x = { url: URL.createObjectURL(b), type: r.headers.get('content-type') ?? b.type }; loaded.set(id, x); if (on) setM(x) }).catch(() => { if (on) setBad(true) }); return () => { on = false } }, [id])
  if (bad) return <p className="small soft">{L('Impossible de charger ta photo ou ta vidéo pour l’instant.', 'Your photo or video cannot be loaded right now.')}</p>
  if (!m) return <div style={{ height: '12rem', borderRadius: '1rem', background: 'var(--sunk)' }} />
  const style = { width: '100%', maxHeight: '22rem', objectFit: 'contain', display: 'block', borderRadius: '1rem', background: 'var(--sunk)' } as const
  return m.type.startsWith('video/') ? <video src={m.url} aria-label={alt} controls muted loop playsInline autoPlay={!matchMedia('(prefers-reduced-motion:reduce)').matches} style={style} /> : <img src={m.url} alt={alt} style={style} />
}
const MAX_FILM = 24 * 1024 * 1024
function MediaBox({ id, ex, name }: { id: string, ex: Exercise, name: string }) {
  const pref = usePrefs().get(id), media = pref?.mediaId ?? ex.mediaId, input = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), { toast, ask } = useUi()
  if (isLocal()) return null
  const forget = (old?: string) => { if (old) void api(`/api/media/${old}`, undefined, { method: 'DELETE' }).catch(() => {}) }
  const drop = () => { forget(media); setPref(id, { mediaId: undefined, mediaType: undefined }); const own = get('exercise', id); if (own?.mediaId) { const { mediaId: _, ...rest } = own; put('exercise', id, rest) } }
  const send = async (f: File | undefined) => {
    if (!f) return
    const film = f.type.startsWith('video/')
    if (film && f.size > MAX_FILM) return toast(L('Vidéo trop lourde : 24 Mo au maximum. Coupe-la à quelques secondes.', 'Video too large: 24 MB at most. Trim it to a few seconds.'))
    setBusy(true)
    try {
      const body = film ? f : await cleanImage(f, 1200), r = await raw('/api/media', { method: 'POST', body, headers: { 'content-type': film ? f.type : 'image/jpeg' } }), j = await r.json(), old = media
      if (old) drop(); setPref(id, { mediaId: j.id, mediaType: j.type })
    } catch (e) { toast((e as { status?: number }).status === 415 ? L('Format non accepté : photo, MP4 ou WebM.', 'Format not accepted: photo, MP4 or WebM.') : L('Envoi impossible. Vérifie le réseau.', 'Upload failed. Check the network.')) }
    setBusy(false)
  }
  return <div className="stack" style={{ gap: '.5rem' }}><input ref={input} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" hidden aria-label={L('Ma photo ou ma vidéo', 'My photo or video')} onChange={e => { void send(e.target.files?.[0]); e.target.value = '' }} />
    {media && <OwnMedia id={media} alt={`${name}, ${L('ma photo ou vidéo', 'my photo or video')}`} />}
    <div className="row"><Btn sm className="grow" disabled={busy} onClick={() => input.current?.click()}>{media ? <Film size={17} /> : <ImagePlus size={17} />}{busy ? L('Envoi…', 'Sending…') : media ? L('Changer', 'Change') : L('Ajouter ma photo ou une courte vidéo', 'Add my photo or a short video')}</Btn>{media && <Btn sm k="d" onClick={async () => { if (await ask({ title: L('Retirer ta photo ou ta vidéo ?', 'Remove your photo or video?'), ok: L('Retirer', 'Remove'), danger: true })) drop() }}><Trash2 size={17} />{L('Retirer', 'Remove')}</Btn>}</div></div>
}

// ---- Instructions, loaded only when somebody reads them; the service worker keeps them for a gym without network
const loadHowTo = () => import('@openlife/shared/howto/index.ts')
export function HowToBlock({ id }: { id: string }) {
  const { of } = useExercises(), e = of(id), source = exerciseById.get(id) ?? (e?.baseId ? exerciseById.get(e.baseId) : undefined), [h, setH] = useState<HowTo | null | 'offline'>(null), lang = getLang()
  useEffect(() => { let on = true; if (source) loadHowTo().then(m => { if (on) setH(m.howTo(source, lang)) }, () => { if (on) setH('offline') }); return () => { on = false } }, [source, lang])
  if (!source) return null
  if (h === 'offline') return <p className="small soft">{L('Les explications n’ont pas encore été chargées. Ouvre cette page une fois avec du réseau.', 'Instructions are not loaded yet. Open this page once with a network.')}</p>
  if (!h) return <div style={{ minHeight: '14rem' }} />
  const head = (t: string) => <h3 style={{ fontSize: '1rem', marginBottom: '.25rem' }}>{t}</h3>, list = { margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: '.3rem' }
  return <div className="stack howto" style={{ gap: '.8rem' }}><div>{head(L('Installation', 'Setup'))}<p>{h.setup}</p></div><div>{head(L('Exécution', 'How to do it'))}<ol style={list}>{h.steps.map(s => <li key={s}>{s}</li>)}</ol></div>{h.variant.length > 0 && <div>{head(L('Dans cette variante', 'In this variant'))}<ul style={list}>{h.variant.map(s => <li key={s}>{s}</li>)}</ul></div>}<div>{head(L('À éviter', 'Avoid'))}<ul style={list}>{h.mistakes.map(s => <li key={s}>{s}</li>)}</ul></div></div>
}
/** In a sheet the figure needs a height of its own, or the text slides under it. */
const Moving = ({ ex }: { ex: Exercise }) => <div style={{ height: '15rem' }}><Figure ex={ex} fill /></div>
/** What the sheet shows when the picture of an exercise is tapped during a workout. */
export function ExerciseInfo({ id }: { id: string }) {
  const { of, nameOf } = useExercises(), ex = of(id), pref = usePrefs().get(id), media = pref?.mediaId ?? ex?.mediaId
  if (!ex) return null
  return <><Moving ex={ex} />{media && !isLocal() && <OwnMedia id={media} alt={nameOf(id)} />}<div className="row"><div className="chips grow">{ex.primary.map(m => <span className="tag" key={m} style={{ background: 'var(--hot)', color: '#fff' }}>{muscleName(m)}</span>)}</div><FavButton id={id} /></div>{ex.notes && <p>{ex.notes}</p>}{pref?.note && <p style={{ whiteSpace: 'pre-wrap' }}>{pref.note}</p>}<HowToBlock id={id} /></>
}

// ---- Search and filters, shared by the page and the picker
type Search = { q: string, setQ: (q: string) => void, f: Required<Filter>, setF: (f: Required<Filter>) => void, fav: boolean, setFav: (v: boolean) => void, only: boolean, setOnly: (v: boolean) => void, found: CatalogExercise[], rows: Family<CatalogExercise>[], gear: string[], limited: boolean }
const NONE: Required<Filter> = { muscles: [], equipment: [], types: [] }
function useSearch(): Search {
  const { all } = useExercises(), prefs = usePrefs(), gyms = useList('gym'), here = gyms.find(g => g.data.current)?.data, workouts = useWorkouts(), [q, setQ] = useState(''), [f, setF] = useState(NONE), [fav, setFav] = useState(false), [only, setOnly] = useState(true), slow = useDeferredValue(q)
  useEffect(() => { void wantCatalog() }, [])
  const gear = useMemo(() => [...new Set([...gyms.flatMap(g => g.data.ownEquipment ?? []), ...all.flatMap(e => e.ownEquipment ?? [])])].sort((a, b) => a.localeCompare(b)), [gyms, all])
  const used = useMemo(() => { const c = new Map<string, number>(); for (const w of workouts.slice(-40)) for (const e of w.exercises) c.set(e.exerciseId, (c.get(e.exerciseId) ?? 0) + 1); return c }, [workouts]), limited = !!(here?.equipment || here?.ownEquipment?.length)
  const found = useMemo(() => {
    const l = findExercises(all, slow).filter(e => matches(e, f) && (!fav || prefs.get(e.id)?.favorite) && (!limited || !only || doable(e, here?.equipment ?? EQUIPMENT, here?.ownEquipment)))
    // Favourites first; then what the person does most, unless they typed something: the best match wins.
    const weight = (e: CatalogExercise) => (prefs.get(e.id)?.favorite ? 1e6 : 0) + (slow.trim() ? 0 : used.get(e.id) ?? 0)
    return l.map((e, i) => ({ e, i, w: weight(e) })).sort((a, b) => b.w - a.w || a.i - b.i).map(x => x.e)
  }, [all, slow, f, fav, prefs, used, limited, only, here])
  // One row for an exercise and its variants; a favourite, or what the person really does, keeps its own.
  const rows = useMemo(() => grouped(found, e => !!prefs.get(e.id)?.favorite || !slow.trim() && used.has(e.id)), [found, prefs, used, slow])
  return { q, setQ, f, setF, fav, setFav, only, setOnly, found, rows, gear, limited }
}
function SearchBar({ s, label }: { s: Search, label: string }) {
  const [open, setOpen] = useState(false), { f, setF } = s, n = f.muscles.length + f.equipment.length + f.types.length, x = <X size={14} />
  return <><Input type="search" value={s.q} onChange={e => s.setQ(e.target.value)} placeholder={L('Chercher', 'Search')} aria-label={label} />
    <div className="chips scroll" role="group" aria-label={L('Filtres', 'Filters')}><Chip on={s.fav} onClick={() => s.setFav(!s.fav)}><Star size={15} />{L('Favoris', 'Favourites')}</Chip><Chip on={open} aria-expanded={open} onClick={() => setOpen(!open)}><SlidersHorizontal size={15} />{L('Filtrer', 'Filter')}{n ? ` (${n})` : ''}</Chip>
      {!open && <>{f.muscles.map(m => <Chip on key={m} aria-label={`${L('Retirer le filtre', 'Remove filter')} ${muscleName(m)}`} onClick={() => setF({ ...f, muscles: toggle(f.muscles, m) })}>{muscleName(m)}{x}</Chip>)}{f.equipment.map(m => <Chip on key={m} aria-label={`${L('Retirer le filtre', 'Remove filter')} ${gearName(m)}`} onClick={() => setF({ ...f, equipment: toggle(f.equipment, m) })}>{gearName(m)}{x}</Chip>)}{f.types.map(m => <Chip on key={m} aria-label={`${L('Retirer le filtre', 'Remove filter')} ${typeName(m)}`} onClick={() => setF({ ...f, types: toggle(f.types, m) })}>{typeName(m)}{x}</Chip>)}</>}</div>
    {open && <section className="card stack" style={{ gap: '.6rem', border: '1px solid var(--line)' }}><Group title={L('Muscles principaux', 'Main muscles')}>{MUSCLES.map(m => <Chip key={m} on={f.muscles.includes(m)} onClick={() => setF({ ...f, muscles: toggle(f.muscles, m) })}>{muscleName(m)}</Chip>)}</Group><Group title={L('Matériel', 'Equipment')}>{[...EQUIPMENT, ...s.gear].map(m => <Chip key={m} on={f.equipment.includes(m)} onClick={() => setF({ ...f, equipment: toggle(f.equipment, m) })}>{gearName(m)}</Chip>)}</Group><Group title="Type">{TYPES.map(m => <Chip key={m} on={f.types.includes(m)} onClick={() => setF({ ...f, types: toggle(f.types, m) })}>{typeName(m)}</Chip>)}</Group><div className="row">{n > 0 && <Btn sm className="grow" onClick={() => setF(NONE)}>{L('Tout effacer', 'Clear all')}</Btn>}<Btn sm k="p" className="grow" onClick={() => setOpen(false)}>{L('Voir', 'See')} {count(s.found.length)}</Btn></div></section>}
    {s.limited && <label className="row between"><span className="grow">{L('Seulement avec mon matériel', 'Only with my equipment')}</span><Switch label={L('Seulement avec mon matériel', 'Only with my equipment')} on={s.only} onChange={s.setOnly} /></label>}</>
}
const count = (n: number) => `${fmt(n)} ${n > 1 ? L('exercices', 'exercises') : L('exercice', 'exercise')}`
const gearName = (x: string) => (EQUIPMENT as readonly string[]).includes(x) ? equipName(x as typeof EQUIPMENT[number]) : x
const Group = ({ title, children }: { title: string, children: ReactNode }) => <div role="group" aria-label={title}><p className="b small" style={{ marginBottom: '.35rem' }}>{title}</p><div className="chips">{children}</div></div>
/** Draws the rows as they come into view, so that a thousand moving figures never weigh on the phone. */
function Rows({ list, row }: { list: Family<CatalogExercise>[], row: (e: CatalogExercise) => ReactNode }) {
  const [n, setN] = useState(24), [open, setOpen] = useState<ReadonlySet<string>>(new Set()), end = useRef<HTMLDivElement>(null)
  useEffect(() => setN(24), [list])
  useEffect(() => { const el = end.current; if (!el) return; const o = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) setN(k => k + 24) }, { rootMargin: '600px' }); o.observe(el); return () => o.disconnect() }, [n, list])
  if (!list.length && !isWhole()) return <Empty>{L('Un instant, le catalogue arrive.', 'One moment, the catalogue is on its way.')}</Empty>
  if (!list.length) return <Empty>{L('Rien trouvé. Enlève un filtre ou essaie un autre mot.', 'Nothing found. Remove a filter or try another word.')}</Empty>
  return <><div className="list">{list.slice(0, n).map(g => <Fragment key={g.head.id}>{row(g.head)}{g.more.length > 0 && <Variants g={g} open={open.has(g.head.id)} onToggle={() => setOpen(s => { const x = new Set(s); if (!x.delete(g.head.id)) x.add(g.head.id); return x })} row={row} />}</Fragment>)}</div>{list.length > n && <div ref={end} style={{ height: 1 }} />}</>
}
/** "12 variantes", under the exercise they belong to. */
function Variants({ g, open, onToggle, row }: { g: Family<CatalogExercise>, open: boolean, onToggle: () => void, row: (e: CatalogExercise) => ReactNode }) {
  return <><button type="button" className="more" aria-expanded={open} onClick={onToggle}><ChevronDown size={17} style={{ transform: open ? 'rotate(180deg)' : undefined }} />{L(`${g.more.length} variante${g.more.length > 1 ? 's' : ''}`, `${g.more.length} variant${g.more.length > 1 ? 's' : ''}`)}</button>{open && <div className="sub">{g.more.map(row)}</div>}</>
}
const Badge = ({ id }: { id: string }) => usePrefs().get(id)?.favorite ? <Star size={16} color="var(--act)" fill="var(--act)" aria-label={L('Favori', 'Favourite')} /> : null
const about = (e: CatalogExercise) => `${e.primary.map(muscleName).join(', ')} · ${[...e.equipment.map(equipName), ...(e.ownEquipment ?? [])].join(', ')}`

export function PickExercise({ onPick, onClose, title }: { onPick: (e: CatalogExercise) => void, onClose: () => void, title?: string }) {
  const s = useSearch(), { nameOf } = useExercises(), [create, setCreate] = useState(false)
  if (create) return <ExerciseEditor name={s.q} onClose={e => { if (e) onPick(e); else setCreate(false) }} />
  return <Sheet title={title ?? L('Choisir un exercice', 'Pick an exercise')} onClose={onClose}><SearchBar s={s} label={L('Chercher un exercice', 'Search an exercise')} /><Btn onClick={() => setCreate(true)}><Plus size={18} />{L('Créer un exercice', 'Create an exercise')}</Btn><Rows list={s.rows} row={e => <Item key={e.id} icon={<Figure ex={e} still size={52} />} title={nameOf(e.id)} sub={about(e)} right={<Badge id={e.id} />} onClick={() => onPick(e)} />} /></Sheet>
}
export function ExercisesPage() {
  const s = useSearch(), { nameOf } = useExercises(), [e, setE] = useState(false), picked = Object.fromEntries(s.f.muscles.map(m => [m, 1])) as Partial<Record<Muscle, number>>
  return <Page title={L('Exercices', 'Exercises')} parent="/train" right={<Icon label={L('Créer un exercice', 'Create an exercise')} onClick={() => setE(true)}><Plus /></Icon>}><SearchBar s={s} label={L('Chercher', 'Search')} />
    {!s.q && !s.fav && !s.f.equipment.length && !s.f.types.length && <section className="card"><BodyMap values={picked} color="var(--act)" onPick={m => s.setF({ ...s.f, muscles: toggle(s.f.muscles, m) })} label={L('Choisir des muscles', 'Pick muscles')} /><p className="small soft" style={{ textAlign: 'center' }}>{L('Touche un ou plusieurs muscles pour filtrer', 'Tap one or more muscles to filter')}</p></section>}
    {!s.q && !s.fav && !s.f.muscles.length && !s.f.equipment.length && !s.f.types.length && <div className="list"><Item href="/ladders" icon={<TrendingUp size={20} />} title={L('Échelles de progression', 'Skill ladders')} sub={L('Pompes, tractions, dips, équilibre… un palier après l’autre', 'Push-ups, pull-ups, dips, handstand… one rung at a time')} /></div>}
    <p className="small soft">{count(s.found.length)}</p><Rows list={s.rows} row={x => <Item key={x.id} href={`/exercise/${x.id}`} icon={<Figure ex={x} still size={54} />} title={nameOf(x.id)} sub={about(x)} right={<Badge id={x.id} />} />} />{e && <ExerciseEditor name={s.q} onClose={() => setE(false)} />}</Page>
}

// ---- One's own exercises
const BLANK: Exercise = { name: '', primary: [], secondary: [], equipment: [], measure: 'weightReps' }
/** Only what a record may hold: a built-in exercise also carries words that belong to the catalogue. */
const copyOf = (id: string, e: CatalogExercise, name: string): Exercise => ({ name, primary: e.primary, secondary: e.secondary, equipment: e.equipment, measure: e.measure, ...(e.perSide ? { perSide: true } : {}), ...(e.anim ? { anim: e.anim } : {}), ...(e.notes ? { notes: e.notes } : {}), ...(e.ownEquipment ? { ownEquipment: e.ownEquipment } : {}), ...(e.baseId ?? (exerciseById.has(id) ? id : undefined) ? { baseId: e.baseId ?? id } : {}) })
export function ExerciseEditor({ id, ex, name, title, onClose, onDelete }: { id?: string, ex?: Exercise, name?: string, title?: string, onClose: (e?: CatalogExercise) => void, onDelete?: () => void }) {
  const [e, setE] = useState<Exercise>(ex ?? { ...BLANK, name: name ?? '' }), gyms = useList('gym'), [word, setWord] = useState(''), own = e.ownEquipment ?? [], known = [...new Set([...gyms.flatMap(g => g.data.ownEquipment ?? []), ...own])]
  const addWord = () => { const w = word.trim(); if (w && !own.includes(w)) setE({ ...e, ownEquipment: [...own, w].slice(-6) }); setWord('') }
  return <Sheet title={title ?? (id ? L('Modifier l’exercice', 'Edit the exercise') : L('Nouvel exercice', 'New exercise'))} onClose={() => onClose()}>{e.anim && <Moving ex={e} />}<Field label={L('Nom', 'Name')}><Input value={e.name} maxLength={120} onChange={x => setE({ ...e, name: x.target.value })} /></Field>
    <Group title={L('Muscles principaux', 'Main muscles')}>{MUSCLES.map(m => <Chip key={m} on={e.primary.includes(m)} onClick={() => setE({ ...e, primary: toggle(e.primary, m).slice(-6), secondary: e.secondary.filter(y => y !== m) })}>{muscleName(m)}</Chip>)}</Group>
    <details><summary className="b small" style={{ minHeight: '2.2rem', cursor: 'pointer' }}>{L('Muscles qui aident', 'Helper muscles')}{e.secondary.length ? ` (${e.secondary.length})` : ''}</summary><div className="chips">{MUSCLES.filter(m => !e.primary.includes(m)).map(m => <Chip key={m} on={e.secondary.includes(m)} onClick={() => setE({ ...e, secondary: toggle(e.secondary, m).slice(-12) })}>{muscleName(m)}</Chip>)}</div></details>
    <Group title={L('Matériel', 'Equipment')}>{EQUIPMENT.map(m => <Chip key={m} on={e.equipment.includes(m)} onClick={() => setE({ ...e, equipment: toggle(e.equipment, m).slice(-6) })}>{equipName(m)}</Chip>)}{known.map(m => <Chip key={`own-${m}`} on={own.includes(m)} onClick={() => setE({ ...e, ownEquipment: toggle(own, m).slice(-6) })}>{m}</Chip>)}</Group>
    <div className="row"><Input value={word} maxLength={60} aria-label={L('Autre matériel', 'Other equipment')} placeholder={L('Autre matériel : son nom', 'Other equipment: its name')} onChange={x => setWord(x.target.value)} onKeyDown={x => { if (x.key === 'Enter') { x.preventDefault(); addWord() } }} /><Btn disabled={!word.trim()} onClick={addWord}>{L('Ajouter', 'Add')}</Btn></div>
    <Field label={L('On compte', 'Counted in')}><select className="in" value={e.measure} onChange={x => setE({ ...e, measure: x.target.value as Exercise['measure'] })}><option value="weightReps">{L('Poids et répétitions', 'Weight and reps')}</option><option value="reps">{L('Répétitions', 'Reps')}</option><option value="time">{L('Temps', 'Time')}</option><option value="distanceTime">{L('Distance et temps', 'Distance and time')}</option></select></Field><label className="row between">{L('Chaque côté séparément', 'Each side separately')}<Switch label={L('Chaque côté', 'Each side')} on={!!e.perSide} onChange={v => setE({ ...e, perSide: v })} /></label><Field label={L('Notes', 'Notes')}><textarea className="in" value={e.notes ?? ''} maxLength={3000} onChange={x => setE({ ...e, notes: x.target.value })} /></Field>
    <Btn k="p" wide disabled={!e.name.trim() || !e.primary.length || !(e.equipment.length || own.length)} onClick={() => { const i = id ?? `my-${newId()}`, d = { ...e, name: e.name.trim(), equipment: e.equipment.length ? e.equipment : ['other' as const] }; put('exercise', i, d); onClose({ id: i, en: d.name, ...d }) }}>{L('Enregistrer', 'Save')}</Btn>{onDelete && <Btn k="d" onClick={onDelete}><Trash2 size={18} />{L('Supprimer cet exercice', 'Delete this exercise')}</Btn>}</Sheet>
}
export function OwnGear({ id, gym: g }: { id: string, gym: Gym }) {
  const [w, setW] = useState(''), own = g.ownEquipment ?? [], add = () => { const x = w.trim(); if (x && !own.includes(x)) put('gym', id, { ...g, ownEquipment: [...own, x].slice(-40) }); setW('') }
  return <><p className="b">{L('Autre matériel, avec tes mots', 'Other equipment, in your words')}</p><p className="small soft">{L('Par exemple une machine précise de ta salle. Tu pourras la choisir pour tes exercices et filtrer avec.', 'For example one specific machine in your gym. You can then choose it for your exercises and filter with it.')}</p>{own.length > 0 && <div className="chips">{own.map(x => <Chip key={x} on aria-label={`${L('Retirer', 'Remove')} ${x}`} onClick={() => put('gym', id, { ...g, ownEquipment: own.filter(y => y !== x) })}>{x}<X size={14} /></Chip>)}</div>}<div className="row"><Input value={w} maxLength={60} aria-label={L('Nom du matériel', 'Equipment name')} placeholder={L('Presse inclinée bleue', 'Blue incline press')} onChange={x => setW(x.target.value)} onKeyDown={x => { if (x.key === 'Enter') { x.preventDefault(); add() } }} /><Btn disabled={!w.trim()} onClick={add}>{L('Ajouter', 'Add')}</Btn></div></>
}

export function ExercisePage({ id }: { id: string }) {
  const { of, nameOf } = useExercises(), ex = of(id), done = useWorkouts(), p = useProfile(), s = useMemo(() => sessionsOf(id, done), [id, done]), today = useToday(), [edit, setEdit] = useState<'edit' | 'copy' | 'merge' | null>(null), body = useBody(useSource()), { ask, toast } = useUi(); usePrefs() // its unit
  if (!ex) return <Page title={L('Exercice', 'Exercise')} parent="/exercises"><Empty>{L('Introuvable.', 'Not found.')}</Empty></Page>
  const b = bestOf(s.filter(x => !p.recordsFrom || x.date >= p.recordsFrom).flatMap(x => x.sets), p.oneRm), pts = s.map(x => { const y = bestOf(x.sets, p.oneRm); return { date: x.date, kg: y.e1rm ?? y.reps ?? y.sec ?? (y.distanceM ?? 0) / 1000 } }).filter(x => x.kg > 0), u = Ux(id), unit = b.e1rm ? u.kg.u() : b.reps ? 'reps' : b.sec ? 's' : U.km.u(), show = (v: number) => b.e1rm ? u.kg.v(v) : b.reps || b.sec ? v : U.km.v(v * 1000), mine = !!get('exercise', id), ladder = ladderOf(id)
  const erase = async () => { if (!await ask({ title: L('Supprimer cet exercice ?', 'Delete this exercise?'), text: L('Tes séances déjà faites restent, avec son nom.', 'Workouts already done stay, with its name.'), ok: L('Supprimer', 'Delete'), danger: true })) return; toast(L('Exercice supprimé', 'Exercise deleted'), remove('exercise', id)); leave('/exercises') }
  return <Page title={nameOf(id)} parent="/exercises" right={<><FavButton id={id} />{mine && <Icon label={L('Modifier', 'Edit')} onClick={() => setEdit('edit')}><Pencil size={20} /></Icon>}</>}>{ex.alias && <p className="soft">{getLang() === 'fr' ? ex.name : ex.en}</p>}<Figure ex={ex} /><Worked ex={ex} /><div className="chips">{[...ex.equipment.map(equipName), ...(ex.ownEquipment ?? [])].map(x => <span className="tag" key={x} style={{ border: '1px solid var(--line)' }}>{x}</span>)}</div>{ex.notes && <p>{ex.notes}</p>}
    {(exerciseById.has(id) || ex.baseId) && <section className="card"><HowToBlock id={id} /></section>}<MediaBox id={id} ex={ex} name={nameOf(id)} />
    {ladder && <div className="list"><Item href={`/ladders/${ladder}`} icon={<TrendingUp size={20} />} title={`${L('Échelle', 'Ladder')} : ${ladderName(ladder)}`} sub={`${L('Palier', 'Rung')} ${LADDERS[ladder].findIndex(r => r[0] === id) + 1} ${L('sur', 'of')} ${LADDERS[ladder].length}`} /></div>}
    <GoalCard id={id} ex={ex} />
    {s.length ? <><div className="tiles">{([[L('Meilleur poids', 'Best load'), b.kg && `${u.kg.s(b.kg, 2)}`], [L('1RM estimé', 'Est. 1RM'), b.e1rm && `${u.kg.s(b.e1rm, 1)}`], [L('Le plus de reps', 'Most reps'), b.reps && String(b.reps)], [L('Le plus long', 'Longest'), b.sec && clock(b.sec)], [L('Par rapport à ton poids', 'Against your weight'), b.e1rm && body.kg && `× ${fmt(b.e1rm / body.kg, 2)}`]] as const).filter(x => x[1]).map(([a, v]) => <div className="tile" key={a} style={{ '--c': 'var(--sport)' } as never}><span className="lab">{a}</span><span className="num" style={{ fontSize: '1.25rem' }}>{v}</span></div>)}</div><section className="card"><h2>{b.e1rm ? L('1RM estimé', 'Estimated 1RM') : L('Meilleure série', 'Best set')}</h2><LineChart label={nameOf(id)} dots={pts} color="var(--sport)" unit={unit} show={show} from={pts[0]?.date ?? today} to={today} /></section><RepRecords id={id} /><h2 className="sec">{L('Séances', 'Sessions')}</h2><div className="list">{[...s].reverse().slice(0, 20).map((x, i) => <Item key={i} title={shortDay(x.date)} sub={summary(x.sets, ex.measure, u)} />)}</div></> : <Empty>{L('Pas encore fait. Ton historique apparaîtra ici.', 'Not done yet. Your history will show up here.')}</Empty>}
    <OwnSettings id={id} ex={ex} />
    <Btn onClick={() => setEdit('copy')}><Copy size={18} />{mine ? L('Dupliquer', 'Duplicate') : L('Créer ma version', 'Make my own version')}</Btn>
    <Btn onClick={() => setEdit('merge')}><Merge size={18} />{L('Fusionner avec un doublon', 'Merge with a duplicate')}</Btn>{edit === 'merge' && <MergeSheet id={id} onClose={() => setEdit(null)} />}
    {edit === 'edit' && <ExerciseEditor id={id} ex={{ ...copyOf(id, ex, ex.name), ...(ex.mediaId ? { mediaId: ex.mediaId } : {}) }} onClose={() => setEdit(null)} onDelete={() => { setEdit(null); void erase() }} />}{edit === 'copy' && <ExerciseEditor title={mine ? L('Dupliquer l’exercice', 'Duplicate the exercise') : L('Ma version', 'My version')} ex={copyOf(id, ex, `${nameOf(id)} (${mine ? L('copie', 'copy') : L('moi', 'mine')})`)} onClose={e => { setEdit(null); if (e) { toast(L('Exercice ajouté', 'Exercise added')); go(`/exercise/${e.id}`) } }} />}</Page>
}

// ---- Skill ladders
const ladderName = (k: LadderId) => ({ push: L('Pompes', 'Push-ups'), pull: L('Tractions', 'Pull-ups'), dip: 'Dips', squat: L('Squat sur une jambe', 'Single-leg squat'), core: L('Gainage et abdos', 'Core'), handstand: L('Équilibre sur les mains', 'Handstand') })[k]
export function LaddersPage({ id }: { id: string }) {
  const done = useWorkouts(), { of, nameOf } = useExercises(), one = ladderIds.find(k => k === id), goal = useCallback((x: string, n: number) => of(x)?.measure === 'time' ? `${n} s` : `${n} ${L(n > 1 ? 'répétitions' : 'répétition', n > 1 ? 'reps' : 'rep')}${of(x)?.perSide ? L(' de chaque côté', ' each side') : ''}`, [of])
  if (!one) return <Page title={L('Échelles de progression', 'Skill ladders')} parent="/exercises"><p className="soft">{L('Du premier palier au plus difficile. Un palier est atteint quand une de tes séries, sans aide, arrive à son objectif.', 'From the first rung to the hardest. A rung is reached when one of your sets, with no help, meets its goal.')}</p>{ladderIds.map(k => { const s = ladderState(k, done), next = s.rungs.find(r => r.state === 'next'), ex = of((next ?? s.rungs.at(-1)!).id); return <a key={k} href={`#/ladders/${k}`} className="card row" style={{ color: 'inherit', textDecoration: 'none' }}>{ex && <Figure ex={ex} still size={72} />}<div className="grow stack" style={{ gap: '.35rem' }}><div className="row between"><h2 style={{ fontSize: '1.08rem' }}>{ladderName(k)}</h2><span className="tn small soft">{s.reached}/{s.rungs.length}</span></div><div className="bar"><i style={{ width: `${s.reached / s.rungs.length * 100}%`, background: 'var(--sport)' }} /></div><p className="small soft">{next ? `${L('Prochain', 'Next')} : ${nameOf(next.id)}, ${goal(next.id, next.goal)}` : L('Échelle terminée, bravo.', 'Ladder complete, well done.')}</p></div></a> })}</Page>
  const s = ladderState(one, done)
  return <Page title={ladderName(one)} parent="/ladders"><p className="soft">{s.reached} {L('paliers atteints sur', 'rungs reached of')} {s.rungs.length}</p><div className="list">{s.rungs.map((r, i) => { const ex = of(r.id), ok = r.state === 'reached' || r.state === 'passed'; return <Item key={r.id} href={`/exercise/${r.id}`} icon={ex ? <Figure ex={ex} still size={54} /> : undefined} title={<span className={r.state === 'later' ? 'soft' : r.state === 'next' ? 'b' : ''}>{i + 1}. {nameOf(r.id)}</span>} sub={<>{L('Objectif', 'Goal')} : {goal(r.id, r.goal)}{r.best > 0 && <><br />{L('Ton meilleur', 'Your best')} : {goal(r.id, r.best)}</>}</>} right={ok ? <Check size={20} strokeWidth={3} color="var(--ok)" aria-label={r.state === 'passed' ? L('dépassé', 'passed') : L('atteint', 'reached')} /> : r.state === 'next' ? <span className="tag" style={{ background: 'var(--act)', color: 'var(--on-act)' }}>{L('À toi', 'Next')}</span> : undefined} chevron={false} /> })}</div></Page>
}
