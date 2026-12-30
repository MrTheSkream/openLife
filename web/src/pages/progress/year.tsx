import { ChevronLeft, ChevronRight, Dumbbell } from 'lucide-react'
import { useMemo, useState, type MouseEvent } from 'react'
import { range, startOfWeek } from '@openlife/shared/dates.ts'
import { SHADES, doneDays, lifetime, likened, shadeOf, type DayDone, type Thing } from '@openlife/shared/lifetime.ts'
import { monthEnd } from '@openlife/shared/motivation.ts'
import { moduleOn, useProfile, useToday, useWorkouts } from '../../lib/derive.ts'
import { L, cap, dayName, fmt } from '../../lib/i18n.ts'
import { useList } from '../../lib/store.ts'
import { Icon, Item, Sheet } from '../../ui/kit.tsx'
import { ActivityIcon } from './activities.tsx'
import { activityName, kmText, minText, tonnes, useActivities } from './common.tsx'

const useSports = () => { const p = useProfile(), l = useActivities(), on = moduleOn(p, 'activities'); return useMemo(() => on ? l : [], [on, l]) }
const pad = (n: number) => String(n).padStart(2, '0')
/** Twelve small months. A whole month can be touched: the day nearest the finger opens, and the sheet goes from one to the next. */
export function YearCard() {
  const today = useToday(), p = useProfile(), rows = useList('workout'), workouts = useWorkouts(), sports = useSports(), days = useMemo(() => doneDays(rows, sports), [rows, sports]), dates = useMemo(() => [...days.keys()].filter(d => d <= today), [days, today]), now = +today.slice(0, 4), first = +(dates[0] ?? today).slice(0, 4), [year, setYear] = useState(now), [open, setOpen] = useState<string | null>(null)
  const mine = dates.filter(d => +d.slice(0, 4) === year), sum = useMemo(() => lifetime(workouts, [], `${year}-01-01`, `${year}-12-31`), [workouts, year]), trained = mine.filter(d => days.get(d)!.workouts.length).length, months = Array.from({ length: 12 }, (_, i) => `${year}-${pad(i + 1)}`), sporty = mine.some(d => shadeOf(days.get(d)) === 0)
  /** With a finger, the nearest day; from a keyboard or a screen reader, the first of the month. */
  const touch = (e: MouseEvent<HTMLButtonElement>, l: string[]) => {
    if (!l.length) return
    if (!e.clientX && !e.clientY) return setOpen(l[0]!)
    let best = l[0]!, at = Infinity
    for (const c of e.currentTarget.querySelectorAll<HTMLElement>('[data-d]')) { const r = c.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < at) { at = d; best = c.dataset.d! } }
    setOpen(best)
  }
  return <section className="card stack"><div className="row"><Icon label={L('Année d’avant', 'Previous year')} disabled={year <= first} onClick={() => setYear(year - 1)}><ChevronLeft /></Icon><h2 className="grow" style={{ textAlign: 'center', margin: 0, fontSize: '1.08rem' }}>{L(`Mon année ${year}`, `My ${year}`)}</h2><Icon label={L('Année d’après', 'Next year')} disabled={year >= now} onClick={() => setYear(year + 1)}><ChevronRight /></Icon></div>
    <p style={{ textAlign: 'center' }}><b>{L(`${trained} jour${trained > 1 ? 's' : ''} d’entraînement`, `${trained} training day${trained > 1 ? 's' : ''}`)}</b>{sum.kg > 0 && <span className="soft">, {tonnes(sum.kg)} {L('soulevés', 'lifted')}</span>}</p>
    <div className="year">{months.map(m => { const l = mine.filter(d => d.startsWith(m)), n = l.filter(d => days.get(d)!.workouts.length).length, from = startOfWeek(`${m}-01`, p.weekStart), name = dayName(`${m}-15`, { month: 'long' }), s = l.length - n
      return <button type="button" key={m} disabled={!l.length} aria-label={`${cap(name)}: ${[L(`${n} jour${n > 1 ? 's' : ''} d’entraînement`, `${n} training day${n > 1 ? 's' : ''}`), s ? L(`${s} de sport`, `${s} of sport`) : ''].filter(Boolean).join(', ')}${l.length ? ` (${l.map(d => +d.slice(8)).join(', ')})` : ''}`} onClick={e => touch(e, l)}>
        <span>{dayName(`${m}-15`, { month: 'short' })}</span><span className="g">{range(from, monthEnd(m)).map(d => { const v = d.startsWith(m) ? shadeOf(days.get(d)) : null; return <i key={d} className={!d.startsWith(m) ? 'no' : d > today ? 'later' : v === null ? '' : `v${v}`} {...(v !== null && d <= today ? { 'data-d': d } : {})} style={d === today ? { outline: '1.5px solid var(--ink)', outlineOffset: '1px' } : undefined} /> })}</span></button> })}</div>
    <div className="small soft yearkey"><span>{L('Séries dans la journée', 'Sets in the day')} :</span>{SHADES.map((x, i) => <span key={x}><i className={`v${i + 1}`} />{i === SHADES.length - 1 ? `${x}+` : `${x}–${SHADES[i + 1]! - 1}`}</span>)}{sporty && <span><i className="v0" />{L('un autre sport', 'another sport')}</span>}</div>
    {!dates.length ? <p className="soft small">{L('Ta première séance allumera la première case.', 'Your first workout will light up the first square.')}</p> : <p className="small soft">{L('Touche un jour coloré pour l’ouvrir.', 'Tap a coloured day to open it.')}</p>}
    {open && days.get(open) && <DaySheet d={days.get(open)!} dates={dates} onGo={d => { setOpen(d); setYear(+d.slice(0, 4)) }} onClose={() => setOpen(null)} />}</section>
}
function DaySheet({ d, dates, onGo, onClose }: { d: DayDone, dates: string[], onGo: (d: string) => void, onClose: () => void }) {
  const i = dates.indexOf(d.date), before = dates[i - 1], next = dates[i + 1]
  return <Sheet title={cap(dayName(d.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} onClose={onClose} right={<><Icon label={L('Jour d’avant', 'Day before')} disabled={!before} onClick={() => before && onGo(before)}><ChevronLeft /></Icon><Icon label={L('Jour d’après', 'Day after')} disabled={!next} onClick={() => next && onGo(next)}><ChevronRight /></Icon></>}>
    <div className="list">{d.workouts.map(w => <Item key={w.id} href={`/workout/${w.id}`} icon={<Dumbbell size={20} color="var(--sport)" />} title={w.name} sub={L(`${w.sets} série${w.sets > 1 ? 's' : ''}`, `${w.sets} set${w.sets > 1 ? 's' : ''}`)} />)}{d.sports.map(s => <Item key={s.id} href={`/activities/${s.id}`} icon={<ActivityIcon type={s.type} />} title={s.name || activityName(s.type)} sub={minText(s.min)} />)}</div></Sheet>
}
function thingText(t: Thing, n: number): string {
  switch (t) {
    case 'cat': return n > 1 ? L(`${n} chats`, `${n} cats`) : L('un chat', 'one cat')
    case 'washer': return n > 1 ? L(`${n} machines à laver`, `${n} washing machines`) : L('une machine à laver', 'one washing machine')
    case 'piano': return n > 1 ? L(`${n} pianos à queue`, `${n} grand pianos`) : L('un piano à queue', 'one grand piano')
    case 'car': return n > 1 ? L(`${n} petites voitures`, `${n} small cars`) : L('une petite voiture', 'one small car')
    case 'elephant': return n > 1 ? L(`${n} éléphants d’Afrique`, `${n} African elephants`) : L('un éléphant d’Afrique', 'one African elephant')
    case 'bus': return n > 1 ? L(`${n} bus de ville`, `${n} city buses`) : L('un bus de ville', 'one city bus')
    case 'whale': return n > 1 ? L(`${n} baleines à bosse`, `${n} humpback whales`) : L('une baleine à bosse', 'one humpback whale')
    case 'plane': return n > 1 ? L(`${n} avions de ligne`, `${n} airliners`) : L('un avion de ligne', 'one airliner')
    case 'blueWhale': return n > 1 ? L(`${n} baleines bleues`, `${n} blue whales`) : L('une baleine bleue', 'one blue whale')
    case 'liberty': return n > 1 ? L(`${n} statues de la Liberté`, `${n} Statues of Liberty`) : L('la statue de la Liberté', 'the Statue of Liberty')
    case 'train': return n > 1 ? L(`${n} trains à grande vitesse`, `${n} high-speed trains`) : L('un train à grande vitesse', 'one high-speed train')
    case 'eiffel': return n > 1 ? L(`${n} fois le métal de la tour Eiffel`, `${n} times the metal of the Eiffel Tower`) : L('le métal de la tour Eiffel', 'the metal of the Eiffel Tower')
  }
}
/** Everything since the first day. */
export function LifetimeCard() {
  const workouts = useWorkouts(), sports = useSports(), t = useMemo(() => lifetime(workouts, sports), [workouts, sports]), like = likened(t.kg)
  if (!t.since) return null
  const l: [string, string][] = [[t.workouts > 1 ? L('séances', 'workouts') : L('séance', 'workout'), fmt(t.workouts)], [L('séries', 'sets'), fmt(t.sets)], [L('répétitions', 'reps'), fmt(t.reps)], ...(t.minutes >= 60 ? [[L('heures en séance', 'hours of training'), fmt(t.minutes / 60)] as [string, string]] : []), ...(t.distanceM >= 100 ? [[L('parcourus', 'covered'), kmText(t.distanceM)] as [string, string]] : [])]
  return <section className="card stack"><div><h2 style={{ margin: 0, fontSize: '1.08rem' }}>{L('Depuis le début', 'Since the beginning')}</h2><p className="small soft">{L(`Depuis le ${dayName(t.since, { day: 'numeric', month: 'long', year: 'numeric' })}`, `Since ${dayName(t.since, { day: 'numeric', month: 'long', year: 'numeric' })}`)}</p></div>
    {t.kg > 0 && <div><p className="big num" style={{ color: 'var(--sport)' }}>{tonnes(t.kg)}</p><p>{L('soulevés en tout', 'lifted in total')}{like && <>, {L('à peu près', 'about')} <b>{thingText(like.thing, like.n)}</b></>}.</p></div>}
    <div className="totals">{l.map(([a, b]) => <div key={a}><b className="num">{b}</b><span className="small soft">{a}</span></div>)}</div></section>
}
