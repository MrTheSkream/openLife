import { CheckCheck, Copy, Droplets, Dumbbell, Footprints, HeartPulse, Moon, Pill, Play, Scale, Settings, SlidersHorizontal, Timer } from 'lucide-react'
import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { weekdayOf } from '@openlife/shared/dates.ts'
import { newId, type HealthDay } from '@openlife/shared/schema.ts'
import { dayText } from '@openlife/shared/daytext.ts'
import { nightOf, targetsOn } from '@openlife/shared/summary.ts'
import { plannedFor, setsOf, volumeOf } from '@openlife/shared/training.ts'
import { glasses } from '@openlife/shared/units.ts'
import { moduleOn, slotsOf, useBody, useHeavy, useProfile, useSource, useWorkouts } from '../lib/derive.ts'
import { cardsOf, tilesOf } from '../lib/day.ts'
import { L, cap, dayName, fmt, getLang, hm, locale, timeOf } from '../lib/i18n.ts'
import { U, units } from '../lib/units.ts'
import { useWater } from '../lib/water.ts'
import { wakeSound } from '../lib/timer.ts'
import { go } from '../lib/router.ts'
import { add, get, list, put, remove, save, useList, useRec } from '../lib/store.ts'
import { DayBand, type BandItem } from '../ui/charts.tsx'
import { Bar, Btn, Chip, Icon, Item, Sheet, useUi } from '../ui/kit.tsx'
import { NoticeCard } from './coaching.tsx'
import { DayNav, MacroBars, Meals } from './food.tsx'
import { BalanceCard } from './food/balance.tsx'
import { guessSlot } from './food/common.tsx'
import { DrinksCard } from './food/drinks.tsx'
import { FoodTile } from './food/tiles.tsx'
import { PlanCard } from './food/week.tsx'
import { TourCard } from './guide.tsx'
import { WeighIn } from './health.tsx'
import { DayActivities } from './progress/activities.tsx'
import { activityName, useActivities } from './progress/common.tsx'
import { DayMuscles } from './progress/daymuscles.tsx'
import { RoughDay } from './progress/form.tsx'
import { RecapPrompt } from './progress/recaps.tsx'
import { SeasonCard } from './progress/season.tsx'
import { startWorkout } from './train.tsx'

