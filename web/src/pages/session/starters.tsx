import { timed, type RoutineItem, type Timed } from '@openlife/shared/schema.ts'
import { useExercises } from '../../lib/derive.ts'
import { setPlan } from '../../lib/derive.ts'
import { weeksOf } from '@openlife/shared/training.ts'
import { L } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { add, get } from '../../lib/store.ts'
import { Btn, Page, useUi } from '../../ui/kit.tsx'
import { defaultsFor } from './routine.tsx'
import { timedText } from './text.tsx'

type Rule = NonNullable<RoutineItem['progression']>['rule']
/** exercise, sets, reps (or seconds), top of the range, rest, rule */
type Line = [string, number, number, number, number, Rule?]
type Plan = { id: string, name: () => string, about: () => string, days: number[], rotate?: boolean, r: { name: () => string, l: Line[], timed?: Partial<Timed> & { mode: Timed['mode'] }, note?: () => string }[] }
const home = () => L('Maison', 'Home')
const STARTERS: Plan[] = [
  { id: 'ppl', name: () => 'Push / Pull / Legs', about: () => L('3 jours, un groupe par séance', '3 days, one group each'), days: [1, 2, 4], r: [
    { name: () => 'Push', l: [['bench-press', 4, 6, 10, 120], ['db-shoulder-press', 3, 8, 12, 90], ['dip', 3, 6, 12, 90], ['lateral-raise', 3, 12, 15, 60], ['triceps-pushdown', 3, 10, 15, 60]] },
    { name: () => 'Pull', l: [['lat-pulldown', 4, 8, 12, 90], ['barbell-row', 3, 8, 12, 120], ['face-pull', 3, 12, 15, 60], ['curl-db', 3, 8, 12, 60], ['curl-hammer', 3, 10, 12, 60]] },
    { name: () => 'Legs', l: [['squat', 4, 6, 10, 150], ['rdl', 3, 8, 12, 120], ['leg-press', 3, 10, 15, 90], ['leg-curl-lying', 3, 10, 15, 60], ['calf-raise', 4, 12, 15, 60]] }] },
  { id: 'ul', name: () => L('Haut / Bas', 'Upper / Lower'), about: () => L('4 jours, chaque muscle deux fois', '4 days, each muscle twice'), days: [1, 2, 4, 5], r: [
    { name: () => L('Haut', 'Upper'), l: [['bench-press', 4, 6, 10, 120], ['barbell-row', 4, 6, 10, 120], ['db-shoulder-press', 3, 8, 12, 90], ['lat-pulldown', 3, 8, 12, 90], ['curl-db', 3, 10, 12, 60], ['triceps-pushdown', 3, 10, 12, 60]] },
    { name: () => L('Bas', 'Lower'), l: [['squat', 4, 6, 10, 150], ['rdl', 3, 8, 12, 120], ['split-squat', 3, 8, 12, 90], ['calf-raise', 4, 12, 15, 60], ['plank', 3, 30, 0, 60]] }] },
  { id: 'fb', name: () => L('Corps entier', 'Full body'), about: () => L('3 jours, idéal pour reprendre', '3 days, good for a restart'), days: [1, 3, 5], r: [{ name: () => L('Corps entier', 'Full body'), l: [['goblet-squat', 3, 8, 12, 90], ['db-bench-press', 3, 8, 12, 90], ['db-row', 3, 8, 12, 90], ['db-rdl', 3, 8, 12, 90], ['db-shoulder-press', 3, 8, 12, 90], ['plank', 3, 30, 0, 60]] }] },
  { id: '5x5', name: () => '5 × 5', about: () => L('3 jours, force à la barre', '3 days, barbell strength'), days: [1, 3, 5], rotate: true, r: [
    { name: () => '5×5 A', l: [['squat', 5, 5, 0, 180, 'linear'], ['bench-press', 5, 5, 0, 180, 'linear'], ['barbell-row', 5, 5, 0, 180, 'linear']] }, { name: () => '5×5 B', l: [['squat', 5, 5, 0, 180, 'linear'], ['ohp', 5, 5, 0, 180, 'linear'], ['deadlift', 1, 5, 0, 180, 'linear']] }] },
  { id: '531', name: () => '5/3/1', about: () => L('4 jours, force à long terme, en % de ton max', '4 days, long-term strength, in % of your max'), days: [1, 2, 4, 5], r: ([['squat', 'leg-curl-lying', 'plank'], ['bench-press', 'db-row', 'triceps-pushdown'], ['deadlift', 'leg-press', 'leg-raise-hanging'], ['ohp', 'lat-pulldown', 'curl-db']] as const).map(([main, a, b], k) => ({ name: () => `5/3/1 ${[L('Squat', 'Squat'), L('Couché', 'Bench'), L('Soulevé', 'Deadlift'), L('Militaire', 'Press')][k]}`, l: [[main, 3, 5, 0, 180, '531'], [a, 4, 8, 12, 90], [b, 3, b === 'plank' ? 40 : 10, b === 'plank' ? 0 : 15, 60]] as Line[] })) },
  { id: 'home', name: () => L('Sans matériel', 'No equipment'), about: () => L('3 jours à la maison, au poids du corps', '3 days at home, body weight'), days: [1, 3, 5], r: [
    { name: () => `${home()} A`, l: [['push-up', 4, 6, 15, 75], ['bodyweight-squat', 4, 12, 20, 60], ['superman', 3, 10, 15, 45], ['lunge', 3, 8, 12, 60], ['plank', 3, 30, 0, 45]] },
    { name: () => `${home()} B`, l: [['push-up-pike', 3, 5, 12, 75], ['glute-bridge-single', 3, 8, 15, 60], ['push-up-diamond', 3, 5, 12, 75], ['lunge-lateral', 3, 8, 12, 60], ['side-plank', 3, 25, 0, 45]] }] },
  { id: 'db', name: () => L('Avec des haltères', 'With dumbbells'), about: () => L('3 jours, une paire d’haltères et une chaise pour le rowing', '3 days, one pair of dumbbells and a chair for the rows'), days: [1, 3, 5], r: [
    { name: () => L('Haltères A', 'Dumbbells A'), l: [['goblet-squat', 4, 8, 12, 90], ['db-floor-press', 4, 8, 12, 90], ['db-rdl', 3, 8, 12, 90], ['lateral-raise', 3, 12, 15, 60], ['curl-db', 3, 8, 12, 60]] },
    { name: () => L('Haltères B', 'Dumbbells B'), l: [['lunge-reverse', 3, 8, 12, 90], ['db-shoulder-press-standing', 4, 8, 12, 90], ['db-row', 4, 8, 12, 75], ['rear-delt-fly', 3, 12, 15, 60], ['curl-hammer', 3, 10, 12, 60]] }] },
  { id: 'band', name: () => L('Avec des élastiques', 'With bands'), about: () => L('3 jours, tout tient dans un tiroir', '3 days, it all fits in a drawer'), days: [1, 3, 5], r: [
    { name: () => L('Élastiques A', 'Bands A'), l: [['band-squat', 4, 12, 20, 75], ['push-up-band', 4, 6, 15, 75], ['band-row', 4, 10, 15, 75], ['band-lateral-raise', 3, 12, 20, 45], ['curl-band', 3, 12, 20, 45]] },
    { name: () => L('Élastiques B', 'Bands B'), l: [['band-rdl', 4, 12, 20, 75], ['lat-pulldown-band', 4, 10, 15, 75], ['band-side-walk', 3, 12, 20, 45], ['face-pull-band', 3, 15, 20, 45], ['triceps-pushdown-band', 3, 12, 20, 45]] }] },
  { id: 'hotel', name: () => L('À l’hôtel', 'In a hotel'), about: () => L('20 minutes dans une chambre, avec une chaise', '20 minutes in a room, with a chair'), days: [1, 3, 5], r: [
    { name: () => L('Hôtel, circuit', 'Hotel, circuit'), timed: { mode: 'circuit', rounds: 4, restSec: 15, roundRestSec: 60 }, note: () => L('Une chaise contre le mur pour les dips.', 'A chair against the wall for the dips.'), l: [['bodyweight-squat', 1, 15, 0, 0], ['push-up', 1, 10, 0, 0], ['dip-bench', 1, 10, 0, 0], ['glute-bridge', 1, 15, 0, 0], ['plank', 1, 30, 0, 0]] },
    { name: () => L('Hôtel, chrono', 'Hotel, on the clock'), timed: { mode: 'intervals', rounds: 4, workSec: 40, restSec: 20 }, l: [['jumping-jack', 1, 40, 0, 0], ['lunge', 1, 10, 0, 0], ['mountain-climber', 1, 40, 0, 0], ['superman', 1, 12, 0, 0]] }] },
  { id: 'run', name: () => L('Reprendre la course', 'Back to running'), about: () => L('3 fois par semaine, course et marche alternées', '3 times a week, run and walk in turns'), days: [2, 4, 6], r: [{ name: () => L('Course et marche', 'Run and walk'), timed: { mode: 'runwalk', rounds: 8, workSec: 60, restSec: 90, warmupSec: 300, cooldownSec: 300 }, note: () => L('Quand les 8 passent bien, rallonge la course de 30 s.', 'When all 8 feel fine, make the run 30 s longer.'), l: [['running', 1, 0, 0, 0], ['walking', 1, 0, 0, 0]] }] },
]
export function Starters() {
  const { of, nameOf } = useExercises(), { toast, ask } = useUi()
  const item = ([id, n, reps, max, restSec, rule]: Line, clock: boolean): RoutineItem => { const e = of(id)!, time = e.measure === 'time', d = defaultsFor(e); return { ...d, restSec, sets: Array.from({ length: n }, () => ({ type: 'work' as const, ...(time ? { sec: reps } : reps ? { reps, ...(max ? { repsMax: max } : {}) } : {}) })), progression: clock ? { rule: 'none' } : { ...d.progression!, ...(rule ? { rule } : {}), ...(rule === '531' && (id === 'squat' || id === 'deadlift') ? { stepKg: 5 } : {}) } } }
  return <Page title={L('Programmes tout prêts', 'Ready-made plans')} parent="/plan">{STARTERS.map(s => <section className="card stack" key={s.id}><div><h2 style={{ fontSize: '1.2rem' }}>{s.name()}</h2><p className="soft">{s.about()}</p></div>{s.r.map(x => <p key={x.name()} className="small"><b>{x.name()}</b>{x.timed ? ` (${timedText(timed.parse(x.timed))})` : ''} : {x.l.map(y => nameOf(y[0])).join(', ')}</p>)}<Btn k="t" onClick={async () => {
    if (weeksOf(get('plan', 'me') ?? { week: {} }).some(w => Object.values(w).some(x => x?.length)) && !await ask({ title: L('Remplacer ton planning ?', 'Replace your plan?'), text: L('Tes séances types actuelles sont gardées.', 'Your current routines are kept.'), ok: L('Remplacer', 'Replace') })) return
    const ids = s.r.map(x => add('routine', { name: x.name(), folder: s.name(), ...(x.note ? { notes: x.note() } : {}), ...(x.timed ? { timed: timed.parse(x.timed) } : {}), items: x.l.filter(y => of(y[0])).map(y => item(y, !!x.timed)) }))
    if (s.rotate) setPlan({ mode: 'rotation', rotation: ids }); else setPlan({ mode: 'week', weeks: [], week: Object.fromEntries(s.days.map((d, i) => [d, [ids[i % ids.length]!]])) })
    toast(L('Programme ajouté', 'Plan added')); go('/train', true)
  }}>{L('Choisir', 'Choose')}</Btn></section>)}</Page>
}
