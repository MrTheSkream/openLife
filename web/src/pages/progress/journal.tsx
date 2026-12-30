import { useMemo, useState } from 'react'
import { journal, type Note } from '@openlife/shared/recap.ts'
import { plain } from '@openlife/shared/foods.ts'
import { L, cap, dayName } from '../../lib/i18n.ts'
import { useList } from '../../lib/store.ts'
import { Btn, Chip, Empty, Input, Page } from '../../ui/kit.tsx'
import { activityName } from './common.tsx'
import { ACTIVITIES } from '@openlife/shared/activities.ts'

const fromName = (f: Note['from']) => ({ day: L('Journée', 'Day'), workout: L('Séance', 'Workout'), exercise: L('Exercice', 'Exercise'), food: L('Repas', 'Food'), weight: L('Pesée', 'Weigh-in'), measure: L('Mesures', 'Measurements'), photo: L('Photo', 'Photo'), sport: L('Sport', 'Sport'), pressure: L('Tension', 'Blood pressure'), pause: L('Pause', 'Break') })[f]
export function JournalPage() {
  const dayNote = useList('dayNote'), workout = useList('workout'), diary = useList('diary'), weight = useList('weight'), measurement = useList('measurement'), photo = useList('photo'), activity = useList('activity'), pressure = useList('pressure'), pause = useList('pause'), [q, setQ] = useState(''), [f, setF] = useState<Note['from'] | ''>(''), [n, setN] = useState(60)
  const all = useMemo(() => journal({ dayNote, workout, diary, weight, measurement, photo, activity, pressure, pause }), [dayNote, workout, diary, weight, measurement, photo, activity, pressure, pause]), kinds = [...new Set(all.map(x => x.from))], l = all.filter(x => (!f || x.from === f) && (!q || plain(`${x.title} ${x.text}`).includes(plain(q)))), days = new Map<string, Note[]>(); for (const x of l.slice(0, n)) days.set(x.date, [...days.get(x.date) ?? [], x])
  const title = (x: Note) => x.from === 'sport' && ACTIVITIES[x.title] ? activityName(x.title) : x.title
  return <Page title={L('Toutes mes notes', 'All my notes')} parent="/stats">{all.length ? <><Input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={L('Chercher dans mes notes', 'Search my notes')} aria-label={L('Chercher dans mes notes', 'Search my notes')} />{kinds.length > 1 && <div className="chips"><Chip on={!f} onClick={() => setF('')}>{L('Tout', 'All')}</Chip>{kinds.map(k => <Chip key={k} on={f === k} onClick={() => setF(k)}>{fromName(k)}</Chip>)}</div>}
    {[...days].map(([d, notes]) => <div key={d} className="stack" style={{ gap: '.4rem' }}><h2 className="sec">{cap(dayName(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</h2><div className="list">{notes.map((x, i) => <a key={i} className="item" href={`#${x.href}`}><span className="t"><small>{fromName(x.from)}{title(x) ? ` · ${title(x)}` : ''}</small><span style={{ whiteSpace: 'pre-wrap' }}>{x.text}</span></span></a>)}</div></div>)}{!l.length && <Empty>{L('Aucune note ne correspond.', 'No note matches.')}</Empty>}{l.length > n && <Btn onClick={() => setN(n + 100)}>{L('Plus ancien', 'Older')}</Btn>}</> : <Empty>{L('Les notes de tes journées, séances, exercices, repas et pesées se retrouvent toutes ici.', 'Notes from your days, workouts, exercises, meals and weigh-ins all gather here.')}</Empty>}</Page>
}
