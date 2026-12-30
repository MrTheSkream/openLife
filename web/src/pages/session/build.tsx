import { Play, Repeat2, Shuffle, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { addDays } from '@openlife/shared/dates.ts'
import { buildSession, itemFor, itemSeconds, swapFor, type Ask } from '@openlife/shared/builder.ts'
import type { Muscle, RoutineItem } from '@openlife/shared/schema.ts'
import { freshness } from '@openlife/shared/activities.ts'
import { muscleSets } from '@openlife/shared/training.ts'
import { useActivities } from '../progress/common.tsx'
import { useExercises, useToday, useWorkouts } from '../../lib/derive.ts'
import { L } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { Ux } from '../../lib/units.ts'
import { add, useList } from '../../lib/store.ts'
import { wakeSound } from '../../lib/timer.ts'
import { BodyMap, Figure } from '../../ui/Figure.tsx'
import { Btn, Chip, Empty, Icon, Item, Page, Seg, useUi } from '../../ui/kit.tsx'
import { muscleName } from '../train.tsx'
import { begin } from './start.ts'
import { summary } from './text.tsx'

const IDEAS: [() => string, Muscle[]][] = [[() => 'Push', ['chest', 'frontDelts', 'sideDelts', 'triceps']], [() => 'Pull', ['lats', 'upperBack', 'rearDelts', 'biceps']], [() => L('Jambes', 'Legs'), ['quads', 'hamstrings', 'glutes', 'calves']], [() => L('Corps entier', 'Full body'), ['chest', 'lats', 'quads', 'hamstrings', 'frontDelts', 'abs']]]
/** Pick muscles on the map and a time: the session is made with the gear of the current gym. */
export function BuildPage() {
  const { all, of, nameOf } = useExercises(), done = useWorkouts(), today = useToday(), gym = useList('gym').find(g => g.data.current), [m, setM] = useState<Muscle[]>([]), [min, setMin] = useState<'20' | '40' | '60'>('40'), [seed, setSeed] = useState(0), [own, setOwn] = useState<RoutineItem[] | null>(null), { toast } = useUi()
  const ask = useMemo((): Ask => { const used = new Map<string, number>(), recent = new Set<string>(); for (const w of done) for (const e of w.exercises) { used.set(e.exerciseId, (used.get(e.exerciseId) ?? 0) + 1); if (w.date >= addDays(today, -2)) recent.add(e.exerciseId) } return { muscles: m, minutes: +min as 20, used, recent, seed, ...(gym?.data.equipment ? { equipment: gym.data.equipment } : {}) } }, [m, min, seed, gym, done, today])
  const items = own ?? (m.length ? buildSession(all, ask) : []), pick = (l: Muscle[]) => { setM(l); setOwn(null) }, sports = useActivities(), rest = useMemo(() => Object.fromEntries(Object.entries(freshness(done, sports, of, new Date())).map(([m, f]) => [m, f!.share])) as Partial<Record<Muscle, number>>, [done, sports, of]), week = useMemo(() => muscleSets(done, of, addDays(today, -6), today), [done, of, today]), tired = m.filter(x => (rest[x] ?? 1) < 0.6)
  const fresh = () => { const big: Muscle[] = ['chest', 'lats', 'upperBack', 'quads', 'hamstrings', 'glutes', 'frontDelts', 'sideDelts', 'biceps', 'triceps', 'abs']; pick(big.filter(x => (rest[x] ?? 1) >= 0.8).sort((a, b) => (week[a] ?? 0) - (week[b] ?? 0)).slice(0, 4)) }
  const minutes = Math.round(items.reduce((a, i) => { const e = of(i.exerciseId); return a + (e ? itemSeconds(e, i) : 0) }, 0) / 60), name = m.slice(0, 3).map(muscleName).join(', ')
  return <Page title={L('Séance sur mesure', 'Made to measure')} parent="/train"><section className="card stack"><BodyMap values={Object.fromEntries(m.map(x => [x, 1]))} color="var(--act)" onPick={x => pick(m.includes(x) ? m.filter(y => y !== x) : [...m, x])} label={L('Choisir les muscles', 'Pick the muscles')} />{m.length ? <div className="chips" style={{ justifyContent: 'center' }}>{m.map(x => <Chip key={x} on onClick={() => pick(m.filter(y => y !== x))}>{muscleName(x)} <X size={14} /></Chip>)}</div> : <p className="small soft" style={{ textAlign: 'center' }}>{L('Touche les muscles à travailler, ou pars d’une idée', 'Tap the muscles to train, or start from an idea')}</p>}
      <div className="chips"><Chip onClick={fresh}>{L('Les plus reposés', 'The most rested')}</Chip>{IDEAS.map(([n, l]) => <Chip key={l.join()} onClick={() => pick(l)}>{n()}</Chip>)}</div></section>
    <Seg label={L('Durée', 'Duration')} value={min} onValue={v => { setMin(v); setOwn(null) }} options={[['20', '20 min'], ['40', '40 min'], ['60', '60 min']]} />
    <p className="small soft">{gym?.data.equipment ? L(`Avec le matériel de ${gym.data.name}.`, `With the equipment of ${gym.data.name}.`) : L('Avec tout le matériel. Décris ta salle dans « Mon matériel » pour n’avoir que du faisable.', 'With any equipment. Describe your gym under “My equipment” to get only what you can do.')}{tired.length > 0 && <span className="bad"> {L(`Encore en récupération : ${tired.map(muscleName).join(', ')}.`, `Still recovering: ${tired.map(muscleName).join(', ')}.`)}</span>}</p>
    {items.length > 0 ? <><h2 className="sec">{L(`${items.length} exercices, environ ${minutes} min`, `${items.length} exercises, about ${minutes} min`)}<Btn sm k="g" onClick={() => { setSeed(seed + 7); setOwn(null) }}><Shuffle size={17} />{L('Autre idée', 'Another')}</Btn></h2>
      <div className="list">{items.map((i, k) => { const e = of(i.exerciseId); return <Item key={i.exerciseId} icon={e && <Figure ex={e} still size={54} />} title={nameOf(i.exerciseId)} sub={summary(i.sets, e?.measure, Ux(i.exerciseId))} right={<><Icon label={`${L('Changer', 'Swap')} ${nameOf(i.exerciseId)}`} onClick={() => { const x = swapFor(all, items, k, { ...ask, seed: seed + k + 3 }); if (x) setOwn(items.map((y, n) => n === k ? itemFor(x, y.sets.length, +min) : y)); else toast(L('Pas d’autre exercice pour ce muscle', 'No other exercise for this muscle')) }}><Repeat2 size={19} /></Icon><Icon label={`${L('Retirer', 'Remove')} ${nameOf(i.exerciseId)}`} onClick={() => setOwn(items.filter((_, n) => n !== k))}><X size={19} /></Icon></>} /> })}</div>
      <Btn k="p" wide onClick={() => { wakeSound(); begin({ name, items }) }}><Play size={18} />{L('Commencer', 'Start')}</Btn><Btn onClick={() => { const id = add('routine', { name, items }); toast(L('Séance type enregistrée', 'Routine saved')); go(`/routine/${id}`, true) }}>{L('En faire une séance type', 'Make it a routine')}</Btn></> : m.length > 0 && <Empty>{L('Aucun exercice possible avec ce matériel. Choisis un autre muscle.', 'No exercise possible with this equipment. Pick another muscle.')}</Empty>}</Page>
}
