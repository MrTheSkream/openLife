import { Activity, Award, BookOpen, Calculator, Film, Gauge, HeartPulse, Scale, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { isRecovery, freshness, type Fresh } from '@openlife/shared/activities.ts'
import { addDays, isoOf } from '@openlife/shared/dates.ts'
import { streak } from '@openlife/shared/motivation.ts'
import { MUSCLES, type Muscle } from '@openlife/shared/schema.ts'
import { muscleSets, setsOf, volumeOf } from '@openlife/shared/training.ts'
import { moduleOn, useExercises, useProfile, useToday, useWorkouts } from '../../lib/derive.ts'
import { L, cap, dayName, fmt, timeOf } from '../../lib/i18n.ts'
import { useList } from '../../lib/store.ts'
import { BodyMap } from '../../ui/Figure.tsx'
import { Heat } from '../../ui/charts.tsx'
import { Item, Page, Seg } from '../../ui/kit.tsx'
import { muscleName } from '../train.tsx'
import { activityName, tonnes, useActivities } from './common.tsx'

const SHOWN = MUSCLES.filter(m => !['cardio', 'neck', 'hipFlexors'].includes(m))
/** "Ready tomorrow around 6 pm", in the words people use. */
export const readyText = (iso: string, today: string) => { const at = new Date(Math.round(Date.parse(iso) / 3600000) * 3600000), d = isoOf(at), h = L(`${at.getHours()} h`, timeOf(at.toISOString())); return d === today ? L(`prêt vers ${h}`, `ready around ${h}`) : d === addDays(today, 1) ? L(`prêt demain vers ${h}`, `ready tomorrow around ${h}`) : L(`prêt ${dayName(d, { weekday: 'long' })} vers ${h}`, `ready ${dayName(d, { weekday: 'long' })} around ${h}`) }
export function StreakLine() {
  const p = useProfile(), today = useToday(), workouts = useWorkouts(), activities = useActivities(), pauses = useList('pause'), s = useMemo(() => streak({ profile: p, today, workouts, activities, pauses: pauses.map(x => x.data) }), [p, today, workouts, activities, pauses])
  if (!moduleOn(p, 'streak')) return null
  const left = s.goal - s.doneThisWeek
  return <a href="#/streak" className="small row between" style={{ marginTop: '.7rem', color: 'inherit', textDecoration: 'none', minHeight: '2rem' }}><span className="soft">{s.weeks ? L(`${s.weeks} semaine${s.weeks > 1 ? 's' : ''} d’affilée`, `${s.weeks} week${s.weeks > 1 ? 's' : ''} in a row`) : L('Ta série commence avec la prochaine séance', 'Your streak starts with the next workout')}</span><b>{s.excusedNow ? L('semaine excusée', 'excused week') : left > 0 ? L(`encore ${left} cette semaine`, `${left} more this week`) : L('semaine validée', 'week done')}</b></a>
}
export function StatsPage() {
  const today = useToday(), p = useProfile(), done = useWorkouts(), activities = useActivities(), { of } = useExercises(), [mode, setMode] = useState<'work' | 'rest' | 'gap'>('work'), [days, setDays] = useState<'7' | '30'>('7'), [now] = useState(() => new Date())
  const sets = useMemo(() => muscleSets(done, of, addDays(today, 1 - +days), today), [done, of, today, days]), fresh = useMemo(() => freshness(done, activities, of, now), [done, activities, of, now]), top = Math.max(1, ...Object.values(sets))
  const last = useMemo(() => { const m: Partial<Record<Muscle, string>> = {}; for (const w of done) for (const e of w.exercises) for (const x of of(e.exerciseId)?.primary ?? []) if (!m[x] || m[x]! < w.date) m[x] = w.date; return m }, [done, of])
  const values = Object.fromEntries(SHOWN.map(m => [m, mode === 'work' ? (sets[m] ?? 0) / top : mode === 'rest' ? (fresh[m] ? 1 - fresh[m]!.share : 0) : !last[m] || last[m]! < addDays(today, -7) ? 1 : 0])) as Partial<Record<Muscle, number>>
  const heat = useMemo(() => { const h = new Map<string, number>(); for (const w of done) h.set(w.date, (h.get(w.date) ?? 0) + setsOf(w)); return h }, [done]), lifted = done.reduce((a, w) => a + volumeOf(w), 0), on = (m: string) => moduleOn(p, m), sport = activities.filter(a => a.date > addDays(today, -7) && !isRecovery(a.type)).length
  return <Page title={L('Progrès', 'Progress')} parent="/train">
    <section className="card stack"><Seg label={L('Vue', 'View')} value={mode} onValue={setMode} options={[['work', L('Travaillés', 'Trained')], ['rest', L('En récup', 'Recovering')], ['gap', L('Oubliés', 'Neglected')]]} /><BodyMap values={values} color={mode === 'rest' ? 'var(--sleep)' : mode === 'gap' ? 'var(--act)' : 'var(--hot)'} label={L('Carte des muscles', 'Muscle map')} />{mode === 'rest' ? <Recovering fresh={fresh} today={today} /> : <p className="small soft">{mode === 'work' ? L('Plus c’est rouge, plus le muscle a eu de séries.', 'The redder, the more sets.') : L('En bleu : pas travaillé directement depuis 7 jours.', 'In blue: not trained directly for 7 days.')}</p>}</section>
    <div className="list">{on('strength') && <><Item href="/strength" icon={<Award size={20} />} title={L('Force et niveaux', 'Strength and levels')} /><Item href="/balance" icon={<Scale size={20} />} title={L('Équilibre', 'Balance')} sub={L('Entre les muscles et entre les mouvements', 'Between muscles and between lifts')} /></>}<Item href="/volume" icon={<TrendingUp size={20} />} title={L('Volume et effort', 'Volume and effort')} />{on('calc') && <Item href="/calc" icon={<Calculator size={20} />} title={L('Calculateurs', 'Calculators')} />}</div>
    <div className="list">{on('streak') && <Item href="/streak" icon={<Gauge size={20} />} title={L('Régularité, défis et trophées', 'Streak, challenges and trophies')} />}{on('activities') && <Item href="/activities" icon={<Activity size={20} />} title={L('Sports et récupération', 'Sports and recovery')} sub={sport ? L(`${sport} cette semaine`, `${sport} this week`) : undefined} />}{on('form') && <Item href="/form" icon={<HeartPulse size={20} />} title={L('Ma forme', 'My form')} />}{on('recaps') && <Item href="/recaps" icon={<Film size={20} />} title={L('Mes bilans', 'My recaps')} />}{on('journal') && <Item href="/journal" icon={<BookOpen size={20} />} title={L('Toutes mes notes', 'All my notes')} />}</div>
    <section className="card stack"><div className="row between"><h2 style={{ fontSize: '1.08rem' }}>{L('Séries par muscle', 'Sets per muscle')}</h2><div style={{ width: '12.5rem', flex: 'none' }}><Seg label={L('Période', 'Period')} value={days} onValue={setDays} options={[['7', L('7 jours', '7 days')], ['30', L('30 jours', '30 days')]]} /></div></div>{SHOWN.filter(m => sets[m]).sort((a, b) => sets[b]! - sets[a]!).map(m => <div key={m} className="row"><span className="small" style={{ width: '7.5rem' }}>{muscleName(m)}</span><div className="bar grow"><i style={{ width: `${sets[m]! / top * 100}%`, background: 'var(--sport)' }} /></div><span className="small tn" style={{ width: '2.4rem', textAlign: 'right' }}>{fmt(sets[m]!, 1)}</span></div>)}{!Object.keys(sets).length && <p className="soft">{L('Rien sur cette période.', 'Nothing in this period.')}</p>}<p className="small soft">{L('Repère : 10 à 20 séries par semaine et par muscle pour progresser, 6 à 10 pour maintenir pendant une perte de poids.', 'Guide: 10 to 20 sets a week per muscle to grow, 6 to 10 to hold during a cut.')}</p></section>
    <section className="card"><h2>{L('Six derniers mois', 'Last six months')}</h2><Heat counts={heat} today={today} color="var(--sport)" /><p className="small soft" style={{ marginTop: '.5rem' }}>{done.length} {L('séances', 'workouts')}, {tonnes(lifted)} {L('soulevés en tout', 'lifted in total')}</p></section></Page>
}
function Recovering({ fresh, today }: { fresh: Partial<Record<Muscle, Fresh>>, today: string }) {
  const l = (Object.entries(fresh) as [Muscle, Fresh][]).sort((a, b) => b[1].hoursLeft - a[1].hoursLeft)
  return <>{l.length ? l.map(([m, f]) => <div key={m} className="stack" style={{ gap: '.25rem' }}><div className="row between"><span className="b">{muscleName(m)}</span><span className="tn">{f.hoursLeft} h</span></div><div className="bar"><i style={{ width: `${f.share * 100}%`, background: 'var(--sleep)' }} /></div><span className="small soft">{cap(readyText(f.readyAt, today))} · {f.why.map(w => activityLabel(w)).join(', ')}</span></div>) : <p className="soft">{L('Tout est reposé.', 'Everything is rested.')}</p>}
    <p className="small soft">{L('Estimation : 24 h de base et 4 h par série difficile, un peu plus quand une série va à l’échec. Tes sports comptent aussi. Un sauna ou un massage soulage, mais rien ne prouve qu’il raccourcit l’attente.', 'Estimate: 24 h to start with and 4 h per hard set, a little more for sets to failure. Your sports count too. A sauna or a massage feels good, but nothing proves it shortens the wait.')}</p></>
}
/** A sport is stored by its key, a workout by its own name. */
const activityLabel = (w: string) => activityName(w) === activityName('other') && w !== 'other' ? w : activityName(w)