const Tile = ({ c, icon, label, children, sub, onClick }: { c: string, icon: ReactNode, label: string, children: ReactNode, sub?: ReactNode, onClick: () => void }) => <button type="button" className="tile" style={{ '--c': c } as CSSProperties} onClick={onClick}><span className="lab">{icon}{label}</span><span className="num">{children}</span><span className="small soft">{sub ?? ' '}</span></button>
export function TodayPage({ date }: { date: string }) {
  const heavy = useHeavy(), s = useSource(), p = useProfile(), b = useBody(s), h = useRec('health', date), workouts = useList('workout').filter(w => w.data.date === date), done = useWorkouts(), activities = useActivities(), diary = s.diary.filter(d => d.data.date === date), isToday = date === s.today, night = nightOf(h), slots = slotsOf(p), [weigh, setWeigh] = useState(false), [, tick] = useState(0)
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 60000); return () => clearInterval(i) }, [])
  const hour = (iso: string) => (Date.parse(iso) - new Date(`${date}T00:00:00`).getTime()) / 3600000, items: BandItem[] = []
  if (night) items.push({ kind: 'sleep', from: hour(night.start), to: hour(night.end), text: `${L('sommeil', 'sleep')} ${timeOf(night.start)}–${timeOf(night.end)}` })
  for (const w of workouts) if (w.data.start && !w.data.active) items.push({ kind: 'sport', from: hour(w.data.start), to: w.data.end ? hour(w.data.end) : hour(w.data.start) + (w.data.durationSec ?? 3600) / 3600, text: w.data.name })
  for (const a of activities) if (a.date === date && a.start && a.end) items.push({ kind: 'move', from: hour(a.start), to: hour(a.end), text: a.name || activityName(a.type) })
  for (const sl of slots) { const l = diary.filter(d => d.data.slot === sl.id && !d.data.planned && d.data.time), k = l.reduce((x, d) => x + (d.data.nutrients.energy ?? 0), 0); if (l.length) items.push({ kind: 'meal', from: hour(l.map(d => d.data.time!).sort()[0]!), size: 5 + Math.min(5, k / 220), text: `${sl.name} ${U.kcal.s(k)}` }) }
  const planned = plannedFor(s.plan, date, done).ids.flatMap(id => { const r = get('routine', id); return r && !workouts.some(w => w.data.routineId === id) ? [{ id, r }] : [] }), active = workouts.find(w => w.data.active), kg = b.points.find(x => x.date === date)?.kg
  const { toast } = useUi(), cards = cardsOf(p)
  const copyDay = () => { const note = get('dayNote', date), text = dayText({ title: cap(dayName(date)), lang: getLang(), say: L, units: units(), locale: locale(), entries: diary.map(d => d.data), slots, targets: targetsOn(s, b, date), kg, waterMl: list('water').filter(w => w.data.date === date).reduce((a, w) => a + w.data.ml, 0), health: h, workouts: workouts.filter(w => !w.data.active).map(w => w.data), note }); void navigator.clipboard.writeText(text).then(() => toast(L('Journée copiée', 'Day copied')), () => toast(L('Copie refusée par le navigateur', 'The browser refused to copy'))) }
  const tiles: Record<string, ReactNode> = {
    sleep: moduleOn(p, 'health') && <Tile c="var(--sleep)" icon={<Moon size={17} />} label={L('Sommeil', 'Sleep')} onClick={() => go('/sleep')} sub={night?.stages?.deep ? `${hm(night.stages.deep)} ${L('profond', 'deep')}` : undefined}>{night ? hm(night.min) : '–'}</Tile>,
    steps: moduleOn(p, 'health') && <Tile c="var(--move)" icon={<Footprints size={17} />} label={L('Pas', 'Steps')} onClick={() => go('/steps')} sub={<Bar value={h?.steps ?? 0} max={p.stepsGoal} color="var(--move)" />}>{h?.steps != null ? fmt(h.steps) : '–'}</Tile>,
    heart: moduleOn(p, 'health') && <Tile c="var(--heart)" icon={<HeartPulse size={17} />} label={L('Cœur', 'Heart')} onClick={() => go('/heart')} sub={h?.restingHr ? L('au repos', 'resting') : h?.heart?.min ? `${h.heart.min}–${h.heart.max}` : undefined}>{h?.restingHr ?? h?.heart?.avg ?? '–'} <small>bpm</small></Tile>,
    weight: moduleOn(p, 'body') && <Tile c="var(--ink)" icon={<Scale size={17} />} label={L('Poids', 'Weight')} onClick={() => isToday && !kg ? setWeigh(true) : go('/weight')} sub={b.kg ? `${L('tendance', 'trend')} ${U.kg.n(b.kg)}` : undefined}>{kg ? <>{U.kg.n(kg)} <small>{U.kg.u()}</small></> : isToday ? <small>{L('Me peser', 'Weigh in')}</small> : '–'}</Tile>,
  }
  // One entry per card; the person's own order and choices are applied below.
  const card: Record<string, ReactNode> = {
    band: <section className="card" style={{ paddingBottom: '.6rem' }}><DayBand items={items} now={isToday ? (Date.now() - new Date(`${date}T00:00:00`).getTime()) / 3600000 : null} /></section>,
    macros: moduleOn(p, 'food') && <MacroBars date={date} compact />,
    recap: isToday && <><SeasonCard /><RecapPrompt /></>,
    tiles: tilesOf(p).length > 0 && <div className="tiles">{tilesOf(p).map(t => <Fragment key={t}>{t in tiles ? tiles[t] : <FoodTile id={t} date={date} />}</Fragment>)}</div>,
    rough: isToday && <RoughDay />,
    train: moduleOn(p, 'train') && (active ? <Btn k="p" wide onClick={() => go('/session')}><Play size={18} />{L('Reprendre la séance', 'Resume the workout')}</Btn> : (workouts.length > 0 || planned.length > 0) && <div className="list">{workouts.map(w => <Item key={w.id} href={`/workout/${w.id}`} icon={<Dumbbell color="var(--sport)" />} title={w.data.name} sub={`${setsOf(w.data)} ${L('séries', 'sets')}${(v => v ? `, ${U.kg.s(v, 0)}` : '')(volumeOf(heavy(w.data)))}`} right={<CheckCheck size={20} color="var(--ok)" />} chevron={false} />)}{planned.map(x => <Item key={x.id} icon={<Dumbbell color="var(--sport)" />} title={x.r.name} sub={`${L('Prévue', 'Planned')}, ${x.r.items.length} ${L('exercices', 'exercises')}`} right={isToday ? <Btn sm k="p" onClick={() => { wakeSound(); startWorkout(x.id) }}>{L('Commencer', 'Start')}</Btn> : undefined} />)}</div>),
    muscles: moduleOn(p, 'train') && <DayMuscles date={date} />,
    activities: <DayActivities date={date} />,
    plan: moduleOn(p, 'food') && <PlanCard date={date} />,
    meals: moduleOn(p, 'food') && <Meals date={date} />,
    balance: moduleOn(p, 'food') && <BalanceCard date={date} />,
    water: moduleOn(p, 'water') && <Water date={date} />,
    drinks: moduleOn(p, 'food') && <DrinksCard date={date} slot={guessSlot(slots)} />,
    supplements: moduleOn(p, 'supplements') && <Intakes date={date} />,
    fasting: moduleOn(p, 'fasting') && isToday && <FastCard />,
    feel: moduleOn(p, 'feel') && <Feel date={date} />,
  }
  return <main className={`app ${p.compact ? 'tight' : ''}`}><div className="top"><DayNav date={date} base="/" /><Icon label={L('Réglages', 'Settings')} onClick={() => go('/settings')}><Settings size={22} /></Icon></div><div className="stack">
    {!p.onboarded && <section className="card stack"><h2>{L('Bienvenue', 'Welcome')}</h2><p className="soft">{L('Quelques réponses et tes objectifs sont calculés.', 'A few answers and your targets are worked out.')}</p><Btn k="p" onClick={() => go('/setup')}>{L('Commencer', 'Get started')}</Btn></section>}
    {isToday && <NoticeCard />}{p.onboarded && isToday && <TourCard />}
    {cards.map(c => (c.on || (c.id === 'drinks' && diary.some(d => d.data.ml != null))) && <Fragment key={c.id}>{card[c.id]}</Fragment>)}
    <div className="row noprint"><Btn sm className="grow" onClick={copyDay}><Copy size={17} />{L('Copier la journée', 'Copy the day')}</Btn><Btn sm className="grow" onClick={() => go('/day-screen')}><SlidersHorizontal size={17} />{L('Régler cet écran', 'Set up this screen')}</Btn></div>
    {weigh && <WeighIn onClose={() => setWeigh(false)} />}
  </div></main>
}
function Water({ date }: { date: string }) {
  const l = useList('water').filter(w => w.data.date === date), { drunk, ml, base, sport, auto } = useWater(date), left = ml - drunk, { toast } = useUi(), plus = (n: number) => { const id = newId(); toast(`+${U.ml.s(n)}`, save([{ kind: 'water', id, data: { date, ml: n, time: new Date().toISOString() } }])) }, w = (n: number) => `${U.water(n, 1)} ${U.waterU()}`
  return <section className="card stack" style={{ gap: '.6rem' }}><div className="row between"><span className="b row" style={{ gap: '.4rem' }}><Droplets size={19} color="var(--water)" />{L('Eau', 'Water')}</span><span className="tn">{U.water(drunk)} <span className="soft">/ {w(ml)}</span></span></div><Bar value={drunk} max={ml} color="var(--water)" />
    <span className="small soft">{left >= 50 ? L(`Encore ${w(left)} à boire.`, `${w(left)} left to drink.`) : L('Objectif atteint.', 'Goal reached.')}{auto && ` ${sport ? L(`${w(base)} pour ton poids et ${w(sport)} pour le sport.`, `${w(base)} for your weight and ${w(sport)} for sport.`) : L('Calculé selon ton poids.', 'Worked out from your weight.')}`}</span>
    <div className="chips">{glasses(units()).map(n => <Chip key={n} onClick={() => plus(n)}>+{U.ml.s(n)}</Chip>)}{l.length > 0 && <Chip onClick={() => remove('water', l.at(-1)!.id)}>{L('Retirer le dernier', 'Remove the last')}</Chip>}</div></section>
}
function Intakes({ date }: { date: string }) {
  const all = useList('supplement'), took = useList('intake').filter(i => i.data.date === date), due = all.filter(x => !x.data.paused && (!x.data.days?.length || x.data.days.includes(weekdayOf(date))))
  if (!due.length) return <Btn onClick={() => go('/supplements')}><Pill size={18} />{L('Ajouter un complément', 'Add a supplement')}</Btn>
  return <div className="list">{due.map(x => { const n = took.filter(t => t.data.supplementId === x.id), want = Math.max(1, x.data.times.length), ok = n.length >= want; return <Item key={x.id} icon={<Pill size={20} color="var(--sleep)" />} title={x.data.name} sub={[x.data.dose, x.data.times.join(', ')].filter(Boolean).join(' · ') || undefined} right={<Btn sm {...(ok ? {} : { k: 't' as const })} onClick={() => ok ? remove('intake', n.at(-1)!.id) : add('intake', { supplementId: x.id, date, at: new Date().toISOString() })}>{ok ? L('Pris', 'Taken') : want > 1 ? `${n.length}/${want}` : L('Prendre', 'Take')}</Btn>} /> })}</div>
}
export function FastCard() {
  const l = useList('fast'), run = l.find(f => !f.data.end), [, t] = useState(0); useEffect(() => { const i = setInterval(() => t(x => x + 1), 30000); return () => clearInterval(i) }, [])
  const h = run ? (Date.now() - Date.parse(run.data.start)) / 3600000 : 0
  return <section className="card stack" style={{ gap: '.6rem' }}><div className="row between"><span className="b row" style={{ gap: '.4rem' }}><Timer size={19} />{L('Jeûne', 'Fasting')}</span>{run && <span className="tn">{hm(h * 60)} <span className="soft">/ {run.data.goalH} h</span></span>}</div>{run ? <><Bar value={h} max={run.data.goalH} color="var(--sleep)" /><Btn sm onClick={() => put('fast', run.id, { ...run.data, end: new Date().toISOString() })}>{L('Terminer', 'End')}</Btn></> : <div className="chips">{[12, 14, 16, 18].map(g => <Chip key={g} onClick={() => add('fast', { start: new Date().toISOString(), goalH: g })}>{L('Démarrer', 'Start')} {g} h</Chip>)}</div>}</section>
}
function Feel({ date }: { date: string }) {
  const n = useRec('dayNote', date), [open, setOpen] = useState(false), f: ['sleepFeel' | 'energy' | 'soreness' | 'stress', string, string, string][] = [['sleepFeel', L('Sommeil ressenti', 'Sleep felt'), L('mauvais', 'bad'), L('excellent', 'great')], ['energy', L('Énergie', 'Energy'), L('à plat', 'flat'), L('au top', 'great')], ['soreness', L('Courbatures', 'Soreness'), L('aucune', 'none'), L('fortes', 'strong')], ['stress', L('Stress', 'Stress'), L('calme', 'calm'), L('élevé', 'high')]], filled = f.filter(([k]) => n?.[k] != null)
  return <><div className="list"><Item title={L('Comment tu te sens', 'How you feel')} sub={[filled.map(([k, l]) => `${l} ${n![k]}/5`).join(', '), n?.text].filter(Boolean).join('. ') || L('Énergie, courbatures, stress, note du jour', 'Energy, soreness, stress, day note')} onClick={() => setOpen(true)} chevron /></div>{open && <Sheet title={L('Comment tu te sens', 'How you feel')} onClose={() => setOpen(false)}>{f.map(([k, l, a, z]) => <div key={k} className="stack" style={{ gap: '.3rem' }}><span className="b">{l}</span><div className="seg" role="group" aria-label={l}>{[1, 2, 3, 4, 5].map(v => <button type="button" key={v} aria-pressed={n?.[k] === v} onClick={() => put('dayNote', date, { ...n, [k]: v })}>{v}</button>)}</div><span className="small soft row between"><span>{a}</span><span>{z}</span></span></div>)}<textarea className="in" defaultValue={n?.text ?? ''} placeholder={L('Une note sur la journée', 'A note about the day')} aria-label={L('Note du jour', 'Day note')} onBlur={e => { if (e.target.value !== (get('dayNote', date)?.text ?? '')) put('dayNote', date, { ...get('dayNote', date), text: e.target.value }) }} /><Btn k="p" wide onClick={() => setOpen(false)}>OK</Btn></Sheet>}</>
}
export type { HealthDay }
