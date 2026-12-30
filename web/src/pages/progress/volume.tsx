import { useMemo, useState } from 'react'
import { weeklyLoad, type WeekLoad } from '@openlife/shared/progress.ts'
import { MUSCLES, type Muscle } from '@openlife/shared/schema.ts'
import { useExercises, useProfile, useToday, useWorkouts } from '../../lib/derive.ts'
import { L, dayName, fmt, shortDay } from '../../lib/i18n.ts'
import { Ux } from '../../lib/units.ts'
import { Empty, Item, Page, Seg } from '../../ui/kit.tsx'
import { muscleName } from '../train.tsx'
import { Columns } from './charts.tsx'
import { minText, tonnes } from './common.tsx'

const avg = (l: number[]) => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0
export function VolumePage() {
  const done = useWorkouts(), today = useToday(), p = useProfile(), { of, nameOf } = useExercises(), [span, setSpan] = useState<'12' | '26' | '52'>('12'), [show, setShow] = useState<'sets' | 'volume' | 'rir' | 'min'>('sets'), [only, setOnly] = useState('')
  const used = useMemo(() => { const c = new Map<string, number>(); for (const w of done) for (const e of w.exercises) c.set(e.exerciseId, (c.get(e.exerciseId) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([id]) => id) }, [done])
  const l = useMemo(() => weeklyLoad(done, today, +span, p.weekStart, !only ? undefined : only.startsWith('m:') ? id => { const e = of(id), m = only.slice(2) as Muscle; return e?.primary.includes(m) ? 1 : e?.secondary.includes(m) ? 0.5 : 0 } : id => id === only ? 1 : 0), [done, today, span, only, of, p.weekStart])
  const value = (x: WeekLoad) => show === 'rir' ? x.rir : x[show], text = (v: number) => show === 'volume' ? tonnes(v, Ux(only.startsWith('m:') ? undefined : only)) : show === 'min' ? minText(v) : show === 'rir' ? `${fmt(v, 1)} RIR` : `${fmt(v, 1)} ${L('séries', 'sets')}`, rirSets = l.reduce((a, x) => a + x.rirSets, 0), sets = l.reduce((a, x) => a + x.sets, 0)
  // The running week is not finished: it never enters a comparison.
  const past = l.slice(0, -1), now = avg(past.slice(-4).map(x => value(x) ?? 0)), was = avg(past.slice(-8, -4).map(x => value(x) ?? 0))
  return <Page title={L('Volume et effort', 'Volume and effort')} parent="/stats"><select className="in" value={only} aria-label={L('Muscle ou exercice', 'Muscle or exercise')} onChange={e => setOnly(e.target.value)}><option value="">{L('Tout l’entraînement', 'All training')}</option><optgroup label={L('Muscles', 'Muscles')}>{MUSCLES.filter(m => m !== 'cardio').map(m => <option key={m} value={`m:${m}`}>{muscleName(m)}</option>)}</optgroup><optgroup label={L('Exercices', 'Exercises')}>{used.map(id => <option key={id} value={id}>{nameOf(id)}</option>)}</optgroup></select>
    <Seg label={L('Ce que je regarde', 'What I look at')} value={show} onValue={setShow} options={[['sets', L('Séries', 'Sets')], ['volume', L('Poids', 'Weight')], ['rir', L('Effort', 'Effort')], ['min', L('Durée', 'Time')]]} /><Seg label={L('Période', 'Period')} value={span} onValue={setSpan} options={[['12', L('3 mois', '3 mo')], ['26', L('6 mois', '6 mo')], ['52', L('1 an', '1 y')]]} />
    {l.some(x => x.sets) ? <section className="card stack">{show === 'rir' && !rirSets ? <p className="soft">{L('Tu ne notes pas encore l’effort. Active RIR ou RPE dans ton profil : une case apparaît à chaque série.', 'You do not log effort yet. Turn on RIR or RPE in your profile: a box shows up for each set.')}</p> : <Columns label={L('Par semaine', 'By week')} color={show === 'rir' ? 'var(--heart)' : 'var(--sport)'} show={text} data={l.map(x => ({ key: x.week, name: shortDay(x.week), long: `${L('Semaine du', 'Week of')} ${dayName(x.week, { day: 'numeric', month: 'long' })}`, v: value(x) }))} />}
      {show === 'rir' && rirSets > 0 ? <p className="small soft">{L(`Répétitions gardées en réserve, en moyenne. Plus c’est bas, plus c’est dur. ${fmt(rirSets)} séries notées sur ${fmt(sets)}.`, `Reps left in the tank, on average. The lower, the harder. ${fmt(rirSets)} sets rated out of ${fmt(sets)}.`)}</p> : show === 'min' && only ? <p className="small soft">{L('Durée des séances entières où cet exercice ou ce muscle apparaît.', 'Length of the whole workouts where this exercise or muscle shows up.')}</p> : null}</section> : <Empty>{L('Rien sur cette période.', 'Nothing in this period.')}</Empty>}
    {show !== 'rir' && was > 0 && <div className="list"><Item title={L('4 dernières semaines complètes', 'Last 4 full weeks')} sub={L('en moyenne', 'on average')} value={<b style={{ color: 'var(--ink)' }}>{text(now)}</b>} /><Item title={L('Les 4 d’avant', 'The 4 before')} value={`${text(was)} (${now >= was ? '+' : '−'}${fmt(Math.abs(now / was - 1) * 100)} %)`} /></div>}
    {rirSets > 0 && <div className="list"><Item title={L('Séries très dures', 'Very hard sets')} sub={L('1 répétition en réserve ou moins', '1 rep in reserve or fewer')} value={`${Math.round(l.reduce((a, x) => a + x.hard, 0) / rirSets * 100)} %`} /></div>}</Page>
}
