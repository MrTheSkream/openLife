import { useMemo } from 'react'
import { NEED, findLinks, formRows, lighten, todayForm, type Factor, type Link, type Sign } from '@openlife/shared/form.ts'
import type { Rec } from '@openlife/shared/schema.ts'
import { plannedFor } from '@openlife/shared/training.ts'
import { moduleOn, useProfile, useSource, useToday, useWorkouts } from '../../lib/derive.ts'
import { L, fmt, hm, signed } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { get, list, put, useList } from '../../lib/store.ts'
import { wakeSound } from '../../lib/timer.ts'
import { Btn, Item, Page, useUi } from '../../ui/kit.tsx'
import { startWorkout } from '../train.tsx'
import { Why } from './common.tsx'

const factorName = (f: Factor | 'restingHr') => ({ sleep: L('Durée de sommeil', 'Time asleep'), sleepFeel: L('Sommeil ressenti', 'Sleep felt'), energy: L('Énergie', 'Energy'), soreness: L('Courbatures', 'Soreness'), stress: 'Stress', restingHr: L('Pouls au repos', 'Resting pulse') })[f]
const value = (s: Sign) => s.what === 'sleep' ? hm(s.value) : s.what === 'restingHr' ? `${fmt(s.value)} bpm` : `${s.value}/5`
const usual = (s: Sign) => s.usual ? L(`d’habitude ${s.what === 'sleep' ? hm(s.usual) : fmt(s.usual)}`, `usually ${s.what === 'sleep' ? hm(s.usual) : fmt(s.usual)}`) : undefined
const useForm = () => { const today = useToday(), notes = useList('dayNote'), health = useList('health'); return useMemo(() => todayForm(today, notes, health), [today, notes, health]) }
const untouched = (w: Rec<'workout'>) => w.data.active && !w.data.exercises.some(e => e.sets.some(s => s.done))
/** Starts a planned routine, then takes a little off what it asks for. */
async function startLighter(routineId: string) {
  wakeSound(); startWorkout(routineId)
  for (let i = 0; i < 60; i++) { const w = list('workout').find(x => x.data.active && x.data.routineId === routineId); if (w) return void put('workout', w.id, lighten(w.data)); await new Promise(r => setTimeout(r, 50)) }
}
/** Only on a rough day with a workout ahead: an offer, never an order. */
export function RoughDay() {
  const p = useProfile(), s = useSource(), f = useForm(), done = useWorkouts(), workouts = useList('workout'), { toast } = useUi(); if (!moduleOn(p, 'form') || !moduleOn(p, 'train') || f.state !== 'rough') return null
  const running = workouts.find(untouched), next = workouts.some(w => w.data.date === s.today) ? undefined : plannedFor(s.plan, s.today, done).ids.find(id => get('routine', id)); if (!running && !next) return null
  return <section className="card stack"><h2 style={{ margin: 0 }}>{L('Journée difficile ?', 'Rough day?')}</h2><p>{f.signs.filter(x => x.bad).map(x => `${factorName(x.what)} : ${value(x)}`).join(', ')}. {L('Tu peux garder ta séance telle quelle, ou l’alléger : 10 % de poids en moins et une série de moins par exercice.', 'You can keep your workout as it is, or go lighter: 10% less weight and one set less per exercise.')}</p><Btn k="t" onClick={() => { if (running) toast(L('Séance allégée', 'Workout made lighter'), put('workout', running.id, lighten(running.data))); else void startLighter(next!) }}>{running ? L('Alléger ma séance', 'Make my workout lighter') : L('Commencer la séance allégée', 'Start the lighter workout')}</Btn><Btn k="g" onClick={() => go('/form')}>{L('Voir ma forme', 'See my form')}</Btn></section>
}
const cut = (l: Link) => l.factor === 'sleep' ? hm(l.cut!) : `${l.cut}/5`
function says(l: Link): string {
  const hi = L(`Avec ${factorName(l.factor).toLowerCase()} à ${cut(l)} ou plus (${l.nHigh} séances), tes performances sont en moyenne à ${signed(l.high!, 1)} % de ton habitude. En dessous (${l.nLow} séances) : ${signed(l.low!, 1)} %.`, `With ${factorName(l.factor).toLowerCase()} at ${cut(l)} or more (${l.nHigh} workouts), you perform at ${signed(l.high!, 1)}% against your usual on average. Below that (${l.nLow} workouts): ${signed(l.low!, 1)}%.`)
  return hi
}
export function FormPage() {
  const f = useForm(), p = useProfile(), done = useWorkouts(), notes = useList('dayNote'), health = useList('health'), rows = useMemo(() => formRows(done, notes, health, p.oneRm), [done, notes, health, p.oneRm]), links = useMemo(() => findLinks(rows), [rows]), yes = links.filter(l => l.state === 'link'), no = links.filter(l => l.state === 'none'), few = links.filter(l => l.state === 'few')
  return <Page title={L('Ma forme', 'My form')} parent="/stats"><section className="card stack"><h2 style={{ margin: 0 }}>{L('Aujourd’hui', 'Today')}</h2><p className="num" style={{ fontSize: '1.4rem' }}>{{ unknown: L('Rien de noté', 'Nothing logged'), good: L('Tout va bien', 'All good'), usual: L('Comme d’habitude', 'As usual'), rough: L('Journée difficile', 'Rough day') }[f.state]}</p>{f.signs.length ? <div className="stack" style={{ gap: '.5rem' }}>{f.signs.map(s => <div key={s.what} className="row between"><span>{factorName(s.what)}{usual(s) && <small className="soft"> · {usual(s)}</small>}</span><b className={s.bad ? 'bad' : ''}>{value(s)}{s.bad && <span className="hide"> {L('signe de fatigue', 'sign of fatigue')}</span>}</b></div>)}</div> : <p className="soft">{L('Remplis « Comment tu te sens » en bas de ta journée. Le sommeil de ta montre compte aussi.', 'Fill in “How you feel” at the bottom of your day. Your watch’s sleep counts too.')}</p>}<Btn onClick={() => go('/')}>{L('Aller à ma journée', 'Go to my day')}</Btn></section>
    <h2 className="sec">{L('Ce qui va avec tes bonnes séances', 'What goes with your good workouts')}</h2>{yes.map(l => <section key={l.factor} className="card stack" style={{ gap: '.4rem' }}><b>{factorName(l.factor)}</b><p>{says(l)}</p><p className="small soft">{L('Un écart pareil a moins de 5 chances sur 100 de venir du hasard. C’est un lien, pas une cause.', 'A gap like this has less than 5 chances in 100 of being luck. It is a link, not a cause.')}</p></section>)}
    {(no.length > 0 || few.length > 0) && <div className="list">{no.map(l => <Item key={l.factor} title={factorName(l.factor)} sub={L(`Aucun lien visible sur ${l.n} séances`, `No visible link over ${l.n} workouts`)} />)}{few.map(l => <Item key={l.factor} title={factorName(l.factor)} sub={l.n < NEED ? L(`${l.n} séances sur ${NEED} nécessaires`, `${l.n} of ${NEED} workouts needed`) : L('Tes réponses varient trop peu pour comparer', 'Your answers vary too little to compare')} />)}</div>}
    <section className="card"><Why><p>{L('Chaque séance est comparée à tes cinq précédentes, exercice par exercice : au-dessus de zéro, tu as fait mieux que d’habitude. Il faut deux exercices déjà faits trois fois.', 'Each workout is compared with your five before it, exercise by exercise: above zero, you did better than usual. It takes two exercises done three times already.')}</p><p>{L(`Les jours sont ensuite partagés en deux autour de ta valeur du milieu. openLife ne parle d’un lien qu’avec ${NEED} séances, 6 de chaque côté, au moins 1 % d’écart, et moins de 5 chances sur 100 que ce soit le hasard, toutes questions comprises.`, `Days are then split in two around your middle value. openLife only speaks of a link with ${NEED} workouts, 6 on each side, a gap of 1% or more, and less than 5 chances in 100 that it is luck, counting every question asked.`)}</p><p>{L('Journée difficile : deux signes de fatigue, ou moins de 4 h de sommeil. Ce n’est pas un avis médical.', 'Rough day: two signs of fatigue, or less than 4 h of sleep. This is not medical advice.')}</p></Why></section></Page>
}
